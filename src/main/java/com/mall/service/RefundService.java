package com.mall.service;

import com.mall.entity.Order;
import com.mall.entity.Refund;
import com.mall.repository.RefundRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
public class RefundService {

    @Autowired
    private RefundRepository refundRepository;
    
    @Autowired
    private OrderService orderService;

    public List<Refund> getAllRefunds() {
        return refundRepository.findAll();
    }

    public Optional<Refund> getRefundById(Long id) {
        return refundRepository.findById(id);
    }

    public List<Refund> getRefundsByUserId(Long userId) {
        return refundRepository.findByUserId(userId);
    }

    @Transactional
    public Refund createRefund(Refund refund) {
        refund.setRefundNo(generateRefundNo());
        
        // 验证订单ID是否存在
        if (refund.getOrderId() == null) {
            throw new RuntimeException("订单ID不能为空");
        }
        
        // 如果金额为0或null，自动计算退款金额
        if (refund.getAmount() == null || refund.getAmount().compareTo(BigDecimal.ZERO) == 0) {
            Order order = orderService.getOrderById(refund.getOrderId())
                    .orElseThrow(() -> new RuntimeException("订单不存在，ID: " + refund.getOrderId()));
            refund.setAmount(order.getTotalAmount());
        }
        
        // 验证金额是否为正数
        if (refund.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("退款金额必须大于0");
        }
        
        // 验证退款原因
        if (refund.getReason() == null || refund.getReason().trim().isEmpty()) {
            throw new RuntimeException("退款原因不能为空");
        }
        
        // 创建退款记录
        Refund createdRefund = refundRepository.save(refund);
        
        // 更新订单状态为退款中（状态4）
        orderService.updateOrderStatus(refund.getOrderId(), 4);
        
        return createdRefund;
    }

    public Refund updateRefundStatus(Long id, Integer status) {
        Refund refund = refundRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("退款记录不存在"));
        refund.setStatus(status);
        if (status == 1) {
            refund.setRefundTime(LocalDateTime.now());
        }
        return refundRepository.save(refund);
    }

    @Transactional
    public void deleteRefund(Long id) {
        // 获取退款记录
        Refund refund = refundRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("退款记录不存在"));
        
        // 恢复订单状态为已完成（状态2）
        orderService.updateOrderStatus(refund.getOrderId(), 2);
        
        // 删除退款记录
        refundRepository.deleteById(id);
    }

    private String generateRefundNo() {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
        String timestamp = LocalDateTime.now().format(formatter);
        int random = (int) (Math.random() * 10000);
        return "REF" + timestamp + String.format("%04d", random);
    }
}
