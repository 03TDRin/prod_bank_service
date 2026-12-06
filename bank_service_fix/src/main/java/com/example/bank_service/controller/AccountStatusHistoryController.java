package com.example.bank_service.controller;

import com.example.bank_service.dto.ApiResponse;
import com.example.bank_service.dto.accountstatushistory.AccountStatusHistoryResponseDTO;
import com.example.bank_service.dto.accountstatushistory.AccountStatusHistorySearchDTO;
import com.example.bank_service.dto.accountstatushistory.AccountStatusHistoryUserSearchDTO;
import com.example.bank_service.service.AccountStatusHistoryService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/account-status-history")
@RequiredArgsConstructor
public class AccountStatusHistoryController {

    private final AccountStatusHistoryService service;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[Admin] Toàn bộ lịch sử trạng thái tài khoản")
    public ApiResponse<List<AccountStatusHistoryResponseDTO>> getAll() {
        return ApiResponse.ok(service.getAll(), "Get all account status history successfully");
    }

    @GetMapping("/{accountNumber}")
    @Operation(summary = "Lịch sử trạng thái của 1 tài khoản (khách hàng chỉ xem được của mình)")
    public ApiResponse<List<AccountStatusHistoryResponseDTO>> getByAccountNumber(@PathVariable String accountNumber) {
        return ApiResponse.ok(service.getByAccountNumber(accountNumber), "Get account status history successfully");
    }

    @PostMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[Admin] Tìm lịch sử, mọi điều kiện đều không bắt buộc")
    public ApiResponse<List<AccountStatusHistoryResponseDTO>> search(@RequestBody AccountStatusHistorySearchDTO request) {
        return ApiResponse.ok(service.search(request), "Search history successfully");
    }

    @PostMapping("/user-search")
    @Operation(summary = "Khách hàng tìm lịch sử trạng thái các tài khoản của mình")
    public ApiResponse<List<AccountStatusHistoryResponseDTO>> userSearch(@RequestBody AccountStatusHistoryUserSearchDTO request) {
        return ApiResponse.ok(service.userSearch(request), "User search history successfully");
    }
}
