package com.bewakoof.rebuilt.controller;

import com.bewakoof.rebuilt.dto.AddCartItemRequest;
import com.bewakoof.rebuilt.dto.AddOutfitRequest;
import com.bewakoof.rebuilt.dto.AddOutfitResponse;
import com.bewakoof.rebuilt.dto.ApiErrorResponse;
import com.bewakoof.rebuilt.dto.CartResponse;
import com.bewakoof.rebuilt.dto.UpdateCartItemRequest;
import com.bewakoof.rebuilt.security.UserPrincipal;
import com.bewakoof.rebuilt.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@Validated
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@Tag(name = "Cart", description = "Guest (X-Session-Id) and authenticated user shopping bag endpoints")
public class CartController {

    private final CartService cartService;

    private String resolveSession(String sessionId, UserPrincipal principal) {
        if (principal != null) return sessionId != null ? sessionId.trim() : null;
        if (sessionId == null || sessionId.isBlank()) {
            throw new IllegalArgumentException("X-Session-Id header is required for guest cart");
        }
        return sessionId.trim();
    }

    @GetMapping
    @Operation(summary = "Get cart for authenticated user or guest session")
    public CartResponse getCart(
            @Parameter(description = "Guest session ID (required when unauthenticated)")
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Long userId = principal != null ? principal.getUserId() : null;
        return cartService.getCart(resolveSession(sessionId, principal), userId);
    }

    @PostMapping("/items")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Add variant to cart with transactional stock lock")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Item added"),
            @ApiResponse(responseCode = "404", description = "Variant not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Insufficient stock",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public CartResponse addItem(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AddCartItemRequest request
    ) {
        Long userId = principal != null ? principal.getUserId() : null;
        return cartService.addItem(resolveSession(sessionId, principal), userId, request);
    }

    @PostMapping("/outfit")
    @Operation(
            summary = "Add full outfit to cart",
            description = "Adds only outfit items not already in the cart (same variant) in one transactional call with stock checks."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Outfit processed with added, skipped, and outOfStock lists"),
            @ApiResponse(responseCode = "400", description = "Invalid outfit payload",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Variant not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public AddOutfitResponse addOutfit(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AddOutfitRequest request
    ) {
        Long userId = principal != null ? principal.getUserId() : null;
        return cartService.addOutfit(resolveSession(sessionId, principal), userId, request);
    }

    @PatchMapping("/items/{id}")
    @Operation(summary = "Update cart item quantity with transactional stock lock")
    public CartResponse updateItem(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable @Positive Long id,
            @Valid @RequestBody UpdateCartItemRequest request
    ) {
        Long userId = principal != null ? principal.getUserId() : null;
        return cartService.updateItemQuantity(resolveSession(sessionId, principal), userId, id, request);
    }

    @DeleteMapping("/items/{id}")
    @Operation(summary = "Remove item from cart")
    public CartResponse removeItem(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable @Positive Long id
    ) {
        Long userId = principal != null ? principal.getUserId() : null;
        return cartService.removeItem(resolveSession(sessionId, principal), userId, id);
    }
}
