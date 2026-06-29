package com.medifind.controller;

import com.medifind.entity.Notification;
import com.medifind.entity.User;
import com.medifind.repository.NotificationRepository;
import com.medifind.repository.UserRepository;
import com.medifind.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationController(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<?> getNotifications() {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        return ResponseEntity.ok(list.stream().map(this::mapToMap).toList());
    }

    @GetMapping("/unread")
    public ResponseEntity<?> getUnread() {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        List<Notification> list = notificationRepository.findByUserIdAndReadOrderByCreatedAtDesc(user.getId(), false);
        return ResponseEntity.ok(list.stream().map(this::mapToMap).toList());
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable UUID id) {
        Notification notification = notificationRepository.findById(id).orElse(null);
        if (notification == null) {
            return ResponseEntity.notFound().build();
        }
        notification.setRead(true);
        notificationRepository.save(notification);
        return ResponseEntity.ok(mapToMap(notification));
    }

    @PutMapping("/read-all")
    public ResponseEntity<?> markAllRead() {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        List<Notification> list = notificationRepository.findByUserIdAndReadOrderByCreatedAtDesc(user.getId(), false);
        for (Notification n : list) {
            n.setRead(true);
        }
        notificationRepository.saveAll(list);
        return ResponseEntity.ok(Map.of("success", true));
    }

    private User getCurrentUser() {
        Object principalObj = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principalObj instanceof UserPrincipal principal) {
            return userRepository.findById(principal.id()).orElse(null);
        }
        return null;
    }

    private Map<String, Object> mapToMap(Notification n) {
        return Map.of(
            "id", n.getId().toString(),
            "title", n.getTitle(),
            "message", n.getMessage(),
            "read", n.isRead(),
            "createdAt", n.getCreatedAt().toString()
        );
    }
}
