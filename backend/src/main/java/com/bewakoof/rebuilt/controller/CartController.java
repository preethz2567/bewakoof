package com.bewakoof.rebuilt.controller;

import com.bewakoof.rebuilt.dto.AddCartItemRequest;
import com.bewakoof.rebuilt.dto.ApiErrorResponse;
import com.bewakoof.rebuilt.dto.CartResponse;
import com.bewakoof.rebuilt.dto.UpdateCartItemRequest;
import com.bewakoof.rebuilt.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@Validated
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@Tag(name = "Cart", description = "Session-scoped shopping bag endpoints")
public class CartController {

    private final CartService cartService;

    @GetMapping
    @Operation(summary = "Get cart for session")
    public CartResponse getCart(
            @Parameter(description = "Client session identifier", required = true)
            @RequestHeader("X-Session-Id") @NotBlank @Size(max = 128) String sessionId
    ) {
        return cartService.getCart(sessionId.trim());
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
            @RequestHeader("X-Session-Id") @NotBlank @Size(max = 128) String sessionId,
            @Valid @RequestBody AddCartItemRequest request
    ) {
        return cartService.addItem(sessionId.trim(), request);
    }

    @PatchMapping("/items/{id}")
    @Operation(summary = "Update cart item quantity with transactional stock lock")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Item updated"),
            @ApiResponse(responseCode = "404", description = "Cart item not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Insufficient stock",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public CartResponse updateItem(
            @RequestHeader("X-Session-Id") @NotBlank @Size(max = 128) String sessionId,
            @PathVariable @Positive Long id,
            @Valid @RequestBody UpdateCartItemRequest request
    ) {
        return cartService.updateItemQuantity(sessionId.trim(), id, request);
    }

    @DeleteMapping("/items/{id}")
    @Operation(summary = "Remove item from cart")
    public CartResponse removeItem(
            @RequestHeader("X-Session-Id") @NotBlank @Size(max = 128) String sessionId,
            @PathVariable @Positive Long id
    ) {
        return cartService.removeItem(sessionId.trim(), id);
    }
}
