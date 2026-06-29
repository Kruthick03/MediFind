package com.medifind.controller;

import com.medifind.entity.User;
import com.medifind.entity.SearchHistory;
import com.medifind.entity.MedicineVariant;
import com.medifind.repository.UserRepository;
import com.medifind.repository.MedicineVariantRepository;
import com.medifind.security.UserPrincipal;
import com.medifind.service.SearchHistoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/history")
public class SearchHistoryController {
    private final SearchHistoryService service;
    private final UserRepository userRepository;
    private final MedicineVariantRepository medicineVariantRepository;

    public SearchHistoryController(SearchHistoryService service, 
                                   UserRepository userRepository,
                                   MedicineVariantRepository medicineVariantRepository) {
        this.service = service;
        this.userRepository = userRepository;
        this.medicineVariantRepository = medicineVariantRepository;
    }

    @PostMapping
    public ResponseEntity<?> saveSearch(@RequestBody Map<String, String> body) {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principalObj instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        User user = userRepository.findById(principal.id()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "User not found"));
        }
        
        MedicineVariant variant = null;
        String variantIdStr = body.get("medicineVariantId");
        if (variantIdStr != null && !variantIdStr.isEmpty()) {
            variant = medicineVariantRepository.findById(UUID.fromString(variantIdStr)).orElse(null);
        } else {
            String query = body.get("query");
            if (query != null && !query.trim().isEmpty()) {
                List<MedicineVariant> matches = medicineVariantRepository.searchMedicines(query);
                if (!matches.isEmpty()) {
                    variant = matches.get(0);
                }
            }
        }
        
        SearchHistory history = service.saveSearch(user, variant);
        return ResponseEntity.ok(history);
    }

    @GetMapping
    public ResponseEntity<?> getHistory() {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principalObj instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        List<SearchHistory> list = service.getHistoryByUser(principal.id());
        return ResponseEntity.ok(list);
    }

    @DeleteMapping
    public ResponseEntity<?> clearHistory() {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principalObj instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        service.clearHistory(principal.id());
        return ResponseEntity.ok(Map.of("message", "History cleared"));
    }
}
