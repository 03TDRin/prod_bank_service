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
public class AccountCreateDTO {

    @NotBlank(message = "Vui lòng chọn khách hàng")
    private String customerPublicId;

    @PositiveOrZero(message = "Số dư ban đầu không được âm")
    private BigDecimal initialBalance;

    @PositiveOrZero(message = "Hạn mức không được âm")
    private BigDecimal dailyLimit;
}
