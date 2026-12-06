package com.example.bank_service.repository;

import com.example.bank_service.entity.Account;
import com.example.bank_service.enums.AccountStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<Account, Long> {

    Optional<Account> findByAccountNumber(String accountNumber);

    boolean existsByAccountNumber(String accountNumber);

    List<Account> findByCustomer_IdOrderByIdAsc(Long customerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM Account a WHERE a.accountNumber = :accountNumber")
    Optional<Account> lockByAccountNumber(@Param("accountNumber") String accountNumber);

    @Query(value = "SELECT a FROM Account a JOIN a.customer c LEFT JOIN c.user u " +
            "WHERE (:accountNumber IS NULL OR a.accountNumber LIKE CONCAT('%', :accountNumber, '%')) " +
            "AND (:status IS NULL OR a.status = :status) " +
            "AND (:keyword IS NULL OR u.username LIKE CONCAT('%', :keyword, '%') " +
            "     OR c.phoneNumber LIKE CONCAT('%', :keyword, '%') OR c.email LIKE CONCAT('%', :keyword, '%') " +
            "     OR c.firstName LIKE CONCAT('%', :keyword, '%') OR c.lastName LIKE CONCAT('%', :keyword, '%'))",
            countQuery = "SELECT COUNT(a) FROM Account a JOIN a.customer c LEFT JOIN c.user u " +
            "WHERE (:accountNumber IS NULL OR a.accountNumber LIKE CONCAT('%', :accountNumber, '%')) " +
            "AND (:status IS NULL OR a.status = :status) " +
            "AND (:keyword IS NULL OR u.username LIKE CONCAT('%', :keyword, '%') " +
            "     OR c.phoneNumber LIKE CONCAT('%', :keyword, '%') OR c.email LIKE CONCAT('%', :keyword, '%') " +
            "     OR c.firstName LIKE CONCAT('%', :keyword, '%') OR c.lastName LIKE CONCAT('%', :keyword, '%'))")
    Page<Account> searchAccounts(@Param("accountNumber") String accountNumber,
                                 @Param("keyword") String keyword,
                                 @Param("status") AccountStatus status,
                                 Pageable pageable);
}
