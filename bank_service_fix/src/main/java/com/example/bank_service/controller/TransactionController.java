package com.example.bank_service.controller;

import com.example.bank_service.dto.ApiResponse;
import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.transaction.TransactionResponseDTO;
import com.example.bank_service.dto.transaction.TransactionSearchDTO;
import com.example.bank_service.dto.transaction.TransactionTransferDTO;
import com.example.bank_service.service.TransactionService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping("/history/{accountNumber}")
    @Operation(summary = "Lịch sử giao dịch của 1 tài khoản, mới nhất trước")
    public ApiResponse<PageResponse<TransactionResponseDTO>> getHistory(@PathVariable String accountNumber,
                                                                        @RequestParam(defaultValue = "0") int page,
                                                                        @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(transactionService.getHistory(accountNumber, page, size), "OK");
    }

    @PostMapping("/transfer")
    @Operation(summary = "Chuyển khoản từ tài khoản của mình")
    public ApiResponse<TransactionResponseDTO> transfer(@Valid @RequestBody TransactionTransferDTO dto) {
        return ApiResponse.ok(transactionService.transferMoney(dto), "Giao dịch thành công");
    }

    @PostMapping("/search")
    @Operation(summary = "Tìm giao dịch. Khách hàng chỉ thấy giao dịch của mình, admin thấy toàn hệ thống")
    public ApiResponse<PageResponse<TransactionResponseDTO>> search(@RequestBody TransactionSearchDTO dto,
                                                                    @RequestParam(defaultValue = "0") int page,
                                                                    @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(transactionService.searchTransactions(dto, page, size), "OK");
    }
}
