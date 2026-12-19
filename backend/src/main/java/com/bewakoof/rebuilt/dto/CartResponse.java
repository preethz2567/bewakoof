package com.bewakoof.rebuilt.dto;

import io.swagger.v3.oas.annotations.media.Schema;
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
@Schema(description = "Session shopping bag state and price summary")
public class CartResponse {
    private String sessionId;
    private List<CartItemDto> items;
    private int totalQuantity;
    private BigDecimal totalMrp;
    private BigDecimal bagDiscount;
    private BigDecimal subtotal;
    private BigDecimal deliveryFee;
    private BigDecimal totalAmount;
    private BigDecimal freeDeliveryThreshold;
    private BigDecimal amountToFreeDelivery;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CartItemDto {
        private Long id;
        private Long variantId;
        private Long productId;
        private String slug;
        private String title;
        private String brand;
        private String colorName;
        private String colorHex;
        private String sizeLabel;
        private Integer stockQty;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal mrp;
        private BigDecimal lineTotal;
        private BigDecimal lineSavings;
        private String imageUrl;
        private String shipsInLabel;
    }
}
