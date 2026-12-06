package com.example.bank_service.dto.accountstatushistory;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.enums.AccountStatus;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AccountStatusHistoryResponseDTO {

    private String accountNumber;
    private AccountStatus previousStatus;
    private AccountStatus accountStatus;
    private String reason;
    private String changedBy;
    private LocalDateTime dateTime;
}
