package com.example.bank_service.dto.support;

/** source: DATA là hàm viết sẵn lấy từ database, GUIDE là câu hướng dẫn viết sẵn, AI là Gemini trả lời. */
public record ChatResponseDTO(String answer, Source source) {

    public enum Source { DATA, GUIDE, AI }
}
