
package com.example.bank_service.dto.piggybank;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PiggyBankCreateRequestDTO {

    @NotBlank(message = "Vui lòng nhập tên heo đất")
    @Size(max = 100, message = "Tên heo đất không được vượt quá 100 ký tự")
    private String name;

    @Size(max = 500, message = "Mô tả không được vượt quá 500 ký tự")
    private String description;

    @NotNull(message = "Vui lòng nhập số tiền mục tiêu")
    @Positive(message = "Số tiền mục tiêu phải lớn hơn 0")
    @Digits(integer = 15, fraction = 2, message = "Số tiền mục tiêu không hợp lệ")
    private BigDecimal targetAmount;

    @NotNull(message = "Vui lòng chọn thứ tự ưu tiên")
    @Min(value = 1, message = "Độ ưu tiên phải từ 1 trở lên")
    private Integer priority;

    @NotNull(message = "Vui lòng chọn ngày hoàn thành")
    @Future(message = "Ngày hoàn thành phải ở tương lai")
    private LocalDate deadline;

    @NotBlank(message = "Vui lòng chọn tài khoản liên kết")
    private String accountNumber;
}
