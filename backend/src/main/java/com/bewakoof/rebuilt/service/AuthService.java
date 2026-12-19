package com.bewakoof.rebuilt.service;

import com.bewakoof.rebuilt.dto.AuthResponse;
import com.bewakoof.rebuilt.dto.LoginRequest;
import com.bewakoof.rebuilt.dto.SignupRequest;
import com.bewakoof.rebuilt.dto.UserDto;
import com.bewakoof.rebuilt.entity.User;
import com.bewakoof.rebuilt.exception.ConflictException;
import com.bewakoof.rebuilt.exception.ResourceNotFoundException;
import com.bewakoof.rebuilt.exception.UnauthorizedException;
import com.bewakoof.rebuilt.repository.UserRepository;
import com.bewakoof.rebuilt.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final CartService cartService;
    private final WishlistService wishlistService;

    @Transactional
    public AuthResponse signup(SignupRequest req, String guestSessionId) {
        String email = req.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("EMAIL_ALREADY_EXISTS", "An account with this email already exists");
        }

        User user = userRepository.save(User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .fullName(req.getFullName().trim())
                .phone(req.getPhone() != null ? req.getPhone().trim() : null)
                .role("USER")
                .createdAt(Instant.now())
                .build());

        cartService.mergeGuestCart(guestSessionId, user.getId());
        wishlistService.mergeGuestWishlist(guestSessionId, user.getId());

        return AuthResponse.builder()
                .token(jwtService.generateToken(user))
                .user(toDto(user))
                .build();
    }

    @Transactional
    public AuthResponse login(LoginRequest req, String guestSessionId) {
        String email = req.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedException("INVALID_CREDENTIALS", "Invalid email or password"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new UnauthorizedException("INVALID_CREDENTIALS", "Invalid email or password");
        }

        cartService.mergeGuestCart(guestSessionId, user.getId());
        wishlistService.mergeGuestWishlist(guestSessionId, user.getId());

        return AuthResponse.builder()
                .token(jwtService.generateToken(user))
                .user(toDto(user))
                .build();
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toDto(user);
    }

    private UserDto toDto(User u) {
        return UserDto.builder()
                .id(u.getId())
                .email(u.getEmail())
                .fullName(u.getFullName())
                .phone(u.getPhone())
                .role(u.getRole())
                .build();
    }
}
