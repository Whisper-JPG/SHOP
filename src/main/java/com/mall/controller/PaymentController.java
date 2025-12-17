package com.mall.controller;

import com.mall.common.Result;
import com.mall.entity.Payment;
import com.mall.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/payments")
@CrossOrigin
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @GetMapping
    public Result<List<Payment>> getAllPayments() {
        return Result.success(paymentService.getAllPayments());
    }

    @GetMapping("/{id}")
    public Result<Payment> getPaymentById(@PathVariable Long id) {
        return paymentService.getPaymentById(id)
                .map(Result::success)
                .orElse(Result.error("支付记录不存在"));
    }

    @GetMapping("/user/{userId}")
    public Result<List<Payment>> getPaymentsByUserId(@PathVariable Long userId) {
        return Result.success(paymentService.getPaymentsByUserId(userId));
    }

    @PostMapping
    public Result<Payment> createPayment(@RequestBody Payment payment) {
        try {
            return Result.success(paymentService.createPayment(payment));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PutMapping("/{id}/status")
    public Result<Payment> updatePaymentStatus(@PathVariable Long id, @RequestBody Map<String, Integer> data) {
        try {
            return Result.success(paymentService.updatePaymentStatus(id, data.get("status")));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public Result<Void> deletePayment(@PathVariable Long id) {
        try {
            paymentService.deletePayment(id);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
