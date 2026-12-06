package com.example.bank_service.dto.account;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.enums.AccountStatus;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AccountResponseDTO {

    private String accountNumber;
    private BigDecimal balance;
    private String customerFullName;
    private String customerPublicId;
    private AccountStatus status;
    private BigDecimal dailyLimit;
    private BigDecimal spentToday;
}
