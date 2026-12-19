package com.bewakoof.rebuilt.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Full product detail payload")
public class ProductDetailDto {
    private Long id;
    private String slug;
    private String title;
    private String brand;
    private String collaboration;
    private String gender;
    private CategorySummaryDto category;
    private String fit;
    private String pattern;
    private String fabricTag;
    private String description;
    private String careNotes;
    private Map<String, String> highlights;
    private BigDecimal sellingPrice;
    private BigDecimal mrp;
    private Integer discountPercent;
    private BigDecimal ratingAvg;
    private Integer ratingCount;
    private Boolean isBestseller;
    private Boolean isNewArrival;
    private String shipsInLabel;
    private List<ProductImageDto> images;
    private List<ProductVariantDto> variants;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategorySummaryDto {
        private Long id;
        private String slug;
        private String name;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductImageDto {
        private Long id;
        private String url;
        private String alt;
        private Integer sortOrder;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductVariantDto {
        private Long id;
        private String sku;
        private String colorName;
        private String colorHex;
        private String sizeLabel;
        private Integer stockQty;
        private BigDecimal effectivePrice;
        private Boolean isDefault;
    }
}
