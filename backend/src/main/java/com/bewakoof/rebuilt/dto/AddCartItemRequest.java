package com.bewakoof.rebuilt.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request payload to add a variant to cart")
public class AddCartItemRequest {

    @NotNull(message = "variantId is required")
    @Min(value = 1, message = "variantId must be positive")
    private Long variantId;

    @NotNull(message = "quantity is required")
    @Min(value = 1, message = "quantity must be at least 1")
    @Max(value = 10, message = "quantity cannot exceed 10")
    private Integer quantity;
}
