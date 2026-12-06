package com.example.bank_service.controller;

import com.example.bank_service.dto.ApiResponse;
import com.example.bank_service.dto.PageResponse;
import com.example.bank_service.dto.customer.*;
import com.example.bank_service.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @GetMapping("/me")
    @Operation(summary = "Hồ sơ của khách hàng đang đăng nhập")
    public ApiResponse<CustomerResponseDTO> me() {
        return ApiResponse.ok(customerService.me(), "OK");
    }

    @GetMapping("/profile/{publicId}")
    @Operation(summary = "Hồ sơ theo publicId (khách hàng chỉ xem được của mình)")
    public ApiResponse<CustomerResponseDTO> getProfile(@PathVariable String publicId) {
        return ApiResponse.ok(customerService.getProfile(publicId), "OK");
    }

    @PutMapping("/update/{publicId}")
    @Operation(summary = "Cập nhật hồ sơ (khách hàng chỉ sửa được của mình)")
    public ApiResponse<CustomerResponseDTO> updateProfile(@PathVariable String publicId,
                                                          @Valid @RequestBody CustomerUpdateDTO dto) {
        return ApiResponse.ok(customerService.updateProfile(publicId, dto), "Cập nhật hồ sơ thành công");
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[Admin] Danh sách khách hàng, tìm theo tên, email, số điện thoại")
    public ApiResponse<PageResponse<CustomersSummaryDTO>> getAllCustomers(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(customerService.getAllCustomers(keyword, page, size), "OK");
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[Admin] Tạo khách hàng mới kèm 1 tài khoản")
    public ResponseEntity<ApiResponse<CustomerResponseDTO>> create(@Valid @RequestBody CustomerCreateDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(customerService.createCustomer(dto), "201", "Tạo khách hàng thành công"));
    }
}
