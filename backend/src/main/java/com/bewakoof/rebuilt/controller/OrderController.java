package com.bewakoof.rebuilt.controller;

import com.bewakoof.rebuilt.dto.CreateOrderRequest;
import com.bewakoof.rebuilt.dto.OrderDto;
import com.bewakoof.rebuilt.security.UserPrincipal;
import com.bewakoof.rebuilt.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Validated
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Tag(name = "Orders", description = "Order history, placement, tracking timeline, and dev status advancement")
public class OrderController {

    private final OrderService orderService;

    @GetMapping
    @Operation(summary = "List orders for authenticated user")
    public List<OrderDto> listOrders(@AuthenticationPrincipal UserPrincipal principal) {
        return orderService.listOrders(principal.getUserId());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get order detail and tracking timeline")
    public OrderDto getOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable @Positive Long id
    ) {
        return orderService.getOrder(principal.getUserId(), id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Place a demo order from current cart")
    public OrderDto createOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody(required = false) CreateOrderRequest request
    ) {
        return orderService.createOrderFromCart(principal.getUserId(), request);
    }

    @PatchMapping("/{id}/advance")
    @Operation(summary = "Dev endpoint: advance order tracking status forward one stage")
    public OrderDto advanceOrderStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable @Positive Long id
    ) {
        return orderService.advanceOrderStatus(principal.getUserId(), id);
    }
}
