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
    public WishlistResponse getWishlist(String sessionId) {
        List<ProductSummaryDto> items = wishlistRepository.findBySessionIdOrderByCreatedAtDesc(sessionId)
                .stream()
                .map(wi -> productService.toSummaryDto(wi.getProduct()))
                .toList();

        return WishlistResponse.builder()
                .sessionId(sessionId)
                .totalItems(items.size())
                .items(items)
                .build();
    }

    @Transactional
    public WishlistResponse addWishlistItem(String sessionId, Long productId) {
        Product product = productRepository.findByIdWithCategory(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product with id " + productId + " not found"));

        if (wishlistRepository.findBySessionIdAndProductId(sessionId, productId).isEmpty()) {
            wishlistRepository.save(WishlistItem.builder()
                    .sessionId(sessionId)
                    .product(product)
                    .createdAt(Instant.now())
                    .build());
        }

        return getWishlist(sessionId);
    }

    @Transactional
    public WishlistResponse removeWishlistItem(String sessionId, Long productId) {
        wishlistRepository.deleteBySessionIdAndProductId(sessionId, productId);
        wishlistRepository.flush();
        return getWishlist(sessionId);
    }
}
