package com.bewakoof.rebuilt.dto;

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
}
