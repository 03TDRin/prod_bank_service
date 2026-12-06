package com.example.bank_service.dto.report;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.enums.ReportType;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PeriodicalReportResponseDTO {

    private UUID publicId;
    private ReportType reportType;
    private Long numberOfTransactions;
    private BigDecimal totalAmount;
    private BigDecimal averageAmount;
    private BigDecimal maximumAmount;
    private BigDecimal minimumAmount;
    private LocalDateTime startAt;
    private LocalDateTime endAt;
    private LocalDateTime timestamp;
}
