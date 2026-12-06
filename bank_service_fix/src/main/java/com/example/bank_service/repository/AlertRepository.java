package com.example.bank_service.repository;

import com.example.bank_service.entity.Alert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {

    List<Alert> findByAccount_AccountNumberOrderByCreateAtDesc(String accountNumber);

    Page<Alert> findByAccount_Customer_Id(Long customerId, Pageable pageable);

    long countByAccount_Customer_IdAndIsReadFalse(Long customerId);

    @Modifying
    @Query("UPDATE Alert al SET al.isRead = true WHERE al.isRead = false " +
            "AND al.account.id IN (SELECT ac.id FROM Account ac WHERE ac.customer.id = :customerId)")
    int markAllRead(@Param("customerId") Long customerId);
}
