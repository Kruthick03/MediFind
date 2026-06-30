# MediFind Database Design & Schema Guide

This document describes the database schema, table structures, relationships, index choices, and normalization properties of the **MediFind** PostgreSQL database.

---

## 1. Relational Database Schema Model

The database contains 14 tables mapping entity relations. Below is a structural outline of the design:

```mermaid
erDiagram
    USERS ||--o{ PHARMACIES : "owns"
    USERS ||--o{ FAVORITES : "bookmarks"
    USERS ||--o{ RESERVATIONS : "creates"
    USERS ||--o{ SEARCH_HISTORY : "searches"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ PRESCRIPTIONS : "uploads"
    USERS ||--o{ PHARMACY_REVIEWS : "writes"

    PHARMACIES ||--o{ INVENTORY : "contains"
    PHARMACIES ||--o{ RESERVATIONS : "fulfills"
    PHARMACIES ||--o{ PHARMACY_REVIEWS : "accumulates"

    MEDICINE_MASTER ||--o{ MEDICINE_VARIANT : "defines"
    
    MEDICINE_VARIANT ||--o{ INVENTORY : "stocked-as"
    MEDICINE_VARIANT ||--o{ RESERVATIONS : "booked-as"
    MEDICINE_VARIANT ||--o{ FAVORITES : "saved-as"
    
    MEDICINE_VARIANT ||--o{ MEDICINE_ALTERNATIVES : "has-alternatives"
    INVENTORY ||--o{ INVENTORY_UPDATE_LOG : "audits"
```

---

## 2. Table Specifications

### 2.1. `users`
Represents the system identity for patients, owners, and administrators.
- `id` (UUID): Primary key.
- `name` (VARCHAR): Full name of the user.
- `email` (VARCHAR): Unique login email address.
- `phone` (VARCHAR): Unique mobile phone number (optional).
- `password` (VARCHAR): Secure BCrypt hashed password string.
- `role` (VARCHAR): Defines authority levels (`CUSTOMER`, `PHARMACY_OWNER`, `ADMIN`).

### 2.2. `pharmacies`
Stores metadata regarding retail outlets.
- `id` (UUID): Primary key.
- `name` (VARCHAR): Commercial store name.
- `owner_id` (UUID): Foreign key referencing `users(id)` (On Delete Cascade).
- `address` (TEXT): Full physical postal address.
- `city` (VARCHAR): Geographic city name.
- `latitude` / `longitude` (DOUBLE PRECISION): Coordinates used for Haversine calculations.
- `verified` (BOOLEAN): Status indicating pharmacy approval.

### 2.3. `medicine_master` (Molecule/Chemical Compound)
Generic molecule descriptions.
- `id` (UUID): Primary key.
- `generic_name` (VARCHAR): Chemical name (e.g. Paracetamol, Metformin).
- `category` (VARCHAR): Classification folder (e.g. Analgesic).
- `description` (TEXT): Purpose and dosage guidelines.

### 2.4. `medicine_variant` (Commercial Brand Product)
Brand variants representing actual products sold by stores.
- `id` (UUID): Primary key.
- `brand_name` (VARCHAR): Registered commercial name (e.g. Dolo 650).
- `master_id` (UUID): Foreign key referencing generic `medicine_master(id)`.
- `strength` / `form` (VARCHAR): Dosage specifications (e.g. 650mg, Tablet).
- `price` (DECIMAL): Suggested retail price.

### 2.5. `inventory`
Dynamic table tracking current brand quantities at outlets.
- `id` (UUID): Primary key.
- `pharmacy_id` (UUID): Foreign key referencing `pharmacies(id)`.
- `medicine_variant_id` (UUID): Foreign key referencing `medicine_variant(id)`.
- `quantity` (INTEGER): Available shelf stock count.
- `price` (DECIMAL): Pharmacy-set sale price.
- `version` (INTEGER): Optimistic locking mechanism to prevent race conditions during updates.
- **Constraints**: Composite Unique Constraint on `(pharmacy_id, medicine_variant_id)`.

---

## 3. Database Normalization Analysis

The schema satisfies **Third Normal Form (3NF)** rules:
1. **First Normal Form (1NF)**: Every cell contains only atomic, single-valued attributes. No arrays or comma-separated lists are stored (e.g. coordinates are split into independent numeric `latitude` and `longitude` fields).
2. **Second Normal Form (2NF)**: All non-key attributes are fully functionally dependent on the entire primary key. In the composite relation `inventory`, all details (like quantities, custom pricing) relate to the specific combination of pharmacy and variant, and transit tables have clear single surrogate UUID primary keys.
3. **Third Normal Form (3NF)**: Transitive dependencies are eliminated. For instance, commercial variant properties (brand name, manufacturer) do not reside in the `inventory` table. They relate to `medicine_variant`, which in turn relates to the generic molecule details in `medicine_master`. This isolates molecular edits from commercial entries.

---

## 4. Query Optimization & Indexing Strategy

To handle high-traffic hyperlocal lookup requests, key search indexes are established:
- **Geographic Indexes**: Composite indexes on `pharmacies(latitude, longitude)` and `doctors(latitude, longitude)`. This speeds up bounding-box searches for stores/clinics within a user's vicinity.
- **Search Term Indexes**: Indiced keys on `users(email)` to support fast logins.
- **Relational Joins**: B-Tree indexes on foreign keys `inventory(pharmacy_id)`, `inventory(medicine_variant_id)`, `medicine_variant(master_id)` to resolve complex SQL joins quickly during category search.
