package com.bewakoof.rebuilt.service;

import com.bewakoof.rebuilt.dto.AddCartItemRequest;
import com.bewakoof.rebuilt.dto.AddOutfitRequest;
import com.bewakoof.rebuilt.dto.AddOutfitResponse;
import com.bewakoof.rebuilt.dto.CartResponse;
import com.bewakoof.rebuilt.dto.UpdateCartItemRequest;
import com.bewakoof.rebuilt.entity.Cart;
import com.bewakoof.rebuilt.entity.CartItem;
import com.bewakoof.rebuilt.entity.Product;
import com.bewakoof.rebuilt.entity.ProductVariant;
import com.bewakoof.rebuilt.exception.InsufficientStockException;
import com.bewakoof.rebuilt.exception.ResourceNotFoundException;
import com.bewakoof.rebuilt.repository.CartItemRepository;
import com.bewakoof.rebuilt.repository.CartRepository;
import com.bewakoof.rebuilt.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CartService {

    private static final BigDecimal FREE_DELIVERY_THRESHOLD = new BigDecimal("999.00");
    private static final BigDecimal STANDARD_DELIVERY_FEE = new BigDecimal("30.00");

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository variantRepository;

    @Transactional(readOnly = true)
    public CartResponse getCart(String sessionId, Long userId) {
        Cart cart = findCart(sessionId, userId);
        if (cart == null) {
            return buildCartResponse(sessionId, List.of());
        }
        return buildCartResponse(sessionId, cartItemRepository.findByCartId(cart.getId()));
    }

    @Transactional
    public CartResponse addItem(String sessionId, Long userId, AddCartItemRequest request) {
        ProductVariant variant = variantRepository.findByIdForUpdate(request.getVariantId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Variant with id " + request.getVariantId() + " not found"));

        Cart cart = findOrCreateCart(sessionId, userId);

        CartItem existing = cartItemRepository.findByCartIdAndVariantId(cart.getId(), variant.getId())
                .orElse(null);

        int newQty = (existing != null ? existing.getQuantity() : 0) + request.getQuantity();
        validateStock(variant, newQty);

        if (existing != null) {
            existing.setQuantity(newQty);
            cartItemRepository.save(existing);
        } else {
            cartItemRepository.save(CartItem.builder()
                    .cart(cart)
                    .variant(variant)
                    .quantity(newQty)
                    .createdAt(Instant.now())
                    .build());
        }

        cart.setUpdatedAt(Instant.now());
        cartRepository.save(cart);

        return buildCartResponse(sessionId, cartItemRepository.findByCartId(cart.getId()));
    }

    @Transactional
    public CartResponse updateItemQuantity(String sessionId, Long userId, Long cartItemId, UpdateCartItemRequest request) {
        CartItem item = (userId != null
                ? cartItemRepository.findByIdAndCartUserId(cartItemId, userId)
                : cartItemRepository.findByIdAndCartSessionId(cartItemId, sessionId))
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Cart item with id " + cartItemId + " not found"));

        ProductVariant variant = variantRepository.findByIdForUpdate(item.getVariant().getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Variant with id " + item.getVariant().getId() + " not found"));

        validateStock(variant, request.getQuantity());

        item.setQuantity(request.getQuantity());
        cartItemRepository.save(item);

        Cart cart = item.getCart();
        cart.setUpdatedAt(Instant.now());
        cartRepository.save(cart);

        return buildCartResponse(sessionId, cartItemRepository.findByCartId(cart.getId()));
    }

    @Transactional
    public CartResponse removeItem(String sessionId, Long userId, Long cartItemId) {
        CartItem item = (userId != null
                ? cartItemRepository.findByIdAndCartUserId(cartItemId, userId)
                : cartItemRepository.findByIdAndCartSessionId(cartItemId, sessionId))
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Cart item with id " + cartItemId + " not found"));

        Cart cart = item.getCart();
        cartItemRepository.delete(item);
        cartItemRepository.flush();

        cart.setUpdatedAt(Instant.now());
        cartRepository.save(cart);

        return buildCartResponse(sessionId, cartItemRepository.findByCartId(cart.getId()));
    }

    @Transactional
    public AddOutfitResponse addOutfit(String sessionId, Long userId, AddOutfitRequest request) {
        Cart cart = findOrCreateCart(sessionId, userId);

        List<AddOutfitResponse.OutfitItemResult> added = new java.util.ArrayList<>();
        List<AddOutfitResponse.OutfitItemResult> skipped = new java.util.ArrayList<>();
        List<AddOutfitResponse.OutfitItemResult> outOfStock = new java.util.ArrayList<>();

        java.util.Set<Long> seenVariantIds = new java.util.HashSet<>();
        for (AddOutfitRequest.OutfitItemInput itemReq : request.getItems()) {
            if (!seenVariantIds.add(itemReq.getVariantId())) {
                continue;
            }

            ProductVariant variant = variantRepository.findByIdForUpdate(itemReq.getVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Variant with id " + itemReq.getVariantId() + " not found"));

            String title = variant.getProduct() != null ? variant.getProduct().getTitle() : "";
            Long resolvedProductId = variant.getProduct() != null
                    ? variant.getProduct().getId()
                    : itemReq.getProductId();

            CartItem existing = cartItemRepository.findByCartIdAndVariantId(cart.getId(), variant.getId())
                    .orElse(null);

            if (existing != null) {
                skipped.add(AddOutfitResponse.OutfitItemResult.builder()
                        .productId(resolvedProductId)
                        .variantId(variant.getId())
                        .title(title)
                        .sizeLabel(variant.getSizeLabel())
                        .colorName(variant.getColorName())
                        .reason("Already in your cart")
                        .build());
                continue;
            }

            if (variant.getStockQty() == null || variant.getStockQty() < 1) {
                outOfStock.add(AddOutfitResponse.OutfitItemResult.builder()
                        .productId(resolvedProductId)
                        .variantId(variant.getId())
                        .title(title)
                        .sizeLabel(variant.getSizeLabel())
                        .colorName(variant.getColorName())
                        .reason("Out of stock")
                        .build());
                continue;
            }

            cartItemRepository.save(CartItem.builder()
                    .cart(cart)
                    .variant(variant)
                    .quantity(1)
                    .createdAt(Instant.now())
                    .build());

            added.add(AddOutfitResponse.OutfitItemResult.builder()
                    .productId(resolvedProductId)
                    .variantId(variant.getId())
                    .title(title)
                    .sizeLabel(variant.getSizeLabel())
                    .colorName(variant.getColorName())
                    .reason("Added to cart")
                    .build());
        }

        if (!added.isEmpty()) {
            cart.setUpdatedAt(Instant.now());
            cartRepository.save(cart);
        }

        return AddOutfitResponse.builder()
                .added(added)
                .skipped(skipped)
                .outOfStock(outOfStock)
                .build();
    }

    @Transactional
    public void mergeGuestCart(String sessionId, Long userId) {
        if (sessionId == null || sessionId.isBlank()) return;
        Cart guestCart = cartRepository.findBySessionId(sessionId.trim()).orElse(null);
        if (guestCart == null) return;

        List<CartItem> guestItems = cartItemRepository.findByCartId(guestCart.getId());
        if (guestItems.isEmpty()) {
            cartRepository.delete(guestCart);
            return;
        }

        Cart userCart = cartRepository.findByUserId(userId).orElse(null);
        if (userCart == null) {
            guestCart.setUserId(userId);
            guestCart.setSessionId(null);
            guestCart.setUpdatedAt(Instant.now());
            cartRepository.save(guestCart);
            return;
        }

        for (CartItem gi : guestItems) {
            ProductVariant variant = variantRepository.findByIdForUpdate(gi.getVariant().getId()).orElse(null);
            if (variant == null || variant.getStockQty() <= 0) continue;

            CartItem existing = cartItemRepository.findByCartIdAndVariantId(userCart.getId(), variant.getId())
                    .orElse(null);
            int combined = (existing != null ? existing.getQuantity() : 0) + gi.getQuantity();
            int clamped = Math.min(combined, Math.min(10, variant.getStockQty()));
            if (clamped <= 0) continue;

            if (existing != null) {
                existing.setQuantity(clamped);
                cartItemRepository.save(existing);
            } else {
                cartItemRepository.save(CartItem.builder()
                        .cart(userCart)
                        .variant(variant)
                        .quantity(clamped)
                        .createdAt(Instant.now())
                        .build());
            }
        }

        cartRepository.delete(guestCart);
        cartRepository.flush();
    }

    private Cart findCart(String sessionId, Long userId) {
        if (userId != null) {
            return cartRepository.findByUserId(userId).orElse(null);
        }
        return sessionId != null ? cartRepository.findBySessionId(sessionId).orElse(null) : null;
    }

    private Cart findOrCreateCart(String sessionId, Long userId) {
        if (userId != null) {
            return cartRepository.findByUserId(userId)
                    .orElseGet(() -> cartRepository.save(Cart.builder()
                            .userId(userId)
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build()));
        }
        return cartRepository.findBySessionId(sessionId)
                .orElseGet(() -> cartRepository.save(Cart.builder()
                        .sessionId(sessionId)
                        .createdAt(Instant.now())
                        .updatedAt(Instant.now())
                        .build()));
    }

    private void validateStock(ProductVariant variant, int requestedQty) {
        if (variant.getStockQty() <= 0) {
            throw new InsufficientStockException(
                    "Size " + variant.getSizeLabel() + " (" + variant.getColorName() + ") is out of stock");
        }
        if (requestedQty > variant.getStockQty()) {
            throw new InsufficientStockException(
                    "Only " + variant.getStockQty() + " left in stock for " + variant.getColorName() + " / " + variant.getSizeLabel());
        }
        if (requestedQty > 10) {
            throw new InsufficientStockException("Maximum 10 units allowed per item");
        }
    }

    private CartResponse buildCartResponse(String sessionId, List<CartItem> items) {
        List<CartResponse.CartItemDto> itemDtos = items.stream().map(ci -> {
            ProductVariant v = ci.getVariant();
            Product p = v.getProduct();
            BigDecimal unitPrice = v.getPriceOverride() != null ? v.getPriceOverride() : p.getSellingPrice();
            BigDecimal mrp = p.getMrp();
            BigDecimal qty = BigDecimal.valueOf(ci.getQuantity());
            BigDecimal lineTotal = unitPrice.multiply(qty);
            BigDecimal lineSavings = mrp.subtract(unitPrice).max(BigDecimal.ZERO).multiply(qty);
            String imageUrl = p.getImages().isEmpty() ? null : p.getImages().getFirst().getUrl();

            return CartResponse.CartItemDto.builder()
                    .id(ci.getId())
                    .variantId(v.getId())
                    .productId(p.getId())
                    .slug(p.getSlug())
                    .title(p.getTitle())
                    .brand(p.getBrand())
                    .colorName(v.getColorName())
                    .colorHex(v.getColorHex())
                    .sizeLabel(v.getSizeLabel())
                    .stockQty(v.getStockQty())
                    .quantity(ci.getQuantity())
                    .unitPrice(unitPrice)
                    .mrp(mrp)
                    .lineTotal(lineTotal)
                    .lineSavings(lineSavings)
                    .imageUrl(imageUrl)
                    .shipsInLabel(p.getShipsInLabel())
                    .build();
        }).toList();

        int totalQty = itemDtos.stream().mapToInt(CartResponse.CartItemDto::getQuantity).sum();
        BigDecimal totalMrp = itemDtos.stream()
                .map(i -> i.getMrp().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal subtotal = itemDtos.stream()
                .map(CartResponse.CartItemDto::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal bagDiscount = totalMrp.subtract(subtotal).max(BigDecimal.ZERO);

        BigDecimal deliveryFee = (subtotal.compareTo(BigDecimal.ZERO) > 0
                && subtotal.compareTo(FREE_DELIVERY_THRESHOLD) < 0)
                ? STANDARD_DELIVERY_FEE
                : BigDecimal.ZERO;
        BigDecimal totalAmount = subtotal.add(deliveryFee);
        BigDecimal amountToFree = subtotal.compareTo(FREE_DELIVERY_THRESHOLD) >= 0
                ? BigDecimal.ZERO
                : FREE_DELIVERY_THRESHOLD.subtract(subtotal);

        return CartResponse.builder()
                .sessionId(sessionId)
                .items(itemDtos)
                .totalQuantity(totalQty)
                .totalMrp(totalMrp)
                .bagDiscount(bagDiscount)
                .subtotal(subtotal)
                .deliveryFee(deliveryFee)
                .totalAmount(totalAmount)
                .freeDeliveryThreshold(FREE_DELIVERY_THRESHOLD)
                .amountToFreeDelivery(amountToFree)
                .build();
    }
}
