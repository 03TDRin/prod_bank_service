package com.example.bank_service.controller;

import com.example.bank_service.dto.ApiResponse;
import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.account.*;
import com.example.bank_service.dto.transaction.TransactionResponseDTO;
import com.example.bank_service.service.AccountService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @PostMapping("/create")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[Admin] Mở thêm tài khoản cho khách hàng")
    public ResponseEntity<ApiResponse<AccountResponseDTO>> create(@Valid @RequestBody AccountCreateDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(accountService.createAccount(dto), "201", "Mở tài khoản thành công"));
    }

    @PostMapping("/deposit")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[Admin] Nạp tiền vào tài khoản")
    public ApiResponse<AccountResponseDTO> deposit(@Valid @RequestBody DepositRequestDTO dto) {
        return ApiResponse.ok(accountService.deposit(dto), "Nạp tiền thành công");
    }

    @PostMapping("/transfer")
    @Operation(summary = "Chuyển khoản (tham số trên URL)")
    public ApiResponse<TransactionResponseDTO> transfer(@RequestParam String from, @RequestParam String to,
                                                        @RequestParam BigDecimal amount,
                                                        @RequestParam(required = false) String description) {
        if (amount.compareTo(new BigDecimal("1000")) < 0) {
            throw new com.example.bank_service.exception.BusinessException("Giao dịch tối thiểu là 1.000đ");
        }
        return ApiResponse.ok(accountService.transfer(from, to, amount, description), "Giao dịch thành công");
    }

    @GetMapping("/receiver-info")
    @Operation(summary = "Xem tên người nhận trước khi chuyển tiền")
    public ApiResponse<ReceiverDTO> getReceiverInfo(@RequestParam String accountNumber) {
        return ApiResponse.ok(accountService.getReceiverInfo(accountNumber), "OK");
    }

    @GetMapping("/my-accounts")
    @Operation(summary = "Danh sách tài khoản của người đang đăng nhập")
    public ApiResponse<List<AccountResponseDTO>> getMyAccounts() {
        return ApiResponse.ok(accountService.getMyAccounts(), "OK");
    }

    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[Admin] Tra cứu tài khoản kèm thông tin khách hàng")
    public ApiResponse<PageResponse<AccountUserSearchDTO>> searchAccounts(@ParameterObject AccountSearchDTO dto) {
        return ApiResponse.ok(accountService.searchAccounts(dto), "OK");
    }

    @GetMapping("/{accountNumber}")
    @Operation(summary = "Chi tiết 1 tài khoản (khách hàng chỉ xem được của mình)")
    public ApiResponse<AccountResponseDTO> getAccount(@PathVariable String accountNumber) {
        return ApiResponse.ok(accountService.getAccount(accountNumber), "OK");
    }

    @PutMapping("/{accountNumber}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[Admin] Khoá/mở/đóng tài khoản, bắt buộc ghi lý do")
    public ApiResponse<Void> updateStatus(@PathVariable String accountNumber,
                                          @Valid @RequestBody AccountUpdateStatusDTO dto) {
        accountService.updateStatus(accountNumber, dto);
        return ApiResponse.ok("Cập nhật trạng thái thành công");
    }

    @PutMapping("/{accountNumber}/limit")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[Admin] Đổi hạn mức chuyển tiền trong ngày")
    public ApiResponse<Void> updateLimit(@PathVariable String accountNumber,
                                         @Valid @RequestBody AccountUpdateLimitDTO dto) {
        accountService.updateLimit(accountNumber, dto);
        return ApiResponse.ok("Cập nhật hạn mức thành công");
    }
}
