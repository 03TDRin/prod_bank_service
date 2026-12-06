package com.example.bank_service.controller;

import com.example.bank_service.dto.ApiResponse;
import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.alert.AlertResponseDTO;
import com.example.bank_service.service.AlertService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/alerts")
@RequiredArgsConstructor
public class AlertController {

    private final AlertService alertService;

    @GetMapping
    @Operation(summary = "Thông báo của mọi tài khoản thuộc người đang đăng nhập")
    public ApiResponse<PageResponse<AlertResponseDTO>> getMyAlerts(@RequestParam(defaultValue = "0") int page,
                                                                   @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(alertService.getMyAlerts(page, size), "OK");
    }

    @GetMapping("/unread-count")
    @Operation(summary = "Số thông báo chưa đọc (cho chuông thông báo)")
    public ApiResponse<Map<String, Long>> unreadCount() {
        return ApiResponse.ok(Map.of("unread", alertService.countUnread()), "OK");
    }

    @GetMapping("/{accountNumber}")
    @Operation(summary = "Thông báo của 1 tài khoản")
    public ApiResponse<List<AlertResponseDTO>> getAlertsOfAccount(@PathVariable String accountNumber) {
        return ApiResponse.ok(alertService.getAlertsOfAccount(accountNumber), "OK");
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Đánh dấu 1 thông báo đã đọc")
    public ApiResponse<Void> markAsRead(@PathVariable Long id) {
        alertService.markAsRead(id);
        return ApiResponse.ok("Đã đánh dấu thông báo là đã đọc");
    }

    @PatchMapping("/read-all")
    @Operation(summary = "Đánh dấu tất cả thông báo đã đọc")
    public ApiResponse<Map<String, Integer>> markAllRead() {
        return ApiResponse.ok(Map.of("updated", alertService.markAllRead()), "Đã đánh dấu tất cả là đã đọc");
    }
}
