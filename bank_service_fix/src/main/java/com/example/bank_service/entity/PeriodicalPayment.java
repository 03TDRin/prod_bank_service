package com.example.bank_service.entity;

import com.example.bank_service.enums.PaymentPeriod;
import com.example.bank_service.enums.SubscriptionStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Nationalized;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "periodical_payments")
@Getter
@Setter
@NoArgsConstructor
public class PeriodicalPayment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "source_account_id")
    private Account sourceAccount;

    @ManyToOne
    @JoinColumn(name = "target_account_id")
    private Account targetAccount;

    @Column(precision = 19, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    private PaymentPeriod period;

    private LocalDate lastProcessedDate;

    @Enumerated(EnumType.STRING)
    private SubscriptionStatus status;

    @Nationalized
    @Column(length = 255)
    private String description;

    public LocalDate nextRunDate() {
        if (lastProcessedDate == null) return LocalDate.now();
        return switch (period) {
            case DAILY -> lastProcessedDate.plusDays(1);
            case WEEKLY -> lastProcessedDate.plusWeeks(1);
            case MONTHLY -> lastProcessedDate.plusMonths(1);
        };
    }

    public boolean isDue(LocalDate today) {
        return !nextRunDate().isAfter(today);
    }
}
