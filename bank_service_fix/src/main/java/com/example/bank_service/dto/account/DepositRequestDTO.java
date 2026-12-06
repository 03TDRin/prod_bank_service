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
public class DepositRequestDTO {

    @NotBlank(message = "Vui lòng nhập số tài khoản")
    private String accountNumber;

    @NotNull(message = "Vui lòng nhập số tiền")
    @Positive(message = "Số tiền nạp phải lớn hơn 0")
    @Digits(integer = 15, fraction = 2, message = "Số tiền không hợp lệ")
    private BigDecimal amount;

    @Size(max = 255)
    private String description;
}
