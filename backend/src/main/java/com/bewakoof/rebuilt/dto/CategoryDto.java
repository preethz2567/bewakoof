package com.bewakoof.rebuilt.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Catalog category")
public class CategoryDto {
    private Long id;
    private String slug;
    private String name;
    private String genderScope;
    private String imageUrl;
    private Integer sortOrder;
    private Long productCount;
}
