
package com.example.bank_service.service.impl;

import com.example.bank_service.dto.piggybank.PiggyBankCreateRequestDTO;
import com.example.bank_service.dto.piggybank.PiggyBankMoneyRequestDTO;
import com.example.bank_service.dto.piggybank.PiggyBankResponseDTO;
import com.example.bank_service.dto.piggybank.PiggyBankTransactionResponseDTO;
import com.example.bank_service.entity.Account;
import com.example.bank_service.entity.PiggyBank;
import com.example.bank_service.entity.PiggyBankTransaction;
import com.example.bank_service.enums.AccountStatus;
import com.example.bank_service.enums.PiggyBankStatus;
import com.example.bank_service.enums.PiggyBankTransactionType;
import com.example.bank_service.exception.BusinessException;
import com.example.bank_service.exception.NotFoundException;
import com.example.bank_service.repository.AccountRepository;
import com.example.bank_service.repository.PiggyBankRepository;
import com.example.bank_service.repository.PiggyBankTransactionRepository;
import com.example.bank_service.security.CurrentUser;
import com.example.bank_service.service.AlertService;
import com.example.bank_service.service.PiggyBankService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PiggyBankServiceImpl implements PiggyBankService {

    private final PiggyBankRepository piggyBankRepository;
    private final PiggyBankTransactionRepository piggyBankTransactionRepository;
    private final AccountRepository accountRepository;
    private final CurrentUser currentUser;
    private final AlertService alertService;

    // ==================== TẠO HEO ĐẤT ====================

    @Override
    @Transactional
    public PiggyBankResponseDTO createPiggyBank(PiggyBankCreateRequestDTO dto) {

        Account account = accountRepository
                .lockByAccountNumber(dto.getAccountNumber().trim())
                .orElseThrow(() -> new NotFoundException("Tài khoản không tồn tại"));

        currentUser.checkAccountOwnerStrict(account);

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BusinessException("Tài khoản chưa được kích hoạt hoặc đang bị khóa");
        }

        if (piggyBankRepository.existsByAccount_IdAndNameIgnoreCase(
                account.getId(), dto.getName().trim())) {
            throw new BusinessException("Tên heo đất đã tồn tại trong tài khoản này");
        }

        PiggyBank piggyBank = new PiggyBank();
        piggyBank.setName(dto.getName().trim());
        piggyBank.setDescription(dto.getDescription());
        piggyBank.setTargetAmount(dto.getTargetAmount());
        piggyBank.setCurrentAmount(BigDecimal.ZERO);
        piggyBank.setPriority(dto.getPriority());
        piggyBank.setDeadline(dto.getDeadline());
        piggyBank.setStatus(PiggyBankStatus.ACTIVE);
        piggyBank.setAccount(account);

        PiggyBank saved = piggyBankRepository.save(piggyBank);

        return toResponse(saved);
    }

    // ==================== DANH SÁCH HEO ĐẤT ====================

    @Override
    @Transactional(readOnly = true)
    public List<PiggyBankResponseDTO> getMyPiggyBanks() {

        Long customerId = currentUser.customer().getId();

        return piggyBankRepository
                .findByAccount_Customer_IdOrderByPriorityAscCreatedAtAsc(customerId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // ==================== CHI TIẾT HEO ĐẤT ====================

    @Override
    @Transactional(readOnly = true)
    public PiggyBankResponseDTO getPiggyBankDetail(Long piggyBankId) {

        PiggyBank piggyBank = findOwnedPiggyBank(piggyBankId);

        return toResponse(piggyBank);
    }

    // ==================== NẠP TIỀN ====================

    @Override
    @Transactional
    public PiggyBankResponseDTO deposit(
            Long piggyBankId,
            PiggyBankMoneyRequestDTO dto) {

        validateAmount(dto.getAmount());

        PiggyBank piggyBank = findOwnedPiggyBank(piggyBankId);

        // Khóa tài khoản ngân hàng trước khi thay đổi số dư
        Account account = accountRepository
                .lockByAccountNumber(piggyBank.getAccount().getAccountNumber())
                .orElseThrow(() -> new NotFoundException("Tài khoản không tồn tại"));

        // Khóa lại heo đất để lấy dữ liệu mới nhất
        piggyBank = piggyBankRepository
                .lockByIdAndAccountId(piggyBankId, account.getId())
                .orElseThrow(() -> new NotFoundException("Heo đất không tồn tại"));

        currentUser.checkAccountOwnerStrict(account);

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BusinessException("Tài khoản ngân hàng không hoạt động");
        }

        if (piggyBank.getStatus() != PiggyBankStatus.ACTIVE) {
            throw new BusinessException("Heo đất không còn ở trạng thái hoạt động");
        }

        if (account.getBalance().compareTo(dto.getAmount()) < 0) {
            throw new BusinessException("Số dư tài khoản ngân hàng không đủ");
        }

        BigDecimal oldAmount = piggyBank.getCurrentAmount();
        BigDecimal newAmount = oldAmount.add(dto.getAmount());

        // Cập nhật số dư hai bên
        account.setBalance(account.getBalance().subtract(dto.getAmount()));
        piggyBank.setCurrentAmount(newAmount);

        // Lưu lịch sử nạp tiền
        savePiggyBankTransaction(
                piggyBank,
                PiggyBankTransactionType.DEPOSIT,
                dto.getAmount(),
                newAmount,
                dto.getDescription()
        );

        // Gửi thông báo vào hệ thống hiện có
        alertService.sendNotification(
                account,
                "Bạn đã nạp " + dto.getAmount()
                        + " vào heo đất \"" + piggyBank.getName() + "\"."
        );

        // Kiểm tra đạt mục tiêu
        if (oldAmount.compareTo(piggyBank.getTargetAmount()) < 0
                && newAmount.compareTo(piggyBank.getTargetAmount()) >= 0) {

            piggyBank.setStatus(PiggyBankStatus.COMPLETED);

            alertService.sendNotification(
                    account,
                    "Chúc mừng! Heo đất \"" + piggyBank.getName()
                            + "\" đã đạt mục tiêu tiết kiệm."
            );
        }

        return toResponse(piggyBank);
    }

    // ==================== RÚT TIỀN ====================

    @Override
    @Transactional
    public PiggyBankResponseDTO withdraw(
            Long piggyBankId,
            PiggyBankMoneyRequestDTO dto) {

        validateAmount(dto.getAmount());

        PiggyBank piggyBank = findOwnedPiggyBank(piggyBankId);

        Account account = accountRepository
                .lockByAccountNumber(piggyBank.getAccount().getAccountNumber())
                .orElseThrow(() -> new NotFoundException("Tài khoản không tồn tại"));

        piggyBank = piggyBankRepository
                .lockByIdAndAccountId(piggyBankId, account.getId())
                .orElseThrow(() -> new NotFoundException("Heo đất không tồn tại"));

        currentUser.checkAccountOwnerStrict(account);

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BusinessException("Tài khoản ngân hàng không hoạt động");
        }

        if (piggyBank.getStatus() == PiggyBankStatus.CLOSED) {
            throw new BusinessException("Heo đất đã đóng, không thể rút tiền");
        }

        if (piggyBank.getCurrentAmount().compareTo(dto.getAmount()) < 0) {
            throw new BusinessException("Số dư heo đất không đủ");
        }

        BigDecimal newAmount = piggyBank.getCurrentAmount()
                .subtract(dto.getAmount());

        // Trừ tiền heo đất, hoàn tiền vào tài khoản ngân hàng
        piggyBank.setCurrentAmount(newAmount);
        account.setBalance(account.getBalance().add(dto.getAmount()));

        // Nếu rút khiến số dư xuống dưới mục tiêu,
        // trạng thái chuyển về ACTIVE để tiếp tục tiết kiệm
        if (piggyBank.getStatus() == PiggyBankStatus.COMPLETED
                && newAmount.compareTo(piggyBank.getTargetAmount()) < 0) {
            piggyBank.setStatus(PiggyBankStatus.ACTIVE);
        }

        savePiggyBankTransaction(
                piggyBank,
                PiggyBankTransactionType.WITHDRAW,
                dto.getAmount(),
                newAmount,
                dto.getDescription()
        );

        alertService.sendNotification(
                account,
                "Bạn đã rút " + dto.getAmount()
                        + " từ heo đất \"" + piggyBank.getName() + "\"."
        );

        return toResponse(piggyBank);
    }

    // ==================== XÓA HEO ĐẤT ====================


    @Override
    @Transactional
    public void deletePiggyBank(Long piggyBankId) {

        // Kiểm tra heo đất có thuộc người dùng hiện tại không
        PiggyBank piggyBank = findOwnedPiggyBank(piggyBankId);

        // Khóa heo đất để tránh thay đổi đồng thời
        piggyBank = piggyBankRepository
                .lockByIdAndAccountId(
                        piggyBankId,
                        piggyBank.getAccount().getId()
                )
                .orElseThrow(() -> new NotFoundException(
                        "Không tìm thấy heo đất"
                ));

        // Không cho xóa nếu heo đất vẫn còn tiền
        if (piggyBank.getCurrentAmount().compareTo(BigDecimal.ZERO) > 0) {
            throw new BusinessException(
                    "Heo đất vẫn còn tiền. Vui lòng rút hết tiền trước khi xóa"
            );
        }

        // Lấy toàn bộ lịch sử giao dịch của heo đất
        List<PiggyBankTransaction> transactions =
                piggyBankTransactionRepository
                        .findByPiggyBank_IdOrderByCreatedAtDesc(piggyBankId);

        // Xóa lịch sử giao dịch trước để không vi phạm khóa ngoại
        if (!transactions.isEmpty()) {
            piggyBankTransactionRepository.deleteAll(transactions);
        }

        // Sau khi xóa lịch sử mới xóa heo đất
        piggyBankRepository.delete(piggyBank);
    }

    // ==================== LỊCH SỬ GIAO DỊCH ====================

    @Override
    @Transactional(readOnly = true)
    public List<PiggyBankTransactionResponseDTO> getTransactionHistory(
            Long piggyBankId) {

        PiggyBank piggyBank = findOwnedPiggyBank(piggyBankId);

        return piggyBankTransactionRepository
                .findByPiggyBank_IdOrderByCreatedAtDesc(piggyBank.getId())
                .stream()
                .map(this::toTransactionResponse)
                .toList();
    }

    // ==================== HÀM HỖ TRỢ ====================

    private PiggyBank findOwnedPiggyBank(Long piggyBankId) {

        Long customerId = currentUser.customer().getId();

        return piggyBankRepository
                .findByIdAndAccount_Customer_Id(piggyBankId, customerId)
                .orElseThrow(() -> new NotFoundException(
                        "Không tìm thấy heo đất hoặc bạn không có quyền truy cập"
                ));
    }

    private void validateAmount(BigDecimal amount) {

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("Số tiền phải lớn hơn 0");
        }
    }

    private void savePiggyBankTransaction(
            PiggyBank piggyBank,
            PiggyBankTransactionType type,
            BigDecimal amount,
            BigDecimal balanceAfter,
            String description) {

        PiggyBankTransaction transaction = new PiggyBankTransaction();

        transaction.setPiggyBank(piggyBank);
        transaction.setTransactionType(type);
        transaction.setAmount(amount);
        transaction.setBalanceAfter(balanceAfter);
        transaction.setDescription(description);
        transaction.setCreatedAt(LocalDateTime.now());

        piggyBankTransactionRepository.save(transaction);
    }

    private PiggyBankResponseDTO toResponse(PiggyBank piggyBank) {

        BigDecimal target = piggyBank.getTargetAmount();
        BigDecimal current = piggyBank.getCurrentAmount();

        BigDecimal percentage = BigDecimal.ZERO;

        if (target != null && target.compareTo(BigDecimal.ZERO) > 0) {
            percentage = current.multiply(BigDecimal.valueOf(100))
                    .divide(target, 2, java.math.RoundingMode.HALF_UP)
                    .min(BigDecimal.valueOf(100));
        }

        return PiggyBankResponseDTO.builder()
                .id(piggyBank.getId())
                .name(piggyBank.getName())
                .description(piggyBank.getDescription())
                .targetAmount(target)
                .currentAmount(current)
                .priority(piggyBank.getPriority())
                .deadline(piggyBank.getDeadline())
                .status(piggyBank.getStatus())
                .accountNumber(piggyBank.getAccount().getAccountNumber())
                .progressPercentage(percentage)
                .createdAt(piggyBank.getCreatedAt())
                .updatedAt(piggyBank.getUpdatedAt())
                .build();
    }

    private PiggyBankTransactionResponseDTO toTransactionResponse(
            PiggyBankTransaction transaction) {

        return PiggyBankTransactionResponseDTO.builder()
                .id(transaction.getId())
                .piggyBankId(transaction.getPiggyBank().getId())
                .piggyBankName(transaction.getPiggyBank().getName())
                .transactionType(transaction.getTransactionType())
                .amount(transaction.getAmount())
                .balanceAfter(transaction.getBalanceAfter())
                .description(transaction.getDescription())
                .createdAt(transaction.getCreatedAt())
                .build();
    }
}
