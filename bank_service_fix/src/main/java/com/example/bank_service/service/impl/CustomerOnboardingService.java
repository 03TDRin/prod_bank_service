package com.example.bank_service.service.impl;

import com.example.bank_service.entity.Account;
import com.example.bank_service.entity.Customer;
import com.example.bank_service.entity.User;
import com.example.bank_service.enums.AccountStatus;
import com.example.bank_service.enums.CustomerType;
import com.example.bank_service.enums.Role;
import com.example.bank_service.enums.TransactionType;
import com.example.bank_service.exception.ConflictException;
import com.example.bank_service.repository.AccountRepository;
import com.example.bank_service.repository.CustomerRepository;
import com.example.bank_service.repository.UserRepository;
import com.example.bank_service.service.AccountNumberGenerator;
import com.example.bank_service.service.AccountStatusHistoryService;
import com.example.bank_service.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

import static com.example.bank_service.util.Money.vnd;

@Service
@RequiredArgsConstructor
public class CustomerOnboardingService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final AccountNumberGenerator accountNumberGenerator;
    private final AccountStatusHistoryService statusHistoryService;
    private final TransactionService transactionService;

    public record NewCustomer(String username, String rawPassword, String lastName, String firstName,
                              String email, String phoneNumber, CustomerType type) {
    }

    @Transactional
    public Customer create(NewCustomer input, BigDecimal initialBalance, String initialNote) {
        String username = input.username().trim();
        String email = input.email().trim().toLowerCase();
        String phone = input.phoneNumber().trim();
        if (userRepository.existsByUsername(username)) throw new ConflictException("Tên đăng nhập đã tồn tại");
        if (customerRepository.existsByEmail(email)) throw new ConflictException("Email đã được sử dụng");
        if (customerRepository.existsByPhoneNumber(phone)) throw new ConflictException("Số điện thoại đã được sử dụng");

        String sharedPublicId = UUID.randomUUID().toString();
        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(input.rawPassword()));
        user.setPublicId(sharedPublicId);
        user.setRole(Role.USER);
        userRepository.save(user);

        Customer customer = new Customer();
        customer.setPublicId(sharedPublicId);
        customer.setUser(user);
        customer.setLastName(input.lastName().trim());
        customer.setFirstName(input.firstName().trim());
        customer.setEmail(email);
        customer.setPhoneNumber(phone);
        customer.setType(input.type() != null ? input.type() : CustomerType.INDIVIDUAL);
        customerRepository.save(customer);

        Account account = openAccount(customer, null);
        customer.getAccounts().add(account);
        if (initialBalance != null && initialBalance.signum() > 0) {
            account.setBalance(initialBalance);
            transactionService.recordTransaction(account, initialBalance, TransactionType.DEPOSIT, initialNote, null,
                    String.format("TK %s: +%s. %s. Số dư: %s", account.getAccountNumber(), vnd(initialBalance),
                            initialNote, vnd(account.getBalance())));
        }
        return customer;
    }

    @Transactional
    public Account openAccount(Customer customer, BigDecimal dailyLimit) {
        Account account = new Account();
        account.setAccountNumber(accountNumberGenerator.next());
        account.setBalance(BigDecimal.ZERO);
        account.setCustomer(customer);
        account.setStatus(AccountStatus.ACTIVE);
        account.setDailyLimit(dailyLimit != null ? dailyLimit : Account.DEFAULT_DAILY_LIMIT);
        accountRepository.save(account);
        statusHistoryService.logStatusChange(account, null, AccountStatus.ACTIVE, "Mở tài khoản mới");
        return account;
    }
}
