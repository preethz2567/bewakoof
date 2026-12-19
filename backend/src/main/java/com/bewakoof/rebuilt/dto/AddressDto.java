package com.bewakoof.rebuilt.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressDto {
    private Long id;
    private String fullName;
    private String phone;
    private String pincode;
    private String line1;
    private String city;
    private String state;
    private String addressType;
    private Boolean isDefault;
}
