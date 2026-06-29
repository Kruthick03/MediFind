package com.medifind.repository;

import com.medifind.entity.InventoryUpdateLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface InventoryUpdateLogRepository extends JpaRepository<InventoryUpdateLog, UUID> {
    @Query("SELECT l FROM InventoryUpdateLog l LEFT JOIN FETCH l.inventory inv LEFT JOIN FETCH inv.medicineVariant v LEFT JOIN FETCH inv.pharmacy p LEFT JOIN FETCH l.updatedBy u ORDER BY l.updatedAt DESC")
    List<InventoryUpdateLog> findAllWithRelations();
    
    List<InventoryUpdateLog> findByInventoryId(UUID inventoryId);
}
