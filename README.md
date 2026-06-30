# MediFind – Hyperlocal Emergency Medicine Availability Network

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-green.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18.x-blue.svg)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15%2B-blue.svg)](https://www.postgresql.org/)

MediFind is a location-aware, full-stack inventory tracking and search platform designed to connect patients and caregivers with real-time medicine availability across local, independent retail pharmacies. 

By mapping generic drug formulations to branded commercial alternatives and displaying live stock levels, MediFind bridges the digital divide for mom-and-pop pharmacies and eliminates critical delays during medical emergencies.

---

## 🚀 Architectural Overview

MediFind is built on a decoupled 3-tier client-server topology:
1. **Frontend**: React SPA powered by Vite, utilizing a custom glassmorphic styling system, responsive layout, context-driven auth state, and SockJS/STOMP WebSockets for real-time stock updates.
2. **Backend**: Spring Boot 3 REST API secured by a stateless Spring Security pipeline with JWT credentials.
3. **Database**: PostgreSQL storing highly normalized tables, optimized with geographic indexes for location searches.

```
                           ┌────────────────────────────────────────────────┐
                           │            PRESENTATION LAYER (SPA)            │
                           │     React 18 / Vite / CSS Custom Variables      │
                           └───────────────────────┬────────────────────────┘
                                                   │ HTTPS REST Requests & JWT
                                                   │ WS / STOMP Updates
                                                   ▼
                           ┌────────────────────────────────────────────────┐
                           │             SECURITY LAYER (JWT)               │
                           │   JwtAuthenticationFilter / Stateless Rules    │
                           └───────────────────────┬────────────────────────┘
                                                   │ Valid Context / Auth principal
                                                   ▼
                           ┌────────────────────────────────────────────────┐
                           │          BUSINESS SERVICE LOGIC LAYER          │
                           │      Spring Controllers & Transaction Beans    │
                           └───────────────────────┬────────────────────────┘
                                                   │ JPA Queries / DTO Projections
                                                   ▼
                           ┌────────────────────────────────────────────────┐
                           │            DATA PERSISTENCE LAYER              │
                           │     PostgreSQL / Haversine Geo Indexes         │
                           └────────────────────────────────────────────────┘
```

---

## 🛠️ Repository Directory Tree

```
MediFind/
├── medifind-frontend/          # React SPA frontend code
│   ├── src/
│   │   ├── components/         # Reusable layouts, maps, and loading animations
│   │   ├── context/            # AuthContext holding JWT session states
│   │   ├── hooks/              # Custom React hooks (useTheme, useLocalStorage)
│   │   ├── pages/              # Routed pages (Admin, Owner dashboard, Customer searches)
│   │   └── services/           # Axios HTTP endpoints and API interceptors
│   ├── package.json
│   └── vite.config.js
│
├── medifind-backend/           # Spring Boot REST API backend code
│   ├── src/main/java/com/medifind/
│   │   ├── config/             # Spring Security, WebSocket brokers, CORS settings
│   │   ├── controller/         # REST endpoint mapping controllers
│   │   ├── dto/                # projected DTO models for optimized payloads
│   │   ├── entity/             # JPA entity mappings
│   │   ├── repository/         # Database Spring Data JPA interfaces
│   │   ├── security/           # Token generation, filter filters, encryptions
│   │   └── service/            # Core logic, Haversine formulas, transactions
│   ├── pom.xml
│   └── mvnw
│
├── database/                   # Clean Database Schema & Seeds
│   ├── schema.sql              # Clean DDL Table schema definition script
│   └── data.sql                # Seed insertions of users, drugs, and stock
│
├── docs/                       # Technical Showcase Documentation
│   ├── Architecture.md         # Component layouts, Mermaid sequence and flowcharts
│   ├── Database.md             # Normalization (3NF) verification & tables guide
│   ├── API.md                  # Detailed payload mappings for REST endpoints
│   ├── Deployment.md           # Ports configuration, environment variables & Docker
│   ├── Security.md             # CORS settings, JWT signature & vulnerability checks
│   └── ProjectReport.md        # Technical SWOT analysis & production roadmap
│
├── LICENSE                     # Standard MIT License
├── README.md                   # This portfolio landing document
└── .gitignore                  # Professional Root, Frontend, and Backend excludes
```

---

## ⚙️ Local Development Setup

Follow these steps to run the complete environment locally:

### 1. Database Setup
Ensure PostgreSQL is running on your machine:
1. Create a database named `medifind`:
   ```sql
   CREATE DATABASE medifind;
   ```
2. Execute the DDL table structures from [/database/schema.sql](database/schema.sql).
3. Populate the tables with seed data from [/database/data.sql](database/data.sql).

### 2. Configure Environment Properties
Create/verify the backend datasource link inside `/medifind-backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/medifind
spring.datasource.username=postgres
spring.datasource.password=yourPasswordHere
```

### 3. Run Backend (Spring Boot)
Navigate to `/medifind-backend/` and boot:
```bash
./mvnw spring-boot:run
```
The server starts on port `8080`.

### 4. Run Frontend (React + Vite)
Navigate to `/medifind-frontend/`:
```bash
npm install
npm run dev
```
The local server runs on `http://localhost:5173`.

---

## 🔑 Demo Access Credentials

The database seeder generates default accounts to test role-based access:

| Role | Username / Email | Password | Allowed Dashboards / Actions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@medifind.com` | `admin123` | Master Drug Catalog, approvals, user lists |
| **Pharmacy Owner** | `owner1@medifind.com` | `owner123` | Adjust quantities, view reviews, upload log imports |
| **Customer / Patient** | `patient@medifind.com` | `patient123` | Local lookup search, bookmarks, reservation holds |

---

## 📚 Technical Documentation Index

For in-depth explanations on the system design, check our focused technical documents:
* [System Architecture & Data Flows](docs/Architecture.md)
* [Database Normalization & E-R Diagram](docs/Database.md)
* [REST API Endpoint Reference](docs/API.md)
* [Local Deployment Configuration](docs/Deployment.md)
* [Security Configurations & Cryptography](docs/Security.md)
* [SWOT Analysis & Project Report](docs/ProjectReport.md)

---

## 📝 Developer Information

- **Developer**: MediFind Core Maintainer
- **Portfolio / Project Showcase**: Prepared for recruiters, hiring managers, and professional GitHub showcase.
- **License**: Released under the [MIT License](LICENSE).
