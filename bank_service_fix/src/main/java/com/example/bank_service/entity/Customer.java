package com.example.bank_service.entity;

import com.example.bank_service.enums.CustomerType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Nationalized;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "customer")
@Getter
@Setter
@NoArgsConstructor
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, updatable = false)
    private String publicId;

    @Nationalized
    @Column(nullable = false)
    private String firstName;

    @Nationalized
    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false, unique = true)
    private String phoneNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CustomerType type;

    @Column(name = "created_date", nullable = false, updatable = false)
    private LocalDateTime createdDate;

    @OneToMany(mappedBy = "customer", fetch = FetchType.LAZY)
    @OrderBy("id ASC")
    private List<Account> accounts = new ArrayList<>();

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;

    public String getFullName() {
        return (lastName + " " + firstName).trim();
    }

    @PrePersist
    public void initialiseCustomer() {
        if (this.createdDate == null) this.createdDate = LocalDateTime.now();
        if (this.publicId == null) this.publicId = UUID.randomUUID().toString();
    }
}
