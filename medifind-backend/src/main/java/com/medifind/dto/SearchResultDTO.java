package com.medifind.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SearchResultDTO {
    private String pharmacyName;
    private String medicineName;
    private Integer quantity;
    private BigDecimal price;
    private String genericName;
    private String address;
    private String phone;
    private Double latitude;
    private Double longitude;
    private UUID pharmacyId;
    private UUID medicineVariantId;
    private Boolean isVerified;
    private Double rating;
    
    // Enhanced location and business hours fields
    private LocalTime openTime;
    private LocalTime closeTime;
    private Boolean is24Hour;
    private String city;
    private Double distanceKm;
    private Integer distanceMeters;
    private Integer estimatedMinutes;
    private Boolean isOpenNow;

    // 13-argument constructor for compatibility
    public SearchResultDTO(
            String pharmacyName,
            String medicineName,
            Integer quantity,
            BigDecimal price,
            String genericName,
            String address,
            String phone,
            Double latitude,
            Double longitude,
            UUID pharmacyId,
            UUID medicineVariantId,
            Boolean isVerified,
            Double rating) {
        this.pharmacyName = pharmacyName;
        this.medicineName = medicineName;
        this.quantity = quantity;
        this.price = price;
        this.genericName = genericName;
        this.address = address;
        this.phone = phone;
        this.latitude = latitude;
        this.longitude = longitude;
        this.pharmacyId = pharmacyId;
        this.medicineVariantId = medicineVariantId;
        this.isVerified = isVerified;
        this.rating = rating;
    }

    // 17-argument constructor for JPQL projection
    public SearchResultDTO(
            String pharmacyName,
            String medicineName,
            Integer quantity,
            BigDecimal price,
            String genericName,
            String address,
            String phone,
            Double latitude,
            Double longitude,
            UUID pharmacyId,
            UUID medicineVariantId,
            Boolean isVerified,
            Double rating,
            LocalTime openTime,
            LocalTime closeTime,
            Boolean is24Hour,
            String city) {
        this.pharmacyName = pharmacyName;
        this.medicineName = medicineName;
        this.quantity = quantity;
        this.price = price;
        this.genericName = genericName;
        this.address = address;
        this.phone = phone;
        this.latitude = latitude;
        this.longitude = longitude;
        this.pharmacyId = pharmacyId;
        this.medicineVariantId = medicineVariantId;
        this.isVerified = isVerified;
        this.rating = rating;
        this.openTime = openTime;
        this.closeTime = closeTime;
        this.is24Hour = is24Hour;
        this.city = city;
    }
}
