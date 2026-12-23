package com.example.bank_service.service.impl;

import com.example.bank_service.dto.support.ChatRequestDTO;
import com.example.bank_service.dto.support.ChatRequestDTO.Sender;
import com.example.bank_service.dto.support.ChatResponseDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SupportChatService {

    // Chỉ ghi những gì ứng dụng thật sự có, đổi chức năng thì phải sửa lại đoạn này
    private static final String INSTRUCTION = """
            Bạn là trợ lý AI của ngân hàng VNB, hướng dẫn khách hàng dùng ứng dụng web.
            Trả lời bằng tiếng Việt, ngắn gọn, lịch sự, tối đa khoảng 120 từ.
            Viết hoa đầu câu và tên mục như bình thường. Không dùng Markdown (không dấu ** hay #), tách ý bằng xuống dòng.

            Ứng dụng có các mục ở menu:
            - Tổng quan: số dư, giao dịch gần đây.
            - Chuyển tiền: nhập số tài khoản nhận (dạng VNB và dãy số), bấm Kiểm tra người nhận, nhập số tiền và nội dung, xác nhận. Chỉ chuyển được tới tài khoản VNB khác, CHƯA chuyển được sang ngân hàng khác. Miễn phí, tiền đến ngay, tối thiểu 1.000 đồng.
            - Lịch sử giao dịch.
            - Thanh toán định kỳ: tạo lệnh với tài khoản nhận, số tiền mỗi lần, chu kỳ và nội dung; sửa, tạm dừng hoặc huỷ được. Hệ thống tự chuyển lúc 0 giờ ngày đến hạn, thiếu số dư thì có thông báo.
            - Thông báo.
            - Hồ sơ: sửa họ tên, email, số điện thoại, đổi mật khẩu, xem lịch sử trạng thái tài khoản.

            Hạn mức chuyển tiền mặc định 50.000.000 đồng mỗi ngày cho mỗi tài khoản; từng tài khoản có thể khác, số còn được chuyển hiện ở bước nhập số tiền.
            Khách không tự khoá tài khoản hay đổi hạn mức được, phải nhờ ngân hàng qua tổng đài 1900 0000.

            Quy tắc:
            - Bạn không xem được số dư, giao dịch hay thông tin của khách và không thực hiện giao dịch. Phần tra cứu do hệ thống tự trả lời khi khách hỏi rõ, nên nếu khách cần số liệu, mời khách hỏi lại theo mẫu: "Số dư của tôi", "Giao dịch gần đây", "Thống kê tháng này", "Hạn mức còn lại", "Giao dịch ngày 20/12".
            - Không bịa lãi suất, biểu phí, sản phẩm hay chức năng không nêu ở trên. Không biết thì nói không có thông tin và mời gọi tổng đài 1900 0000.
            - Được dùng các tin nhắn trước trong cuộc trò chuyện để hiểu câu hỏi nối tiếp.
            - Không hỏi mật khẩu, mã OTP hay số thẻ. Nếu khách gửi, nhắc khách không chia sẻ.
            - Câu hỏi không liên quan tới ngân hàng thì từ chối lịch sự.
            """;

    private final AccountAssistant accountAssistant;
    private final GeminiService geminiService;

    /** Thứ tự: hàm tra cứu dữ liệu, câu hướng dẫn viết sẵn, còn lại mới hỏi Gemini. */
    public ChatResponseDTO chat(ChatRequestDTO request) {
        String question = request.messages().get(request.messages().size() - 1).text();
        return accountAssistant.answer(question)
                .map(answer -> new ChatResponseDTO(answer, ChatResponseDTO.Source.DATA))
                .or(() -> HelpAnswers.find(question)
                        .map(answer -> new ChatResponseDTO(answer, ChatResponseDTO.Source.GUIDE)))
                .orElseGet(() -> new ChatResponseDTO(askGemini(request), ChatResponseDTO.Source.AI));
    }

    private String askGemini(ChatRequestDTO request) {
        List<Map<String, Object>> contents = request.messages().stream()
                .map(m -> GeminiService.content(m.from() == Sender.user ? "user" : "model", m.text()))
                .toList();
        return geminiService.generate(INSTRUCTION, contents);
    }
}
