
package com.example.bank_service.controller;

import com.example.bank_service.service.impl.GeminiService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/ai-test")
@RequiredArgsConstructor
public class GeminiTestController {

    private final GeminiService geminiService;

    @GetMapping
    public Map<String, String> testGemini() {

        String answer = geminiService.generateText(
                "Hãy giới thiệu ngắn gọn bằng tiếng Việt " +
                        "về trợ lý AI trong ứng dụng ngân hàng."
        );

        return Map.of("message", answer);
    }
}
