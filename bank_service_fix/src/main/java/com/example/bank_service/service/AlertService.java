package com.example.bank_service.service;

import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.alert.AlertResponseDTO;
import com.example.bank_service.entity.Account;
import java.util.List;

public interface AlertService {

    void sendNotification(Account account, String message);

    List<AlertResponseDTO> getAlertsOfAccount(String accountNumber);

    PageResponse<AlertResponseDTO> getMyAlerts(int page, int size);

    long countUnread();

    void markAsRead(Long id);

    int markAllRead();
}
