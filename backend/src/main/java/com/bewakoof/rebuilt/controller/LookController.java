package com.bewakoof.rebuilt.controller;

import com.bewakoof.rebuilt.dto.ApiErrorResponse;
import com.bewakoof.rebuilt.dto.LookDtos.AlternativesResponse;
import com.bewakoof.rebuilt.dto.LookDtos.LookResponse;
import com.bewakoof.rebuilt.dto.LookDtos.RescoreRequest;
import com.bewakoof.rebuilt.dto.LookDtos.RescoreResponse;
import com.bewakoof.rebuilt.security.UserPrincipal;
import com.bewakoof.rebuilt.service.LookService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Validated
@RestController
@RequestMapping("/api/looks")
@RequiredArgsConstructor
@Tag(name = "Outfit Styling Engine", description = "Rule-based Shop the Look endpoints")
public class LookController {

    private final LookService lookService;

    @GetMapping
    @Operation(
            summary = "Generate 4 styled looks for a product",
            description = "Returns Streetwear, Casual, Minimal, and Trendy looks with the pinned product fixed in its slot."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "4 styled looks generated"),
            @ApiResponse(
                    responseCode = "404",
                    description = "Product not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
            )
    })
    public LookResponse getLooks(
            @Parameter(description = "Pinned product ID", required = true)
            @RequestParam @Positive(message = "productId must be positive") Long productId,
            @Parameter(description = "Optional guest session ID to mark inCart items")
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return lookService.getLooks(productId, sessionId, principal != null ? principal.getUserId() : null);
    }

    @GetMapping("/alternatives")
    @Operation(
            summary = "Get ranked slot alternatives",
            description = "Returns ranked replacement products for one slot with score deltas relative to currentItems."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Ranked alternatives returned"),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid slot or parameters",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Product not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
            )
    })
    public AlternativesResponse getAlternatives(
            @Parameter(description = "Pinned product ID", required = true)
            @RequestParam @Positive(message = "productId must be positive") Long productId,
            @Parameter(description = "Target slot (TOP, BOTTOM, LAYER, ACCESSORY, FOOTWEAR)", required = true)
            @RequestParam @NotBlank(message = "slot is required") String slot,
            @Parameter(description = "Comma-separated product IDs currently in the look")
            @RequestParam(required = false) List<Long> currentItems,
            @Parameter(description = "Optional template name (Streetwear, Casual, Minimal, Trendy)")
            @RequestParam(required = false) String templateName,
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return lookService.getAlternatives(
                productId,
                slot,
                currentItems,
                templateName,
                sessionId,
                principal != null ? principal.getUserId() : null
        );
    }

    @PostMapping("/rescore")
    @Operation(
            summary = "Rescore a customized look",
            description = "Evaluates total price, overall score, breakdown, palette, and reasons for a custom item set."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Rescored look returned"),
            @ApiResponse(
                    responseCode = "400",
                    description = "Validation error",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Product not found",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class))
            )
    })
    public RescoreResponse rescoreLook(
            @Valid @RequestBody RescoreRequest request,
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return lookService.rescore(request, sessionId, principal != null ? principal.getUserId() : null);
    }
}
