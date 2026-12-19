package com.bewakoof.rebuilt.controller;

import com.bewakoof.rebuilt.dto.*;
import com.bewakoof.rebuilt.security.UserPrincipal;
import com.bewakoof.rebuilt.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "JWT signup, login (with guest cart/wishlist merge), and profile")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new user and merge guest cart/wishlist")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "User registered"),
            @ApiResponse(responseCode = "409", description = "Email already exists",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public AuthResponse signup(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @Valid @RequestBody SignupRequest request
    ) {
        return authService.signup(request, sessionId);
    }

    @PostMapping("/login")
    @Operation(summary = "Login with email & password, returning JWT and merging guest cart/wishlist")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Authenticated"),
            @ApiResponse(responseCode = "401", description = "Invalid credentials",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public AuthResponse login(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @Valid @RequestBody LoginRequest request
    ) {
        return authService.login(request, sessionId);
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Authenticated user profile"),
            @ApiResponse(responseCode = "401", description = "Authentication required",
                    content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    })
    public UserDto me(@AuthenticationPrincipal UserPrincipal principal) {
        return authService.getCurrentUser(principal.getUserId());
    }
}
