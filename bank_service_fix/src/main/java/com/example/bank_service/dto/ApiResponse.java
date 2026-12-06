package com.example.bank_service.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

    private T data;
    private String resultCode;

    @JsonProperty("resultDesc")
    private String resultMessage;

    public ApiResponse(String resultCode, String resultMessage) {
        this.resultCode = resultCode;
        this.resultMessage = resultMessage;
    }

    public static <T> ApiResponse<T> ok(T data, String message) {
        return new ApiResponse<>(data, "200", message);
    }

    public static <T> ApiResponse<T> ok(String message) {
        return new ApiResponse<>(null, "200", message);
    }
}
