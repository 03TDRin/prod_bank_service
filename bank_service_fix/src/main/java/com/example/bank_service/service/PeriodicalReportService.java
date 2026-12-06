package com.example.bank_service.service;

import com.example.bank_service.dto.report.*;
import java.util.List;
import java.util.UUID;

public interface PeriodicalReportService {

    PeriodicalReportResponseDTO generateReport(CreatePeriodicalReportRequestDTO request);

    List<PeriodicalReportResponseDTO> getAllReports();

    PeriodicalReportResponseDTO getReport(UUID publicId);
}
