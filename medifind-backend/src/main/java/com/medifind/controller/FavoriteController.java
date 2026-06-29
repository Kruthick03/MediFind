package com.medifind.controller;

import com.medifind.entity.Favorite;
import com.medifind.entity.User;
import com.medifind.repository.UserRepository;
import com.medifind.security.UserPrincipal;
import com.medifind.service.FavoriteService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/favorites")
@SuppressWarnings("null")
public class FavoriteController {
    private final FavoriteService service;
    private final UserRepository userRepository;

    public FavoriteController(FavoriteService service, UserRepository userRepository) {
        this.service = service;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<?> addFavorite(@RequestBody Map<String, String> body) {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principalObj instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        User user = userRepository.findById(principal.id()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "User not found"));
        }
        String variantIdStr = body.get("medicineVariantId");
        if (variantIdStr == null || variantIdStr.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "medicineVariantId is required"));
        }
        try {
            Favorite fav = service.addFavorite(user, UUID.fromString(variantIdStr));
            return ResponseEntity.ok(Map.of("id", fav.getId()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getFavorites() {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principalObj instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        List<Favorite> list = service.getFavoritesByUser(principal.id());
        return ResponseEntity.ok(list);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> removeFavorite(@PathVariable UUID id) {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!(principalObj instanceof UserPrincipal principal)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        try {
            service.removeFavorite(id, principal.id());
            return ResponseEntity.ok(Map.of("message", "Removed from favorites"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
