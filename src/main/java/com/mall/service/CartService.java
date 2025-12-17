package com.mall.service;

import com.mall.entity.Cart;
import com.mall.entity.Product;
import com.mall.repository.CartRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private ProductService productService;

    public List<Cart> getCartByUserId(Long userId) {
        return cartRepository.findByUserId(userId);
    }

    public Cart addToCart(Long userId, Long productId, Integer quantity) {
        Optional<Cart> existingCart = cartRepository.findByUserIdAndProductId(userId, productId);
        
        if (existingCart.isPresent()) {
            Cart cart = existingCart.get();
            cart.setQuantity(cart.getQuantity() + quantity);
            return cartRepository.save(cart);
        } else {
            Product product = productService.getProductById(productId)
                    .orElseThrow(() -> new RuntimeException("商品不存在"));
            
            Cart cart = new Cart();
            cart.setUserId(userId);
            cart.setProductId(productId);
            cart.setProductName(product.getName());
            cart.setProductImage(product.getImage());
            cart.setPrice(product.getPrice());
            cart.setQuantity(quantity);
            
            return cartRepository.save(cart);
        }
    }

    public Cart updateCartQuantity(Long id, Integer quantity) {
        Cart cart = cartRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("购物车项不存在"));
        cart.setQuantity(quantity);
        return cartRepository.save(cart);
    }

    public void deleteCartItem(Long id) {
        cartRepository.deleteById(id);
    }

    public void clearCart(Long userId) {
        cartRepository.deleteByUserId(userId);
    }

    public Optional<Cart> getCartItemById(Long id) {
        return cartRepository.findById(id);
    }
}
