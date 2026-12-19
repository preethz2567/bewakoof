package com.bewakoof.rebuilt.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 200)
    private String slug;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(nullable = false, length = 120)
    private String brand;

    @Column(length = 120)
    private String collaboration;

    @Column(nullable = false, length = 16)
    private String gender;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(length = 16)
    private String slot;

    @Column(length = 16)
    private String fit;

    @Column(length = 16)
    private String occasion;

    @ElementCollection
    @CollectionTable(name = "product_style_tags", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "tag")
    @Builder.Default
    private List<String> styleTags = new ArrayList<>();

    @Column(length = 64)
    private String pattern;

    @Column(name = "fabric_tag", length = 80)
    private String fabricTag;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "care_notes", columnDefinition = "TEXT")
    private String careNotes;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json")
    private Map<String, String> highlights;

    @Column(name = "selling_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal sellingPrice;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal mrp;

    @Column(name = "discount_percent", nullable = false)
    private Integer discountPercent;

    @Column(name = "rating_avg", nullable = false, precision = 2, scale = 1)
    private BigDecimal ratingAvg;

    @Column(name = "rating_count", nullable = false)
    private Integer ratingCount;

    @Column(name = "is_bestseller", nullable = false)
    private Boolean isBestseller;

    @Column(name = "is_new_arrival", nullable = false)
    private Boolean isNewArrival;

    @Column(name = "popularity_score", nullable = false)
    private Integer popularityScore;

    @Column(name = "ships_in_label", nullable = false, length = 64)
    private String shipsInLabel;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    @Builder.Default
    private List<ProductImage> images = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    @Builder.Default
    private List<ProductVariant> variants = new ArrayList<>();
}
