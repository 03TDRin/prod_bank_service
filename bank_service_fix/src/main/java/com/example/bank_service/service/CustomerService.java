package com.example.bank_service.service;

import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.customer.*;

public interface CustomerService {

    CustomerResponseDTO me();

    CustomerResponseDTO getProfile(String publicId);

    CustomerResponseDTO updateProfile(String publicId, CustomerUpdateDTO dto);

    PageResponse<CustomersSummaryDTO> getAllCustomers(String keyword, int page, int size);

    CustomerResponseDTO createCustomer(CustomerCreateDTO dto);
}
