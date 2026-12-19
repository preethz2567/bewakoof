package com.bewakoof.rebuilt.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddOutfitRequest {

    @NotEmpty(message = "items must not be empty")
    @Valid
    private List<OutfitItemInput> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OutfitItemInput {
        @NotNull(message = "productId is required")
        @Positive(message = "productId must be positive")
        private Long productId;

        @NotNull(message = "variantId is required")
        @Positive(message = "variantId must be positive")
        private Long variantId;
    }
}
