package com.medifind.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import com.medifind.dto.SearchResultDTO;
import com.medifind.dto.InventoryBroadcastDTO;
import com.medifind.entity.Inventory;
import com.medifind.entity.Pharmacy;
import com.medifind.entity.MedicineVariant;
import com.medifind.entity.InventoryUpdateLog;
import com.medifind.entity.User;
import com.medifind.repository.InventoryRepository;
import com.medifind.repository.PharmacyRepository;
import com.medifind.repository.MedicineVariantRepository;
import com.medifind.repository.InventoryUpdateLogRepository;
import com.medifind.repository.UserRepository;

@Service
public class InventoryService {
    private final InventoryRepository repository;
    private final PharmacyRepository pharmacyRepository;
    private final MedicineVariantRepository medicineVariantRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final InventoryUpdateLogRepository updateLogRepository;
    private final UserRepository userRepository;

    public InventoryService(InventoryRepository repository,
                            PharmacyRepository pharmacyRepository,
                            MedicineVariantRepository medicineVariantRepository,
                            SimpMessagingTemplate messagingTemplate,
                            InventoryUpdateLogRepository updateLogRepository,
                            UserRepository userRepository) {
        this.repository = repository;
        this.pharmacyRepository = pharmacyRepository;
        this.medicineVariantRepository = medicineVariantRepository;
        this.messagingTemplate = messagingTemplate;
        this.updateLogRepository = updateLogRepository;
        this.userRepository = userRepository;
    }

    public Inventory saveInventory(Inventory inventory) {
        return saveInventory(inventory, null);
    }

    /**
     * Resolves the Pharmacy and MedicineVariant from the DB by their IDs.
     * This prevents Hibernate's TransientPropertyValueException when the caller
     * passes stub objects (e.g., { id: "uuid" }) instead of fully loaded entities.
     */
    public Inventory saveInventory(Inventory inventory, User user) {
        // Resolve pharmacy reference
        if (inventory.getPharmacy() != null && inventory.getPharmacy().getId() != null) {
            Pharmacy managedPharmacy = pharmacyRepository.findById(inventory.getPharmacy().getId())
                .orElseThrow(() -> new RuntimeException("Pharmacy not found: " + inventory.getPharmacy().getId()));
            inventory.setPharmacy(managedPharmacy);
        }
        // Resolve medicine variant reference
        if (inventory.getMedicineVariant() != null && inventory.getMedicineVariant().getId() != null) {
            MedicineVariant managedVariant = medicineVariantRepository.findById(inventory.getMedicineVariant().getId())
                .orElseThrow(() -> new RuntimeException("MedicineVariant not found: " + inventory.getMedicineVariant().getId()));
            inventory.setMedicineVariant(managedVariant);
        }
        inventory.setLastUpdated(java.time.LocalDateTime.now());
        Inventory saved = repository.save(inventory);
        broadcastUpdate(saved);
        logAudit(saved, user, 0, saved.getQuantity());
        return saved;
    }

    public List<Inventory> getAllInventories() {
        return repository.findAll();
    }

    public List<SearchResultDTO> searchAvailableMedicine(String medicine) {
        return searchAvailableMedicine(medicine, null, null);
    }

    public List<SearchResultDTO> searchAvailableMedicine(String medicine, Double userLat, Double userLng) {
        List<SearchResultDTO> results = repository.searchAvailableMedicine(medicine);
        for (SearchResultDTO r : results) {
            // Compute isOpenNow
            r.setIsOpenNow(checkIsOpenNow(r.getIs24Hour(), r.getOpenTime(), r.getCloseTime()));
            
            // Compute distance if coordinates are present
            if (userLat != null && userLng != null && r.getLatitude() != null && r.getLongitude() != null) {
                double dist = calculateDistance(userLat, userLng, r.getLatitude(), r.getLongitude());
                r.setDistanceKm(dist);
                r.setDistanceMeters((int) (dist * 1000));
                // Driving estimate: roughly 2 mins per km, min 1 min
                r.setEstimatedMinutes(Math.max(1, (int) Math.ceil(dist * 2.0)));
            }
        }
        
        // If user coordinates are present, sort by distance
        if (userLat != null && userLng != null) {
            results.sort((a, b) -> {
                if (a.getDistanceKm() == null) return 1;
                if (b.getDistanceKm() == null) return -1;
                return Double.compare(a.getDistanceKm(), b.getDistanceKm());
            });
        }
        
        return results;
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        double earthRadius = 6371; // km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return earthRadius * c;
    }

    private boolean checkIsOpenNow(Boolean is24Hour, java.time.LocalTime openTime, java.time.LocalTime closeTime) {
        if (Boolean.TRUE.equals(is24Hour)) {
            return true;
        }
        if (openTime == null || closeTime == null) {
            return false;
        }
        java.time.LocalTime now = java.time.LocalTime.now();
        if (closeTime.isAfter(openTime)) {
            return !now.isBefore(openTime) && !now.isAfter(closeTime);
        } else {
            return !now.isBefore(openTime) || !now.isAfter(closeTime);
        }
    }

    public Inventory updateInventory(UUID id, Inventory updated) {
        return updateInventory(id, updated, null);
    }

    public Inventory updateInventory(UUID id, Inventory updated, User user) {
        Inventory existing = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Inventory not found with id " + id));
            
        int oldQty = existing.getQuantity();

        // Resolve pharmacy reference from DB
        if (updated.getPharmacy() != null && updated.getPharmacy().getId() != null) {
            Pharmacy managedPharmacy = pharmacyRepository.findById(updated.getPharmacy().getId())
                .orElseThrow(() -> new RuntimeException("Pharmacy not found: " + updated.getPharmacy().getId()));
            existing.setPharmacy(managedPharmacy);
        }
        // Resolve medicine variant reference from DB
        if (updated.getMedicineVariant() != null && updated.getMedicineVariant().getId() != null) {
            MedicineVariant managedVariant = medicineVariantRepository.findById(updated.getMedicineVariant().getId())
                .orElseThrow(() -> new RuntimeException("MedicineVariant not found: " + updated.getMedicineVariant().getId()));
            existing.setMedicineVariant(managedVariant);
        }

        existing.setQuantity(updated.getQuantity());
        existing.setPrice(updated.getPrice());
        existing.setLastUpdated(LocalDateTime.now());
        existing.setVerified(updated.getVerified());
        existing.setVerifiedAt(updated.getVerifiedAt());
        
        Inventory saved = repository.save(existing);
        broadcastUpdate(saved);
        logAudit(saved, user, oldQty, saved.getQuantity());
        return saved;
    }

    public void deleteInventory(UUID id) {
        deleteInventory(id, null);
    }

    public void deleteInventory(UUID id, User user) {
        Inventory inv = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Inventory not found with id: " + id));

        int oldQty = inv.getQuantity();

        // ── Audit BEFORE delete ────────────────────────────────────────────────
        // We log the deletion audit first. Note that since we're deleting the inventory
        // row, we will then set its reference to null on all logs so the DB FK is satisfied.
        logAudit(inv, user, oldQty, 0);

        // Broadcast the stock-to-zero event
        inv.setQuantity(0);
        inv.setLastUpdated(java.time.LocalDateTime.now());
        broadcastUpdate(inv);

        // Detach all logs referencing this inventory row to prevent FK constraint failures
        List<InventoryUpdateLog> logs = updateLogRepository.findByInventoryId(id);
        if (logs != null && !logs.isEmpty()) {
            for (InventoryUpdateLog logEntry : logs) {
                logEntry.setInventory(null);
            }
            updateLogRepository.saveAll(logs);
        }

        // Now safe to delete the inventory row
        repository.deleteById(id);
    }

    private void logAudit(Inventory inv, User user, int oldQty, int newQty) {
        try {
            User actor = user;
            if (actor == null) {
                actor = userRepository.findByEmail("admin@medifind.com").orElse(null);
            }
            InventoryUpdateLog log = InventoryUpdateLog.builder()
                    .inventory(inv)
                    .oldQuantity(oldQty)
                    .newQuantity(newQty)
                    .updatedBy(actor)
                    .source("API")
                    .updatedAt(LocalDateTime.now())
                    .build();
            updateLogRepository.save(log);
        } catch (Exception e) {
            System.err.println("Failed to log inventory update log: " + e.getMessage());
        }
    }

    private void broadcastUpdate(Inventory inventory) {
        try {
            String pharmacyName = "";
            if (inventory.getPharmacy() != null) {
                pharmacyName = inventory.getPharmacy().getName();
                if ((pharmacyName == null || pharmacyName.isEmpty()) && inventory.getPharmacy().getId() != null) {
                    pharmacyName = pharmacyRepository.findById(inventory.getPharmacy().getId())
                            .map(Pharmacy::getName)
                            .orElse("");
                }
            }

            String medicineName = "";
            if (inventory.getMedicineVariant() != null) {
                String brand = inventory.getMedicineVariant().getBrandName();
                String strength = inventory.getMedicineVariant().getStrength();
                if ((brand == null || brand.isEmpty()) && inventory.getMedicineVariant().getId() != null) {
                    MedicineVariant mv = medicineVariantRepository.findById(inventory.getMedicineVariant().getId()).orElse(null);
                    if (mv != null) {
                        brand = mv.getBrandName();
                        strength = mv.getStrength();
                    }
                }
                medicineName = (brand != null ? brand : "") + (strength != null ? " " + strength : "");
            }

            InventoryBroadcastDTO broadcastPayload = new InventoryBroadcastDTO(
                pharmacyName,
                medicineName.trim(),
                inventory.getQuantity(),
                inventory.getPrice()
            );

            messagingTemplate.convertAndSend("/topic/inventory", broadcastPayload);
        } catch (Exception e) {
            System.err.println("Failed to broadcast inventory update: " + e.getMessage());
        }
    }

    public List<InventoryUpdateLog> getAuditLogs() {
        return updateLogRepository.findAllWithRelations();
    }
}
