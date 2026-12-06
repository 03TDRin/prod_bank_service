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
public class PeriodicalPaymentRequestDTO {

    @NotBlank(message = "Vui lòng chọn tài khoản nguồn")
    private String sourceAccountNumber;

    @NotBlank(message = "Vui lòng nhập tài khoản nhận")
    private String targetAccountNumber;

    @NotNull(message = "Vui lòng nhập số tiền")
    @DecimalMin(value = "1000", message = "Số tiền tối thiểu là 1.000đ")
    @Digits(integer = 15, fraction = 2, message = "Số tiền không hợp lệ")
    private BigDecimal amount;

    @NotNull(message = "Vui lòng chọn chu kỳ")
    private PaymentPeriod period;

    @Size(max = 255)
    private String description;
}
