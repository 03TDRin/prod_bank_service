
package com.example.bank_service.repository;

import com.example.bank_service.entity.PiggyBank;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PiggyBankRepository extends JpaRepository<PiggyBank, Long> {

    // Lay danh sach ong heo theo tai khoan, sap xep theo uu tien
    List<PiggyBank> findByAccount_IdOrderByPriorityAscCreatedAtAsc(Long accountId);

    // Tim mot ong heo thuoc tai khoan cu the
    Optional<PiggyBank> findByIdAndAccount_Id(Long id, Long accountId);

    // Kiem tra quyen so huu ong heo
    boolean existsByIdAndAccount_Id(Long id, Long accountId);

    // Khoa ong heo khi thuc hien nap/rut tien
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM PiggyBank p WHERE p.id = :id AND p.account.id = :accountId")
    Optional<PiggyBank> lockByIdAndAccountId(
            @Param("id") Long id,
            @Param("accountId") Long accountId
    );

    // Lay danh sach ong heo theo khach hang thong qua tai khoan
    List<PiggyBank> findByAccount_Customer_IdOrderByPriorityAscCreatedAtAsc(Long customerId);

    // Kiem tra ten ong heo da ton tai trong tai khoan
    boolean existsByAccount_IdAndNameIgnoreCase(Long accountId, String name);

    Optional<PiggyBank> findByIdAndAccount_Customer_Id(
            Long piggyBankId,
            Long customerId
    );
}
