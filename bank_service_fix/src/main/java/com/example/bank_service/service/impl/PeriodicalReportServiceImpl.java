package com.example.bank_service.service.impl;

import com.example.bank_service.dto.report.CreatePeriodicalReportRequestDTO;
import com.example.bank_service.dto.report.PeriodicalReportResponseDTO;
import com.example.bank_service.entity.PeriodicalReport;
import com.example.bank_service.entity.Transaction;
import com.example.bank_service.exception.NotFoundException;
import com.example.bank_service.mapper.DtoMapper;
import com.example.bank_service.repository.PeriodicalReportRepository;
import com.example.bank_service.repository.TransactionRepository;
import com.example.bank_service.service.PeriodicalReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PeriodicalReportServiceImpl implements PeriodicalReportService {

    private final TransactionRepository transactionRepository;
    private final PeriodicalReportRepository reportRepository;

    @Override
    @Transactional
    public PeriodicalReportResponseDTO generateReport(CreatePeriodicalReportRequestDTO request) {
        // bỏ dòng nhận tiền từ chuyển khoản, nếu không mỗi lần chuyển bị tính 2 lần
        List<BigDecimal> amounts = transactionRepository
                .findByTransactionDateBetween(request.getStartAt(), request.getEndAt()).stream()
                .filter(t -> !t.isTransferIn())
                .map(Transaction::getAmount)
                .toList();

        BigDecimal total = amounts.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal average = amounts.isEmpty() ? BigDecimal.ZERO
                : total.divide(BigDecimal.valueOf(amounts.size()), 2, RoundingMode.HALF_UP);

        PeriodicalReport report = new PeriodicalReport();
        report.setNumberOfTransactions((long) amounts.size());
        report.setTotalAmount(total);
        report.setAverageAmount(average);
        report.setMaximumAmount(amounts.stream().max(Comparator.naturalOrder()).orElse(BigDecimal.ZERO));
        report.setMinimumAmount(amounts.stream().min(Comparator.naturalOrder()).orElse(BigDecimal.ZERO));
        report.setStartAt(request.getStartAt());
        report.setEndAt(request.getEndAt());
        report.setReportType(request.getReportType());
        return DtoMapper.report(reportRepository.save(report));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PeriodicalReportResponseDTO> getAllReports() {
        return reportRepository.findAll(Sort.by(Sort.Order.desc("timestamp"))).stream()
                .map(DtoMapper::report).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PeriodicalReportResponseDTO getReport(UUID publicId) {
        PeriodicalReport report = reportRepository.findByPublicId(publicId);
        if (report == null) throw new NotFoundException("Không tìm thấy báo cáo");
        return DtoMapper.report(report);
    }
}
