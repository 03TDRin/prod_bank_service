package com.example.bank_service.service.impl;

import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.customer.*;
import com.example.bank_service.entity.Customer;
import com.example.bank_service.exception.ConflictException;
import com.example.bank_service.exception.NotFoundException;
import com.example.bank_service.mapper.DtoMapper;
import com.example.bank_service.repository.CustomerRepository;
import com.example.bank_service.security.CurrentUser;
import com.example.bank_service.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final CustomerOnboardingService onboardingService;
    private final CurrentUser currentUser;

    @Override
    @Transactional(readOnly = true)
    public CustomerResponseDTO me() {
        return DtoMapper.customer(currentUser.customer());
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerResponseDTO getProfile(String publicId) {
        Customer customer = find(publicId);
        currentUser.checkCustomer(customer);
        return DtoMapper.customer(customer);
    }

    @Override
    @Transactional
    public CustomerResponseDTO updateProfile(String publicId, CustomerUpdateDTO dto) {
        Customer customer = find(publicId);
        currentUser.checkCustomer(customer);
        String email = dto.getEmail().trim().toLowerCase();
        String phone = dto.getPhoneNumber().trim();
        if (customerRepository.existsByEmailAndIdNot(email, customer.getId())) {
            throw new ConflictException("Email đã được sử dụng");
        }
        if (customerRepository.existsByPhoneNumberAndIdNot(phone, customer.getId())) {
            throw new ConflictException("Số điện thoại đã được sử dụng");
        }
        customer.setFirstName(dto.getFirstName().trim());
        customer.setLastName(dto.getLastName().trim());
        customer.setEmail(email);
        customer.setPhoneNumber(phone);
        return DtoMapper.customer(customer);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CustomersSummaryDTO> getAllCustomers(String keyword, int page, int size) {
        String kw = keyword == null || keyword.isBlank() ? null : keyword.trim();
        return PageResponse.of(customerRepository.search(kw,
                PageResponse.request(page, size, Sort.by(Sort.Order.desc("createdDate"), Sort.Order.desc("id")))),
                DtoMapper::customerSummary);
    }

    @Override
    @Transactional
    public CustomerResponseDTO createCustomer(CustomerCreateDTO dto) {
        Customer customer = onboardingService.create(new CustomerOnboardingService.NewCustomer(
                        dto.getUsername(), dto.getPassword(), dto.getLastName(), dto.getFirstName(),
                        dto.getEmail(), dto.getPhoneNumber(), dto.getType()),
                dto.getInitialBalance(), "Số dư khởi tạo tài khoản");
        return DtoMapper.customer(customer);
    }

    private Customer find(String publicId) {
        return customerRepository.findByPublicId(publicId)
                .orElseThrow(() -> new NotFoundException("Không tìm thấy khách hàng"));
    }
}
