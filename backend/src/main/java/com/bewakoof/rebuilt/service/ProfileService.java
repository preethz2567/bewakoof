package com.bewakoof.rebuilt.service;

import com.bewakoof.rebuilt.dto.AddressDto;
import com.bewakoof.rebuilt.dto.AddressRequest;
import com.bewakoof.rebuilt.dto.UpdateProfileRequest;
import com.bewakoof.rebuilt.dto.UserDto;
import com.bewakoof.rebuilt.entity.Address;
import com.bewakoof.rebuilt.entity.User;
import com.bewakoof.rebuilt.exception.ResourceNotFoundException;
import com.bewakoof.rebuilt.repository.AddressRepository;
import com.bewakoof.rebuilt.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;

    @Transactional
    public UserDto updateProfile(Long userId, UpdateProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setFullName(req.getFullName().trim());
        user.setPhone(req.getPhone() != null && !req.getPhone().isBlank() ? req.getPhone().trim() : null);
        userRepository.save(user);

        return UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .role(user.getRole())
                .build();
    }

    @Transactional(readOnly = true)
    public List<AddressDto> listAddresses(Long userId) {
        return addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public AddressDto createAddress(Long userId, AddressRequest req) {
        boolean makeDefault = Boolean.TRUE.equals(req.getIsDefault())
                || addressRepository.countByUserId(userId) == 0;

        if (makeDefault) {
            clearDefaultAddress(userId);
        }

        Address saved = addressRepository.save(Address.builder()
                .userId(userId)
                .fullName(req.getFullName().trim())
                .phone(req.getPhone().trim())
                .pincode(req.getPincode().trim())
                .line1(req.getLine1().trim())
                .city(req.getCity().trim())
                .state(req.getState().trim())
                .addressType(req.getAddressType() != null ? req.getAddressType() : "Home")
                .isDefault(makeDefault)
                .createdAt(Instant.now())
                .build());

        return toDto(saved);
    }

    @Transactional
    public AddressDto updateAddress(Long userId, Long addressId, AddressRequest req) {
        Address addr = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address with id " + addressId + " not found"));

        boolean makeDefault = Boolean.TRUE.equals(req.getIsDefault());
        if (makeDefault && !Boolean.TRUE.equals(addr.getIsDefault())) {
            clearDefaultAddress(userId);
        }

        addr.setFullName(req.getFullName().trim());
        addr.setPhone(req.getPhone().trim());
        addr.setPincode(req.getPincode().trim());
        addr.setLine1(req.getLine1().trim());
        addr.setCity(req.getCity().trim());
        addr.setState(req.getState().trim());
        addr.setAddressType(req.getAddressType() != null ? req.getAddressType() : "Home");
        if (makeDefault) addr.setIsDefault(true);

        return toDto(addressRepository.save(addr));
    }

    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        Address addr = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address with id " + addressId + " not found"));
        addressRepository.delete(addr);
    }

    private void clearDefaultAddress(Long userId) {
        List<Address> existing = addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId);
        for (Address a : existing) {
            if (Boolean.TRUE.equals(a.getIsDefault())) {
                a.setIsDefault(false);
                addressRepository.save(a);
            }
        }
    }

    private AddressDto toDto(Address a) {
        return AddressDto.builder()
                .id(a.getId())
                .fullName(a.getFullName())
                .phone(a.getPhone())
                .pincode(a.getPincode())
                .line1(a.getLine1())
                .city(a.getCity())
                .state(a.getState())
                .addressType(a.getAddressType())
                .isDefault(a.getIsDefault())
                .build();
    }
}
