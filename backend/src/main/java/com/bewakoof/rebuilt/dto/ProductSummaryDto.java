package com.bewakoof.rebuilt.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Product card summary for listing and search results")
public class ProductSummaryDto {
    private Long id;
    private String slug;
    private String title;
    private String brand;
    private String collaboration;
    private String gender;
    private String categorySlug;
    private String categoryName;
    private String fit;
    private String pattern;
    private BigDecimal sellingPrice;
    private BigDecimal mrp;
    private Integer discountPercent;
    private BigDecimal ratingAvg;
    private Integer ratingCount;
    private Boolean isBestseller;
    private Boolean isNewArrival;
    private String primaryImageUrl;
    private List<String> availableSizes;
    private List<ColorSwatchDto> colors;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ColorSwatchDto {
        private String colorName;
        private String colorHex;
    }
}
