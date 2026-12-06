package com.example.bank_service.dto.report;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.enums.ReportType;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreatePeriodicalReportRequestDTO {

    @NotNull(message = "Start date không được để trống")
    private LocalDateTime startAt;

    @NotNull(message = "End date không được để trống")
    private LocalDateTime endAt;

    @NotNull(message = "Report type không được để trống")
    private ReportType reportType;

    @AssertTrue(message = "Ngày bắt đầu phải trước ngày kết thúc")
    @JsonIgnore
    public boolean isValidRange() {
        return startAt == null || endAt == null || startAt.isBefore(endAt);
    }
}
