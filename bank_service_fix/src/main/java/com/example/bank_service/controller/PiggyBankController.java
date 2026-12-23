
package com.example.bank_service.controller;

import com.example.bank_service.dto.piggybank.PiggyBankCreateRequestDTO;
import com.example.bank_service.dto.piggybank.PiggyBankMoneyRequestDTO;
import com.example.bank_service.dto.piggybank.PiggyBankResponseDTO;
import com.example.bank_service.dto.piggybank.PiggyBankTransactionResponseDTO;
import com.example.bank_service.service.PiggyBankService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/piggy-banks")
@RequiredArgsConstructor
public class PiggyBankController {

    private final PiggyBankService piggyBankService;

    // Tạo heo đất
    @PostMapping
    public ResponseEntity<PiggyBankResponseDTO> createPiggyBank(
            @Valid @RequestBody PiggyBankCreateRequestDTO dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(piggyBankService.createPiggyBank(dto));
    }

    // Lấy danh sách heo đất của người dùng
    @GetMapping
    public ResponseEntity<List<PiggyBankResponseDTO>> getMyPiggyBanks() {

        return ResponseEntity.ok(
                piggyBankService.getMyPiggyBanks()
        );
    }

    // Xem chi tiết heo đất
    @GetMapping("/{id}")
    public ResponseEntity<PiggyBankResponseDTO> getPiggyBankDetail(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                piggyBankService.getPiggyBankDetail(id)
        );
    }

    // Nạp tiền
    @PostMapping("/{id}/deposit")
    public ResponseEntity<PiggyBankResponseDTO> deposit(
            @PathVariable Long id,
            @Valid @RequestBody PiggyBankMoneyRequestDTO dto) {

        return ResponseEntity.ok(
                piggyBankService.deposit(id, dto)
        );
    }

    // Rút tiền
    @PostMapping("/{id}/withdraw")
    public ResponseEntity<PiggyBankResponseDTO> withdraw(
            @PathVariable Long id,
            @Valid @RequestBody PiggyBankMoneyRequestDTO dto) {

        return ResponseEntity.ok(
                piggyBankService.withdraw(id, dto)
        );
    }

    // Lịch sử giao dịch
    @GetMapping("/{id}/transactions")
    public ResponseEntity<List<PiggyBankTransactionResponseDTO>>
    getTransactionHistory(@PathVariable Long id) {

        return ResponseEntity.ok(
                piggyBankService.getTransactionHistory(id)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePiggyBank(@PathVariable Long id) {
        piggyBankService.deletePiggyBank(id);
        return ResponseEntity.noContent().build();
    }

}
