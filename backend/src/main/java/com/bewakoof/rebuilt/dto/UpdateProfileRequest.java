package com.bewakoof.rebuilt.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileRequest {

    @NotBlank(message = "fullName is required")
    @Size(min = 2, max = 120, message = "fullName must be 2 to 120 characters")
    private String fullName;

    @Size(max = 20, message = "phone cannot exceed 20 characters")
    private String phone;
}
