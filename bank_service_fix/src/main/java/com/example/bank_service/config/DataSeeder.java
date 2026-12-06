package com.example.bank_service.config;

import com.example.bank_service.entity.User;
import com.example.bank_service.enums.CustomerType;
import com.example.bank_service.enums.Role;
import com.example.bank_service.repository.UserRepository;
import com.example.bank_service.service.impl.CustomerOnboardingService;
import com.example.bank_service.service.impl.CustomerOnboardingService.NewCustomer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final CustomerOnboardingService onboardingService;

    @Value("${app.seed.admin-username}")
    private String adminUsername;

    @Value("${app.seed.admin-password}")
    private String adminPassword;

    @Value("${app.seed.demo-data:false}")
    private boolean seedDemo;

    @Override
    public void run(ApplicationArguments args) {
        if (!userRepository.existsByUsername(adminUsername)) {
            User admin = new User();
            admin.setUsername(adminUsername);
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setPublicId(UUID.randomUUID().toString());
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
            log.info("Đã tạo tài khoản quản trị: {}", adminUsername);
        }

        if (seedDemo && !userRepository.existsByUsername("demo1")) {
            try {
                onboardingService.create(new NewCustomer("demo1", "Demo@123", "Nguyễn Văn", "An",
                        "demo1@example.com", "0900000001", CustomerType.INDIVIDUAL), new BigDecimal("10000000"), "Số dư demo");
                onboardingService.create(new NewCustomer("demo2", "Demo@123", "Trần Thị", "Bình",
                        "demo2@example.com", "0900000002", CustomerType.INDIVIDUAL), new BigDecimal("5000000"), "Số dư demo");
                log.info("Đã tạo khách hàng demo: demo1 / demo2, mật khẩu Demo@123");
            } catch (Exception e) {
                log.warn("Bỏ qua dữ liệu demo: {}", e.getMessage());
            }
        }
    }
}
