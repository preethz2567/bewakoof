package com.bewakoof.rebuilt.service;

import com.bewakoof.rebuilt.dto.CreateOrderRequest;
import com.bewakoof.rebuilt.dto.OrderDto;
import com.bewakoof.rebuilt.entity.*;
import com.bewakoof.rebuilt.exception.InsufficientStockException;
import com.bewakoof.rebuilt.exception.ResourceNotFoundException;
import com.bewakoof.rebuilt.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class OrderService {

    private static final BigDecimal FREE_DELIVERY_THRESHOLD = new BigDecimal("999.00");
    private static final BigDecimal STANDARD_DELIVERY_FEE = new BigDecimal("30.00");

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository variantRepository;
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<OrderDto> listOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDto getOrder(Long userId, Long orderId) {
        Order order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order with id " + orderId + " not found"));
        return toDto(order);
    }

    @Transactional
    public OrderDto createOrderFromCart(Long userId, CreateOrderRequest request) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new IllegalArgumentException("Your bag is empty"));
        List<CartItem> cartItems = cartItemRepository.findByCartId(cart.getId());
        if (cartItems.isEmpty()) {
            throw new IllegalArgumentException("Your bag is empty");
        }

        Map<String, Object> addrSnap = resolveAddressSnapshot(userId, request != null ? request.getAddressId() : null);

        Instant now = Instant.now();
        Order order = Order.builder()
                .orderNumber("BWK-" + (100000 + (int) (System.currentTimeMillis() % 900000)))
                .userId(userId)
                .status("PLACED")
                .addressSnapshot(addrSnap)
                .placedAt(now)
                .createdAt(now)
                .build();

        BigDecimal totalMrp = BigDecimal.ZERO;
        BigDecimal subtotal = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        for (CartItem ci : cartItems) {
            ProductVariant variant = variantRepository.findByIdForUpdate(ci.getVariant().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Variant not found"));
            if (variant.getStockQty() < ci.getQuantity()) {
                throw new InsufficientStockException(
                        "Only " + variant.getStockQty() + " left for " + variant.getProduct().getTitle());
            }
            variant.setStockQty(variant.getStockQty() - ci.getQuantity());
            variantRepository.save(variant);

            Product p = variant.getProduct();
            BigDecimal unitPrice = variant.getPriceOverride() != null ? variant.getPriceOverride() : p.getSellingPrice();
            BigDecimal qty = BigDecimal.valueOf(ci.getQuantity());
            totalMrp = totalMrp.add(p.getMrp().multiply(qty));
            subtotal = subtotal.add(unitPrice.multiply(qty));

            orderItems.add(OrderItem.builder()
                    .order(order)
                    .productId(p.getId())
                    .variantId(variant.getId())
                    .titleSnapshot(p.getTitle())
                    .brandSnapshot(p.getBrand())
                    .colorSnapshot(variant.getColorName())
                    .colorHexSnapshot(variant.getColorHex())
                    .sizeLabel(variant.getSizeLabel())
                    .imageSnapshot(p.getImages().isEmpty() ? null : p.getImages().getFirst().getUrl())
                    .unitPrice(unitPrice)
                    .mrp(p.getMrp())
                    .quantity(ci.getQuantity())
                    .build());
        }

        BigDecimal bagDiscount = totalMrp.subtract(subtotal).max(BigDecimal.ZERO);
        BigDecimal deliveryFee = subtotal.compareTo(FREE_DELIVERY_THRESHOLD) < 0
                ? STANDARD_DELIVERY_FEE
                : BigDecimal.ZERO;

        order.setTotalMrp(totalMrp);
        order.setBagDiscount(bagDiscount);
        order.setDeliveryFee(deliveryFee);
        order.setTotalAmount(subtotal.add(deliveryFee));
        order.setItems(orderItems);

        Order saved = orderRepository.save(order);

        cartItemRepository.deleteAll(cartItems);
        cartItemRepository.flush();

        return toDto(saved);
    }

    @Transactional
    public OrderDto advanceOrderStatus(Long userId, Long orderId) {
        Order order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order with id " + orderId + " not found"));

        Instant now = Instant.now();
        switch (order.getStatus()) {
            case "PLACED" -> {
                order.setStatus("PACKED");
                order.setPackedAt(now);
            }
            case "PACKED" -> {
                order.setStatus("SHIPPED");
                order.setShippedAt(now);
            }
            case "SHIPPED" -> {
                order.setStatus("OUT_FOR_DELIVERY");
                order.setOutForDeliveryAt(now);
            }
            case "OUT_FOR_DELIVERY" -> {
                order.setStatus("DELIVERED");
                order.setDeliveredAt(now);
            }
            case "DELIVERED" -> {
                // Already at terminal stage
            }
            default -> {
                order.setStatus("PLACED");
                order.setPlacedAt(now);
            }
        }

        return toDto(orderRepository.save(order));
    }

    private Map<String, Object> resolveAddressSnapshot(Long userId, Long addressId) {
        Address addr = null;
        if (addressId != null) {
            addr = addressRepository.findByIdAndUserId(addressId, userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Address with id " + addressId + " not found"));
        } else {
            List<Address> list = addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId);
            if (!list.isEmpty()) addr = list.getFirst();
        }

        Map<String, Object> snap = new LinkedHashMap<>();
        if (addr != null) {
            snap.put("fullName", addr.getFullName());
            snap.put("phone", addr.getPhone());
            snap.put("line1", addr.getLine1());
            snap.put("city", addr.getCity());
            snap.put("state", addr.getState());
            snap.put("pincode", addr.getPincode());
            snap.put("addressType", addr.getAddressType());
        } else {
            User user = userRepository.findById(userId).orElse(null);
            snap.put("fullName", user != null ? user.getFullName() : "Demo Shopper");
            snap.put("phone", user != null && user.getPhone() != null ? user.getPhone() : "9876543210");
            snap.put("line1", "221B Linking Road, Bandra West");
            snap.put("city", "Mumbai");
            snap.put("state", "Maharashtra");
            snap.put("pincode", "400050");
            snap.put("addressType", "Home");
        }
        return snap;
    }

    private OrderDto toDto(Order o) {
        List<OrderDto.OrderItemDto> itemDtos = o.getItems().stream()
                .map(i -> OrderDto.OrderItemDto.builder()
                        .id(i.getId())
                        .productId(i.getProductId())
                        .variantId(i.getVariantId())
                        .title(i.getTitleSnapshot())
                        .brand(i.getBrandSnapshot())
                        .colorName(i.getColorSnapshot())
                        .colorHex(i.getColorHexSnapshot())
                        .sizeLabel(i.getSizeLabel())
                        .imageUrl(i.getImageSnapshot())
                        .unitPrice(i.getUnitPrice())
                        .mrp(i.getMrp())
                        .quantity(i.getQuantity())
                        .build())
                .toList();

        List<OrderDto.TrackingStepDto> timeline = List.of(
                OrderDto.TrackingStepDto.builder()
                        .stage("PLACED").label("Placed")
                        .completed(o.getPlacedAt() != null)
                        .timestamp(o.getPlacedAt()).build(),
                OrderDto.TrackingStepDto.builder()
                        .stage("PACKED").label("Packed")
                        .completed(o.getPackedAt() != null)
                        .timestamp(o.getPackedAt()).build(),
                OrderDto.TrackingStepDto.builder()
                        .stage("SHIPPED").label("Shipped")
                        .completed(o.getShippedAt() != null)
                        .timestamp(o.getShippedAt()).build(),
                OrderDto.TrackingStepDto.builder()
                        .stage("OUT_FOR_DELIVERY").label("Out for Delivery")
                        .completed(o.getOutForDeliveryAt() != null)
                        .timestamp(o.getOutForDeliveryAt()).build(),
                OrderDto.TrackingStepDto.builder()
                        .stage("DELIVERED").label("Delivered")
                        .completed(o.getDeliveredAt() != null)
                        .timestamp(o.getDeliveredAt()).build()
        );

        return OrderDto.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .status(o.getStatus())
                .addressSnapshot(o.getAddressSnapshot())
                .totalMrp(o.getTotalMrp())
                .bagDiscount(o.getBagDiscount())
                .deliveryFee(o.getDeliveryFee())
                .totalAmount(o.getTotalAmount())
                .createdAt(o.getCreatedAt())
                .items(itemDtos)
                .timeline(timeline)
                .build();
    }
}
