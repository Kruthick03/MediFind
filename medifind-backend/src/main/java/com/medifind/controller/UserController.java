package com.medifind.controller;

import com.medifind.entity.User;
import com.medifind.repository.UserRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * GET /api/users — Admin only.
     * Returns a sanitized list of all users (no password hashes).
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Map<String, Object>> getAllUsers() {
        List<User> users = userRepository.findAll();
        return users.stream()
                .map(u -> Map.<String, Object>of(
                        "id",        u.getId().toString(),
                        "username",  u.getName(),
                        "email",     u.getEmail() != null ? u.getEmail() : "",
                        "phone",     u.getPhone() != null ? u.getPhone() : "",
                        "role",      u.getRole() != null ? u.getRole().name() : "USER",
                        "active",    true,
                        "createdAt", u.getCreatedAt() != null ? u.getCreatedAt().toString() : ""
                ))
                .collect(Collectors.toList());
    }
}
