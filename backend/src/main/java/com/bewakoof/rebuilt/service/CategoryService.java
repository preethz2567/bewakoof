package com.bewakoof.rebuilt.service;

import com.bewakoof.rebuilt.dto.CategoryDto;
import com.bewakoof.rebuilt.repository.CategoryRepository;
import com.bewakoof.rebuilt.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Transactional(readOnly = true)
    public List<CategoryDto> listCategories() {
        return categoryRepository.findAllByOrderBySortOrderAsc().stream()
                .map(c -> CategoryDto.builder()
                        .id(c.getId())
                        .slug(c.getSlug())
                        .name(c.getName())
                        .genderScope(c.getGenderScope())
                        .imageUrl(c.getImageUrl())
                        .sortOrder(c.getSortOrder())
                        .productCount(productRepository.countByCategoryId(c.getId()))
                        .build())
                .toList();
    }
}
