package com.bewakoof.rebuilt.repository;

import com.bewakoof.rebuilt.entity.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findBySessionIdOrderByCreatedAtDesc(String sessionId);
    List<WishlistItem> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<WishlistItem> findBySessionIdAndProductId(String sessionId, Long productId);
    Optional<WishlistItem> findByUserIdAndProductId(Long userId, Long productId);
    void deleteBySessionIdAndProductId(String sessionId, Long productId);
    void deleteByUserIdAndProductId(Long userId, Long productId);
}
