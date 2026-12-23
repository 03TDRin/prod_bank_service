package com.example.bank_service.service.impl;

import com.example.bank_service.enums.TransactionType;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Bắt từ khoá, ngày, số tiền, số tài khoản trong câu hỏi tiếng Việt (có dấu hoặc không dấu). */
final class QuestionParser {

    enum Intent { BALANCE, STATUS, ACCOUNT_NUMBER, ACCOUNT_INFO, LIMIT, STATISTICS, TRANSACTIONS, OTHER }

    /** Khoảng ngày, tính cả ngày đầu và ngày cuối. */
    record Period(LocalDate from, LocalDate to, String label) {
    }

    /** min hoặc max là null nghĩa là không giới hạn phía đó. */
    record AmountRange(BigDecimal min, BigDecimal max) {
    }

    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter MONTH_YEAR = DateTimeFormatter.ofPattern("MM/yyyy");

    private static final Pattern ACCOUNT = Pattern.compile("\\b(?:vnb ?)?(\\d{10})\\b|\\bvnb ?(\\d{4} \\d{3} \\d{3})\\b");
    private static final Pattern DATE = Pattern.compile(
            "\\b(\\d{1,2})(?: ?[/-] ?| thang )(\\d{1,2})(?:(?: ?[/-] ?| nam )(\\d{4}))?\\b");
    private static final Pattern DAY_ONLY = Pattern.compile("\\bngay (\\d{1,2})\\b");
    private static final Pattern LAST_DAYS = Pattern.compile("\\b(\\d{1,3}) ngay\\b");
    private static final Pattern LAST_MONTHS = Pattern.compile("\\b(\\d{1,2}) thang (?:gan|qua|vua|truoc|nay)\\b");
    private static final Pattern MONTH = Pattern.compile("\\bthang (\\d{1,2})(?:(?: ?[/-] ?| nam )(\\d{4}))?\\b");
    private static final Pattern YEAR = Pattern.compile("\\bnam (\\d{4})\\b");
    private static final Pattern AMOUNT = Pattern.compile("\\b(\\d+(?:[.,]\\d+)*) ?(ty|trieu|tr|nghin|ngan|k)?\\b");

    /** Chữ viết tắt hay gặp (đã bỏ dấu) và chữ đầy đủ, xét từ trên xuống. */
    private static final String[][] SHORT_WORDS = {
            {"stk", "so tai khoan"}, {"tk|account|acc", "tai khoan"}, {"gd", "giao dich"}, {"sd", "so du"},
            {"ck", "chuyen khoan"}, {"mk|pass|password", "mat khau"}, {"limit", "han muc"},
            {"ko|kg|khg|hong|hok|hk", "khong"}, {"dc|dk", "duoc"}, {"trc", "truoc"},
            {"bn|bnh|bnhiu|bnhieu|bao nhiu|nhiu", "bao nhieu"}, {"(?<!bao )nhieu(?! nhat)", "bao nhieu"}, {"may (dong|tien)", "bao nhieu tien"},
    };

    private static final String SPENDING = "tieu|xai|ton (het|bao nhieu)|tong chi|thu chi|chi (tieu|bao nhieu|het|ra)";
    private static final String INCOME = "tong thu|thu chi|thu nhap|thu (bao nhieu|ve|vao)";

    private final String text;
    private final String textWithoutAccount;
    private final LocalDate today;

    QuestionParser(String question, LocalDate today) {
        this.text = normalize(question);
        this.textWithoutAccount = ACCOUNT.matcher(text).replaceAll(" ");
        this.today = today;
    }

    /** Bỏ dấu, viết thường và đổi chữ viết tắt về chữ đầy đủ. */
    static String normalize(String s) {
        String text = Normalizer.normalize(s, Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "")
                .replace('đ', 'd').replace('Đ', 'D')
                .toLowerCase()
                .replaceAll("\\s+", " ")
                .trim();
        for (String[] word : SHORT_WORDS) {
            text = text.replaceAll("\\b(?:" + word[0] + ")\\b", word[1]);
        }
        return text;
    }

    static boolean contains(String text, String words) {
        return Pattern.compile("\\b(?:" + words + ")\\b").matcher(text).find();
    }

    Intent intent() {
        if (asksForHelp()) return Intent.OTHER;
        if (asksLimit()) return Intent.LIMIT;

        boolean record = has("giao dich|lich su|sao ke|bien dong|nhan duoc|tien (vao|ra|ve)"
                + "|(da|vua|moi) (chuyen|nhan|gui)|ai (da |vua |moi )?(chuyen|gui)|lan (chuyen|nhan|gui)"
                + "|(chuyen|gui)( tien| khoan)? cho (ai|toi|minh)|(chuyen|nhan|gui)( tien| khoan)? gan (nhat|day)|cac khoan|khoan tien|ve chua|luong (ve|thang)");

        if (!record && has("so du|(con|co)( lai)? bao nhieu tien|tien trong tai khoan"
                + "|(tai khoan|vi|tien)( \\S+){0,3} (con|co)( lai)? bao nhieu"
                + "|con tien|tong (so )?tien( \\S+){0,2} (con|co)")) return Intent.BALANCE;
        if (has("thong ke") || has(SPENDING) || has(INCOME)) return Intent.STATISTICS;

        boolean transfer = has("chuyen|gui tien|nhan tien");
        boolean counting = has("tong|bao nhieu|may (lan|giao dich)|so (luong )?giao dich") || asksLargest();
        boolean detail = has("tim|xem|liet ke|gan day") || period() != null || accountNumber() != null;
        if (record || (transfer && (detail || has("may lan|bao nhieu lan")))) {
            return counting ? Intent.STATISTICS : Intent.TRANSACTIONS;
        }
        if (transfer) return Intent.OTHER;

        if (has("trang thai|bi (khoa|dong)|hoat dong|(khoa|dong) chua")) return Intent.STATUS;
        if (has("so tai khoan") && !has("nhan|nguoi")) return Intent.ACCOUNT_NUMBER;
        if (has("(kiem tra|check|xem|thong tin|cac|may) tai khoan") || text.matches("tai khoan( cua (toi|minh))?\\W*")) {
            return Intent.ACCOUNT_INFO;
        }
        return Intent.OTHER;
    }

    private boolean asksLimit() {
        if (has("han muc")) return true;
        if (!has("chuyen") || amount() != null) return false;
        return has("toi da|con( duoc)? chuyen( them)? duoc|bao nhieu( tien)? nua|con( duoc)? chuyen( duoc| them)* bao nhieu|con bao nhieu( tien)? (duoc )?chuyen");
    }

    /** Hỏi cách làm, hỏi quy định hoặc nhờ thay đổi thì không phải tra cứu dữ liệu. */
    private boolean asksForHelp() {
        if (has("lam sao|the nao|kieu gi|cach|huong dan|tai sao|vi sao|sao (toi|minh|khong|lai|tai khoan)|thi sao"
                + "|o dau|cho nao|muc nao|bao lau|bao gio|nham|quen|phi|lai suat|chuyen toi thieu bao nhieu"
                + "|khong (chuyen|gui|nhan|dang nhap|vao)( tien| khoan)? duoc")) return true;
        if (has("la gi") && !has("cua (toi|minh)")) return true;
        if (has("(nang|tang|doi|giam) han muc")) return true;
        return has("(muon|can|xin|yeu cau|giup)( \\S+){0,3} (nang|tang|doi|mo|khoa|dong|nap|huy|chuyen)")
                && !has("xem|biet|tra cuu|kiem tra|tim|hoi");
    }

    boolean asksLargest() {
        return has("lon nhat|nhieu nhat|cao nhat");
    }

    /** TRANSFER là tiền chuyển đi, DEPOSIT là tiền vào, null là cả hai. */
    TransactionType direction() {
        boolean toMe = has("(chuyen|gui)( tien| khoan)? (cho|den|toi) (toi|minh)|ai (da |vua |moi )?(chuyen|gui)");
        boolean in = toMe || has("(da|vua|moi) nhan|(lan|khoan) nhan|nhan (tien|duoc)|tien (vao|ve)|ve chua|luong (ve|thang)|nap") || has(INCOME);
        boolean out = (!toMe && has("chuyen|(da|vua|moi|lan) gui|gui (tien|khoan|cho)|tien ra")) || has(SPENDING);
        if (in == out) return null;
        return in ? TransactionType.DEPOSIT : TransactionType.TRANSFER;
    }

    String accountNumber() {
        Matcher m = ACCOUNT.matcher(text);
        if (!m.find()) return null;
        return "VNB" + (m.group(1) != null ? m.group(1) : m.group(2).replace(" ", ""));
    }

    /** null nếu câu hỏi không nói tới thời gian. Ngày không tồn tại thì ném DateTimeException. */
    Period period() {
        Matcher m = DATE.matcher(textWithoutAccount);
        if (m.find()) {
            int day = number(m, 1), month = number(m, 2);
            LocalDate d = LocalDate.of(m.group(3) != null ? number(m, 3) : today.getYear(), month, day);
            // Không ghi năm mà rơi vào tương lai thì hiểu là năm trước
            if (m.group(3) == null && d.isAfter(today)) d = d.minusYears(1);
            return day(d, "ngày " + d.format(DAY));
        }
        m = LAST_DAYS.matcher(textWithoutAccount);
        if (m.find() && number(m, 1) > 0) {
            return new Period(today.minusDays(number(m, 1) - 1L), today, number(m, 1) + " ngày gần đây");
        }
        m = DAY_ONLY.matcher(textWithoutAccount);
        if (m.find()) {
            YearMonth ym = YearMonth.from(today);
            if (number(m, 1) > today.getDayOfMonth()) ym = ym.minusMonths(1);
            LocalDate d = LocalDate.of(ym.getYear(), ym.getMonthValue(), number(m, 1));
            return day(d, "ngày " + d.format(DAY));
        }
        m = LAST_MONTHS.matcher(textWithoutAccount);
        if (m.find() && number(m, 1) > 0) {
            return new Period(today.minusMonths(number(m, 1)).plusDays(1), today, number(m, 1) + " tháng gần đây");
        }
        m = MONTH.matcher(textWithoutAccount);
        if (m.find()) {
            YearMonth ym = YearMonth.of(m.group(2) != null ? number(m, 2) : today.getYear(), number(m, 1));
            if (m.group(2) == null && ym.isAfter(YearMonth.from(today))) ym = ym.minusYears(1);
            return month(ym);
        }
        m = YEAR.matcher(textWithoutAccount);
        if (m.find()) return year(number(m, 1));

        if (has("hom nay")) return day(today, "hôm nay");
        if (has("hom qua")) return day(today.minusDays(1), "hôm qua");
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        if (has("tuan (truoc|qua)")) return new Period(monday.minusWeeks(1), monday.minusDays(1), "tuần trước");
        if (has("tuan")) return new Period(monday, today, "tuần này");
        if (has("thang (truoc|qua)")) return month(YearMonth.from(today).minusMonths(1));
        if (has("thang")) return thisMonth();
        if (has("nam (truoc|ngoai)")) return year(today.getYear() - 1);
        if (has("nam nay")) return year(today.getYear());
        return null;
    }

    Period thisMonth() {
        return month(YearMonth.from(today));
    }

    /** null nếu câu hỏi không nói tới số tiền. */
    AmountRange amount() {
        String s = textWithoutAccount;
        for (Pattern time : new Pattern[]{DATE, LAST_DAYS, MONTH, YEAR}) {
            s = time.matcher(s).replaceAll(" ");
        }
        Matcher m = AMOUNT.matcher(s);
        while (m.find()) {
            BigDecimal value = toMoney(m.group(1), m.group(2));
            // Số nhỏ là số đếm, ví dụ "5 giao dịch"
            if (value.compareTo(BigDecimal.valueOf(1000)) < 0) continue;
            String before = s.substring(0, m.start());
            if (before.matches(".*\\b(duoi|toi da|nho hon|it hon)( la)? *")) return new AmountRange(null, value);
            if (before.matches(".*\\b(tren|hon|toi thieu|it nhat)( la)? *")) return new AmountRange(value, null);
            return new AmountRange(value, value);
        }
        return null;
    }

    private static BigDecimal toMoney(String number, String unit) {
        // 500.000 là phân cách hàng nghìn, 1,5 triệu là số thập phân
        boolean grouped = number.matches("\\d{1,3}([.,]\\d{3})+");
        String plain = unit == null || grouped ? number.replaceAll("[.,]", "") : number.replace(',', '.').replaceAll("\\.(?=.*\\.)", "");
        long factor = unit == null ? 1L : switch (unit) {
            case "ty" -> 1_000_000_000L;
            case "trieu", "tr" -> 1_000_000L;
            default -> 1_000L;
        };
        return new BigDecimal(plain).multiply(BigDecimal.valueOf(factor));
    }

    private static Period day(LocalDate d, String label) {
        return new Period(d, d, label);
    }

    private static Period month(YearMonth ym) {
        return new Period(ym.atDay(1), ym.atEndOfMonth(), "tháng " + ym.format(MONTH_YEAR));
    }

    private static Period year(int year) {
        return new Period(LocalDate.of(year, 1, 1), LocalDate.of(year, 12, 31), "năm " + year);
    }

    private static int number(Matcher m, int group) {
        return Integer.parseInt(m.group(group));
    }

    private boolean has(String words) {
        return contains(text, words);
    }
}
