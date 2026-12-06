package com.example.bank_service.service.impl;

import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.transaction.TransactionResponseDTO;
import com.example.bank_service.dto.transaction.TransactionSearchDTO;
import com.example.bank_service.dto.transaction.TransactionTransferDTO;
import com.example.bank_service.entity.Account;
import com.example.bank_service.entity.Transaction;
import com.example.bank_service.enums.AccountStatus;
import com.example.bank_service.enums.TransactionType;
import com.example.bank_service.exception.BusinessException;
import com.example.bank_service.exception.ForbiddenException;
import com.example.bank_service.exception.NotFoundException;
import com.example.bank_service.mapper.DtoMapper;
import com.example.bank_service.repository.AccountRepository;
import com.example.bank_service.repository.TransactionRepository;
import com.example.bank_service.security.CurrentUser;
import com.example.bank_service.service.AlertService;
import com.example.bank_service.service.TransactionService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import static com.example.bank_service.util.Money.vnd;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionServiceImpl implements TransactionService {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Order.desc("transactionDate"), Sort.Order.desc("id"));

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final AlertService alertService;
    private final CurrentUser currentUser;
    private final EntityManager entityManager;

    @Override
    @Transactional
    public TransactionResponseDTO transferMoney(TransactionTransferDTO dto) {
        String note = blankToNull(dto.getDescription());
        Transaction sent = doTransfer(dto.getFromAccountNumber().trim(), dto.getToAccountNumber().trim(),
                dto.getAmount(), note, true);
        return DtoMapper.transaction(sent);
    }

    @Override
    @Transactional
    public void systemTransfer(String sourceAccountNumber, String targetAccountNumber, BigDecimal amount, String description) {
        doTransfer(sourceAccountNumber, targetAccountNumber, amount, description, false);
    }

    private Transaction doTransfer(String fromNo, String toNo, BigDecimal amount, String note, boolean byUser) {
        if (amount == null || amount.signum() <= 0) {
            throw new BusinessException("Số tiền phải lớn hơn 0");
        }
        if (fromNo.equals(toNo)) {
            throw new BusinessException("Tài khoản nhận phải khác tài khoản gửi");
        }
        if (byUser && currentUser.isAdmin()) {
            throw new ForbiddenException("Tài khoản quản trị không thực hiện chuyển tiền");
        }

        // khoá theo thứ tự số TK để 2 giao dịch ngược chiều không deadlock
        boolean fromFirst = fromNo.compareTo(toNo) < 0;
        Account first = lock(fromFirst ? fromNo : toNo, fromFirst ? "gửi" : "nhận");
        Account second = lock(fromFirst ? toNo : fromNo, fromFirst ? "nhận" : "gửi");
        Account from = fromFirst ? first : second;
        Account to = fromFirst ? second : first;

        if (byUser) {
            currentUser.checkAccountOwnerStrict(from);
        }
        if (from.getStatus() != AccountStatus.ACTIVE) {
            throw new BusinessException("Tài khoản gửi đang ở trạng thái " + from.getStatus() + ", không thể chuyển tiền");
        }
        if (to.getStatus() != AccountStatus.ACTIVE) {
            throw new BusinessException("Tài khoản nhận không hoạt động");
        }
        if (from.getBalance().compareTo(amount) < 0) {
            throw new BusinessException("Số dư không đủ. Số dư hiện tại: " + vnd(from.getBalance()));
        }
        BigDecimal spent = spentToday(from);
        BigDecimal limit = from.getDailyLimitOrDefault();
        if (spent.add(amount).compareTo(limit) > 0) {
            throw new BusinessException("Vượt hạn mức chuyển tiền trong ngày. Hạn mức " + vnd(limit)
                    + ", đã chuyển " + vnd(spent) + ", còn được chuyển " + vnd(limit.subtract(spent).max(BigDecimal.ZERO)));
        }

        from.setBalance(from.getBalance().subtract(amount));
        to.setBalance(to.getBalance().add(amount));

        String outNote = note != null ? note : "Chuyển tiền tới " + to.getAccountNumber();
        String inNote = note != null ? note : "Nhận tiền từ " + from.getAccountNumber();
        Transaction sent = record(from, amount, TransactionType.TRANSFER, outNote, to.getAccountNumber(),
                String.format("TK %s: -%s. Chuyển tới %s. ND: %s. Số dư: %s",
                        from.getAccountNumber(), vnd(amount), to.getAccountNumber(), outNote, vnd(from.getBalance())));
        record(to, amount, TransactionType.DEPOSIT, inNote, from.getAccountNumber(),
                String.format("TK %s: +%s. Nhận từ %s. ND: %s. Số dư: %s",
                        to.getAccountNumber(), vnd(amount), from.getAccountNumber(), inNote, vnd(to.getBalance())));

        log.info("Chuyển tiền {} -> {}: {}", from.getAccountNumber(), to.getAccountNumber(), amount);
        return sent;
    }

    // refresh + khoá dòng để luôn lấy số dư mới nhất trong DB
    private Account lock(String accountNumber, String role) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new NotFoundException("Tài khoản " + role + " " + accountNumber + " không tồn tại"));
        entityManager.refresh(account, LockModeType.PESSIMISTIC_WRITE);
        return account;
    }

    @Override
    @Transactional
    public void recordTransaction(Account account, BigDecimal amount, TransactionType type,
                                  String description, String counterpartNumber, String alertMessage) {
        record(account, amount, type, description, counterpartNumber, alertMessage);
    }

    private Transaction record(Account account, BigDecimal amount, TransactionType type,
                               String description, String counterpartNumber, String alertMessage) {
        Transaction tx = new Transaction();
        tx.setAccount(account);
        tx.setAmount(amount);
        tx.setType(type);
        tx.setDescription(description);
        tx.setReceiverNumber(counterpartNumber);
        tx.setBalanceAfter(account.getBalance());
        tx.setTransactionDate(LocalDateTime.now());
        Transaction saved = transactionRepository.save(tx);
        alertService.sendNotification(account, alertMessage != null ? alertMessage : description);
        return saved;
    }

    @Override
    @Transactional(readOnly = true)
    public BigDecimal spentToday(Account account) {
        return transactionRepository.sumByTypeSince(account, TransactionType.TRANSFER, LocalDate.now().atStartOfDay());
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<TransactionResponseDTO> getHistory(String accountNumber, int page, int size) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new NotFoundException("Tài khoản không tồn tại"));
        currentUser.checkAccountOwner(account);
        return PageResponse.of(
                transactionRepository.findByAccount(account, PageResponse.request(page, size, NEWEST_FIRST)),
                DtoMapper::transaction);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<TransactionResponseDTO> searchTransactions(TransactionSearchDTO dto, int page, int size) {
        return PageResponse.of(transactionRepository.search(
                currentUser.customerIdScope(),
                blankToNull(dto.getAccountNumber()),
                dto.getType(),
                dto.getMinAmount(),
                dto.getMaxAmount(),
                dto.getFromDate(),
                dto.getToDate(),
                PageResponse.request(page, size, NEWEST_FIRST)), DtoMapper::transaction);
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
