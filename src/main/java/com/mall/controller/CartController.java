package com.mall.controller;

import com.mall.common.Result;
import com.mall.entity.Cart;
import com.mall.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/cart")
@CrossOrigin
public class CartController {

    @Autowired
    private CartService cartService;

    @GetMapping("/user/{userId}")
    public Result<List<Cart>> getCartByUserId(@PathVariable Long userId) {
        return Result.success(cartService.getCartByUserId(userId));
    }

    @PostMapping
    public Result<Cart> addToCart(@RequestBody Map<String, Object> data) {
        try {
            Long userId = Long.valueOf(data.get("userId").toString());
            Long productId = Long.valueOf(data.get("productId").toString());
            Integer quantity = Integer.valueOf(data.get("quantity").toString());
            return Result.success(cartService.addToCart(userId, productId, quantity));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PutMapping("/user/{userId}/{id}")
    public Result<Cart> updateCartQuantity(@PathVariable Long userId, @PathVariable Long id, @RequestBody Map<String, Integer> data) {
        try {
            // 验证购物车项所有权
            Cart existingCart = cartService.getCartItemById(id)
                    .filter(cart -> cart.getUserId().equals(userId))
                    .orElseThrow(() -> new RuntimeException("购物车项不存在或无权访问"));
            return Result.success(cartService.updateCartQuantity(id, data.get("quantity")));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/user/{userId}/{id}")
    public Result<Void> deleteCartItem(@PathVariable Long userId, @PathVariable Long id) {
        try {
            // 验证购物车项所有权
            Cart existingCart = cartService.getCartItemById(id)
                    .filter(cart -> cart.getUserId().equals(userId))
                    .orElseThrow(() -> new RuntimeException("购物车项不存在或无权访问"));
            cartService.deleteCartItem(id);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/user/{userId}")
    public Result<Void> clearCart(@PathVariable Long userId) {
        try {
            cartService.clearCart(userId);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
