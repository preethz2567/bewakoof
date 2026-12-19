package com.bewakoof.rebuilt.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

public class LookDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LookResponse {
        private Long pinnedProductId;
        private List<GeneratedLook> looks;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GeneratedLook {
        private String templateName;
        private String colourStrategy;
        private List<LookItem> items;
        private BigDecimal totalPrice;
        private double overallScore;
        private ScoreBreakdown scoreBreakdown;
        private List<String> palette;
        private List<String> reasons;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LookItem {
        private String slot;
        private boolean pinned;
        private boolean inCart;
        private Long productId;
        private String slug;
        private String title;
        private String brand;
        private BigDecimal sellingPrice;
        private BigDecimal mrp;
        private String imageUrl;
        private Long defaultVariantId;
        private String sizeLabel;
        private String colorName;
        private String colorHex;
        private String fit;
        private String occasion;
        private List<String> styleTags;
        private List<SizeOption> availableSizes;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SizeOption {
        private Long variantId;
        private String sizeLabel;
        private Integer stockQty;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ScoreBreakdown {
        private double colourHarmony;
        private double styleTagOverlap;
        private double occasionAndFit;
        private double priceBandProximity;
        private double tiebreaker;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AlternativesResponse {
        private Long pinnedProductId;
        private String slot;
        private String templateName;
        private double baselineScore;
        private List<AlternativeItem> alternatives;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AlternativeItem {
        private LookItem item;
        private double newOverallScore;
        private double scoreDelta;
        private ScoreBreakdown scoreBreakdown;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RescoreRequest {
        @NotNull(message = "pinnedProductId is required")
        private Long pinnedProductId;

        @NotEmpty(message = "items must not be empty")
        private List<Long> items;

        private String templateName;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RescoreResponse {
        private Long pinnedProductId;
        private String templateName;
        private List<LookItem> items;
        private BigDecimal totalPrice;
        private double overallScore;
        private ScoreBreakdown scoreBreakdown;
        private List<String> palette;
        private List<String> reasons;
    }
}
