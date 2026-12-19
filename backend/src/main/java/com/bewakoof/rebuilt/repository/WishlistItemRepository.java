package com.bewakoof.rebuilt.repository;

import com.bewakoof.rebuilt.entity.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findBySessionIdOrderByCreatedAtDesc(String sessionId);
    Optional<WishlistItem> findBySessionIdAndProductId(String sessionId, Long productId);
    void deleteBySessionIdAndProductId(String sessionId, Long productId);
}
