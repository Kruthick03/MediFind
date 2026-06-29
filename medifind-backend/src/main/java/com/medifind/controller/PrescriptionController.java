package com.medifind.controller;

import com.medifind.entity.Prescription;
import com.medifind.entity.User;
import com.medifind.repository.PrescriptionRepository;
import com.medifind.repository.UserRepository;
import com.medifind.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/prescriptions")
public class PrescriptionController {

    private final PrescriptionRepository prescriptionRepository;
    private final UserRepository userRepository;

    public PrescriptionController(PrescriptionRepository prescriptionRepository, UserRepository userRepository) {
        this.prescriptionRepository = prescriptionRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<?> getPrescriptions() {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        List<Prescription> list = prescriptionRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        return ResponseEntity.ok(list.stream().map(this::mapToMap).toList());
    }

    @PostMapping
    public ResponseEntity<?> createPrescription(@RequestBody Map<String, String> body) {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        String fileName = body.get("fileName");
        String extractedText = body.get("extractedText");
        if (fileName == null || fileName.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "fileName is required"));
        }
        if (extractedText == null) {
            extractedText = "";
        }
        Prescription p = Prescription.builder()
                .fileName(fileName)
                .extractedText(extractedText)
                .user(user)
                .build();
        prescriptionRepository.save(p);
        return ResponseEntity.ok(mapToMap(p));
    }

    private User getCurrentUser() {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principalObj instanceof UserPrincipal principal) {
            return userRepository.findById(principal.id()).orElse(null);
        }
        return null;
    }

    private Map<String, Object> mapToMap(Prescription p) {
        return Map.of(
            "id", p.getId().toString(),
            "fileName", p.getFileName(),
            "extractedText", p.getExtractedText(),
            "createdAt", p.getCreatedAt().toString()
        );
    }
}
