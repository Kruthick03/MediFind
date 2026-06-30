package com.medifind.repository;

import com.medifind.entity.Pharmacy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PharmacyRepository extends JpaRepository<Pharmacy, UUID> {

    @Query(value = "SELECT p.id AS id, p.name AS name, p.phone AS phone, p.address AS address, p.city AS city, " +
            "p.state AS state, p.pincode AS pincode, p.latitude AS latitude, p.longitude AS longitude, p.verified AS verified, " +
            "p.open_time AS \"openTime\", p.close_time AS \"closeTime\", p.is_24_hour AS \"is24Hour\", " +
            "(SELECT COALESCE(AVG(r.rating * 1.0), 0.0) FROM pharmacy_reviews r WHERE r.pharmacy_id = p.id) AS \"averageRating\", " +
            "(6371 * acos(cos(radians(:latitude)) * cos(radians(p.latitude)) * " +
            "cos(radians(p.longitude) - radians(:longitude)) + " +
            "sin(radians(:latitude)) * sin(radians(p.latitude)))) AS \"distanceKm\" " +
            "FROM pharmacies p " +
            "WHERE (6371 * acos(cos(radians(:latitude)) * cos(radians(p.latitude)) * " +
            "cos(radians(p.longitude) - radians(:longitude)) + " +
            "sin(radians(:latitude)) * sin(radians(p.latitude)))) <= :radiusKm " +
            "ORDER BY \"distanceKm\" ASC", nativeQuery = true)
    List<NearbyPharmacyProjection> findNearbyPharmacies(
            @Param("latitude") Double latitude,
            @Param("longitude") Double longitude,
            @Param("radiusKm") Double radiusKm);
    List<Pharmacy> findByOwnerId(UUID ownerId);
}

