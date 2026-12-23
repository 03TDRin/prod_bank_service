
package com.example.bank_service.dto.piggybank;

import com.example.bank_service.enums.PiggyBankTransactionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PiggyBankTransactionResponseDTO {

    private Long id;

    private Long piggyBankId;

    private String piggyBankName;

    private PiggyBankTransactionType transactionType;

    private BigDecimal amount;

    private BigDecimal balanceAfter;

    private String description;

    private LocalDateTime createdAt;
}
