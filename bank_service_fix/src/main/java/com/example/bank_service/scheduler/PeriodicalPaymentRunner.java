package com.example.bank_service.scheduler;

import com.example.bank_service.service.PeriodicalPaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

// tách bean riêng để REQUIRES_NEW ở executeOne có tác dụng
@Slf4j
@Component
@RequiredArgsConstructor
public class PeriodicalPaymentRunner {

    private final PeriodicalPaymentService paymentService;

    public record RunResult(int due, int succeeded, int failed) {
    }

    @Scheduled(cron = "0 0 0 * * *", zone = "Asia/Ho_Chi_Minh")
    public void scheduled() {
        runDuePayments(LocalDate.now());
    }

    public RunResult runDuePayments(LocalDate today) {
        List<Long> ids = paymentService.findDuePaymentIds(today);
        int ok = 0, failed = 0;
        for (Long id : ids) {
            try {
                if (paymentService.executeOne(id, today)) ok++;
            } catch (Exception e) {
                failed++;
                log.warn("Thanh toán định kỳ #{} thất bại: {}", id, e.getMessage());
                try {
                    paymentService.notifyFailure(id, e.getMessage());
                } catch (Exception notifyError) {
                    log.error("Không gửi được thông báo lỗi cho lệnh #{}", id, notifyError);
                }
            }
        }
        log.info("Thanh toán định kỳ ngày {}: {} lệnh đến hạn, {} thành công, {} thất bại", today, ids.size(), ok, failed);
        return new RunResult(ids.size(), ok, failed);
    }
}
