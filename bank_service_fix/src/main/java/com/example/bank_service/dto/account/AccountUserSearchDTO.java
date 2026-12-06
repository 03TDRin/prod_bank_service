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
public class AccountUserSearchDTO {

    private String accountNumber;
    private String customerFullName;
    private String customerPublicId;
    private String username;
    private String email;
    private String phoneNumber;
    private BigDecimal balance;
    private BigDecimal dailyLimit;
    private AccountStatus status;
}
