package com.example.bank_service.service.impl;

import com.example.bank_service.dto.accountstatushistory.AccountStatusHistoryResponseDTO;
import com.example.bank_service.dto.accountstatushistory.AccountStatusHistorySearchDTO;
import com.example.bank_service.dto.accountstatushistory.AccountStatusHistoryUserSearchDTO;
import com.example.bank_service.entity.Account;
import com.example.bank_service.entity.AccountStatusHistory;
import com.example.bank_service.enums.AccountStatus;
import com.example.bank_service.exception.NotFoundException;
import com.example.bank_service.mapper.DtoMapper;
import com.example.bank_service.repository.AccountRepository;
import com.example.bank_service.repository.AccountStatusHistoryRepository;
import com.example.bank_service.security.CurrentUser;
import com.example.bank_service.service.AccountStatusHistoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountStatusHistoryServiceImpl implements AccountStatusHistoryService {

    private final AccountStatusHistoryRepository repository;
    private final AccountRepository accountRepository;
    private final CurrentUser currentUser;

    @Override
    @Transactional
    public void logStatusChange(Account account, AccountStatus previousStatus, AccountStatus newStatus, String reason) {
        AccountStatusHistory history = new AccountStatusHistory();
        history.setAccount(account);
        history.setPreviousStatus(previousStatus);
        history.setStatus(newStatus);
        history.setReason(reason);
        history.setChangedBy(currentUser.usernameOrSystem());
        repository.save(history);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AccountStatusHistoryResponseDTO> getAll() {
        return map(repository.search(null, null, null, null, null));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AccountStatusHistoryResponseDTO> getByAccountNumber(String accountNumber) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new NotFoundException("Tài khoản không tồn tại"));
        currentUser.checkAccountOwner(account);
        return map(repository.findByAccount_AccountNumberOrderByChangedAtDesc(accountNumber));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AccountStatusHistoryResponseDTO> search(AccountStatusHistorySearchDTO request) {
        return map(repository.search(null, blankToNull(request.getAccountNumber()), request.getAccountStatus(),
                request.getStart(), request.getEnd()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AccountStatusHistoryResponseDTO> userSearch(AccountStatusHistoryUserSearchDTO request) {
        return map(repository.search(currentUser.customerIdScope(), blankToNull(request.getAccountNumber()),
                request.getStatus(), request.getStart(), request.getEnd()));
    }

    private List<AccountStatusHistoryResponseDTO> map(List<AccountStatusHistory> list) {
        return list.stream().map(DtoMapper::statusHistory).toList();
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
