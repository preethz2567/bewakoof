package com.bewakoof.rebuilt.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "order_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(name = "variant_id")
    private Long variantId;

    @Column(name = "title_snapshot", nullable = false, length = 255)
    private String titleSnapshot;

    @Column(name = "brand_snapshot", nullable = false, length = 120)
    private String brandSnapshot;

    @Column(name = "color_snapshot", nullable = false, length = 64)
    private String colorSnapshot;

    @Column(name = "color_hex_snapshot", nullable = false, length = 7, columnDefinition = "CHAR(7)")
    private String colorHexSnapshot;

    @Column(name = "size_label", nullable = false, length = 16)
    private String sizeLabel;

    @Column(name = "image_snapshot", length = 500)
    private String imageSnapshot;

    @Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal mrp;

    @Column(nullable = false)
    private Integer quantity;
}
