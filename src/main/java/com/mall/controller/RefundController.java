package com.mall.controller;

import com.mall.common.Result;
import com.mall.entity.Order;
import com.mall.entity.Refund;
import com.mall.service.OrderService;
import com.mall.service.RefundService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/refunds")
@CrossOrigin
public class RefundController {

    @Autowired
    private RefundService refundService;
    
    @Autowired
    private OrderService orderService;

    // 管理员才能获取所有退款记录
    @GetMapping
    public Result<List<Refund>> getAllRefunds() {
        return Result.success(refundService.getAllRefunds());
    }

    @GetMapping("/user/{userId}/{id}")
    public Result<Refund> getRefundById(@PathVariable Long userId, @PathVariable Long id) {
        return refundService.getRefundById(id)
                .filter(refund -> refund.getUserId().equals(userId))
                .map(Result::success)
                .orElse(Result.error("退款记录不存在或无权访问"));
    }

    @GetMapping("/user/{userId}")
    public Result<List<Refund>> getRefundsByUserId(@PathVariable Long userId) {
        return Result.success(refundService.getRefundsByUserId(userId));
    }

    @PostMapping("/user/{userId}")
    public Result<Refund> createRefund(@PathVariable Long userId, @RequestBody Refund refund) {
        System.out.println("收到退款申请请求，userId: " + userId);
        System.out.println("退款请求参数: " + refund);
        try {
            // 验证订单是否存在且属于当前用户
            Order order = orderService.getOrderById(refund.getOrderId())
                    .orElseThrow(() -> new RuntimeException("订单不存在"));
            
            System.out.println("验证订单存在: " + order.getId());
            
            // 验证订单是否属于当前用户
            if (!order.getUserId().equals(userId)) {
                throw new RuntimeException("无权为该订单申请退款");
            }
            
            System.out.println("验证订单属于当前用户: 是");
            
            // 验证订单状态是否可以申请退款
            if (order.getStatus() != 2) {
                throw new RuntimeException("只有已完成的订单才能申请退款");
            }
            
            System.out.println("验证订单状态: 可申请退款");
            
            refund.setUserId(userId);
            Refund createdRefund = refundService.createRefund(refund);
            System.out.println("退款申请成功，退款ID: " + createdRefund.getId());
            return Result.success(createdRefund);
        } catch (Exception e) {
            System.out.println("退款申请失败: " + e.getMessage());
            e.printStackTrace();
            return Result.error(e.getMessage());
        }
    }

    // 用户更新自己的退款状态
    @PutMapping("/user/{userId}/{id}/status")
    public Result<Refund> updateRefundStatusByUser(@PathVariable Long userId, @PathVariable Long id, @RequestBody Map<String, Integer> data) {
        try {
            // 验证退款记录所有权
            Refund existingRefund = refundService.getRefundById(id)
                    .filter(r -> r.getUserId().equals(userId))
                    .orElseThrow(() -> new RuntimeException("退款记录不存在或无权访问"));
            return Result.success(refundService.updateRefundStatus(id, data.get("status")));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    // 管理员更新退款状态
    @PutMapping("/{refundId}/status")
    public Result<Refund> updateRefundStatus(@PathVariable Long refundId, @RequestBody Map<String, Integer> data) {
        try {
            return Result.success(refundService.updateRefundStatus(refundId, data.get("status")));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    // 用户删除自己的退款记录
    @DeleteMapping("/user/{userId}/{id}")
    public Result<Void> deleteRefundByUser(@PathVariable Long userId, @PathVariable Long id) {
        try {
            // 验证退款记录所有权
            Refund existingRefund = refundService.getRefundById(id)
                    .filter(r -> r.getUserId().equals(userId))
                    .orElseThrow(() -> new RuntimeException("退款记录不存在或无权访问"));
            refundService.deleteRefund(id);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    // 管理员删除退款记录
    @DeleteMapping("/{id}")
    public Result<Void> deleteRefund(@PathVariable Long id) {
        try {
            refundService.deleteRefund(id);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
