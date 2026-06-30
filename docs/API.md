# MediFind REST API Documentation

All API requests must be sent to the base URL: `http://localhost:8080`. Authenticated routes expect a JSON Web Token in the request headers: `Authorization: Bearer <token>`.

---

## 1. Authentication (`AuthController`)

### Register Account
- **Endpoint**: `POST /api/auth/register`
- **Authentication**: None (Public)
- **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "9876501234",
    "password": "securePassword",
    "role": "CUSTOMER"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "message": "User registered successfully",
    "email": "jane@example.com"
  }
  ```

### User Login
- **Endpoint**: `POST /api/auth/login`
- **Authentication**: None (Public)
- **Request Body**:
  ```json
  {
    "identifier": "jane@example.com",
    "password": "securePassword"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "userId": "c53723bf-de90-48e0-ac42-bd07c2a74c7e",
    "role": "CUSTOMER"
  }
  ```

### Fetch Profile
- **Endpoint**: `GET /api/auth/me`
- **Authentication**: Bearer Token
- **Response** (`200 OK`):
  ```json
  {
    "id": "c53723bf-de90-48e0-ac42-bd07c2a74c7e",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "CUSTOMER"
  }
  ```

---

## 2. Search Engine (`SearchController`)

### Hyperlocal Search
- **Endpoint**: `GET /api/search`
- **Authentication**: None (Public)
- **Query Parameters**:
  - `query` (string, required): Brand or generic name to search (e.g. `Dolo`).
  - `lat` (double, optional): User's current latitude coordinate.
  - `lng` (double, optional): User's current longitude coordinate.
- **Response** (`200 OK`):
  ```json
  [
    {
      "inventoryId": "23fa3b41-e9cf-411a-8c01-f2dca910029b",
      "pharmacyId": "608345eb-cf4e-4d67-b174-c0d355d3ae17",
      "pharmacyName": "Apollo Pharmacy - Indiranagar",
      "address": "56, 100 Feet Rd, Indiranagar",
      "latitude": 12.971598,
      "longitude": 77.641296,
      "distanceKm": 0.45,
      "brandName": "Dolo 650",
      "genericName": "Paracetamol",
      "price": 30.50,
      "quantity": 150,
      "is24Hour": true
    }
  ]
  ```

---

## 3. Inventory management (`InventoryController`)

### Fetch All Inventories
- **Endpoint**: `GET /api/inventory`
- **Authentication**: None (Public)
- **Response** (`200 OK`):
  ```json
  [
    {
      "id": "89bab845-95f3-4f39-8f06-b7515402ec20",
      "pharmacy": { "id": "608345eb-cf4e-4d67-b174-c0d355d3ae17", "name": "Apollo Pharmacy" },
      "medicineVariant": { "id": "80be389d-6894-4ca7-93eb-1be4804d96a0", "brandName": "Dolo 650" },
      "quantity": 150,
      "price": 30.50
    }
  ]
  ```

### Add Inventory Item
- **Endpoint**: `POST /api/inventory`
- **Authentication**: Bearer Token (`PHARMACY_OWNER` only)
- **Request Body**:
  ```json
  {
    "pharmacy": { "id": "608345eb-cf4e-4d67-b174-c0d355d3ae17" },
    "medicineVariant": { "id": "80be389d-6894-4ca7-93eb-1be4804d96a0" },
    "quantity": 50,
    "price": 18.00,
    "lowStockThreshold": 10
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "id": "89bab845-95f3-4f39-8f06-b7515402ec20",
    "quantity": 50,
    "price": 18.00
  }
  ```

---

## 4. Reservations (`ReservationController`)

### Create Reservation Hold
- **Endpoint**: `POST /api/reservations`
- **Authentication**: Bearer Token (`CUSTOMER` only)
- **Request Body**:
  ```json
  {
    "pharmacyId": "608345eb-cf4e-4d67-b174-c0d355d3ae17",
    "medicineVariantId": "80be389d-6894-4ca7-93eb-1be4804d96a0",
    "quantity": 2
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "reservationId": "97511d2b-bb44-4d01-8c5c-6347c67699d0",
    "status": "PENDING",
    "expiresAt": "2026-06-30T22:25:00Z"
  }
  ```

### Cancel Reservation
- **Endpoint**: `PUT /api/reservations/{id}/cancel`
- **Authentication**: Bearer Token (`CUSTOMER` / `PHARMACY_OWNER`)
- **Response** (`200 OK`):
  ```json
  {
    "reservationId": "97511d2b-bb44-4d01-8c5c-6347c67699d0",
    "status": "CANCELLED"
  }
  ```
