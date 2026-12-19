package com.bewakoof.rebuilt.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "product_variants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false, unique = true, length = 80)
    private String sku;

    @Column(name = "color_name", nullable = false, length = 64)
    private String colorName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "color_id")
    private ColorInfo color;

    @Column(name = "color_hex", nullable = false, length = 7, columnDefinition = "CHAR(7)")
    private String colorHex;

    @Column(name = "size_label", nullable = false, length = 16)
    private String sizeLabel;

    @Column(name = "stock_qty", nullable = false)
    private Integer stockQty;

    @Column(name = "price_override", precision = 10, scale = 2)
    private BigDecimal priceOverride;

    @Column(name = "is_default", nullable = false)
    private Boolean isDefault;
}
