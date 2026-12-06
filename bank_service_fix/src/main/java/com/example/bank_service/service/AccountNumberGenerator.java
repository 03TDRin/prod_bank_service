package com.example.bank_service.service;

import com.example.bank_service.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;

@Component
@RequiredArgsConstructor
public class AccountNumberGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final AccountRepository accountRepository;

    public String next() {
        for (int i = 0; i < 20; i++) {
            String candidate = "VNB" + String.format("%010d", RANDOM.nextLong(10_000_000_000L));
            if (!accountRepository.existsByAccountNumber(candidate)) return candidate;
        }
        throw new IllegalStateException("Không sinh được số tài khoản mới");
    }
}
