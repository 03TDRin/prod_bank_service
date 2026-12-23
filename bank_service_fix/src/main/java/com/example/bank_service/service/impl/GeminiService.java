package com.example.bank_service.service.impl;


import com.example.bank_service.exception.AppException;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class GeminiService {

    private static final int MAX_ATTEMPTS = 3;

    private final RestClient restClient;

    @Value("${app.gemini.api-key:}")
    private String apiKey;

    @Value("${app.gemini.model:gemini-3.5-flash-lite}")
    private String model;

    public GeminiService(RestClient.Builder builder) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5_000);
        factory.setReadTimeout(30_000);
        this.restClient = builder
                .requestFactory(factory)
                .baseUrl("https://generativelanguage.googleapis.com")
                .build();
    }

    public static Map<String, Object> content(String role, String text) {
        return Map.of("role", role, "parts", List.of(Map.of("text", text)));
    }

    public String generateText(String prompt) {

        if (prompt == null || prompt.isBlank()) {
            throw new IllegalArgumentException(
                    "Nội dung prompt không được để trống"
            );
        }

        return generate(null, List.of(content("user", prompt)));
    }

    /**
     * @param instruction vai trò và quy tắc cho AI, có thể null
     * @param contents    các tin nhắn theo thứ tự, tạo bằng {@link #content}
     */
    public String generate(String instruction, List<Map<String, Object>> contents) {

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "Chưa cấu hình GEMINI_API_KEY"
            );
        }

        Map<String, Object> requestBody = new LinkedHashMap<>();
        if (instruction != null) {
            requestBody.put("systemInstruction", Map.of("parts", List.of(Map.of("text", instruction))));
        }
        requestBody.put("contents", contents);

        // Gemini hay báo 503 khi quá tải, chờ một chút rồi gọi lại
        for (int attempt = 1; ; attempt++) {
            try {
                return call(requestBody);
            } catch (AppException e) {
                if (e.getStatus() != HttpStatus.SERVICE_UNAVAILABLE || attempt == MAX_ATTEMPTS) {
                    throw e;
                }
                try {
                    Thread.sleep(1_000L * attempt);
                } catch (InterruptedException interrupted) {
                    Thread.currentThread().interrupt();
                    throw e;
                }
            }
        }
    }

    private String call(Map<String, Object> requestBody) {

        try {
            JsonNode response = restClient.post()
                    .uri(uriBuilder -> uriBuilder
                            .path("/v1beta/models/{model}:generateContent")
                            .queryParam("key", apiKey)
                            .build(model))
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null) {
                throw new IllegalStateException(
                        "Gemini không trả về dữ liệu"
                );
            }

            // Gemini có thể chia câu trả lời thành nhiều part, phải nối lại mới đủ nội dung
            StringBuilder answer = new StringBuilder();
            for (JsonNode part : response
                    .path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")) {
                answer.append(part.path("text").asText(""));
            }

            if (answer.isEmpty()) {
                throw new IllegalStateException(
                        "Không tìm thấy nội dung trả lời từ Gemini"
                );
            }

            return answer.toString();

        } catch (RestClientResponseException e) {
            log.error("Gemini API trả về HTTP status: {}",
                    e.getStatusCode());

            int status = e.getStatusCode().value();
            if (status == 503) {
                throw new AppException(HttpStatus.SERVICE_UNAVAILABLE, "Trợ lý AI đang bận, vui lòng thử lại sau ít phút");
            }
            if (status == 429) {
                throw new AppException(HttpStatus.TOO_MANY_REQUESTS, "Trợ lý AI đã hết lượt trả lời, vui lòng thử lại sau");
            }

            throw new IllegalStateException(
                    "Không thể xử lý yêu cầu với Gemini API"
            );

        } catch (RestClientException e) {
            log.error("Không thể kết nối Gemini API", e);

            throw new AppException(HttpStatus.GATEWAY_TIMEOUT, "Không kết nối được trợ lý AI, vui lòng thử lại");
        }
    }
}