package com.medifind.repository;

import com.medifind.entity.MedicineVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MedicineVariantRepository extends JpaRepository<MedicineVariant, UUID> {

    @Query("SELECT mv FROM MedicineVariant mv JOIN FETCH mv.master m " +
           "WHERE LOWER(mv.brandName) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(m.genericName) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<MedicineVariant> searchMedicines(@Param("query") String query);
}

