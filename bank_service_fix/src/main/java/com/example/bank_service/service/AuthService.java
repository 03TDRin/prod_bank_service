package com.example.bank_service.service;

import com.example.bank_service.dto.auth.*;
import com.example.bank_service.dto.user.UserResponseDTO;

public interface AuthService {

    RegisterResponseDTO register(RegisterRequestDTO dto);

    AuthResponseDTO login(AuthRequestDTO dto);

    UserResponseDTO me();

    void changePassword(ChangePasswordDTO dto);
}
