package com.example.bank_service.controller;

import com.example.bank_service.dto.ApiResponse;
import com.example.bank_service.dto.auth.*;
import com.example.bank_service.dto.user.UserResponseDTO;
import com.example.bank_service.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "Khách hàng tự đăng ký, tạo sẵn 1 tài khoản thanh toán")
    public ResponseEntity<ApiResponse<RegisterResponseDTO>> register(@Valid @RequestBody RegisterRequestDTO dto) {
        RegisterResponseDTO result = authService.register(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(new ApiResponse<>(result, "201",
                "Đăng ký thành công! Số tài khoản của bạn là: " + result.getAccountNumber()));
    }

    @PostMapping("/login")
    @Operation(summary = "Đăng nhập, nhận token và role")
    public ApiResponse<AuthResponseDTO> login(@Valid @RequestBody AuthRequestDTO dto) {
        return ApiResponse.ok(authService.login(dto), "Đăng nhập thành công");
    }

    @GetMapping("/me")
    @Operation(summary = "Thông tin người đang đăng nhập, kèm danh sách tài khoản")
    public ApiResponse<UserResponseDTO> me() {
        return ApiResponse.ok(authService.me(), "OK");
    }

    @PutMapping("/change-password")
    @Operation(summary = "Đổi mật khẩu")
    public ApiResponse<Void> changePassword(@Valid @RequestBody ChangePasswordDTO dto) {
        authService.changePassword(dto);
        return ApiResponse.ok("Đổi mật khẩu thành công");
    }
}
