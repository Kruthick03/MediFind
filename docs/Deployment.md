# MediFind Deployment & Local Setup Guide

This document describes how to configure, deploy, and run the **MediFind** hyperlocal network on local systems or containerized environments.

---

## 1. Prerequisites

Before setting up the project, ensure you have the following software installed:
- **Java Development Kit (JDK)**: version 17 or higher.
- **Node.js**: version 18.x or higher (with npm).
- **PostgreSQL Database Server**: version 15 or higher.

---

## 2. Configuration Settings

### 2.1. Backend (`application.properties`)
Create or edit `medifind-backend/src/main/resources/application.properties` to specify your database connections:

```properties
# Database Configuration
spring.datasource.url=jdbc:postgresql://localhost:5410/medifind
spring.datasource.username=postgres
spring.datasource.password=postgres
spring.jpa.hibernate.ddl-auto=update

# JWT Secret Key (Must be at least 256-bit strength in production)
jwt.secret=9a728b10f2c4d7e0a890cfbd331189bab84595f34f398f06b7515402ec2030ab
jwt.expiration=86400000
```

### 2.2. Frontend Environment (`.env`)
The frontend uses standard environment configurations. Edit `medifind-frontend/.env`:

```env
VITE_API_URL=http://localhost:8080
```

---

## 3. Database Setup

1. Open your PostgreSQL console (`psql` or pgAdmin).
2. Create the target database:
   ```sql
   CREATE DATABASE medifind;
   ```
3. Run the schema script located in `/database/schema.sql` to generate tables.
4. Run the seed data script located in `/database/data.sql` to populate initial users, variants, and outlets.

---

## 4. Run Locally

### 4.1. Run Backend (Spring Boot)
Open a terminal in the `/medifind-backend/` directory:
```bash
# Compile and run in development mode
./mvnw spring-boot:run
```
The server will start on port `8080` (endpoints resolve on `http://localhost:8080/api/*`).

### 4.2. Run Frontend (React + Vite)
Open a terminal in the `/medifind-frontend/` directory:
```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev
```
Open your browser to `http://localhost:5173`.

---

## 5. Dockerized Deployment (Production Outline)

You can containerize the client-server architecture using a standard `docker-compose.yml` file in the project root:

```yaml
version: '3.8'

services:
  postgres-db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: medifind
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: productionPassword
    ports:
      - "5432:5432"

  backend-api:
    build: ./medifind-backend
    ports:
      - "8080:8080"
    depends_on:
      - postgres-db
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres-db:5432/medifind
      SPRING_DATASOURCE_USERNAME: postgres
      SPRING_DATASOURCE_PASSWORD: productionPassword
      JWT_SECRET: ${JWT_SECRET_ENV_VAR}

  frontend-client:
    build: ./medifind-frontend
    ports:
      - "80:80"
    depends_on:
      - backend-api
```
