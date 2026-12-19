package com.bewakoof.rebuilt.controller;

import com.bewakoof.rebuilt.dto.AddressDto;
import com.bewakoof.rebuilt.dto.AddressRequest;
import com.bewakoof.rebuilt.dto.UpdateProfileRequest;
import com.bewakoof.rebuilt.dto.UserDto;
import com.bewakoof.rebuilt.security.UserPrincipal;
import com.bewakoof.rebuilt.service.ProfileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Validated
@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
@Tag(name = "Profile & Addresses", description = "Authenticated user profile and saved addresses CRUD")
public class ProfileController {

    private final ProfileService profileService;

    @PatchMapping
    @Operation(summary = "Update current user profile")
    public UserDto updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return profileService.updateProfile(principal.getUserId(), request);
    }

    @GetMapping("/addresses")
    @Operation(summary = "List saved addresses")
    public List<AddressDto> listAddresses(@AuthenticationPrincipal UserPrincipal principal) {
        return profileService.listAddresses(principal.getUserId());
    }

    @PostMapping("/addresses")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a new saved address")
    public AddressDto createAddress(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AddressRequest request
    ) {
        return profileService.createAddress(principal.getUserId(), request);
    }

    @PutMapping("/addresses/{id}")
    @Operation(summary = "Update an existing saved address")
    public AddressDto updateAddress(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable @Positive Long id,
            @Valid @RequestBody AddressRequest request
    ) {
        return profileService.updateAddress(principal.getUserId(), id, request);
    }

    @DeleteMapping("/addresses/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a saved address")
    public void deleteAddress(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable @Positive Long id
    ) {
        profileService.deleteAddress(principal.getUserId(), id);
    }
}
