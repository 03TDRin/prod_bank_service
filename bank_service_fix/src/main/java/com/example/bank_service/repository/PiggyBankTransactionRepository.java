
package com.example.bank_service.repository;

import com.example.bank_service.entity.PiggyBankTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PiggyBankTransactionRepository
        extends JpaRepository<PiggyBankTransaction, Long> {

    // Lay lich su giao dich cua mot ong heo
    List<PiggyBankTransaction> findByPiggyBank_IdOrderByCreatedAtDesc(Long piggyBankId);

    // Lay lich su giao dich co phan trang
    Page<PiggyBankTransaction> findByPiggyBank_IdOrderByCreatedAtDesc(
            Long piggyBankId,
            Pageable pageable
    );

    boolean existsByPiggyBank_Id(Long piggyBankId);
}
