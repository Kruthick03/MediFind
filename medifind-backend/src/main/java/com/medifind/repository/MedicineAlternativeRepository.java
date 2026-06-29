package com.medifind.repository;

import com.medifind.entity.MedicineAlternative;
import com.medifind.entity.MedicineVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MedicineAlternativeRepository extends JpaRepository<MedicineAlternative, UUID> {

    @Query("SELECT ma.alternative FROM MedicineAlternative ma JOIN FETCH ma.alternative.master " +
           "WHERE ma.medicine.id = :variantId")
    List<MedicineVariant> findAlternativesByMedicineId(@Param("variantId") UUID variantId);
}

