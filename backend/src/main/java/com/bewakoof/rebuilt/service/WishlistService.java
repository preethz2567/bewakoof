package com.bewakoof.rebuilt.service;

import com.bewakoof.rebuilt.dto.ProductSummaryDto;
import com.bewakoof.rebuilt.dto.WishlistResponse;
import com.bewakoof.rebuilt.entity.Product;
import com.bewakoof.rebuilt.entity.WishlistItem;
import com.bewakoof.rebuilt.exception.ResourceNotFoundException;
import com.bewakoof.rebuilt.repository.ProductRepository;
import com.bewakoof.rebuilt.repository.WishlistItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistItemRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;

    @Transactional(readOnly = true)
    public WishlistResponse getWishlist(String sessionId, Long userId) {
        List<WishlistItem> rows = userId != null
                ? wishlistRepository.findByUserIdOrderByCreatedAtDesc(userId)
                : wishlistRepository.findBySessionIdOrderByCreatedAtDesc(sessionId);

        List<ProductSummaryDto> items = rows.stream()
                .map(wi -> productService.toSummaryDto(wi.getProduct()))
                .toList();

        return WishlistResponse.builder()
                .sessionId(sessionId)
                .totalItems(items.size())
                .items(items)
                .build();
    }

    @Transactional
    public WishlistResponse addWishlistItem(String sessionId, Long userId, Long productId) {
        Product product = productRepository.findByIdWithCategory(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product with id " + productId + " not found"));

        boolean exists = userId != null
                ? wishlistRepository.findByUserIdAndProductId(userId, productId).isPresent()
                : wishlistRepository.findBySessionIdAndProductId(sessionId, productId).isPresent();

        if (!exists) {
            wishlistRepository.save(WishlistItem.builder()
                    .sessionId(userId != null ? null : sessionId)
                    .userId(userId)
                    .product(product)
                    .createdAt(Instant.now())
                    .build());
        }

        return getWishlist(sessionId, userId);
    }

    @Transactional
    public WishlistResponse removeWishlistItem(String sessionId, Long userId, Long productId) {
        if (userId != null) {
            wishlistRepository.deleteByUserIdAndProductId(userId, productId);
        } else {
            wishlistRepository.deleteBySessionIdAndProductId(sessionId, productId);
        }
        wishlistRepository.flush();
        return getWishlist(sessionId, userId);
    }

    @Transactional
    public void mergeGuestWishlist(String sessionId, Long userId) {
        if (sessionId == null || sessionId.isBlank()) return;
        List<WishlistItem> guestItems = wishlistRepository.findBySessionIdOrderByCreatedAtDesc(sessionId.trim());
        for (WishlistItem gi : guestItems) {
            boolean existsForUser = wishlistRepository
                    .findByUserIdAndProductId(userId, gi.getProduct().getId())
                    .isPresent();
            if (existsForUser) {
                wishlistRepository.delete(gi);
            } else {
                gi.setUserId(userId);
                gi.setSessionId(null);
                wishlistRepository.save(gi);
            }
        }
        wishlistRepository.flush();
    }
}
