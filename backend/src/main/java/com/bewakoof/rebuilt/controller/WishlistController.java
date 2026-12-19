package com.bewakoof.rebuilt.controller;

import com.bewakoof.rebuilt.dto.ApiErrorResponse;
import com.bewakoof.rebuilt.dto.WishlistResponse;
import com.bewakoof.rebuilt.security.UserPrincipal;
import com.bewakoof.rebuilt.service.WishlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@Validated
@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
@Tag(name = "Wishlist", description = "Guest (X-Session-Id) and authenticated user wishlist endpoints")
public class WishlistController {

    private final WishlistService wishlistService;

    private String resolveSession(String sessionId, UserPrincipal principal) {
        if (principal != null) return sessionId != null ? sessionId.trim() : null;
        if (sessionId == null || sessionId.isBlank()) {
            throw new IllegalArgumentException("X-Session-Id header is required for guest wishlist");
        }
        return sessionId.trim();
    }

    @GetMapping
    @Operation(summary = "Get wishlist for authenticated user or guest session")
    public WishlistResponse getWishlist(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Long userId = principal != null ? principal.getUserId() : null;
        return wishlistService.getWishlist(resolveSession(sessionId, principal), userId);
    }

    @PostMapping("/{productId}")
    @Operation(summary = "Add product to wishlist")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Wishlist updated"),
            @ApiResponse(responseCode = "404", description = "Product not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public WishlistResponse addToWishlist(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable @Positive Long productId
    ) {
        Long userId = principal != null ? principal.getUserId() : null;
        return wishlistService.addWishlistItem(resolveSession(sessionId, principal), userId, productId);
    }

    @DeleteMapping("/{productId}")
    @Operation(summary = "Remove product from wishlist")
    public WishlistResponse removeFromWishlist(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable @Positive Long productId
    ) {
        Long userId = principal != null ? principal.getUserId() : null;
        return wishlistService.removeWishlistItem(resolveSession(sessionId, principal), userId, productId);
    }
}
