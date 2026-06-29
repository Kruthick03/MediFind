package com.medifind.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.medifind.dto.SearchResultDTO;
import com.medifind.entity.Inventory;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, UUID> {

  Optional<Inventory> findByPharmacyIdAndMedicineVariantId(UUID pharmacyId, UUID medicineVariantId);

  @Query("SELECT i FROM Inventory i JOIN FETCH i.medicineVariant mv JOIN FETCH mv.master WHERE i.pharmacy.id = :pharmacyId")
  List<Inventory> findByPharmacyIdWithVariantAndMaster(@Param("pharmacyId") UUID pharmacyId);

  @Query("""
    select new com.medifind.dto.SearchResultDTO(
        p.name,
        concat(concat(mv.brandName, ' '), mv.strength),
        i.quantity,
        i.price,
        mm.genericName,
        p.address,
        p.phone,
        p.latitude,
        p.longitude,
        p.id,
        mv.id,
        p.verified,
        (select coalesce(avg(r.rating * 1.0), 0.0) from PharmacyReview r where r.pharmacy = p),
        p.openTime,
        p.closeTime,
        p.is24Hour,
        p.city
    )
    from Inventory i
    join i.pharmacy p
    join i.medicineVariant mv
    join mv.master mm
    where i.quantity > 0
      and p.verified = true
      and (
          lower(mv.brandName) like lower(concat('%', :medicine, '%'))
          or lower(mm.genericName) like lower(concat('%', :medicine, '%'))
      )
    """)
  List<SearchResultDTO> searchAvailableMedicine(@Param("medicine") String medicine);
}
