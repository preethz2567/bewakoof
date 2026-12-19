package com.bewakoof.rebuilt.controller;

import com.bewakoof.rebuilt.dto.ApiErrorResponse;
import com.bewakoof.rebuilt.dto.WishlistResponse;
import com.bewakoof.rebuilt.service.WishlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@Validated
@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
@Tag(name = "Wishlist", description = "Session-scoped wishlist endpoints")
public class WishlistController {

    private final WishlistService wishlistService;

    @GetMapping
    @Operation(summary = "Get wishlist for session")
    public WishlistResponse getWishlist(
            @RequestHeader("X-Session-Id") @NotBlank @Size(max = 128) String sessionId
    ) {
        return wishlistService.getWishlist(sessionId.trim());
    }

    @PostMapping("/{productId}")
    @Operation(summary = "Add product to wishlist")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Wishlist updated"),
            @ApiResponse(responseCode = "404", description = "Product not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public WishlistResponse addToWishlist(
            @RequestHeader("X-Session-Id") @NotBlank @Size(max = 128) String sessionId,
            @PathVariable @Positive Long productId
    ) {
        return wishlistService.addWishlistItem(sessionId.trim(), productId);
    }

    @DeleteMapping("/{productId}")
    @Operation(summary = "Remove product from wishlist")
    public WishlistResponse removeFromWishlist(
            @RequestHeader("X-Session-Id") @NotBlank @Size(max = 128) String sessionId,
            @PathVariable @Positive Long productId
    ) {
        return wishlistService.removeWishlistItem(sessionId.trim(), productId);
    }
}
