package com.example.bank_service.security;

import com.example.bank_service.entity.Account;
import com.example.bank_service.entity.Customer;
import com.example.bank_service.entity.User;
import com.example.bank_service.enums.Role;
import com.example.bank_service.exception.ForbiddenException;
import com.example.bank_service.exception.NotFoundException;
import com.example.bank_service.exception.UnauthorizedException;
import com.example.bank_service.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CurrentUser {

    private final CustomerRepository customerRepository;

    public User user() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof User user)) {
            throw new UnauthorizedException("Chưa đăng nhập");
        }
        return user;
    }

    public String usernameOrSystem() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getPrincipal() instanceof User user ? user.getUsername() : "system";
    }

    public boolean isAdmin() {
        return user().getRoleOrDefault() == Role.ADMIN;
    }

    public Customer customer() {
        return customerRepository.findByUser_Id(user().getId())
                .orElseThrow(() -> new NotFoundException("Tài khoản đăng nhập này không gắn với khách hàng nào"));
    }

    public Long customerIdScope() {
        return isAdmin() ? null : customer().getId();
    }

    public void checkAccountOwner(Account account) {
        if (isAdmin()) return;
        if (!account.getCustomer().getId().equals(customer().getId())) {
            throw new ForbiddenException("Bạn không có quyền với tài khoản " + account.getAccountNumber());
        }
    }

    public void checkAccountOwnerStrict(Account account) {
        if (!account.getCustomer().getId().equals(customer().getId())) {
            throw new ForbiddenException("Bạn chỉ được chuyển tiền từ tài khoản của mình");
        }
    }

    public void checkCustomer(Customer target) {
        if (isAdmin()) return;
        if (!target.getId().equals(customer().getId())) {
            throw new ForbiddenException("Bạn không có quyền với hồ sơ khách hàng này");
        }
    }
}
