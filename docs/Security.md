# MediFind Security Review & Policies

This document summarizes the security controls, authentication frameworks, password hashing mechanisms, and authorization constraints implemented in the **MediFind** network.

---

## 1. Authentication via JSON Web Tokens (JWT)

MediFind utilizes stateless JWT-based authentication:
- **Generation**: Upon successful credential matching in `AuthController`, a token is generated containing claims for the user's `userId`, `email`, and `role` (e.g. `ROLE_CUSTOMER`, `ROLE_PHARMACY_OWNER`, `ROLE_ADMIN`).
- **Signature**: Tokens are signed using a secure symmetric key (`HMAC-SHA256`) defined by `jwt.secret`.
- **Stateless Verification**: The custom `JwtAuthenticationFilter` intercepts each request, extracts the `Authorization: Bearer <token>` header, parses claims, and populates the `SecurityContextHolder` with a `UsernamePasswordAuthenticationToken` principal.

---

## 2. Spring Security Filter Configuration

The `SecurityConfig` class secures all network endpoints:

```java
http
    .cors(cors -> cors.configurationSource(corsConfigurationSource()))
    .csrf(csrf -> csrf.disable()) // Stateless JWT api does not require session-based CSRF protection
    .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .authorizeHttpRequests(auth -> auth
        // Publicly readable endpoints
        .requestMatchers("/api/auth/**", "/error").permitAll()
        .requestMatchers(HttpMethod.GET, "/api/medicines/**", "/api/variants/**", "/api/pharmacies/**", "/api/inventory/**", "/api/search/**", "/api/doctors/**").permitAll()
        // Authenticated customer reviews
        .requestMatchers(HttpMethod.POST, "/api/pharmacies/*/reviews").authenticated()
        // Role-based restrictions
        .requestMatchers(HttpMethod.POST, "/api/medicines/**", "/api/variants/**").hasRole("ADMIN")
        .requestMatchers(HttpMethod.DELETE, "/api/medicines/**", "/api/variants/**").hasRole("ADMIN")
        .requestMatchers("/api/inventory/**").hasRole("PHARMACY_OWNER")
        .requestMatchers("/api/users/**").hasRole("ADMIN")
        // Default requirement
        .anyRequest().authenticated()
    )
```

---

## 3. Password Hashing (BCrypt)

Cleartext passwords are never stored in the database.
- **BCrypt**: MediFind uses `BCryptPasswordEncoder` with a default strength factor of 10.
- **Salting**: BCrypt automatically generates a unique salt for each password record, protecting against rainbow-table attacks.

---

## 4. Standard Vulnerability Protection

### 4.1. SQL Injection Protection
- **Spring Data JPA / Hibernate**: All database interactions use object mapping and parameterized HQL/SQL queries. Named parameters (e.g. `WHERE u.email = :email`) ensure user inputs are sanitized and treated strictly as values rather than executable SQL statements.

### 4.2. Validation Checks
- **Constraint Validations**: JPA models use `@Column(nullable = false)` and hibernate validator annotations like `@Min(1)` / `@Max(5)` on reviews, preventing corrupted or shell payloads from being written to the database.
- **Token Validity**: Invalid or expired JWT tokens immediately return `401 Unauthorized` without querying service operations.

### 4.3. Cross-Site Scripting (XSS)
- **React Escaping**: React natively escapes variables before rendering them in JSX. This prevents arbitrary `<script>` injections from being executed on client pages during inventory or notification views.
