package com.example.bank_service.scheduler;

import com.example.bank_service.dto.report.CreatePeriodicalReportRequestDTO;
import com.example.bank_service.enums.ReportType;
import com.example.bank_service.service.PeriodicalReportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Slf4j
@Component
@RequiredArgsConstructor
public class PeriodicalReportScheduler {

    private final PeriodicalReportService reportService;

    @Scheduled(cron = "0 10 0 1 * *", zone = "Asia/Ho_Chi_Minh")
    public void generateMonthlyReport() {
        LocalDateTime startOfThisMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        CreatePeriodicalReportRequestDTO request = new CreatePeriodicalReportRequestDTO(
                startOfThisMonth.minusMonths(1), startOfThisMonth.minusNanos(1000), ReportType.MONTHLY);
        var report = reportService.generateReport(request);
        log.info("Đã tạo báo cáo tháng {} - {}: {} giao dịch", request.getStartAt(), request.getEndAt(),
                report.getNumberOfTransactions());
    }
}
