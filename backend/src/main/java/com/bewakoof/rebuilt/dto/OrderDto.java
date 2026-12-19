package com.bewakoof.rebuilt.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderDto {
    private Long id;
    private String orderNumber;
    private String status;
    private Map<String, Object> addressSnapshot;
    private BigDecimal totalMrp;
    private BigDecimal bagDiscount;
    private BigDecimal deliveryFee;
    private BigDecimal totalAmount;
    private Instant createdAt;
    private List<OrderItemDto> items;
    private List<TrackingStepDto> timeline;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemDto {
        private Long id;
        private Long productId;
        private Long variantId;
        private String title;
        private String brand;
        private String colorName;
        private String colorHex;
        private String sizeLabel;
        private String imageUrl;
        private BigDecimal unitPrice;
        private BigDecimal mrp;
        private Integer quantity;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TrackingStepDto {
        private String stage;
        private String label;
        private boolean completed;
        private Instant timestamp;
    }
}
