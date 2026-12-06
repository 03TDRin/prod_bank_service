package com.example.bank_service.dto.account;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.enums.AccountStatus;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AccountUpdateStatusDTO {

    @NotNull(message = "Vui lòng chọn trạng thái")
    private AccountStatus status;

    @NotBlank(message = "Vui lòng nhập lý do")
    @Size(max = 500)
    private String reason;
}
