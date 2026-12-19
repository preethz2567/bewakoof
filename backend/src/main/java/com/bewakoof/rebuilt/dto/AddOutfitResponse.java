package com.bewakoof.rebuilt.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddOutfitResponse {

    private List<OutfitItemResult> added;
    private List<OutfitItemResult> skipped;
    private List<OutfitItemResult> outOfStock;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OutfitItemResult {
        private Long productId;
        private Long variantId;
        private String title;
        private String sizeLabel;
        private String colorName;
        private String reason;
    }
}
