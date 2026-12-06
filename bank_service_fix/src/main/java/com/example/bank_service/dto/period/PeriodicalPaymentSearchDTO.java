package com.example.bank_service.dto.period;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.enums.PaymentPeriod;
import com.example.bank_service.enums.SubscriptionStatus;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PeriodicalPaymentSearchDTO {

    private BigDecimal minAmount;
    private BigDecimal maxAmount;
    private PaymentPeriod period;
    private SubscriptionStatus status;
}
