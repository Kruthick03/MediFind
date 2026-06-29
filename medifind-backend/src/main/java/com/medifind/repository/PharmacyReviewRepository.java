package com.medifind.repository;

import com.medifind.entity.PharmacyReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PharmacyReviewRepository extends JpaRepository<PharmacyReview, UUID> {

    @Query("SELECT pr FROM PharmacyReview pr JOIN FETCH pr.user WHERE pr.pharmacy.id = :pharmacyId")
    List<PharmacyReview> findByPharmacyId(@Param("pharmacyId") UUID pharmacyId);
}

