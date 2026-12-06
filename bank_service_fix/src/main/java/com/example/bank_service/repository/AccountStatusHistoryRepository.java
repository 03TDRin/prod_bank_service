package com.example.bank_service.repository;

import com.example.bank_service.entity.AccountStatusHistory;
import com.example.bank_service.enums.AccountStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AccountStatusHistoryRepository extends JpaRepository<AccountStatusHistory, Long> {

    List<AccountStatusHistory> findByAccount_AccountNumberOrderByChangedAtDesc(String accountNumber);

    @Query("SELECT h FROM AccountStatusHistory h JOIN h.account a JOIN a.customer c " +
            "WHERE (:customerId IS NULL OR c.id = :customerId) " +
            "AND (:accountNumber IS NULL OR a.accountNumber = :accountNumber) " +
            "AND (:status IS NULL OR h.status = :status) " +
            "AND (:start IS NULL OR h.changedAt >= :start) " +
            "AND (:end IS NULL OR h.changedAt <= :end) " +
            "ORDER BY h.changedAt DESC")
    List<AccountStatusHistory> search(@Param("customerId") Long customerId,
                                      @Param("accountNumber") String accountNumber,
                                      @Param("status") AccountStatus status,
                                      @Param("start") LocalDateTime start,
                                      @Param("end") LocalDateTime end);
}
