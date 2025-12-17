package com.mall.controller;

import com.mall.common.Result;
import com.mall.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/dashboard")
@CrossOrigin
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @GetMapping("/data")
    public Result<Map<String, Object>> getDashboardData() {
        return Result.success(dashboardService.getDashboardData());
    }
}
