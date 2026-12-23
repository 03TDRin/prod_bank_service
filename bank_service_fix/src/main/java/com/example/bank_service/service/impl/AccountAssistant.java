package com.example.bank_service.service.impl;

import com.example.bank_service.entity.Account;
import com.example.bank_service.entity.Transaction;
import com.example.bank_service.enums.AccountStatus;
import com.example.bank_service.enums.TransactionType;
import com.example.bank_service.repository.AccountRepository;
import com.example.bank_service.repository.TransactionRepository;
import com.example.bank_service.security.CurrentUser;
import com.example.bank_service.service.TransactionService;
import com.example.bank_service.service.impl.QuestionParser.AmountRange;
import com.example.bank_service.service.impl.QuestionParser.Intent;
import com.example.bank_service.service.impl.QuestionParser.Period;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

import static com.example.bank_service.util.Money.vnd;

/**
 * Trả lời câu hỏi về dữ liệu của chính khách đang đăng nhập bằng hàm viết sẵn.
 * Số liệu lấy thẳng từ database, không gửi ra dịch vụ AI bên ngoài.
 */
@Service
@RequiredArgsConstructor
public class AccountAssistant {

    private static final int LIST_SIZE = 5;
    private static final Sort NEWEST = Sort.by(Sort.Order.desc("transactionDate"), Sort.Order.desc("id"));
    private static final Sort LARGEST = Sort.by(Sort.Order.desc("amount"), Sort.Order.desc("id"));
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionService transactionService;
    private final CurrentUser currentUser;

    /** Rỗng nếu câu hỏi không phải tra cứu dữ liệu tài khoản. */
    @Transactional(readOnly = true)
    public Optional<String> answer(String question) {
        QuestionParser q = new QuestionParser(question, LocalDate.now());
        try {
            Intent intent = q.intent();
            if (intent == Intent.OTHER || currentUser.isAdmin()) return Optional.empty();

            Long customerId = currentUser.customer().getId();
            List<Account> accounts = accountRepository.findByCustomer_IdOrderByIdAsc(customerId);
            if (accounts.isEmpty()) {
                return Optional.of("Bạn chưa có tài khoản thanh toán. Vui lòng liên hệ ngân hàng để được mở tài khoản.");
            }
            return Optional.of(switch (intent) {
                case BALANCE -> each(accounts, "Số dư hiện tại của bạn:", a -> vnd(a.getBalance()));
                case STATUS -> each(accounts, "Trạng thái tài khoản của bạn:", a -> statusName(a.getStatus()));
                case ACCOUNT_NUMBER -> each(accounts, "Tài khoản của bạn:", a -> statusName(a.getStatus()));
                case ACCOUNT_INFO -> each(accounts, "Thông tin tài khoản của bạn:",
                        a -> statusName(a.getStatus()) + ", số dư " + vnd(a.getBalance()));
                case LIMIT -> each(accounts, "Hạn mức chuyển tiền hôm nay:", this::limit);
                case STATISTICS -> statistics(customerId, q);
                default -> transactions(customerId, accounts, q);
            });
        } catch (DateTimeException e) {
            return Optional.of("Ngày trong câu hỏi không hợp lệ. Bạn nhập lại theo dạng ngày/tháng/năm, ví dụ 20/12/2026.");
        }
    }

    private String each(List<Account> accounts, String title, Function<Account, String> value) {
        return title + "\n" + accounts.stream()
                .map(a -> "- " + a.getAccountNumber() + ": " + value.apply(a))
                .collect(Collectors.joining("\n"));
    }

    private String limit(Account a) {
        BigDecimal limit = a.getDailyLimitOrDefault();
        BigDecimal spent = transactionService.spentToday(a);
        return "hạn mức " + vnd(limit) + ", đã dùng " + vnd(spent)
                + ", còn lại " + vnd(limit.subtract(spent).max(BigDecimal.ZERO));
    }

    /** Không nói thời gian thì tính trong tháng này. */
    private String statistics(Long customerId, QuestionParser q) {
        Period period = q.period() != null ? q.period() : q.thisMonth();
        LocalDateTime from = period.from().atStartOfDay();
        LocalDateTime to = period.to().plusDays(1).atStartOfDay();
        TransactionType type = q.direction();

        Page<Transaction> largest = transactionRepository.findOfCustomer(customerId, null, null, type, null, null,
                from, to, PageRequest.of(0, 1, LARGEST));
        if (largest.isEmpty()) {
            return "Bạn không có " + kind(type) + " nào trong " + period.label() + ".";
        }
        String top = "Giao dịch lớn nhất:\n" + line(largest.getContent().get(0));
        if (q.asksLargest()) {
            return "Trong " + period.label() + ".\n" + top;
        }
        StringBuilder s = new StringBuilder("Thống kê " + period.label() + ":\n");
        s.append("- Số ").append(kind(type)).append(": ").append(largest.getTotalElements()).append("\n");
        if (type != TransactionType.DEPOSIT) {
            s.append("- Tổng tiền đã chuyển: ")
                    .append(vnd(transactionRepository.sumOfCustomer(customerId, TransactionType.TRANSFER, from, to))).append("\n");
        }
        if (type != TransactionType.TRANSFER) {
            s.append("- Tổng tiền vào: ")
                    .append(vnd(transactionRepository.sumOfCustomer(customerId, TransactionType.DEPOSIT, from, to))).append("\n");
        }
        return s.append(top).toString();
    }

    private String transactions(Long customerId, List<Account> accounts, QuestionParser q) {
        Period period = q.period();
        AmountRange amount = q.amount();
        TransactionType type = q.direction();
        String number = q.accountNumber();
        boolean own = accounts.stream().anyMatch(a -> a.getAccountNumber().equals(number));

        // Luôn lọc theo khách đang đăng nhập, số tài khoản lạ chỉ dùng để tìm người gửi/nhận
        Page<Transaction> found = transactionRepository.findOfCustomer(customerId,
                own ? number : null, own ? null : number, type,
                amount == null ? null : amount.min(), amount == null ? null : amount.max(),
                period == null ? null : period.from().atStartOfDay(),
                period == null ? null : period.to().plusDays(1).atStartOfDay(),
                PageRequest.of(0, LIST_SIZE, NEWEST));

        String filter = (period == null ? "" : " trong " + period.label())
                + (number == null ? "" : (own ? " của tài khoản " : " với tài khoản ") + number)
                + (amount == null ? "" : describe(amount));
        if (found.isEmpty()) {
            return "Không tìm thấy " + kind(type) + " nào" + filter + ".";
        }
        long total = found.getTotalElements();
        String title = filter.isEmpty()
                ? "Các " + kind(type) + " gần đây:"
                : "Tìm thấy " + total + " " + kind(type) + filter + (total > LIST_SIZE ? ", " + LIST_SIZE + " giao dịch mới nhất:" : ":");
        return title + "\n" + found.stream().map(AccountAssistant::line).collect(Collectors.joining("\n"))
                + (total > LIST_SIZE ? "\nXem đầy đủ ở mục Lịch sử giao dịch." : "");
    }

    private static String line(Transaction t) {
        String other = t.getReceiverNumber() == null ? ""
                : (t.isIncoming() ? ", từ " : ", tới ") + t.getReceiverNumber();
        String note = t.getDescription() == null || t.getDescription().isBlank() ? "" : " (" + t.getDescription() + ")";
        return "- " + t.getTransactionDate().format(TIME) + ": " + (t.isIncoming() ? "+" : "-") + vnd(t.getAmount()) + other + note;
    }

    private static String kind(TransactionType type) {
        if (type == null) return "giao dịch";
        return type == TransactionType.DEPOSIT ? "giao dịch tiền vào" : "giao dịch chuyển tiền";
    }

    private static String describe(AmountRange a) {
        if (a.max() == null) return " từ " + vnd(a.min()) + " trở lên";
        if (a.min() == null) return " từ " + vnd(a.max()) + " trở xuống";
        return " số tiền " + vnd(a.min());
    }

    private static String statusName(AccountStatus status) {
        if (status == null) return "không rõ";
        return switch (status) {
            case PENDING -> "chờ kích hoạt";
            case ACTIVE -> "đang hoạt động";
            case BLOCKED -> "đang khoá";
            case CLOSED -> "đã đóng";
        };
    }
}
