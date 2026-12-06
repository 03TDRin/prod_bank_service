package com.example.bank_service.service;

import com.example.bank_service.dto.accountstatushistory.*;
import com.example.bank_service.entity.Account;
import com.example.bank_service.enums.AccountStatus;
import java.util.List;

public interface AccountStatusHistoryService {

    void logStatusChange(Account account, AccountStatus previousStatus, AccountStatus newStatus, String reason);

    List<AccountStatusHistoryResponseDTO> getAll();

    List<AccountStatusHistoryResponseDTO> getByAccountNumber(String accountNumber);

    List<AccountStatusHistoryResponseDTO> search(AccountStatusHistorySearchDTO request);

    List<AccountStatusHistoryResponseDTO> userSearch(AccountStatusHistoryUserSearchDTO request);
}
