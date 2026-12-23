package com.example.bank_service.controller;

import com.example.bank_service.dto.ApiResponse;
import com.example.bank_service.dto.support.ChatRequestDTO;
import com.example.bank_service.dto.support.ChatResponseDTO;
import com.example.bank_service.service.impl.SupportChatService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/support")
@RequiredArgsConstructor
public class SupportController {

    private final SupportChatService supportChatService;

    @PostMapping("/chat")
    @Operation(summary = "Hỏi trợ lý AI (tra cứu tài khoản, giao dịch, hạn mức của người đang đăng nhập và hướng dẫn sử dụng)")
    public ApiResponse<ChatResponseDTO> chat(@Valid @RequestBody ChatRequestDTO request) {
        return ApiResponse.ok(supportChatService.chat(request), "OK");
    }
}