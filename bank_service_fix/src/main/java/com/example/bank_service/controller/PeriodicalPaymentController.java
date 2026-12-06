package com.example.bank_service.controller;

import com.example.bank_service.dto.ApiResponse;
import com.example.bank_service.dto.period.*;
import com.example.bank_service.enums.SubscriptionStatus;
import com.example.bank_service.scheduler.PeriodicalPaymentRunner;
import com.example.bank_service.service.PeriodicalPaymentService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/periodical-payments")
@RequiredArgsConstructor
public class PeriodicalPaymentController {

    private final PeriodicalPaymentService periodicalPaymentService;
    private final PeriodicalPaymentRunner runner;

    @PostMapping
    @Operation(summary = "Tạo lệnh thanh toán định kỳ từ tài khoản của mình")
    public ResponseEntity<ApiResponse<PeriodicalPaymentResponse>> create(@Valid @RequestBody PeriodicalPaymentRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(new ApiResponse<>(
                periodicalPaymentService.createPayment(request), "201", "Tạo lệnh thanh toán định kỳ thành công"));
    }

    @GetMapping("/my-payments")
    @Operation(summary = "Các lệnh thanh toán định kỳ của người đang đăng nhập")
    public ApiResponse<List<PeriodicalPaymentResponse>> getMyPayments() {
        return ApiResponse.ok(periodicalPaymentService.getMyPayments(), "OK");
    }

    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[Admin] Tìm lệnh thanh toán định kỳ")
    public ApiResponse<List<PeriodicalPaymentResponse>> search(@ParameterObject PeriodicalPaymentSearchDTO dto) {
        return ApiResponse.ok(periodicalPaymentService.searchPayments(dto), "OK");
    }

    @PutMapping("/{id}")
    @Operation(summary = "Sửa số tiền, chu kỳ, nội dung")
    public ApiResponse<PeriodicalPaymentResponse> update(@PathVariable Long id, @Valid @RequestBody PeriodicalPaymentUpdateDTO dto) {
        return ApiResponse.ok(periodicalPaymentService.updatePayment(id, dto), "Cập nhật lệnh thành công");
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Tạm dừng (INACTIVE) hoặc bật lại (ACTIVE)")
    public ApiResponse<PeriodicalPaymentResponse> updateStatus(@PathVariable Long id, @RequestParam SubscriptionStatus status) {
        return ApiResponse.ok(periodicalPaymentService.updateStatus(id, status), "Cập nhật trạng thái lệnh thành công");
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Huỷ lệnh thanh toán định kỳ")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        periodicalPaymentService.deletePayment(id);
        return ApiResponse.ok("Đã huỷ lệnh thanh toán định kỳ");
    }

    @PostMapping("/run-now")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[Admin] Chạy ngay các lệnh đến hạn (bình thường job tự chạy lúc 0h)")
    public ApiResponse<PeriodicalPaymentRunner.RunResult> runNow() {
        return ApiResponse.ok(runner.runDuePayments(LocalDate.now()), "Đã chạy các lệnh đến hạn");
    }
}
