package com.example.bank_service.dto.accountstatushistory;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.enums.AccountStatus;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AccountStatusHistorySearchDTO {

    private String accountNumber;
    private AccountStatus accountStatus;
    private LocalDateTime start;
    private LocalDateTime end;
}
