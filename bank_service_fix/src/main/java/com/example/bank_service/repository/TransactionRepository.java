package com.example.bank_service.repository;

import com.example.bank_service.entity.Account;
import com.example.bank_service.entity.Transaction;
import com.example.bank_service.enums.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Page<Transaction> findByAccount(Account account, Pageable pageable);

    List<Transaction> findByTransactionDateBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
            "WHERE t.account = :account AND t.type = :type AND t.transactionDate >= :from")
    BigDecimal sumByTypeSince(@Param("account") Account account,
                              @Param("type") TransactionType type,
                              @Param("from") LocalDateTime from);

    @Query("SELECT t FROM Transaction t JOIN t.account a " +
            "WHERE a.customer.id = :customerId " +
            "AND (:accountNumber IS NULL OR a.accountNumber = :accountNumber) " +
            "AND (:counterpart IS NULL OR t.receiverNumber = :counterpart) " +
            "AND (:type IS NULL OR t.type = :type) " +
            "AND (:minAmount IS NULL OR t.amount >= :minAmount) " +
            "AND (:maxAmount IS NULL OR t.amount <= :maxAmount) " +
            "AND (:fromDate IS NULL OR t.transactionDate >= :fromDate) " +
            "AND (:beforeDate IS NULL OR t.transactionDate < :beforeDate)")
    Page<Transaction> findOfCustomer(@Param("customerId") Long customerId,
                                     @Param("accountNumber") String accountNumber,
                                     @Param("counterpart") String counterpart,
                                     @Param("type") TransactionType type,
                                     @Param("minAmount") BigDecimal minAmount,
                                     @Param("maxAmount") BigDecimal maxAmount,
                                     @Param("fromDate") LocalDateTime fromDate,
                                     @Param("beforeDate") LocalDateTime beforeDate,
                                     Pageable pageable);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t JOIN t.account a " +
            "WHERE a.customer.id = :customerId AND t.type = :type " +
            "AND t.transactionDate >= :fromDate AND t.transactionDate < :beforeDate")
    BigDecimal sumOfCustomer(@Param("customerId") Long customerId,
                             @Param("type") TransactionType type,
                             @Param("fromDate") LocalDateTime fromDate,
                             @Param("beforeDate") LocalDateTime beforeDate);

    @Query(value = "SELECT t FROM Transaction t JOIN t.account a JOIN a.customer c " +
            "WHERE (:customerId IS NULL OR c.id = :customerId) " +
            "AND (:accountNumber IS NULL OR a.accountNumber = :accountNumber) " +
            "AND (:type IS NULL OR t.type = :type) " +
            "AND (:minAmount IS NULL OR t.amount >= :minAmount) " +
            "AND (:maxAmount IS NULL OR t.amount <= :maxAmount) " +
            "AND (:fromDate IS NULL OR t.transactionDate >= :fromDate) " +
            "AND (:toDate IS NULL OR t.transactionDate <= :toDate)",
            countQuery = "SELECT COUNT(t) FROM Transaction t JOIN t.account a JOIN a.customer c " +
                    "WHERE (:customerId IS NULL OR c.id = :customerId) " +
                    "AND (:accountNumber IS NULL OR a.accountNumber = :accountNumber) " +
                    "AND (:type IS NULL OR t.type = :type) " +
                    "AND (:minAmount IS NULL OR t.amount >= :minAmount) " +
                    "AND (:maxAmount IS NULL OR t.amount <= :maxAmount) " +
                    "AND (:fromDate IS NULL OR t.transactionDate >= :fromDate) " +
                    "AND (:toDate IS NULL OR t.transactionDate <= :toDate)")
    Page<Transaction> search(@Param("customerId") Long customerId,
                             @Param("accountNumber") String accountNumber,
                             @Param("type") TransactionType type,
                             @Param("minAmount") BigDecimal minAmount,
                             @Param("maxAmount") BigDecimal maxAmount,
                             @Param("fromDate") LocalDateTime fromDate,
                             @Param("toDate") LocalDateTime toDate,
                             Pageable pageable);
}
