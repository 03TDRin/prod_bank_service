package com.example.bank_service.dto.period;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.enums.PaymentPeriod;
import com.example.bank_service.enums.SubscriptionStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PeriodicalPaymentResponse {

    private Long id;
    private String sourceAccountNumber;
    private String targetAccountNumber;
    private String targetName;
    private BigDecimal amount;
    private PaymentPeriod period;
    private SubscriptionStatus status;
    private String description;
    private LocalDate lastProcessedDate;
    private LocalDate nextRunDate;
}
