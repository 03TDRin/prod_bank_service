package com.example.bank_service.service.impl;

import com.example.bank_service.dto.account.AccountResponseDTO;
import com.example.bank_service.dto.auth.*;
import com.example.bank_service.dto.user.UserResponseDTO;
import com.example.bank_service.entity.Account;
import com.example.bank_service.entity.Customer;
import com.example.bank_service.entity.User;
import com.example.bank_service.enums.CustomerType;
import com.example.bank_service.exception.BusinessException;
import com.example.bank_service.exception.NotFoundException;
import com.example.bank_service.mapper.DtoMapper;
import com.example.bank_service.repository.AccountRepository;
import com.example.bank_service.repository.CustomerRepository;
import com.example.bank_service.repository.UserRepository;
import com.example.bank_service.security.CurrentUser;
import com.example.bank_service.security.JwtUtils;
import com.example.bank_service.service.AuthService;
import com.example.bank_service.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final AuthenticationManager authenticationManager;
    private final CustomerOnboardingService onboardingService;
    private final TransactionService transactionService;
    private final CurrentUser currentUser;

    @Value("${app.register.initial-balance:0}")
    private BigDecimal registerInitialBalance;

    @Override
    @Transactional
    public RegisterResponseDTO register(RegisterRequestDTO dto) {
        Customer customer = onboardingService.create(new CustomerOnboardingService.NewCustomer(
                        dto.getUsername(), dto.getPassword(), dto.getLastName(), dto.getFirstName(),
                        dto.getEmail(), dto.getPhoneNumber(), CustomerType.INDIVIDUAL),
                registerInitialBalance, "Quà tặng khi mở tài khoản");
        return RegisterResponseDTO.builder()
                .username(customer.getUser().getUsername())
                .publicId(customer.getPublicId())
                .accountNumber(customer.getAccounts().get(0).getAccountNumber())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponseDTO login(AuthRequestDTO dto) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(dto.getUsername(), dto.getPassword()));
        User user = userRepository.findByUsername(dto.getUsername()).orElseThrow();
        Optional<Customer> customer = customerRepository.findByUser_Id(user.getId());
        return AuthResponseDTO.builder()
                .token(jwtUtils.generateToken(user.getUsername()))
                .expiresInMs(jwtUtils.getExpirationMs())
                .username(user.getUsername())
                .publicId(user.getPublicId())
                .role(user.getRoleOrDefault())
                .fullName(customer.map(Customer::getFullName).orElse("Quản trị viên"))
                .message("Đăng nhập thành công")
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponseDTO me() {
        User user = currentUser.user();
        UserResponseDTO.UserResponseDTOBuilder dto = UserResponseDTO.builder()
                .username(user.getUsername())
                .publicId(user.getPublicId())
                .role(user.getRoleOrDefault())
                .accounts(List.of());
        customerRepository.findByUser_Id(user.getId()).ifPresentOrElse(customer -> {
            List<Account> accounts = accountRepository.findByCustomer_IdOrderByIdAsc(customer.getId());
            List<AccountResponseDTO> accountDtos = accounts.stream()
                    .map(a -> DtoMapper.account(a, transactionService.spentToday(a))).toList();
            dto.fullName(customer.getFullName())
                    .email(customer.getEmail())
                    .phoneNumber(customer.getPhoneNumber())
                    .accounts(accountDtos);
            if (!accounts.isEmpty()) {
                dto.accountNumber(accounts.get(0).getAccountNumber()).balance(accounts.get(0).getBalance());
            }
        }, () -> dto.fullName("Quản trị viên"));
        return dto.build();
    }

    @Override
    @Transactional
    public void changePassword(ChangePasswordDTO dto) {
        User user = userRepository.findById(currentUser.user().getId())
                .orElseThrow(() -> new NotFoundException("Người dùng không tồn tại"));
        if (!passwordEncoder.matches(dto.getCurrentPassword(), user.getPassword())) {
            throw new BusinessException("Mật khẩu hiện tại không đúng");
        }
        if (dto.getCurrentPassword().equals(dto.getNewPassword())) {
            throw new BusinessException("Mật khẩu mới phải khác mật khẩu hiện tại");
        }
        user.setPassword(passwordEncoder.encode(dto.getNewPassword()));
    }
}
