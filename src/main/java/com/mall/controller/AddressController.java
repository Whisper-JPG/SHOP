package com.mall.controller;

import com.mall.common.Result;
import com.mall.entity.Address;
import com.mall.service.AddressService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/addresses")
@CrossOrigin
public class AddressController {

    @Autowired
    private AddressService addressService;

    @GetMapping("/user/{userId}")
    public Result<List<Address>> getAddressesByUserId(@PathVariable Long userId) {
        return Result.success(addressService.getAddressesByUserId(userId));
    }

    @GetMapping("/user/{userId}/{id}")
    public Result<Address> getAddressById(@PathVariable Long userId, @PathVariable Long id) {
        return addressService.getAddressById(id)
                .filter(address -> address.getUserId().equals(userId))
                .map(Result::success)
                .orElse(Result.error("地址不存在或无权访问"));
    }

    @PostMapping
    public Result<Address> createAddress(@RequestBody Address address) {
        try {
            return Result.success(addressService.createAddress(address));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PutMapping("/user/{userId}/{id}")
    public Result<Address> updateAddress(@PathVariable Long userId, @PathVariable Long id, @RequestBody Address address) {
        try {
            // 验证地址所有权
            Address existingAddress = addressService.getAddressById(id)
                    .filter(a -> a.getUserId().equals(userId))
                    .orElseThrow(() -> new RuntimeException("地址不存在或无权访问"));
            // 更新地址信息
            address.setId(id);
            address.setUserId(userId);
            return Result.success(addressService.updateAddress(id, address));
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/user/{userId}/{id}")
    public Result<Void> deleteAddress(@PathVariable Long userId, @PathVariable Long id) {
        try {
            // 验证地址所有权
            Address existingAddress = addressService.getAddressById(id)
                    .filter(a -> a.getUserId().equals(userId))
                    .orElseThrow(() -> new RuntimeException("地址不存在或无权访问"));
            addressService.deleteAddress(id);
            return Result.success(null);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
