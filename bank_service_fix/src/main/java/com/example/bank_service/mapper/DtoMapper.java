package com.example.bank_service.mapper;

import com.example.bank_service.dto.account.AccountResponseDTO;
import com.example.bank_service.dto.account.AccountUserSearchDTO;
import com.example.bank_service.dto.accountstatushistory.AccountStatusHistoryResponseDTO;
import com.example.bank_service.dto.alert.AlertResponseDTO;
import com.example.bank_service.dto.customer.CustomerResponseDTO;
import com.example.bank_service.dto.customer.CustomersSummaryDTO;
import com.example.bank_service.dto.period.PeriodicalPaymentResponse;
import com.example.bank_service.dto.report.PeriodicalReportResponseDTO;
import com.example.bank_service.dto.transaction.TransactionResponseDTO;
import com.example.bank_service.entity.*;

import java.math.BigDecimal;

public final class DtoMapper {

    private DtoMapper() {
    }

    public static AccountResponseDTO account(Account a, BigDecimal spentToday) {
        return AccountResponseDTO.builder()
                .accountNumber(a.getAccountNumber())
                .balance(a.getBalance())
                .customerFullName(a.getCustomer().getFullName())
                .customerPublicId(a.getCustomer().getPublicId())
                .status(a.getStatus())
                .dailyLimit(a.getDailyLimitOrDefault())
                .spentToday(spentToday)
                .build();
    }

    public static AccountUserSearchDTO accountSearch(Account a) {
        Customer c = a.getCustomer();
        return AccountUserSearchDTO.builder()
                .accountNumber(a.getAccountNumber())
                .customerFullName(c.getFullName())
                .customerPublicId(c.getPublicId())
                .username(c.getUser() != null ? c.getUser().getUsername() : null)
                .email(c.getEmail())
                .phoneNumber(c.getPhoneNumber())
                .balance(a.getBalance())
                .dailyLimit(a.getDailyLimitOrDefault())
                .status(a.getStatus())
                .build();
    }

    public static TransactionResponseDTO transaction(Transaction t) {
        return TransactionResponseDTO.builder()
                .transactionId(t.getTransactionId())
                .type(t.getType())
                .direction(t.isIncoming() ? "IN" : "OUT")
                .accountNumber(t.getAccount().getAccountNumber())
                .receiverNumber(t.getReceiverNumber())
                .amount(t.getAmount())
                .balanceAfter(t.getBalanceAfter())
                .description(t.getDescription())
                .transactionDate(t.getTransactionDate())
                .build();
    }

    public static CustomerResponseDTO customer(Customer c) {
        return CustomerResponseDTO.builder()
                .publicId(c.getPublicId())
                .firstName(c.getFirstName())
                .lastName(c.getLastName())
                .fullName(c.getFullName())
                .email(c.getEmail())
                .phoneNumber(c.getPhoneNumber())
                .type(c.getType())
                .createdDate(c.getCreatedDate())
                .build();
    }

    public static CustomersSummaryDTO customerSummary(Customer c) {
        return CustomersSummaryDTO.builder()
                .publicId(c.getPublicId())
                .firstName(c.getFirstName())
                .lastName(c.getLastName())
                .fullName(c.getFullName())
                .email(c.getEmail())
                .phoneNumber(c.getPhoneNumber())
                .type(c.getType())
                .username(c.getUser() != null ? c.getUser().getUsername() : null)
                .createdDate(c.getCreatedDate())
                .build();
    }

    public static AccountStatusHistoryResponseDTO statusHistory(AccountStatusHistory h) {
        return AccountStatusHistoryResponseDTO.builder()
                .accountNumber(h.getAccount().getAccountNumber())
                .previousStatus(h.getPreviousStatus())
                .accountStatus(h.getStatus())
                .reason(h.getReason())
                .changedBy(h.getChangedBy())
                .dateTime(h.getChangedAt())
                .build();
    }

    public static AlertResponseDTO alert(Alert a) {
        return AlertResponseDTO.builder()
                .id(a.getId())
                .description(a.getMessage())
                .read(a.isRead())
                .timestamp(a.getCreateAt())
                .accountNumber(a.getAccount().getAccountNumber())
                .build();
    }

    public static PeriodicalPaymentResponse payment(PeriodicalPayment p) {
        return PeriodicalPaymentResponse.builder()
                .id(p.getId())
                .sourceAccountNumber(p.getSourceAccount().getAccountNumber())
                .targetAccountNumber(p.getTargetAccount().getAccountNumber())
                .targetName(p.getTargetAccount().getCustomer().getFullName())
                .amount(p.getAmount())
                .period(p.getPeriod())
                .status(p.getStatus())
                .description(p.getDescription())
                .lastProcessedDate(p.getLastProcessedDate())
                .nextRunDate(p.nextRunDate())
                .build();
    }

    public static PeriodicalReportResponseDTO report(PeriodicalReport r) {
        return PeriodicalReportResponseDTO.builder()
                .publicId(r.getPublicId())
                .reportType(r.getReportType())
                .numberOfTransactions(r.getNumberOfTransactions())
                .totalAmount(r.getTotalAmount())
                .averageAmount(r.getAverageAmount())
                .maximumAmount(r.getMaximumAmount())
                .minimumAmount(r.getMinimumAmount())
                .startAt(r.getStartAt())
                .endAt(r.getEndAt())
                .timestamp(r.getTimestamp())
                .build();
    }
}
