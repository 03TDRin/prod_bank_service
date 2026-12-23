
package com.example.bank_service.dto.piggybank;

import com.example.bank_service.enums.PiggyBankStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PiggyBankResponseDTO {

    private Long id;
    private String name;
    private String description;

    private BigDecimal targetAmount;
    private BigDecimal currentAmount;

    private Integer priority;
    private LocalDate deadline;

    private PiggyBankStatus status;

    private String accountNumber;

    private BigDecimal progressPercentage;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
