package com.medifind.repository;

import java.time.LocalTime;
import java.util.UUID;

public interface NearbyPharmacyProjection {
    UUID getId();
    String getName();
    String getPhone();
    String getAddress();
    String getCity();
    String getState();
    String getPincode();
    Double getLatitude();
    Double getLongitude();
    Double getDistanceKm();
    Boolean getVerified();
    LocalTime getOpenTime();
    LocalTime getCloseTime();
    Boolean getIs24Hour();
    Double getAverageRating();
}
