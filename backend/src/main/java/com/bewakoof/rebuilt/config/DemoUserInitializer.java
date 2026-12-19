package com.bewakoof.rebuilt.config;

import com.bewakoof.rebuilt.entity.User;
import com.bewakoof.rebuilt.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Slf4j
@Component
@RequiredArgsConstructor
public class DemoUserInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        if (!userRepository.existsByEmailIgnoreCase("demo@example.com")) {
            userRepository.save(User.builder()
                    .email("demo@example.com")
                    .passwordHash(passwordEncoder.encode("Demo@123"))
                    .fullName("Demo Shopper")
                    .phone("9876543210")
                    .role("USER")
                    .createdAt(Instant.now())
                    .build());
            log.info("Seeded demo user: demo@example.com");
        }
    }
}
