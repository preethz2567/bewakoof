package com.bewakoof.rebuilt.dto;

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
public class SearchSuggestResponse {

    private String query;
    private List<CategorySuggestion> categories;
    private List<ProductSuggestion> products;
    private int totalCount;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategorySuggestion {
        private Long id;
        private String name;
        private String slug;
        private String genderScope;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductSuggestion {
        private Long id;
        private String title;
        private String brand;
        private String slug;
        private BigDecimal price;
        private BigDecimal mrp;
        private Integer discountPercent;
        private String imageUrl;
        private String categoryName;
        private String categorySlug;
    }
}
