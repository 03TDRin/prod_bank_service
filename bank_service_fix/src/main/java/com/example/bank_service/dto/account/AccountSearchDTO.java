package com.example.bank_service.dto.account;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.enums.AccountStatus;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AccountSearchDTO {

    private String accountNumber;
    private String keyword;
    private AccountStatus status;
    private int page = 0;
    private int size = 20;
}
