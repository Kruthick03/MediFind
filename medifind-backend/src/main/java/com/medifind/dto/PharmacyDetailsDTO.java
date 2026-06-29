package com.medifind.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PharmacyDetailsDTO {
    private UUID id;
    private String name;
    private String phone;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private Double latitude;
    private Double longitude;
    private LocalTime openTime;
    private LocalTime closeTime;
    private Boolean is24Hour;
    private Boolean verified;
    private Boolean isOpenNow;
    
    private List<InventorySummaryDTO> inventories;
    private List<ReviewSummaryDTO> reviews;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class InventorySummaryDTO {
        private UUID variantId;
        private String brandName;
        private String genericName;
        private String strength;
        private String form;
        private String manufacturer;
        private Integer quantity;
        private BigDecimal price;
        private Boolean isLowStock;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReviewSummaryDTO {
        private UUID id;
        private String reviewerName;
        private Integer rating;
        private String comment;
        private LocalDateTime createdAt;
    }
}
