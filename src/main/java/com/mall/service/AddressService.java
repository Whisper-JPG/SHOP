package com.mall.service;

import com.mall.entity.Address;
import com.mall.repository.AddressRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
public class AddressService {

    @Autowired
    private AddressRepository addressRepository;

    public List<Address> getAddressesByUserId(Long userId) {
        return addressRepository.findByUserId(userId);
    }

    public Optional<Address> getAddressById(Long id) {
        return addressRepository.findById(id);
    }

    @Transactional
    public Address createAddress(Address address) {
        if (address.getIsDefault() == 1) {
            List<Address> addresses = addressRepository.findByUserId(address.getUserId());
            addresses.forEach(addr -> {
                addr.setIsDefault(0);
                addressRepository.save(addr);
            });
        }
        return addressRepository.save(address);
    }

    @Transactional
    public Address updateAddress(Long id, Address addressDetails) {
        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("地址不存在"));
        
        if (addressDetails.getIsDefault() == 1 && address.getIsDefault() != 1) {
            List<Address> addresses = addressRepository.findByUserId(address.getUserId());
            addresses.forEach(addr -> {
                addr.setIsDefault(0);
                addressRepository.save(addr);
            });
        }
        
        address.setReceiverName(addressDetails.getReceiverName());
        address.setReceiverPhone(addressDetails.getReceiverPhone());
        address.setProvince(addressDetails.getProvince());
        address.setCity(addressDetails.getCity());
        address.setDistrict(addressDetails.getDistrict());
        address.setDetailAddress(addressDetails.getDetailAddress());
        address.setIsDefault(addressDetails.getIsDefault());
        
        return addressRepository.save(address);
    }

    public void deleteAddress(Long id) {
        addressRepository.deleteById(id);
    }
}
