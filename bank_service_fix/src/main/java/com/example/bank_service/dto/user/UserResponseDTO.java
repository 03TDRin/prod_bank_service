package com.example.bank_service.dto.user;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.example.bank_service.dto.account.AccountResponseDTO;
import com.example.bank_service.enums.Role;
import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponseDTO {

    private String username;
    private String publicId;
    private Role role;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String accountNumber;
    private BigDecimal balance;
    private List<AccountResponseDTO> accounts;
}
