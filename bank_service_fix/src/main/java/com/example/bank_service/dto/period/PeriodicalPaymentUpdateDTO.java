package com.example.bank_service.dto.period;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.enums.PaymentPeriod;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PeriodicalPaymentUpdateDTO {

    @DecimalMin(value = "1000", message = "Số tiền tối thiểu là 1.000đ")
    @Digits(integer = 15, fraction = 2, message = "Số tiền không hợp lệ")
    private BigDecimal amount;

    private PaymentPeriod period;

    @Size(max = 255)
    private String description;
}
