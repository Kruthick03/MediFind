package com.medifind.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AlternativeResponseDTO {
    private UUID variantId;
    private String brandName;
    private String manufacturer;
}
