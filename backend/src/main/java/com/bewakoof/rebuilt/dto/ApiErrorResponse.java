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
@Schema(description = "Standard API error response")
public class ApiErrorResponse {
    @Schema(example = "RESOURCE_NOT_FOUND")
    private String code;

    @Schema(example = "Product with id 999 not found")
    private String message;
}
