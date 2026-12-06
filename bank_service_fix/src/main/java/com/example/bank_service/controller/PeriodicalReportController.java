package com.example.bank_service.controller;

import com.example.bank_service.dto.ApiResponse;
import com.example.bank_service.dto.report.CreatePeriodicalReportRequestDTO;
import com.example.bank_service.dto.report.PeriodicalReportResponseDTO;
import com.example.bank_service.service.PeriodicalReportService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class PeriodicalReportController {

    private final PeriodicalReportService service;

    @PostMapping("/generate")
    @Operation(summary = "[Admin] Tạo báo cáo theo khoảng thời gian")
    public ApiResponse<PeriodicalReportResponseDTO> generateReport(@Valid @RequestBody CreatePeriodicalReportRequestDTO request) {
        return ApiResponse.ok(service.generateReport(request), "Generate report successfully");
    }

    @GetMapping
    @Operation(summary = "[Admin] Danh sách báo cáo, mới nhất trước")
    public ApiResponse<List<PeriodicalReportResponseDTO>> getAllReports() {
        return ApiResponse.ok(service.getAllReports(), "Get all reports successfully");
    }

    @GetMapping("/{publicId}")
    @Operation(summary = "[Admin] Chi tiết 1 báo cáo")
    public ApiResponse<PeriodicalReportResponseDTO> getReport(@PathVariable UUID publicId) {
        return ApiResponse.ok(service.getReport(publicId), "OK");
    }
}
