package com.medifind.controller;

import com.medifind.dto.LoginRequest;
import com.medifind.dto.RegisterRequest;
import com.medifind.entity.Role;
import com.medifind.entity.User;
import com.medifind.repository.UserRepository;
import com.medifind.security.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final com.medifind.repository.PharmacyRepository pharmacyRepository;

    public AuthController(UserRepository userRepository, 
                          BCryptPasswordEncoder passwordEncoder, 
                          JwtUtil jwtUtil,
                          com.medifind.repository.PharmacyRepository pharmacyRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.pharmacyRepository = pharmacyRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        Role role;
        try {
            String roleStr = request.getRole().toUpperCase();
            if ("CUSTOMER".equals(roleStr)) {
                role = Role.USER;
            } else {
                role = Role.valueOf(roleStr);
            }
        } catch (IllegalArgumentException | NullPointerException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid role. Allowed roles are: USER (CUSTOMER), PHARMACY_OWNER, ADMIN"));
        }

        // Must specify either email or phone
        if ((request.getEmail() == null || request.getEmail().isBlank()) &&
            (request.getPhone() == null || request.getPhone().isBlank())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Either email or phone must be provided"));
        }

        // Check if email already exists
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            if (userRepository.existsByEmail(request.getEmail())) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "Email is already registered"));
            }
        }

        // Check if phone already exists
        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            if (userRepository.existsByPhone(request.getPhone())) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "Phone number is already registered"));
            }
        }

        // Create User
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail() != null && !request.getEmail().isBlank() ? request.getEmail() : null)
                .phone(request.getPhone() != null && !request.getPhone().isBlank() ? request.getPhone() : null)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .build();

        User savedUser = userRepository.save(user);
        String token = jwtUtil.generateToken(savedUser);

        return ResponseEntity.ok(Map.of(
                "userId", savedUser.getId(),
                "token", token
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        String identifier = request.getIdentifier().trim();
        Optional<User> userOpt = userRepository.findByEmail(identifier);
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByPhone(identifier);
        }
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByName(identifier);
        }

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Invalid username/email or password"));
        }

        User user = userOpt.get();
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Invalid username/email or password"));
        }

        String token = jwtUtil.generateToken(user);

        String roleStr = user.getRole().name();
        if ("USER".equals(roleStr)) {
            roleStr = "CUSTOMER";
        }
        
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("token", token);
        response.put("role", roleStr);
        response.put("userId", user.getId().toString());
        response.put("username", user.getName());
        
        if (user.getRole() == com.medifind.entity.Role.PHARMACY_OWNER) {
            java.util.List<com.medifind.entity.Pharmacy> owned = pharmacyRepository.findByOwnerId(user.getId());
            if (!owned.isEmpty()) {
                response.put("pharmacyId", owned.get(0).getId().toString());
            }
        }
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/auth/me
     * Returns basic profile if the JWT is valid.
     * Spring Security's JwtAuthenticationFilter validates the token BEFORE this method runs.
     * So any request that reaches here is already authenticated.
     * Frontend uses this on startup to confirm the stored token is still accepted by the backend.
     */
    @GetMapping("/me")
    public ResponseEntity<?> me() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Not authenticated"));
        }

        Object principalObj = auth.getPrincipal();
        Optional<User> userOpt = Optional.empty();
        if (principalObj instanceof com.medifind.security.UserPrincipal principal) {
            userOpt = userRepository.findById(principal.id());
        } else {
            String emailOrPhone = auth.getName();
            userOpt = userRepository.findByEmail(emailOrPhone);
            if (userOpt.isEmpty()) {
                userOpt = userRepository.findByPhone(emailOrPhone);
            }
        }

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "User not found"));
        }

        User dbUser = userOpt.get();
        String roleStr = dbUser.getRole().name();
        if ("USER".equals(roleStr)) roleStr = "CUSTOMER";

        return ResponseEntity.ok(Map.of(
                "userId",   dbUser.getId().toString(),
                "username", dbUser.getName(),
                "role",     roleStr
        ));
    }
}
