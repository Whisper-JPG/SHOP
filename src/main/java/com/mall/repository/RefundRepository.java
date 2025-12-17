package com.mall.repository;

import com.mall.entity.Refund;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface RefundRepository extends JpaRepository<Refund, Long> {
    Optional<Refund> findByRefundNo(String refundNo);
    List<Refund> findByUserId(Long userId);
    Optional<Refund> findByOrderId(Long orderId);
}
