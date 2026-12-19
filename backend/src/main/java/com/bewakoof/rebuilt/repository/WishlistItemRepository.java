package com.bewakoof.rebuilt.repository;

import com.bewakoof.rebuilt.entity.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {
    List<WishlistItem> findBySessionIdOrderByCreatedAtDesc(String sessionId);
    void deleteBySessionIdAndProductId(String sessionId, Long productId);
}
