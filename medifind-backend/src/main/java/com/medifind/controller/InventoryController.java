package com.medifind.controller;

import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.InvalidDataAccessApiUsageException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import com.medifind.entity.Inventory;
import com.medifind.entity.User;
import com.medifind.repository.UserRepository;
import com.medifind.security.UserPrincipal;
import com.medifind.service.InventoryService;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {
    private static final Logger log = LoggerFactory.getLogger(InventoryController.class);
    private final InventoryService inventoryService;
    private final UserRepository userRepository;

    public InventoryController(InventoryService inventoryService, UserRepository userRepository) {
        this.inventoryService = inventoryService;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<Inventory> createInventory(@RequestBody Inventory inventory) {
        User user = getCurrentUser();
        log.info("[Inventory] POST /api/inventory | user={} | auth={}",
            user != null ? user.getEmail() : "NONE",
            SecurityContextHolder.getContext().getAuthentication());
        if (user == null) {
            log.warn("[Inventory] POST rejected — no authenticated user in SecurityContext");
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(inventoryService.saveInventory(inventory, user));
    }

    @GetMapping
    public List<Inventory> getAllInventories() {
        return inventoryService.getAllInventories();
    }

    @GetMapping("/logs")
    public List<java.util.Map<String, Object>> getInventoryLogs() {
        return inventoryService.getAuditLogs().stream().map(entry -> {
            java.util.Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", entry.getId().toString());
            
            String action = "UPDATE";
            if (entry.getOldQuantity() == 0) {
                action = "CREATE";
            } else if (entry.getNewQuantity() == 0) {
                action = "DELETE";
            }
            map.put("action", action);
            
            String details = "";
            if (entry.getInventory() != null && entry.getInventory().getMedicineVariant() != null) {
                details = String.format("%s quantity changed from %d to %d.", 
                    entry.getInventory().getMedicineVariant().getBrandName(),
                    entry.getOldQuantity(), 
                    entry.getNewQuantity()
                );
            } else {
                details = String.format("Stock quantity updated from %d to %d.", 
                    entry.getOldQuantity(), 
                    entry.getNewQuantity()
                );
            }
            map.put("details", details);
            map.put("oldQuantity", entry.getOldQuantity());
            map.put("newQuantity", entry.getNewQuantity());
            
            java.util.Map<String, Object> operator = new java.util.HashMap<>();
            if (entry.getUpdatedBy() != null) {
                operator.put("username", entry.getUpdatedBy().getName());
            } else {
                operator.put("username", "admin");
            }
            map.put("changedBy", operator);
            
            map.put("timestamp", entry.getUpdatedAt().toString());
            return map;
        }).toList();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Inventory> updateInventory(@PathVariable UUID id, @RequestBody Inventory inventory) {
        User user = getCurrentUser();
        log.info("[Inventory] PUT /api/inventory/{} | user={}", id,
            user != null ? user.getEmail() : "NONE");
        if (user == null) {
            log.warn("[Inventory] PUT rejected — no authenticated user");
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(inventoryService.updateInventory(id, inventory, user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInventory(@PathVariable UUID id) {
        User user = getCurrentUser();
        log.info("[Inventory] DELETE /api/inventory/{} | user={}", id,
            user != null ? user.getEmail() : "NONE");
        if (user == null) {
            log.warn("[Inventory] DELETE rejected — no authenticated user");
            return ResponseEntity.status(403).build();
        }
        inventoryService.deleteInventory(id, user);
        return ResponseEntity.noContent().build();
    }

    private User getCurrentUser() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            log.warn("[Inventory] getCurrentUser() — authentication is null or anonymous");
            return null;
        }
        Object principalObj = auth.getPrincipal();
        if (principalObj instanceof UserPrincipal principal) {
            log.debug("[Inventory] getCurrentUser() — principal: id={}, role={}", principal.id(), principal.role());
            return userRepository.findById(principal.id()).orElse(null);
        }
        log.warn("[Inventory] getCurrentUser() — principal is not UserPrincipal: {}", principalObj.getClass());
        return null;
    }

    /**
     * Catches duplicate pharmacy+medicine_variant entries and returns 409 Conflict
     * instead of letting the constraint violation bubble up as an opaque 500.
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<java.util.Map<String, String>> handleDuplicate(DataIntegrityViolationException ex) {
        log.warn("[Inventory] Duplicate inventory constraint violation: {}", ex.getMostSpecificCause().getMessage());
        return ResponseEntity
            .status(HttpStatus.CONFLICT)
            .body(java.util.Map.of(
                "error", "DUPLICATE_ENTRY",
                "message", "A stock entry for this medicine in this pharmacy already exists. Please edit the existing record instead."
            ));
    }

    /**
     * Catches entity-not-found RuntimeExceptions and returns 404 Not Found.
     */
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<java.util.Map<String, String>> handleNotFound(RuntimeException ex) {
        log.warn("[Inventory] RuntimeException: {}", ex.getMessage());
        if (ex.getMessage() != null && ex.getMessage().startsWith("Inventory not found")) {
            return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(java.util.Map.of("error", "NOT_FOUND", "message", ex.getMessage()));
        }
        return ResponseEntity
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(java.util.Map.of("error", "SERVER_ERROR", "message", ex.getMessage() != null ? ex.getMessage() : "An unexpected error occurred."));
    }

    /**
     * Catches Hibernate transient entity errors (e.g., sending { id: null } stub objects)
     * and returns 422 Unprocessable Entity with a clear message.
     */
    @ExceptionHandler(InvalidDataAccessApiUsageException.class)
    public ResponseEntity<java.util.Map<String, String>> handleTransient(InvalidDataAccessApiUsageException ex) {
        log.warn("[Inventory] Hibernate transient entity error: {}", ex.getMostSpecificCause().getMessage());
        return ResponseEntity
            .status(HttpStatus.UNPROCESSABLE_ENTITY)
            .body(java.util.Map.of(
                "error", "INVALID_REFERENCE",
                "message", "One or more required fields are missing or invalid. Please select a valid Pharmacy and Medicine."
            ));
    }
}
