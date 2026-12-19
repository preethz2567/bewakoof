package com.bewakoof.rebuilt.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddressRequest {

    @NotBlank(message = "fullName is required")
    @Size(min = 2, max = 120)
    private String fullName;

    @NotBlank(message = "phone is required")
    @Size(min = 7, max = 20)
    private String phone;

    @NotBlank(message = "pincode is required")
    @Pattern(regexp = "^\\d{6}$", message = "pincode must be 6 digits")
    private String pincode;

    @NotBlank(message = "line1 is required")
    @Size(min = 5, max = 255)
    private String line1;

    @NotBlank(message = "city is required")
    @Size(min = 2, max = 100)
    private String city;

    @NotBlank(message = "state is required")
    @Size(min = 2, max = 100)
    private String state;

    @Pattern(regexp = "^(Home|Work|Other)$", message = "addressType must be Home, Work, or Other")
    private String addressType = "Home";

    private Boolean isDefault = false;
}
