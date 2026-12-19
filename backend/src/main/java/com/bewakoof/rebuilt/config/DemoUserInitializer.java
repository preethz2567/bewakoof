package com.bewakoof.rebuilt.config;

import com.bewakoof.rebuilt.entity.Address;
import com.bewakoof.rebuilt.entity.Order;
import com.bewakoof.rebuilt.entity.OrderItem;
import com.bewakoof.rebuilt.entity.User;
import com.bewakoof.rebuilt.repository.AddressRepository;
import com.bewakoof.rebuilt.repository.OrderRepository;
import com.bewakoof.rebuilt.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class DemoUserInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        User demo = userRepository.findByEmailIgnoreCase("demo@example.com")
                .orElseGet(() -> {
                    User created = userRepository.save(User.builder()
                            .email("demo@example.com")
                            .passwordHash(passwordEncoder.encode("Demo@123"))
                            .fullName("Demo Shopper")
                            .phone("9876543210")
                            .role("USER")
                            .createdAt(Instant.now())
                            .build());
                    log.info("Seeded demo user: demo@example.com");
                    return created;
                });

        if (addressRepository.countByUserId(demo.getId()) == 0) {
            addressRepository.save(Address.builder()
                    .userId(demo.getId())
                    .fullName(demo.getFullName())
                    .phone("9876543210")
                    .pincode("400050")
                    .line1("221B Linking Road, Bandra West")
                    .city("Mumbai")
                    .state("Maharashtra")
                    .addressType("Home")
                    .isDefault(true)
                    .createdAt(Instant.now())
                    .build());
        }

        if (orderRepository.countByUserId(demo.getId()) == 0) {
            Instant placed = Instant.now().minus(1, ChronoUnit.DAYS);
            Instant packed = Instant.now().minus(12, ChronoUnit.HOURS);

            Order sampleOrder = Order.builder()
                    .orderNumber("BWK-482910")
                    .userId(demo.getId())
                    .status("PACKED")
                    .addressSnapshot(Map.of(
                            "fullName", demo.getFullName(),
                            "phone", "9876543210",
                            "line1", "221B Linking Road, Bandra West",
                            "city", "Mumbai",
                            "state", "Maharashtra",
                            "pincode", "400050",
                            "addressType", "Home"
                    ))
                    .totalMrp(new BigDecimal("3198.00"))
                    .bagDiscount(new BigDecimal("1300.00"))
                    .deliveryFee(BigDecimal.ZERO)
                    .totalAmount(new BigDecimal("1898.00"))
                    .placedAt(placed)
                    .packedAt(packed)
                    .createdAt(placed)
                    .build();

            sampleOrder.setItems(List.of(
                    OrderItem.builder()
                            .order(sampleOrder)
                            .productId(1L)
                            .variantId(2L)
                            .titleSnapshot("Men's White Into The Wild Graphic Printed Oversized T-shirt")
                            .brandSnapshot("Bewakoof®")
                            .colorSnapshot("White")
                            .colorHexSnapshot("#F8FAFC")
                            .sizeLabel("M")
                            .unitPrice(new BigDecimal("699.00"))
                            .mrp(new BigDecimal("1299.00"))
                            .quantity(1)
                            .build(),
                    OrderItem.builder()
                            .order(sampleOrder)
                            .productId(9L)
                            .variantId(42L)
                            .titleSnapshot("Men's Dark Shadow Grey Heavy Duty Hoodie")
                            .brandSnapshot("Bewakoof Heavy Duty® 1.0")
                            .colorSnapshot("Dark Shadow")
                            .colorHexSnapshot("#4B5563")
                            .sizeLabel("L")
                            .unitPrice(new BigDecimal("1199.00"))
                            .mrp(new BigDecimal("1899.00"))
                            .quantity(1)
                            .build()
            ));

            orderRepository.save(sampleOrder);
            log.info("Seeded sample order BWK-482910 for demo@example.com");
        }
    }
}
