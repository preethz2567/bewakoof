package com.bewakoof.rebuilt.repository;

import com.bewakoof.rebuilt.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findAllByOrderBySortOrderAsc();
    Optional<Category> findBySlug(String slug);
    List<Category> findTop8ByNameContainingIgnoreCaseOrSlugContainingIgnoreCaseOrderBySortOrderAsc(String name, String slug);
}
