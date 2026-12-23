
package com.example.bank_service.service;

import com.example.bank_service.dto.piggybank.PiggyBankCreateRequestDTO;
import com.example.bank_service.dto.piggybank.PiggyBankMoneyRequestDTO;
import com.example.bank_service.dto.piggybank.PiggyBankResponseDTO;
import com.example.bank_service.dto.piggybank.PiggyBankTransactionResponseDTO;

import java.util.List;

public interface PiggyBankService {

    // Tạo heo đất mới
    PiggyBankResponseDTO createPiggyBank(PiggyBankCreateRequestDTO dto);

    // Lấy danh sách heo đất của khách hàng đang đăng nhập
    List<PiggyBankResponseDTO> getMyPiggyBanks();

    // Xem chi tiết một heo đất
    PiggyBankResponseDTO getPiggyBankDetail(Long piggyBankId);

    // Nạp tiền vào heo đất
    PiggyBankResponseDTO deposit(Long piggyBankId, PiggyBankMoneyRequestDTO dto);

    // Rút tiền từ heo đất
    PiggyBankResponseDTO withdraw(Long piggyBankId, PiggyBankMoneyRequestDTO dto);

    // Xem lịch sử giao dịch của heo đất
    List<PiggyBankTransactionResponseDTO> getTransactionHistory(Long piggyBankId);

    void deletePiggyBank(Long piggyBankId);
}
