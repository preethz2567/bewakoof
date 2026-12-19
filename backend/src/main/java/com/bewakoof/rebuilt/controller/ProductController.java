package com.bewakoof.rebuilt.controller;

import com.bewakoof.rebuilt.dto.ApiErrorResponse;
import com.bewakoof.rebuilt.dto.PagedProductsResponse;
import com.bewakoof.rebuilt.dto.ProductDetailDto;
import com.bewakoof.rebuilt.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@Validated
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@Tag(name = "Products", description = "Catalog filtering, sorting, search, and product detail endpoints")
public class ProductController {

    private final ProductService productService;

    @GetMapping
    @Operation(
            summary = "List and filter products",
            description = "Server-side filtering by category, gender, price range, size, search query q, sorting, and pagination."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Paginated product results"),
            @ApiResponse(responseCode = "400", description = "Invalid query parameter",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public PagedProductsResponse listProducts(
            @Parameter(description = "Category slug (e.g. men-t-shirts) or numeric category ID")
            @RequestParam(required = false) String category,

            @Parameter(description = "Gender filter: men, women, or unisex")
            @RequestParam(required = false)
            @Pattern(regexp = "^(men|women|unisex)$", flags = Pattern.Flag.CASE_INSENSITIVE, message = "gender must be men, women, or unisex")
            String gender,

            @Parameter(description = "Minimum selling price in INR")
            @RequestParam(required = false)
            @DecimalMin(value = "0.00", message = "minPrice must be >= 0")
            BigDecimal minPrice,

            @Parameter(description = "Maximum selling price in INR")
            @RequestParam(required = false)
            @DecimalMin(value = "0.00", message = "maxPrice must be >= 0")
            BigDecimal maxPrice,

            @Parameter(description = "In-stock size label (e.g. S, M, L, XL, UK 8, One Size)")
            @RequestParam(required = false) String size,

            @Parameter(description = "Search query across title, brand, collaboration, fit, pattern")
            @RequestParam(required = false) String q,

            @Parameter(description = "Sort order: popular, bestseller, new, price_asc, price_desc")
            @RequestParam(defaultValue = "popular")
            @Pattern(regexp = "^(popular|bestseller|new|price_asc|price_desc)$", flags = Pattern.Flag.CASE_INSENSITIVE,
                    message = "sort must be one of popular, bestseller, new, price_asc, price_desc")
            String sort,

            @Parameter(description = "0-based page index")
            @RequestParam(defaultValue = "0")
            @Min(value = 0, message = "page must be >= 0")
            int page,

            @Parameter(description = "Page size (1..48)")
            @RequestParam(defaultValue = "12")
            @Min(value = 1, message = "pageSize must be >= 1")
            @Max(value = 48, message = "pageSize must be <= 48")
            int pageSize
    ) {
        return productService.listProducts(category, gender, minPrice, maxPrice, size, q, sort, page, pageSize);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product details by ID", description = "Returns full product details, ordered images, and color/size variants.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Product found"),
            @ApiResponse(responseCode = "400", description = "Invalid product ID",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Product not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public ProductDetailDto getProductById(
            @Parameter(description = "Numeric product ID", example = "1")
            @PathVariable @Positive(message = "id must be a positive integer") Long id
    ) {
        return productService.getProductById(id);
    }
}
