package com.example.bank_service.service.impl;

import com.example.bank_service.dto.period.*;
import com.example.bank_service.entity.Account;
import com.example.bank_service.entity.PeriodicalPayment;
import com.example.bank_service.enums.AccountStatus;
import com.example.bank_service.enums.SubscriptionStatus;
import com.example.bank_service.exception.BusinessException;
import com.example.bank_service.exception.ForbiddenException;
import com.example.bank_service.exception.NotFoundException;
import com.example.bank_service.mapper.DtoMapper;
import com.example.bank_service.repository.AccountRepository;
import com.example.bank_service.repository.PeriodicalPaymentRepository;
import com.example.bank_service.security.CurrentUser;
import com.example.bank_service.service.AlertService;
import com.example.bank_service.service.PeriodicalPaymentService;
import com.example.bank_service.service.TransactionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

import static com.example.bank_service.util.Money.vnd;

@Service
@RequiredArgsConstructor
@Slf4j
public class PeriodicalPaymentServiceImpl implements PeriodicalPaymentService {

    private final PeriodicalPaymentRepository repository;
    private final AccountRepository accountRepository;
    private final TransactionService transactionService;
    private final AlertService alertService;
    private final CurrentUser currentUser;

    @Override
    @Transactional
    public PeriodicalPaymentResponse createPayment(PeriodicalPaymentRequestDTO request) {
        if (currentUser.isAdmin()) {
            throw new ForbiddenException("Tài khoản quản trị không tạo lệnh thanh toán");
        }
        Account source = accountRepository.findByAccountNumber(request.getSourceAccountNumber().trim())
                .orElseThrow(() -> new NotFoundException("Tài khoản nguồn không tồn tại"));
        currentUser.checkAccountOwnerStrict(source);
        Account target = accountRepository.findByAccountNumber(request.getTargetAccountNumber().trim())
                .orElseThrow(() -> new NotFoundException("Tài khoản nhận không tồn tại"));
        if (source.getId().equals(target.getId())) {
            throw new BusinessException("Tài khoản nhận phải khác tài khoản nguồn");
        }
        if (source.getStatus() != AccountStatus.ACTIVE || target.getStatus() != AccountStatus.ACTIVE) {
            throw new BusinessException("Tài khoản nguồn hoặc tài khoản nhận không hoạt động");
        }

        PeriodicalPayment payment = new PeriodicalPayment();
        payment.setSourceAccount(source);
        payment.setTargetAccount(target);
        payment.setAmount(request.getAmount());
        payment.setPeriod(request.getPeriod());
        payment.setDescription(blankToNull(request.getDescription()));
        payment.setStatus(SubscriptionStatus.ACTIVE);
        payment.setLastProcessedDate(LocalDate.now());
        return DtoMapper.payment(repository.save(payment));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PeriodicalPaymentResponse> getMyPayments() {
        if (currentUser.isAdmin()) return List.of();
        return repository.findBySourceAccount_Customer_IdOrderByIdDesc(currentUser.customer().getId())
                .stream().map(DtoMapper::payment).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PeriodicalPaymentResponse> searchPayments(PeriodicalPaymentSearchDTO dto) {
        return repository.search(dto.getStatus(), dto.getPeriod(), dto.getMinAmount(), dto.getMaxAmount())
                .stream().map(DtoMapper::payment).toList();
    }

    @Override
    @Transactional
    public PeriodicalPaymentResponse updatePayment(Long id, PeriodicalPaymentUpdateDTO dto) {
        PeriodicalPayment payment = findOwned(id);
        if (dto.getAmount() != null) payment.setAmount(dto.getAmount());
        if (dto.getPeriod() != null) payment.setPeriod(dto.getPeriod());
        if (dto.getDescription() != null) payment.setDescription(blankToNull(dto.getDescription()));
        return DtoMapper.payment(payment);
    }

    @Override
    @Transactional
    public PeriodicalPaymentResponse updateStatus(Long id, SubscriptionStatus status) {
        PeriodicalPayment payment = findOwned(id);
        payment.setStatus(status);
        return DtoMapper.payment(payment);
    }

    @Override
    @Transactional
    public void deletePayment(Long id) {
        repository.delete(findOwned(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Long> findDuePaymentIds(LocalDate today) {
        return repository.findByStatus(SubscriptionStatus.ACTIVE).stream()
                .filter(p -> p.isDue(today))
                .map(PeriodicalPayment::getId)
                .toList();
    }

    // mỗi lệnh chạy transaction riêng, lỗi 1 lệnh không rollback các lệnh khác
    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public boolean executeOne(Long id, LocalDate today) {
        PeriodicalPayment payment = repository.findById(id).orElse(null);
        if (payment == null || payment.getStatus() != SubscriptionStatus.ACTIVE || !payment.isDue(today)) {
            return false;
        }
        String note = payment.getDescription() != null ? payment.getDescription()
                : "Thanh toán định kỳ " + payment.getPeriod().name().toLowerCase();
        transactionService.systemTransfer(payment.getSourceAccount().getAccountNumber(),
                payment.getTargetAccount().getAccountNumber(), payment.getAmount(), note);
        payment.setLastProcessedDate(today);
        log.info("Thanh toán định kỳ #{} thành công: {} -> {}", id,
                payment.getSourceAccount().getAccountNumber(), payment.getTargetAccount().getAccountNumber());
        return true;
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void notifyFailure(Long id, String reason) {
        repository.findById(id).ifPresent(p -> alertService.sendNotification(p.getSourceAccount(),
                String.format("Lệnh thanh toán định kỳ #%d (%s tới %s) chưa thực hiện được: %s",
                        id, vnd(p.getAmount()), p.getTargetAccount().getAccountNumber(), reason)));
    }

    private PeriodicalPayment findOwned(Long id) {
        PeriodicalPayment payment = repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy lệnh thanh toán"));
        currentUser.checkAccountOwner(payment.getSourceAccount());
        return payment;
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
