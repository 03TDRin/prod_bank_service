package com.example.bank_service.dto.transaction;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TransactionTransferDTO {

    @NotBlank(message = "Số tài khoản gửi không được để trống")
    private String fromAccountNumber;

    @NotBlank(message = "Số tài khoản nhận không được để trống")
    private String toAccountNumber;

    @NotNull(message = "Số tiền không được để trống")
    @DecimalMin(value = "1000", message = "Giao dịch tối thiểu là 1.000đ")
    @Digits(integer = 15, fraction = 2, message = "Số tiền không hợp lệ")
    private BigDecimal amount;

    @Size(max = 255, message = "Nội dung tối đa 255 ký tự")
    private String description;
}
