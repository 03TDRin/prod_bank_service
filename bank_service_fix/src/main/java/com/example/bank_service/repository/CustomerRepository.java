package com.example.bank_service.repository;

import com.example.bank_service.entity.Customer;
import com.example.bank_service.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByPublicId(String publicId);

    Optional<Customer> findByUser(User user);

    Optional<Customer> findByUser_Id(Long userId);

    boolean existsByEmail(String email);

    boolean existsByPhoneNumber(String phoneNumber);

    boolean existsByEmailAndIdNot(String email, Long id);

    boolean existsByPhoneNumberAndIdNot(String phoneNumber, Long id);

    @Query("SELECT c FROM Customer c WHERE (:keyword IS NULL " +
            "OR c.firstName LIKE CONCAT('%', :keyword, '%') OR c.lastName LIKE CONCAT('%', :keyword, '%') " +
            "OR c.email LIKE CONCAT('%', :keyword, '%') OR c.phoneNumber LIKE CONCAT('%', :keyword, '%'))")
    Page<Customer> search(@Param("keyword") String keyword, Pageable pageable);
}
