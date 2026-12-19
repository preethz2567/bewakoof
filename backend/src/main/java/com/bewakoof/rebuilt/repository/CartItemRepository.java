package com.bewakoof.rebuilt.repository;

import com.bewakoof.rebuilt.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByCartId(Long cartId);
    Optional<CartItem> findByCartIdAndVariantId(Long cartId, Long variantId);
    Optional<CartItem> findByIdAndCartSessionId(Long id, String sessionId);
    Optional<CartItem> findByIdAndCartUserId(Long id, Long userId);
}
