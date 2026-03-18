# 🚀 Scalable Backend System — Order & Inventory Management API

[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-black?logo=github)](https://github.com/kernelfatima/Scalable-Backend-System)

> **10/10 Portfolio Project** — A production-grade REST API demonstrating modular architecture, clean layer separation, business rule enforcement, and enterprise-level patterns.

---

## 🏗️ Architecture Overview

```
server.js           ← Entry point, graceful shutdown
└── src/
    ├── app.js          ← Express wiring (middleware + routers)
    ├── config/
    │   ├── env.js      ← Fail-fast env validation
    │   └── database.js ← PostgreSQL connection pool
    ├── db/
    │   ├── migrate.js  ← Creates all tables + indexes
    │   └── seed.js     ← Seeds sample data
    ├── middleware/
    │   ├── auth.js         ← JWT verification → req.user
    │   ├── authorize.js    ← RBAC (admin/customer roles)
    │   ├── validate.js     ← Joi request validation
    │   ├── errorHandler.js ← Global error handler
    │   ├── requestLogger.js← X-Request-ID + timing
    │   └── rateLimiter.js  ← Global + auth-specific limits
    ├── modules/
    │   ├── auth/       ← Register, Login, Refresh, Logout
    │   ├── users/      ← Profile + Admin CRUD
    │   ├── products/   ← Full CRUD, search, pagination
    │   ├── categories/ ← CRUD, auto-slug
    │   ├── orders/     ← Transactional orders + status machine
    │   ├── audit/      ← Change tracking service
    │   └── health/     ← DB ping + uptime endpoint
    └── utils/
        ├── logger.js       ← Winston (console + file)
        ├── apiResponse.js  ← Standardised response envelope
        ├── errors.js       ← Custom error class hierarchy
        └── pagination.js   ← Page/limit/offset helpers
```

**Data Flow:** `HTTP Request → middleware → Router → Controller → Service → Repository → PostgreSQL`

---

## ⚙️ Setup

### 1. Prerequisites

- **Node.js** v18+
- **PostgreSQL** (via pgAdmin)

### 2. Create the PostgreSQL database in pgAdmin

```sql
CREATE DATABASE scalable_backend;
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set your values:

```
DB_PASSWORD=your_postgres_password
JWT_SECRET=a_random_string_of_at_least_32_characters
```

### 4. Install dependencies

```bash
npm install
```

### 5. Run database migration

```bash
npm run migrate
```

### 6. Seed sample data

```bash
npm run seed
```

Creates:
| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@example.com` | `Admin@1234` |
| Customer | `jane@example.com` | `Customer@1234` |

### 7. Start the server

```bash
npm run dev        # Development (nodemon auto-reload)
npm start          # Production
```

---

## 📡 API Reference

Base URL: `http://localhost:3000/api`

All responses follow this envelope:

```json
{
  "success": true,
  "message": "OK",
  "data": { ... },
  "meta": { "total": 50, "page": 1, "limit": 10, "totalPages": 5 }
}
```

### 🔐 Auth

| Method | Endpoint         | Auth | Body                        |
| ------ | ---------------- | ---- | --------------------------- |
| POST   | `/auth/register` | —    | `{ name, email, password }` |
| POST   | `/auth/login`    | —    | `{ email, password }`       |
| POST   | `/auth/refresh`  | —    | `{ refreshToken }`          |
| POST   | `/auth/logout`   | —    | `{ refreshToken }`          |

### 👤 Users

| Method | Endpoint     | Auth | Role  |
| ------ | ------------ | ---- | ----- |
| GET    | `/users/me`  | ✅   | any   |
| PUT    | `/users/me`  | ✅   | any   |
| GET    | `/users`     | ✅   | admin |
| GET    | `/users/:id` | ✅   | admin |
| DELETE | `/users/:id` | ✅   | admin |

### 📦 Products

| Method | Endpoint                                                                   | Auth | Role  |
| ------ | -------------------------------------------------------------------------- | ---- | ----- |
| GET    | `/products?page=1&limit=10&search=&categoryId=&sortBy=price&sortOrder=asc` | ✅   | any   |
| GET    | `/products/:id`                                                            | ✅   | any   |
| POST   | `/products`                                                                | ✅   | admin |
| PUT    | `/products/:id`                                                            | ✅   | admin |
| DELETE | `/products/:id`                                                            | ✅   | admin |

### 🗂️ Categories

| Method | Endpoint          | Auth | Role  |
| ------ | ----------------- | ---- | ----- |
| GET    | `/categories`     | ✅   | any   |
| GET    | `/categories/:id` | ✅   | any   |
| POST   | `/categories`     | ✅   | admin |
| PUT    | `/categories/:id` | ✅   | admin |
| DELETE | `/categories/:id` | ✅   | admin |

### 🛒 Orders

| Method | Endpoint                 | Auth | Role                 |
| ------ | ------------------------ | ---- | -------------------- |
| POST   | `/orders`                | ✅   | any                  |
| GET    | `/orders?status=pending` | ✅   | any (admin sees all) |
| GET    | `/orders/:id`            | ✅   | any (admin/owner)    |
| PATCH  | `/orders/:id/status`     | ✅   | admin                |

**Order status machine:** `pending → confirmed → shipped → delivered`  
Cancellation allowed from: `pending`, `confirmed`

### 💚 Health

| Method | Endpoint  | Auth |
| ------ | --------- | ---- |
| GET    | `/health` | —    |

---

## 🌟 Key Technical Features

| Feature                | Implementation                                               |
| ---------------------- | ------------------------------------------------------------ |
| **JWT Auth**           | Access token (15min) + Refresh token (7 days) rotation       |
| **RBAC**               | `admin` / `customer` roles enforced at middleware level      |
| **Transactions**       | Order creation uses BEGIN/COMMIT/ROLLBACK for atomicity      |
| **Status Machine**     | Order transitions validated against allowed states           |
| **Soft Deletes**       | Users & products: `deleted_at` timestamp, never hard-deleted |
| **Audit Trail**        | `audit_logs` table tracks who changed what and when          |
| **Structured Logging** | Winston JSON to `logs/app.log` + `logs/errors.log`           |
| **Request Tracing**    | Every request gets a unique `X-Request-ID`                   |
| **Rate Limiting**      | 100 req/15min global, 10 req/15min on auth routes            |
| **Validation**         | Joi schemas on all endpoints, structured error response      |
| **Health Check**       | DB latency, uptime, memory usage at `/api/health`            |
| **Graceful Shutdown**  | SIGTERM/SIGINT drains connections before exit                |

---

## 📁 Database Schema

```
users              – id, name, email, password_hash, role, is_active, deleted_at
refresh_tokens     – id, user_id, token, expires_at
categories         – id, name, slug
products           – id, category_id, name, price, stock, sku, deleted_at
orders             – id, user_id, status, total_amount, notes
order_items        – id, order_id, product_id, quantity, unit_price, total_price
audit_logs         – id, user_id, action, entity, entity_id, old_data, new_data
```

---

## 📝 Logs

```
logs/
├── app.log       ← All levels (JSON)
└── errors.log    ← Errors only (JSON)
```

---

## 🧪 Quick Test Flow

```bash
# 1. Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin@1234"}'

# 2. Use returned accessToken for subsequent requests
TOKEN="paste_token_here"

# 3. List products
curl http://localhost:3000/api/products \
  -H "Authorization: Bearer $TOKEN"

# 4. Health check
curl http://localhost:3000/api/health
```
