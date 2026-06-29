package com.medifind.service;

import com.medifind.entity.User;
import com.medifind.entity.Inventory;
import com.medifind.entity.Reservation;
import com.medifind.entity.ReservationStatus;
import com.medifind.repository.InventoryRepository;
import com.medifind.repository.ReservationRepository;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@SuppressWarnings("null")
public class ReservationService {
    private final ReservationRepository repository;
    private final InventoryRepository inventoryRepository;
    private final com.medifind.repository.NotificationRepository notificationRepository;

    public ReservationService(ReservationRepository repository, InventoryRepository inventoryRepository, com.medifind.repository.NotificationRepository notificationRepository) {
        this.repository = repository;
        this.inventoryRepository = inventoryRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public Reservation reserveStock(User user, Inventory inventory, Integer quantity) {
        if (inventory.getQuantity() < quantity) {
            throw new RuntimeException("Insufficient stock available for reservation");
        }

        try {
            // Decrement stock levels (optimistic lock via @Version on Inventory)
            inventory.setQuantity(inventory.getQuantity() - quantity);
            inventoryRepository.save(inventory);
        } catch (OptimisticLockingFailureException e) {
            throw new RuntimeException("Stock was modified concurrently. Please try again.");
        }

        Reservation res = Reservation.builder()
                .user(user)
                .pharmacy(inventory.getPharmacy())
                .medicineVariant(inventory.getMedicineVariant())
                .quantity(quantity)
                .status(ReservationStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .expiresAt(LocalDateTime.now().plusMinutes(30)) // Active hold for 30 minutes
                .build();
        Reservation saved = repository.save(res);

        try {
            com.medifind.entity.Notification notif = com.medifind.entity.Notification.builder()
                    .user(user)
                    .title("Reservation Pending Hold")
                    .message(String.format("Hold reference created for %d unit(s) of %s at %s. Pickup in 30 minutes.", 
                            quantity, inventory.getMedicineVariant().getBrandName(), inventory.getPharmacy().getName()))
                    .read(false)
                    .createdAt(LocalDateTime.now())
                    .build();
            notificationRepository.save(notif);
        } catch (Exception e) {
            System.err.println("Failed to save reservation notification: " + e.getMessage());
        }

        return saved;
    }

    @Transactional
    public Reservation updateStatus(UUID reservationId, String statusStr) {
        Reservation res = repository.findById(reservationId)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));

        ReservationStatus status = ReservationStatus.valueOf(statusStr.toUpperCase());

        // If transition to cancelled or expired, restore stock
        if ((status == ReservationStatus.CANCELLED || status == ReservationStatus.EXPIRED) 
                && res.getStatus() != ReservationStatus.CANCELLED 
                && res.getStatus() != ReservationStatus.EXPIRED) {
            Optional<Inventory> invOpt = inventoryRepository.findByPharmacyIdAndMedicineVariantId(
                    res.getPharmacy().getId(), res.getMedicineVariant().getId());
            if (invOpt.isPresent()) {
                Inventory inv = invOpt.get();
                inv.setQuantity(inv.getQuantity() + res.getQuantity());
                inventoryRepository.save(inv);
            }
        }

        res.setStatus(status);
        Reservation saved = repository.save(res);

        try {
            com.medifind.entity.Notification notif = com.medifind.entity.Notification.builder()
                    .user(res.getUser())
                    .title("Reservation Status Update")
                    .message(String.format("Your reservation for %s has been updated to %s.", 
                            res.getMedicineVariant().getBrandName(), statusStr))
                    .read(false)
                    .createdAt(LocalDateTime.now())
                    .build();
            notificationRepository.save(notif);
        } catch (Exception e) {
            System.err.println("Failed to save status notification: " + e.getMessage());
        }

        return saved;
    }

    public List<Reservation> getReservationsByUser(UUID userId) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Reservation> getReservationsByPharmacy(UUID pharmacyId) {
        return repository.findByPharmacyIdOrderByCreatedAtDesc(pharmacyId);
    }

    public List<Reservation> getAllReservations() {
        return repository.findAll();
    }

    // Runs every 60 seconds to expire stale PENDING/CONFIRMED reservations
    @Scheduled(fixedDelay = 60000)
    @Transactional
    public void expireOldReservations() {
        LocalDateTime now = LocalDateTime.now();
        List<Reservation> expiredList = repository.findAll().stream()
                .filter(res -> (res.getStatus() == ReservationStatus.PENDING || res.getStatus() == ReservationStatus.CONFIRMED)
                        && res.getExpiresAt().isBefore(now))
                .toList();

        for (Reservation res : expiredList) {
            res.setStatus(ReservationStatus.EXPIRED);
            repository.save(res);

            // Restore stock
            Optional<Inventory> invOpt = inventoryRepository.findByPharmacyIdAndMedicineVariantId(
                    res.getPharmacy().getId(), res.getMedicineVariant().getId());
            if (invOpt.isPresent()) {
                Inventory inv = invOpt.get();
                inv.setQuantity(inv.getQuantity() + res.getQuantity());
                inventoryRepository.save(inv);
            }
        }
        if (!expiredList.isEmpty()) {
            System.out.println("[MediFind] Auto-expired " + expiredList.size() + " reservation(s) and restored stock.");
        }
    }
}
