package com.example.bank_service.dto.support;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/** Các tin nhắn gần nhất theo thứ tự thời gian, tin cuối cùng là câu hỏi mới của người dùng. */
public record ChatRequestDTO(
        @NotEmpty(message = "Chưa có nội dung câu hỏi")
        @Size(max = 11, message = "Gửi tối đa 11 tin nhắn gần nhất")
        List<@Valid @NotNull ChatMessage> messages) {

    public enum Sender { user, bot }

    public record ChatMessage(
            @NotNull(message = "Thiếu người gửi") Sender from,
            @NotBlank(message = "Nội dung không được để trống")
            @Size(max = 4000, message = "Nội dung quá dài") String text) {
    }
}