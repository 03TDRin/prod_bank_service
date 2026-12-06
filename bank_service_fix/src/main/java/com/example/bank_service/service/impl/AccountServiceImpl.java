package com.example.bank_service.service.impl;

import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.account.*;
import com.example.bank_service.dto.transaction.TransactionResponseDTO;
import com.example.bank_service.dto.transaction.TransactionTransferDTO;
import com.example.bank_service.entity.Account;
import com.example.bank_service.entity.Customer;
import com.example.bank_service.enums.AccountStatus;
import com.example.bank_service.enums.TransactionType;
import com.example.bank_service.exception.BusinessException;
import com.example.bank_service.exception.NotFoundException;
import com.example.bank_service.mapper.DtoMapper;
import com.example.bank_service.repository.AccountRepository;
import com.example.bank_service.repository.CustomerRepository;
import com.example.bank_service.security.CurrentUser;
import com.example.bank_service.service.AccountService;
import com.example.bank_service.service.AccountStatusHistoryService;
import com.example.bank_service.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

import static com.example.bank_service.util.Money.vnd;

@Service
@RequiredArgsConstructor
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final CustomerRepository customerRepository;
    private final TransactionService transactionService;
    private final AccountStatusHistoryService statusHistoryService;
    private final CustomerOnboardingService onboardingService;
    private final CurrentUser currentUser;

    @Override
    @Transactional
    public AccountResponseDTO createAccount(AccountCreateDTO dto) {
        Customer customer = customerRepository.findByPublicId(dto.getCustomerPublicId())
                .orElseThrow(() -> new NotFoundException("Không tìm thấy khách hàng"));
        Account account = onboardingService.openAccount(customer, dto.getDailyLimit());
        BigDecimal initial = dto.getInitialBalance();
        if (initial != null && initial.signum() > 0) {
            account.setBalance(initial);
            transactionService.recordTransaction(account, initial, TransactionType.DEPOSIT, "Số dư khởi tạo tài khoản", null,
                    String.format("TK %s: +%s. Số dư khởi tạo tài khoản. Số dư: %s",
                            account.getAccountNumber(), vnd(initial), vnd(account.getBalance())));
        }
        return DtoMapper.account(account, BigDecimal.ZERO);
    }

    @Override
    @Transactional
    public AccountResponseDTO deposit(DepositRequestDTO dto) {
        Account account = accountRepository.lockByAccountNumber(dto.getAccountNumber().trim())
                .orElseThrow(() -> new NotFoundException("Tài khoản không tồn tại"));
        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BusinessException("Tài khoản không ở trạng thái hoạt động");
        }
        String note = dto.getDescription() == null || dto.getDescription().isBlank()
                ? "Nạp tiền vào tài khoản" : dto.getDescription().trim();
        account.setBalance(account.getBalance().add(dto.getAmount()));
        transactionService.recordTransaction(account, dto.getAmount(), TransactionType.DEPOSIT, note, null,
                String.format("TK %s: +%s. %s. Số dư: %s",
                        account.getAccountNumber(), vnd(dto.getAmount()), note, vnd(account.getBalance())));
        return DtoMapper.account(account, transactionService.spentToday(account));
    }

    @Override
    @Transactional
    public TransactionResponseDTO transfer(String fromAccount, String toAccount, BigDecimal amount, String description) {
        TransactionTransferDTO dto = new TransactionTransferDTO(fromAccount, toAccount, amount, description);
        return transactionService.transferMoney(dto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AccountResponseDTO> getMyAccounts() {
        if (currentUser.isAdmin()) return List.of();
        return accountRepository.findByCustomer_IdOrderByIdAsc(currentUser.customer().getId()).stream()
                .map(a -> DtoMapper.account(a, transactionService.spentToday(a)))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AccountResponseDTO getAccount(String accountNumber) {
        Account account = find(accountNumber);
        currentUser.checkAccountOwner(account);
        return DtoMapper.account(account, transactionService.spentToday(account));
    }

    @Override
    @Transactional
    public void updateStatus(String accountNumber, AccountUpdateStatusDTO dto) {
        Account account = accountRepository.lockByAccountNumber(accountNumber)
                .orElseThrow(() -> new NotFoundException("Tài khoản không tồn tại"));
        AccountStatus previous = account.getStatus();
        if (previous == dto.getStatus()) {
            throw new BusinessException("Tài khoản đang ở trạng thái " + previous);
        }
        if (previous == AccountStatus.CLOSED) {
            throw new BusinessException("Tài khoản đã đóng, không thể đổi trạng thái");
        }
        account.setStatus(dto.getStatus());
        statusHistoryService.logStatusChange(account, previous, dto.getStatus(), dto.getReason().trim());
    }

    @Override
    @Transactional
    public void updateLimit(String accountNumber, AccountUpdateLimitDTO dto) {
        Account account = find(accountNumber);
        account.setDailyLimit(dto.getDailyLimit());
    }

    @Override
    @Transactional(readOnly = true)
    public ReceiverDTO getReceiverInfo(String accountNumber) {
        Account account = find(accountNumber.trim());
        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BusinessException("Tài khoản nhận không hoạt động");
        }
        return ReceiverDTO.builder()
                .accountNumber(account.getAccountNumber())
                .fullName(account.getCustomer().getFullName())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AccountUserSearchDTO> searchAccounts(AccountSearchDTO dto) {
        return PageResponse.of(accountRepository.searchAccounts(
                blankToNull(dto.getAccountNumber()), blankToNull(dto.getKeyword()), dto.getStatus(),
                PageResponse.request(dto.getPage(), dto.getSize(), Sort.by(Sort.Order.desc("id")))),
                DtoMapper::accountSearch);
    }

    private Account find(String accountNumber) {
        return accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new NotFoundException("Tài khoản không tồn tại"));
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
