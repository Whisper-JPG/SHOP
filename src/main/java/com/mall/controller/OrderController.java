package com.mall.controller;

import com.mall.common.Result;
import com.mall.entity.Cart;
import com.mall.entity.Order;
import com.mall.entity.OrderItem;
import com.mall.entity.Address;
import com.mall.service.CartService;
import com.mall.service.OrderService;
import com.mall.service.AddressService;
import com.mall.service.PaymentService;
import com.mall.entity.Payment;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/orders")
@CrossOrigin
public class OrderController {

    @Autowired
    private OrderService orderService;
    
    @Autowired
    private CartService cartService;
    
    @Autowired
    private AddressService addressService;
    
    @Autowired
    private PaymentService paymentService;

    @GetMapping("/user/{userId}")
    public Result<List<Order>> getOrdersByUserId(@PathVariable Long userId) {
        return Result.success(orderService.getOrdersByUserId(userId));
    }

    @GetMapping("/user/{userId}/{id}")
    public Result<Order> getOrderById(@PathVariable Long userId, @PathVariable Long id) {
        return orderService.getOrderById(id)
                .filter(order -> order.getUserId().equals(userId))
                .map(Result::success)
                .orElse(Result.error("订单不存在或无权访问"));
    }

    @GetMapping("/user/{userId}/{id}/items")
    public Result<List<OrderItem>> getOrderItems(@PathVariable Long userId, @PathVariable Long id) {
        return orderService.getOrderById(id)
                .filter(order -> order.getUserId().equals(userId))
                .map(order -> Result.success(orderService.getOrderItems(id)))
                .orElse(Result.error("订单不存在或无权访问"));
    }

    @PostMapping("/user/{userId}")
    public Result<Order> createOrder(@PathVariable Long userId, @RequestBody Map<String, Object> orderData) {
        try {
            // 获取用户购物车中的商品
            List<Cart> cartItems = cartService.getCartByUserId(userId);
            if (cartItems.isEmpty()) {
                return Result.error("购物车为空，无法创建订单");
            }
            
            // 验证地址信息
            if (!orderData.containsKey("addressId")) {
                return Result.error("请选择收货地址");
            }
            
            Long addressId = Long.valueOf(orderData.get("addressId").toString());
            Address address = addressService.getAddressById(addressId)
                    .orElseThrow(() -> new RuntimeException("地址不存在"));
            
            // 验证地址是否属于当前用户
            if (!address.getUserId().equals(userId)) {
                return Result.error("无权使用该地址");
            }
            
            // 计算总金额
            BigDecimal totalAmount = cartItems.stream()
                    .map(item -> item.getPrice().multiply(new BigDecimal(item.getQuantity())))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            
            // 创建订单
            Order order = new Order();
            order.setUserId(userId);
            order.setTotalAmount(totalAmount);
            order.setStatus(0); // 待支付状态
            
            // 设置地址信息
            String fullAddress = address.getProvince() + " " + address.getCity() + " " + address.getDistrict() + " " + address.getDetailAddress();
            order.setShippingAddress(fullAddress);
            order.setReceiverName(address.getReceiverName());
            order.setReceiverPhone(address.getReceiverPhone());
            
            // 设置支付方式
            if (orderData.containsKey("paymentMethod")) {
                order.setPaymentMethod((String) orderData.get("paymentMethod"));
                // 如果有支付方式，更新状态为已支付
                order.setStatus(2); // 已完成状态
                order.setPaymentTime(LocalDateTime.now());
            }
            order.setCreateTime(LocalDateTime.now());
            
            // 创建订单商品列表
            List<OrderItem> orderItems = new ArrayList<>();
            for (Cart cartItem : cartItems) {
                OrderItem orderItem = new OrderItem();
                orderItem.setProductId(cartItem.getProductId());
                orderItem.setProductName(cartItem.getProductName());
                orderItem.setProductImage(cartItem.getProductImage());
                orderItem.setPrice(cartItem.getPrice());
                orderItem.setQuantity(cartItem.getQuantity());
                orderItem.setTotalPrice(cartItem.getPrice().multiply(new BigDecimal(cartItem.getQuantity())));
                orderItems.add(orderItem);
            }
            
            // 创建订单
            Order createdOrder = orderService.createOrder(order, orderItems);
            
            // 如果订单是已支付状态，创建支付记录
            if (order.getStatus() >= 2) { // 使用原始order对象的状态，确保检查准确
                Payment payment = new Payment();
                payment.setOrderId(createdOrder.getId());
                payment.setUserId(userId);
                payment.setAmount(createdOrder.getTotalAmount());
                payment.setPaymentMethod((String) orderData.getOrDefault("paymentMethod", "在线支付"));
                payment.setStatus(1); // 已支付状态
                payment.setPaymentTime(createdOrder.getPaymentTime() != null ? createdOrder.getPaymentTime() : LocalDateTime.now());
                Payment savedPayment = paymentService.createPayment(payment);
                System.out.println("创建支付记录成功: " + savedPayment.getId()); // 添加日志
            }
            
            // 清空购物车
            cartService.clearCart(userId);
            
            return Result.success(createdOrder);
        } catch (Exception e) {
            return Result.error("创建订单失败：" + e.getMessage());
        }
    }

    @PutMapping("/user/{userId}/{id}/status")
    public Result<Order> updateOrderStatus(@PathVariable Long userId, @PathVariable Long id, @RequestBody Map<String, Integer> data) {
        try {
            return orderService.getOrderById(id)
                    .filter(order -> order.getUserId().equals(userId))
                    .map(order -> Result.success(orderService.updateOrderStatus(id, data.get("status"))))
                    .orElse(Result.error("订单不存在或无权访问"));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/user/{userId}/{id}")
    public Result<Void> deleteOrder(@PathVariable Long userId, @PathVariable Long id) {
        try {
            Order order = orderService.getOrderById(id)
                    .filter(o -> o.getUserId().equals(userId))
                    .orElseThrow(() -> new RuntimeException("订单不存在或无权访问"));
            
            // 检查订单是否处于退款中状态
            if (order.getStatus() == 4) {
                return Result.error("处于退款中的订单不可删除");
            }
            
            orderService.deleteOrder(id);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
