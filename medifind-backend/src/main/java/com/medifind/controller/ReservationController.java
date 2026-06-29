package com.medifind.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.medifind.entity.Inventory;
import com.medifind.entity.Reservation;
import com.medifind.entity.User;
import com.medifind.repository.InventoryRepository;
import com.medifind.repository.UserRepository;
import com.medifind.security.UserPrincipal;
import com.medifind.service.ReservationService;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {
    private final ReservationService service;
    private final InventoryRepository inventoryRepository;
    private final UserRepository userRepository;

    public ReservationController(ReservationService service,
                                 InventoryRepository inventoryRepository,
                                 UserRepository userRepository) {
        this.service = service;
        this.inventoryRepository = inventoryRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<?> reserveStock(@RequestBody Map<String, Object> body) {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principalObj instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }

        User user = userRepository.findById(principal.id()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "User not found"));
        }

        UUID pharmacyId = UUID.fromString(body.get("pharmacyId").toString());
        UUID medicineVariantId = UUID.fromString(body.get("medicineVariantId").toString());
        Integer quantity = Integer.valueOf(body.get("quantity").toString());

        Inventory inv = inventoryRepository.findByPharmacyIdAndMedicineVariantId(pharmacyId, medicineVariantId)
                .orElseThrow(() -> new RuntimeException("Inventory record not found"));

        try {
            Reservation res = service.reserveStock(user, inv, quantity);
            return ResponseEntity.ok(Map.of(
                    "reservationId", res.getId(),
                    "status", res.getStatus().name(),
                    "expiresAt", res.getExpiresAt()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelReservation(@PathVariable UUID id) {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principalObj instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }

        try {
            Reservation updated = service.updateStatus(id, "CANCELLED");
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}/collect")
    public ResponseEntity<?> collectReservation(@PathVariable UUID id) {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principalObj instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }

        try {
            Reservation updated = service.updateStatus(id, "COLLECTED");
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getReservations() {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principalObj instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }

        String role = principal.role();
        if ("ADMIN".equals(role)) {
            return ResponseEntity.ok(service.getAllReservations());
        } else {
            return ResponseEntity.ok(service.getReservationsByUser(principal.id()));
        }
    }
}
