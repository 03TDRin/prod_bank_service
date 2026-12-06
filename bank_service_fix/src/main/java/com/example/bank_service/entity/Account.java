package com.example.bank_service.entity;

import com.example.bank_service.enums.AccountStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "accounts")
@Getter
@Setter
@NoArgsConstructor
public class Account {

    public static final BigDecimal DEFAULT_DAILY_LIMIT = new BigDecimal("50000000");

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String accountNumber;

    @Column(precision = 19, scale = 2)
    private BigDecimal balance = BigDecimal.ZERO;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @Enumerated(EnumType.STRING)
    private AccountStatus status;

    @Column(name = "daily_limit", precision = 19, scale = 2)
    private BigDecimal dailyLimit = DEFAULT_DAILY_LIMIT;

    public BigDecimal getDailyLimitOrDefault() {
        return dailyLimit == null ? DEFAULT_DAILY_LIMIT : dailyLimit;
    }
}
