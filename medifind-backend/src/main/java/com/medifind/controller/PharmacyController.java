package com.medifind.controller;

import com.medifind.entity.Pharmacy;
import com.medifind.dto.PharmacyRegisterRequest;
import com.medifind.dto.NearbyPharmacyDTO;
import com.medifind.dto.PharmacyDetailsDTO;
import com.medifind.security.UserPrincipal;
import com.medifind.service.PharmacyService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping({"/api/pharmacy", "/api/pharmacies"})
public class PharmacyController {

    private final PharmacyService service;

    public PharmacyController(PharmacyService service) {
        this.service = service;
    }

    @PostMapping("/register")
    @PreAuthorize("hasRole('PHARMACY_OWNER')")
    public Pharmacy registerPharmacy(@Valid @RequestBody PharmacyRegisterRequest request,
                                     @AuthenticationPrincipal UserPrincipal principal) {
        return service.registerPharmacy(request, principal.id());
    }

    @GetMapping("/nearby")
    public List<NearbyPharmacyDTO> getNearbyPharmacies(
            @RequestParam("lat") Double lat,
            @RequestParam("lng") Double lng,
            @RequestParam("radiusKm") Double radiusKm) {
        return service.findNearbyPharmacies(lat, lng, radiusKm);
    }

    @GetMapping("/{id}")
    public PharmacyDetailsDTO getPharmacyDetails(@PathVariable("id") UUID id) {
        return service.getPharmacyDetails(id);
    }

    @PostMapping
    public Pharmacy createPharmacy(@RequestBody Pharmacy pharmacy) {
        return service.savePharmacy(pharmacy);
    }

    @GetMapping
    public List<Pharmacy> getAllPharmacies() {
        return service.getAllPharmacies();
    }

    @PutMapping("/{id}")
    public Pharmacy updatePharmacy(@PathVariable UUID id, @RequestBody Pharmacy pharmacy) {
        return service.updatePharmacy(id, pharmacy);
    }

    @DeleteMapping("/{id}")
    public void deletePharmacy(@PathVariable UUID id) {
        service.deletePharmacy(id);
    }

    @PostMapping("/{id}/reviews")
    public ResponseEntity<?> addReview(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principalObj instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }

        try {
            Integer rating = Integer.valueOf(body.get("rating").toString());
            String comment = (String) body.get("comment");
            com.medifind.entity.PharmacyReview review = service.addReview(id, principal.id(), rating, comment);
            return ResponseEntity.ok(review);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}