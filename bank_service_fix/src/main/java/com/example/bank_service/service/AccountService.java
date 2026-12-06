package com.example.bank_service.service;

import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.account.*;
import com.example.bank_service.dto.transaction.TransactionResponseDTO;
import java.math.BigDecimal;
import java.util.List;

public interface AccountService {

    AccountResponseDTO createAccount(AccountCreateDTO dto);

    AccountResponseDTO deposit(DepositRequestDTO dto);

    TransactionResponseDTO transfer(String fromAccount, String toAccount, BigDecimal amount, String description);

    List<AccountResponseDTO> getMyAccounts();

    AccountResponseDTO getAccount(String accountNumber);

    void updateStatus(String accountNumber, AccountUpdateStatusDTO dto);

    void updateLimit(String accountNumber, AccountUpdateLimitDTO dto);

    ReceiverDTO getReceiverInfo(String accountNumber);

    PageResponse<AccountUserSearchDTO> searchAccounts(AccountSearchDTO dto);
}
