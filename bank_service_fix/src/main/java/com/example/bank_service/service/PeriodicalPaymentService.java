package com.example.bank_service.service;

import com.example.bank_service.dto.period.*;
import com.example.bank_service.enums.SubscriptionStatus;
import java.time.LocalDate;
import java.util.List;

public interface PeriodicalPaymentService {

    PeriodicalPaymentResponse createPayment(PeriodicalPaymentRequestDTO request);

    List<PeriodicalPaymentResponse> getMyPayments();

    List<PeriodicalPaymentResponse> searchPayments(PeriodicalPaymentSearchDTO dto);

    PeriodicalPaymentResponse updatePayment(Long id, PeriodicalPaymentUpdateDTO dto);

    PeriodicalPaymentResponse updateStatus(Long id, SubscriptionStatus status);

    void deletePayment(Long id);

    List<Long> findDuePaymentIds(LocalDate today);

    boolean executeOne(Long id, LocalDate today);

    void notifyFailure(Long id, String reason);
}
