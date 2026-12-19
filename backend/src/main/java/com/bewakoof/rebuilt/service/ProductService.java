package com.bewakoof.rebuilt.service;

import com.bewakoof.rebuilt.dto.PagedProductsResponse;
import com.bewakoof.rebuilt.dto.ProductDetailDto;
import com.bewakoof.rebuilt.dto.ProductSummaryDto;
import com.bewakoof.rebuilt.entity.Product;
import com.bewakoof.rebuilt.entity.ProductImage;
import com.bewakoof.rebuilt.entity.ProductVariant;
import com.bewakoof.rebuilt.exception.ResourceNotFoundException;
import com.bewakoof.rebuilt.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public PagedProductsResponse listProducts(
            String category,
            String gender,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String size,
            String q,
            String sortKey,
            int page,
            int pageSize
    ) {
        if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0) {
            throw new IllegalArgumentException("minPrice cannot be greater than maxPrice");
        }

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (category != null && !category.isBlank()) {
                String trimmed = category.trim();
                if (trimmed.chars().allMatch(Character::isDigit)) {
                    predicates.add(cb.equal(root.get("category").get("id"), Long.parseLong(trimmed)));
                } else {
                    predicates.add(cb.equal(cb.lower(root.get("category").get("slug")), trimmed.toLowerCase()));
                }
            }

            if (gender != null && !gender.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("gender")), gender.trim().toLowerCase()));
            }

            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("sellingPrice"), minPrice));
            }

            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("sellingPrice"), maxPrice));
            }

            if (size != null && !size.isBlank()) {
                Subquery<Long> sub = query.subquery(Long.class);
                Root<ProductVariant> vRoot = sub.from(ProductVariant.class);
                sub.select(vRoot.get("product").get("id"))
                        .where(
                                cb.equal(vRoot.get("product").get("id"), root.get("id")),
                                cb.equal(cb.lower(vRoot.get("sizeLabel")), size.trim().toLowerCase()),
                                cb.greaterThan(vRoot.get("stockQty"), 0)
                        );
                predicates.add(cb.exists(sub));
            }

            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("brand")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("collaboration"), "")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("fit"), "")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("pattern"), "")), pattern)
                ));
            }

            return cb.and(predicates.toArray(Predicate[]::new));
        };

        Pageable pageable = PageRequest.of(page, pageSize, resolveSort(sortKey));
        Page<Product> result = productRepository.findAll(spec, pageable);

        return PagedProductsResponse.builder()
                .items(result.getContent().stream().map(this::toSummaryDto).toList())
                .page(result.getNumber())
                .size(result.getSize())
                .totalItems(result.getTotalElements())
                .totalPages(result.getTotalPages())
                .hasNext(result.hasNext())
                .build();
    }

    @Transactional(readOnly = true)
    public ProductDetailDto getProductById(Long id) {
        Product product = productRepository.findByIdWithCategory(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product with id " + id + " not found"));
        return toDetailDto(product);
    }

    private Sort resolveSort(String sortKey) {
        if (sortKey == null || sortKey.isBlank()) {
            return Sort.by(Sort.Order.desc("popularityScore"), Sort.Order.desc("ratingCount"));
        }
        return switch (sortKey.trim().toLowerCase()) {
            case "bestseller" -> Sort.by(Sort.Order.desc("isBestseller"), Sort.Order.desc("popularityScore"));
            case "new" -> Sort.by(Sort.Order.desc("isNewArrival"), Sort.Order.desc("createdAt"));
            case "price_asc" -> Sort.by(Sort.Order.asc("sellingPrice"), Sort.Order.asc("id"));
            case "price_desc" -> Sort.by(Sort.Order.desc("sellingPrice"), Sort.Order.asc("id"));
            default -> Sort.by(Sort.Order.desc("popularityScore"), Sort.Order.desc("ratingCount"));
        };
    }

    private ProductSummaryDto toSummaryDto(Product p) {
        String primaryImage = p.getImages().isEmpty() ? null : p.getImages().getFirst().getUrl();

        List<String> sizes = p.getVariants().stream()
                .filter(v -> v.getStockQty() != null && v.getStockQty() > 0)
                .map(ProductVariant::getSizeLabel)
                .distinct()
                .toList();

        Map<String, String> colorMap = new LinkedHashMap<>();
        for (ProductVariant v : p.getVariants()) {
            colorMap.putIfAbsent(v.getColorName(), v.getColorHex());
        }
        List<ProductSummaryDto.ColorSwatchDto> colors = colorMap.entrySet().stream()
                .map(e -> ProductSummaryDto.ColorSwatchDto.builder()
                        .colorName(e.getKey())
                        .colorHex(e.getValue())
                        .build())
                .toList();

        return ProductSummaryDto.builder()
                .id(p.getId())
                .slug(p.getSlug())
                .title(p.getTitle())
                .brand(p.getBrand())
                .collaboration(p.getCollaboration())
                .gender(p.getGender())
                .categorySlug(p.getCategory().getSlug())
                .categoryName(p.getCategory().getName())
                .fit(p.getFit())
                .pattern(p.getPattern())
                .sellingPrice(p.getSellingPrice())
                .mrp(p.getMrp())
                .discountPercent(p.getDiscountPercent())
                .ratingAvg(p.getRatingAvg())
                .ratingCount(p.getRatingCount())
                .isBestseller(p.getIsBestseller())
                .isNewArrival(p.getIsNewArrival())
                .primaryImageUrl(primaryImage)
                .availableSizes(sizes)
                .colors(colors)
                .build();
    }

    private ProductDetailDto toDetailDto(Product p) {
        List<ProductDetailDto.ProductImageDto> imageDtos = p.getImages().stream()
                .map((ProductImage img) -> ProductDetailDto.ProductImageDto.builder()
                        .id(img.getId())
                        .url(img.getUrl())
                        .alt(img.getAlt())
                        .sortOrder(img.getSortOrder())
                        .build())
                .toList();

        List<ProductDetailDto.ProductVariantDto> variantDtos = p.getVariants().stream()
                .map((ProductVariant v) -> ProductDetailDto.ProductVariantDto.builder()
                        .id(v.getId())
                        .sku(v.getSku())
                        .colorName(v.getColorName())
                        .colorHex(v.getColorHex())
                        .sizeLabel(v.getSizeLabel())
                        .stockQty(v.getStockQty())
                        .effectivePrice(v.getPriceOverride() != null ? v.getPriceOverride() : p.getSellingPrice())
                        .isDefault(v.getIsDefault())
                        .build())
                .toList();

        return ProductDetailDto.builder()
                .id(p.getId())
                .slug(p.getSlug())
                .title(p.getTitle())
                .brand(p.getBrand())
                .collaboration(p.getCollaboration())
                .gender(p.getGender())
                .category(ProductDetailDto.CategorySummaryDto.builder()
                        .id(p.getCategory().getId())
                        .slug(p.getCategory().getSlug())
                        .name(p.getCategory().getName())
                        .build())
                .fit(p.getFit())
                .pattern(p.getPattern())
                .fabricTag(p.getFabricTag())
                .description(p.getDescription())
                .careNotes(p.getCareNotes())
                .highlights(p.getHighlights())
                .sellingPrice(p.getSellingPrice())
                .mrp(p.getMrp())
                .discountPercent(p.getDiscountPercent())
                .ratingAvg(p.getRatingAvg())
                .ratingCount(p.getRatingCount())
                .isBestseller(p.getIsBestseller())
                .isNewArrival(p.getIsNewArrival())
                .shipsInLabel(p.getShipsInLabel())
                .images(imageDtos)
                .variants(variantDtos)
                .build();
    }
}
