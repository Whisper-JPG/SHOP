package com.mall.repository;

import com.mall.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByPaymentNo(String paymentNo);
    List<Payment> findByUserId(Long userId);
    Optional<Payment> findByOrderId(Long orderId);
}
