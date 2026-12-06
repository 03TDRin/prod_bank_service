package com.example.bank_service.repository;

import com.example.bank_service.entity.PeriodicalPayment;
import com.example.bank_service.enums.PaymentPeriod;
import com.example.bank_service.enums.SubscriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface PeriodicalPaymentRepository extends JpaRepository<PeriodicalPayment, Long> {

    List<PeriodicalPayment> findByStatus(SubscriptionStatus status);

    List<PeriodicalPayment> findBySourceAccount_Customer_IdOrderByIdDesc(Long customerId);

    @Query("SELECT p FROM PeriodicalPayment p WHERE (:status IS NULL OR p.status = :status) " +
            "AND (:period IS NULL OR p.period = :period) " +
            "AND (:minAmount IS NULL OR p.amount >= :minAmount) " +
            "AND (:maxAmount IS NULL OR p.amount <= :maxAmount) ORDER BY p.id DESC")
    List<PeriodicalPayment> search(@Param("status") SubscriptionStatus status,
                                   @Param("period") PaymentPeriod period,
                                   @Param("minAmount") BigDecimal minAmount,
                                   @Param("maxAmount") BigDecimal maxAmount);
}
