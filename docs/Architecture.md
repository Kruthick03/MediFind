# MediFind System Architecture Document

This document provides a detailed overview of the system architecture, component layout, data flow patterns, and security topology of the **MediFind** hyperlocal medicine availability network.

---

## 1. Overall System Architecture

MediFind is designed as a classic **3-Tier Client-Server Architecture** optimized for fast, secure, and resource-efficient queries.

```mermaid
graph TD
    subgraph Client Tier [Presentation Layer - SPA]
        A[React SPA / Vite] --> B[Auth Context / JWT Store]
        A --> C[Axios HTTP / Stomp Client]
    end

    subgraph Application Tier [Business Logic Layer]
        D[Spring Security Filter Chain] --> E[JwtAuthenticationFilter]
        E --> F[Spring MVC Controllers]
        F --> G[Service Layer]
        G --> H[JPA Repository Interfaces]
    end

    subgraph Data Tier [Persistence Layer]
        H --> I[(PostgreSQL Database)]
    end
    
    C -->|REST Requests + JWT| D
    C -->|STOMP over WebSockets| J[WebSocket Message Broker]
    J -->|Stock Broadcasts| A
```

---

## 2. Logical Components

1. **Presentation Layer (React + Vite)**: 
   - Uses component-driven page views split dynamically into chunks via React lazy loading.
   - Accesses APIs using HTTP client wrappers that automatically attach Bearer tokens.
   - Receives stock updates and alert notifications over WebSocket STOMP connections.
2. **Security Layer (Spring Security + JWT)**:
   - Evaluates JWT signatures inside a stateless security filter pipeline.
   - Permitted public routes (like search, clinics, public listings) and restricted write actions (requires `CUSTOMER`, `PHARMACY_OWNER`, or `ADMIN`).
3. **Service Layer (Spring Boot)**:
   - Houses transactional business algorithms, validation policies, and search metrics (like Haversine distance calculations).
4. **Persistence Layer (Spring Data JPA + PostgreSQL)**:
   - Leverages Hibernate object-relational mapping to execute normalized CRUD queries, joins, and transactional database reads.

---

## 3. Core Functional Workflows

### 3.1. Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Patient/Owner/Admin
    participant UI as React Fronted
    participant Filter as Security Filters
    participant Auth as AuthController
    participant DB as PostgreSQL

    User->>UI: Enter login credentials
    UI->>Filter: POST /api/auth/login (Public)
    Filter->>Auth: Pass credentials
    Auth->>DB: Query User by Email/Phone
    DB-->>Auth: Return User (with BCrypt hash)
    Auth->>Auth: Validate password using BCrypt
    Auth->>Auth: Generate JWT Token (with roles, ID claims)
    Auth-->>UI: Return JWT Token & user metadata
    UI->>UI: Save JWT token in LocalStorage
    UI-->>User: Grant dashboard access
```

---

### 3.2. Medicine Search Flow

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    participant UI as React Frontend
    participant SearchCtrl as SearchController
    participant Engine as SearchService
    participant DB as PostgreSQL

    Patient->>UI: Input medicine query & location coordinates
    UI->>SearchCtrl: GET /api/search?query=Dolo&lat=12.97&lng=77.64
    SearchCtrl->>Engine: Search variant stock with coordinates
    Engine->>DB: Query inventory matching variant and nearby pharmacies
    DB-->>Engine: Return inventory records with pharmacy coordinates
    Engine->>Engine: Calculate distance using Haversine Formula
    Engine->>Engine: Sort records by proximity (Distance asc)
    Engine-->>SearchCtrl: Return list of matching stock
    SearchCtrl-->>UI: Return JSON results
    UI-->>Patient: Render nearby stores, distance, and availability
```

---

### 3.3. Reservation & Inventory Flow

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    participant UI as React Frontend
    participant ResCtrl as ReservationController
    participant ResSvc as ReservationService
    participant DB as PostgreSQL
    participant Broker as WebSocket Broker

    Patient->>UI: Choose pharmacy + brand and reserve
    UI->>ResCtrl: POST /api/reservations (medicineVariantId, pharmacyId, qty)
    ResCtrl->>ResSvc: Process Reservation (Transactional)
    ResSvc->>DB: Check current inventory quantity
    alt Quantity >= requested
        ResSvc->>DB: Decrement inventory quantity
        ResSvc->>DB: Create Reservation (Status: PENDING, expires_at = now + 2h)
        ResSvc->>Broker: Broadcast stock change on /topic/inventory
        ResSvc-->>ResCtrl: Return reservation confirmation
        ResCtrl-->>UI: Confirm booking (display timer)
        Broker-->>UI: Update stock count on maps/listings in real-time
    else Stock Insufficient
        ResSvc-->>ResCtrl: Throw InsufficientStockException
        ResCtrl-->>UI: Show stock shortage alert
    end
```

---

## 4. Role-Based Access Matrix

| Controller Endpoint Path | Permitted HTTP Methods | Allowed Roles |
| :--- | :--- | :--- |
| `/api/auth/**`, `/error` | `POST`, `GET` | Public / Guest |
| `/api/medicines/**`, `/api/variants/**` | `GET` | Public / Guest |
| `/api/medicines/**`, `/api/variants/**` | `POST`, `PUT`, `DELETE` | `ADMIN` only |
| `/api/pharmacies/**` | `GET` | Public / Guest |
| `/api/pharmacies/*/reviews` | `POST` | Authenticated (`CUSTOMER`, `PHARMACY_OWNER`, `ADMIN`) |
| `/api/inventory` | `GET` | Public / Guest |
| `/api/inventory/**` | `POST`, `PUT`, `DELETE` | `PHARMACY_OWNER` only (Must own target pharmacy) |
| `/api/history/**`, `/api/favorites/**` | All | Authenticated (Session bound user) |
| `/api/reservations/**` | All | Authenticated (`CUSTOMER` for bookings, `ADMIN` lists all) |
| `/api/users/**` | All | `ADMIN` only |
