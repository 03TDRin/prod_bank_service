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
public class AccountStatusHistoryUserSearchDTO {

    private String accountNumber;
    private AccountStatus status;
    private LocalDateTime start;
    private LocalDateTime end;
}
