package com.example.bank_service.service.impl;

import java.util.List;
import java.util.Optional;

/**
 * Câu trả lời viết sẵn cho các câu hỏi hướng dẫn hay gặp, để không phụ thuộc Gemini.
 * Chỉ ghi những gì ứng dụng thật sự có, đổi chức năng thì phải sửa lại.
 */
final class HelpAnswers {

    private static final String HOTLINE = "tổng đài 1900 0000";

    /** words là các từ khoá không dấu, viết theo biểu thức chính quy. */
    private record Topic(String words, String answer) {
    }

    // Xét từ trên xuống, chủ đề hẹp đặt trước chủ đề rộng
    private static final List<Topic> TOPICS = List.of(
            new Topic("quen (mat khau|tai khoan|ten dang nhap)|(lay|cap) lai mat khau",
                    "Ứng dụng chưa có chức năng tự lấy lại mật khẩu. Bạn vui lòng gọi " + HOTLINE + " để được hỗ trợ."),
            new Topic("mat khau",
                    """
                    Cách đổi mật khẩu:
                    1. Vào mục Hồ sơ, tìm phần Đổi mật khẩu.
                    2. Nhập mật khẩu hiện tại, mật khẩu mới (tối thiểu 6 ký tự) và nhập lại mật khẩu mới.
                    3. Bấm Đổi mật khẩu."""),
            new Topic("lai suat|tiet kiem|vay|the (tin dung|atm|ghi no)",
                    "Trợ lý chưa có thông tin về lãi suất, tiết kiệm, vay và thẻ. Bạn vui lòng gọi " + HOTLINE + " để được tư vấn."),
            new Topic("phi",
                    "Chuyển tiền tới tài khoản VNB khác được miễn phí."),
            new Topic("nham|chuyen sai|(thu|lay|doi) lai tien|hoan tien",
                    "Giao dịch chuyển tiền có hiệu lực ngay nên bạn không tự huỷ được trên ứng dụng. Nếu chuyển nhầm, bạn gọi ngay "
                            + HOTLINE + ". Bạn xem lại ngày giờ, số tiền và tài khoản nhận ở mục Lịch sử giao dịch để báo cho ngân hàng."),
            new Topic("dinh ky|tu dong|hang thang|dat lich",
                    """
                    Cách cài thanh toán định kỳ:
                    1. Vào mục Thanh toán định kỳ, tạo lệnh mới.
                    2. Nhập tài khoản nhận, số tiền mỗi lần, chu kỳ (hằng ngày, hằng tuần, hằng tháng) và nội dung.
                    Hệ thống tự chuyển lúc 0 giờ ngày đến hạn. Nếu số dư không đủ, bạn sẽ nhận được thông báo.
                    Bạn có thể bấm Sửa, Tạm dừng hoặc Huỷ lệnh bất cứ lúc nào."""),
            new Topic("ngan hang khac|khac ngan hang|lien ngan hang|vietcombank|vcb|techcombank|mb ?bank|bidv|agribank|vietinbank|acb|sacombank|vpbank|tpbank|momo|zalopay",
                    "Hiện ứng dụng chỉ chuyển được tới tài khoản VNB khác, chưa chuyển được sang ngân hàng khác."),
            new Topic("khong (chuyen|gui)( tien| khoan)? duoc|khong (chuyen|gui) (tien|khoan)|chuyen( tien| khoan)? (khong duoc|bi loi|loi|that bai)",
                    """
                    Không chuyển được tiền thường do một trong các lý do sau:
                    - Số dư không đủ.
                    - Đã vượt hạn mức chuyển tiền trong ngày.
                    - Tài khoản của bạn hoặc của người nhận không hoạt động.
                    - Sai số tài khoản nhận, hoặc số tiền dưới 1.000đ.
                    Bạn hỏi "Hạn mức còn lại" hoặc "Trạng thái tài khoản" để kiểm tra. Vẫn không được thì gọi\s""" + HOTLINE + "."),
            new Topic("bao lau|(khi nao|bao gio)( tien)? (nhan|toi|den|ve)|chua nhan( duoc)?|khong nhan duoc",
                    "Tiền chuyển giữa các tài khoản VNB đến ngay. Nếu chưa thấy, bạn hỏi \"Giao dịch gần đây\" hoặc xem mục Lịch sử giao dịch để kiểm tra."),
            new Topic("toi thieu",
                    "Số tiền chuyển tối thiểu mỗi lần là 1.000đ."),
            new Topic("han muc|toi da",
                    "Hạn mức là tổng số tiền tối đa một tài khoản được chuyển trong ngày. Bạn không tự đổi được hạn mức, muốn nâng thì gọi "
                            + HOTLINE + ". Để xem hạn mức của mình, bạn hỏi \"Hạn mức còn lại\"."),
            new Topic("(khoa|dong|mo|huy)( \\S+){0,2} tai khoan|tai khoan( \\S+){0,3} (khoa|dong)|mo khoa",
                    "Khoá, mở lại, đóng hoặc mở thêm tài khoản do ngân hàng thực hiện, bạn không tự làm được trên ứng dụng. Bạn vui lòng gọi "
                            + HOTLINE + ". Lý do mỗi lần đổi trạng thái được ghi ở mục Hồ sơ, phần Lịch sử trạng thái tài khoản."),
            new Topic("(nap|nop|rut)( them)? tien|(nap|rut) (vao|ra|the nao)",
                    "Ứng dụng chưa có chức năng tự nạp hoặc rút tiền. Việc nạp tiền do ngân hàng thực hiện, bạn vui lòng gọi " + HOTLINE + "."),
            new Topic("(doi|sua|cap nhat|thay)( \\S+){0,3} (ten|email|sdt|so dien thoai|thong tin|ho so)|ho so",
                    "Bạn vào mục Hồ sơ, sửa họ tên, email hoặc số điện thoại ở phần Thông tin cá nhân rồi bấm Lưu thông tin."),
            new Topic("thong bao",
                    "Bạn xem thông báo ở mục Thông báo trên menu, hoặc bấm biểu tượng chuông ở góc trên bên phải."),
            new Topic("giao dich|lich su|sao ke|bien dong",
                    "Bạn xem ở mục Lịch sử giao dịch trên menu, lọc được theo tài khoản, loại, khoảng ngày và số tiền. Bạn cũng có thể hỏi mình, ví dụ \"Giao dịch gần đây\"."),
            new Topic("so du|so tai khoan",
                    "Bạn xem số dư và số tài khoản ở mục Tổng quan trên menu. Bạn cũng có thể hỏi mình \"Số dư của tôi\"."),
            new Topic("(chuyen|gui) (tien|khoan|the nao)",
                    """
                    Cách chuyển tiền:
                    1. Vào mục Chuyển tiền, nhập số tài khoản nhận (dạng VNB và 10 chữ số), bấm Kiểm tra người nhận.
                    2. Nhập số tiền và nội dung, bấm Tiếp tục.
                    3. Kiểm tra lại thông tin rồi bấm Xác nhận chuyển tiền.
                    Chỉ chuyển được tới tài khoản VNB khác, miễn phí và tiền đến ngay."""),
            new Topic("(xin )?chao( \\S+){0,3}|hi|hello|alo|(lam|giup) duoc gi|ban la ai|tro giup|help",
                    """
                    Xin chào, mình là trợ lý của VNB. Bạn có thể hỏi mình:
                    - Số dư, số tài khoản, trạng thái tài khoản
                    - Giao dịch gần đây, giao dịch theo ngày hoặc số tiền
                    - Tháng này đã chuyển bao nhiêu tiền
                    - Hạn mức còn lại hôm nay
                    - Cách chuyển tiền, đổi mật khẩu, cài thanh toán định kỳ"""),
            new Topic("cam on|thanks|thank you",
                    "Không có gì ạ. Bạn cần tra cứu hay hướng dẫn gì thêm cứ hỏi mình nhé."));

    private HelpAnswers() {
    }

    static Optional<String> find(String question) {
        String text = QuestionParser.normalize(question);
        return TOPICS.stream()
                .filter(t -> QuestionParser.contains(text, t.words()))
                .map(Topic::answer)
                .findFirst();
    }
}
