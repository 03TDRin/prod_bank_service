package com.example.bank_service.dto.customer;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.enums.CustomerType;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CustomerCreateDTO {

    @NotBlank(message = "Vui lòng nhập tên đăng nhập")
    @Size(min = 4, max = 50, message = "Tên đăng nhập dài 4-50 ký tự")
    @Pattern(regexp = "^[a-zA-Z0-9._]+$", message = "Tên đăng nhập chỉ gồm chữ không dấu, số, dấu chấm, gạch dưới")
    private String username;

    @NotBlank(message = "Vui lòng nhập mật khẩu")
    @Size(min = 6, max = 100, message = "Mật khẩu tối thiểu 6 ký tự")
    private String password;

    @NotBlank(message = "Vui lòng nhập họ và tên đệm")
    @Size(max = 100)
    private String lastName;

    @NotBlank(message = "Vui lòng nhập tên")
    @Size(max = 50)
    private String firstName;

    @NotBlank(message = "Vui lòng nhập email")
    @Email(message = "Email không hợp lệ")
    private String email;

    @NotBlank(message = "Vui lòng nhập số điện thoại")
    @Pattern(regexp = "^0\\d{9}$", message = "Số điện thoại gồm 10 số, bắt đầu bằng 0")
    private String phoneNumber;

    @NotNull(message = "Vui lòng chọn loại khách hàng")
    private CustomerType type;

    @PositiveOrZero(message = "Số dư ban đầu không được âm")
    private BigDecimal initialBalance;
}
