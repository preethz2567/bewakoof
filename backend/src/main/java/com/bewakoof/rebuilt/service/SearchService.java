package com.bewakoof.rebuilt.service;

import com.bewakoof.rebuilt.dto.SearchSuggestResponse;
import com.bewakoof.rebuilt.entity.Category;
import com.bewakoof.rebuilt.entity.Product;
import com.bewakoof.rebuilt.repository.CategoryRepository;
import com.bewakoof.rebuilt.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SearchService {

    private static final int MAX_TOTAL_SUGGESTIONS = 8;
    private static final int MAX_CATEGORY_SUGGESTIONS = 3;

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public SearchSuggestResponse suggest(String q) {
        String trimmed = q == null ? "" : q.trim();
        if (trimmed.isEmpty()) {
            return SearchSuggestResponse.builder()
                    .query("")
                    .categories(List.of())
                    .products(List.of())
                    .totalCount(0)
                    .build();
        }

        List<Category> matchedCategories = categoryRepository
                .findTop8ByNameContainingIgnoreCaseOrSlugContainingIgnoreCaseOrderBySortOrderAsc(trimmed, trimmed)
                .stream()
                .limit(MAX_CATEGORY_SUGGESTIONS)
                .toList();

        int remainingSlots = MAX_TOTAL_SUGGESTIONS - matchedCategories.size();

        List<Product> matchedProducts = remainingSlots > 0
                ? productRepository.searchSuggestions(trimmed, PageRequest.of(0, remainingSlots))
                : List.of();

        List<SearchSuggestResponse.CategorySuggestion> categoryDtos = matchedCategories.stream()
                .map(c -> SearchSuggestResponse.CategorySuggestion.builder()
                        .id(c.getId())
                        .name(c.getName())
                        .slug(c.getSlug())
                        .genderScope(c.getGenderScope())
                        .build())
                .toList();

        List<SearchSuggestResponse.ProductSuggestion> productDtos = matchedProducts.stream()
                .map(p -> SearchSuggestResponse.ProductSuggestion.builder()
                        .id(p.getId())
                        .title(p.getTitle())
                        .brand(p.getBrand())
                        .slug(p.getSlug())
                        .price(p.getSellingPrice())
                        .mrp(p.getMrp())
                        .discountPercent(p.getDiscountPercent())
                        .imageUrl(p.getImages().isEmpty() ? null : p.getImages().get(0).getUrl())
                        .categoryName(p.getCategory() != null ? p.getCategory().getName() : null)
                        .categorySlug(p.getCategory() != null ? p.getCategory().getSlug() : null)
                        .build())
                .toList();

        return SearchSuggestResponse.builder()
                .query(trimmed)
                .categories(categoryDtos)
                .products(productDtos)
                .totalCount(categoryDtos.size() + productDtos.size())
                .build();
    }
}
