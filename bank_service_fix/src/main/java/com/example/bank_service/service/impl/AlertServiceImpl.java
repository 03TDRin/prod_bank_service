package com.example.bank_service.service.impl;

import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.alert.AlertResponseDTO;
import com.example.bank_service.entity.Account;
import com.example.bank_service.entity.Alert;
import com.example.bank_service.exception.NotFoundException;
import com.example.bank_service.mapper.DtoMapper;
import com.example.bank_service.repository.AccountRepository;
import com.example.bank_service.repository.AlertRepository;
import com.example.bank_service.security.CurrentUser;
import com.example.bank_service.service.AlertService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AlertServiceImpl implements AlertService {

    private final AlertRepository alertRepository;
    private final AccountRepository accountRepository;
    private final CurrentUser currentUser;

    @Override
    @Transactional
    public void sendNotification(Account account, String message) {
        Alert alert = new Alert();
        alert.setAccount(account);
        alert.setMessage(message);
        alert.setRead(false);
        alertRepository.save(alert);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AlertResponseDTO> getAlertsOfAccount(String accountNumber) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new NotFoundException("Tài khoản không tồn tại"));
        currentUser.checkAccountOwner(account);
        return alertRepository.findByAccount_AccountNumberOrderByCreateAtDesc(accountNumber)
                .stream().map(DtoMapper::alert).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AlertResponseDTO> getMyAlerts(int page, int size) {
        Long customerId = currentUser.customer().getId();
        return PageResponse.of(alertRepository.findByAccount_Customer_Id(customerId,
                PageResponse.request(page, size, Sort.by(Sort.Order.desc("createAt"), Sort.Order.desc("id")))),
                DtoMapper::alert);
    }

    @Override
    @Transactional(readOnly = true)
    public long countUnread() {
        return alertRepository.countByAccount_Customer_IdAndIsReadFalse(currentUser.customer().getId());
    }

    @Override
    @Transactional
    public void markAsRead(Long id) {
        Alert alert = alertRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy thông báo"));
        currentUser.checkAccountOwner(alert.getAccount());
        alert.setRead(true);
    }

    @Override
    @Transactional
    public int markAllRead() {
        return alertRepository.markAllRead(currentUser.customer().getId());
    }
}
