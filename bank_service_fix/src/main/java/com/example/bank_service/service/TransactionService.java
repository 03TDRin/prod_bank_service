package com.example.bank_service.service;

import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.transaction.*;
import com.example.bank_service.entity.Account;
import com.example.bank_service.enums.TransactionType;
import java.math.BigDecimal;

public interface TransactionService {

    TransactionResponseDTO transferMoney(TransactionTransferDTO dto);

    void systemTransfer(String sourceAccountNumber, String targetAccountNumber, BigDecimal amount, String description);

    PageResponse<TransactionResponseDTO> getHistory(String accountNumber, int page, int size);

    PageResponse<TransactionResponseDTO> searchTransactions(TransactionSearchDTO dto, int page, int size);

    void recordTransaction(Account account, BigDecimal amount, TransactionType type,
                           String description, String counterpartNumber, String alertMessage);

    BigDecimal spentToday(Account account);
}
