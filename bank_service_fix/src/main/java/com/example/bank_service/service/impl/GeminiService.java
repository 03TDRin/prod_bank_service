 package com.example.bank_service.service.impl;


import com.fasterxml.jackson.databind.JsonNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class GeminiService {

    private final RestClient restClient;

    @Value("${app.gemini.api-key:}")
    private String apiKey;

    @Value("${app.gemini.model:gemini-2.5-flash}")
    private String model;

    public GeminiService(RestClient.Builder builder) {
        this.restClient = builder
                .baseUrl("https://generativelanguage.googleapis.com")
                .build();
    }

    /**
     * Gửi prompt đến Gemini và nhận nội dung trả lời.
     */
    public String generateText(String prompt) {

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "Chưa cấu hình GEMINI_API_KEY"
            );
        }

        if (prompt == null || prompt.isBlank()) {
            throw new IllegalArgumentException(
                    "Nội dung prompt không được để trống"
            );
        }

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of(
                                "parts", List.of(
                                        Map.of("text", prompt)
                                )
                        )
                )
        );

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

            JsonNode textNode = response
                    .path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text");

            if (textNode.isMissingNode() || textNode.isNull()) {
                throw new IllegalStateException(
                        "Không tìm thấy nội dung trả lời từ Gemini"
                );
            }

            return textNode.asText();

        } catch (RestClientResponseException e) {
            log.error("Gemini API trả về HTTP status: {}",
                    e.getStatusCode());

            throw new IllegalStateException(
                    "Không thể xử lý yêu cầu với Gemini API"
            );

        } catch (RestClientException e) {
            log.error("Không thể kết nối Gemini API", e);

            throw new IllegalStateException(
                    "Không thể kết nối đến Gemini. Vui lòng thử lại."
            );
        }
    }
}