package com.mall.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class DashboardService {

    @Autowired
    private UserService userService;

    @Autowired
    private ProductService productService;

    @Autowired
    private OrderService orderService;

    public Map<String, Object> getDashboardData() {
        Map<String, Object> data = new HashMap<>();
        
        data.put("userCount", userService.getUserCount());
        data.put("productCount", productService.getProductCount());
        data.put("orderCount", orderService.getOrderCount());
        data.put("totalSales", orderService.getTotalSales());
        
        return data;
    }
}
