package com.medifind.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class InventoryBroadcastDTO {
    private String pharmacyName;
    private String medicineName;
    private Integer quantity;
    private BigDecimal price;
}
