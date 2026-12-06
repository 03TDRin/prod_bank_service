package com.example.bank_service.dto.account;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AccountUpdateLimitDTO {

    @NotNull(message = "Vui lòng nhập hạn mức")
    @PositiveOrZero(message = "Hạn mức không được âm")
    @Digits(integer = 15, fraction = 2, message = "Hạn mức không hợp lệ")
    private BigDecimal dailyLimit;
}
