package com.medifind.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NearbyPharmacyDTO {
    private UUID id;
    private String name;
    private String pharmacyName; // Alias for name
    private String phone;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private Double latitude;
    private Double longitude;
    private Double distanceKm;
    private Boolean verified;
    private LocalTime openTime;
    private LocalTime closeTime;
    private Boolean is24Hour;
    private Boolean isOpenNow;
    private Double averageRating;
}
