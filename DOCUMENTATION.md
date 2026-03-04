# Technical Documentation — Auto Repair Shop Management System

## 1. Architecture Overview

The system follows a **client-server architecture** split into two independent projects:

- **Backend**: REST API in Node.js, responsible for business logic, data persistence, and authentication
- **Frontend**: SPA (Single Page Application) in React, responsible for the user interface

```
┌─────────────────────────────────────┐
│           Browser (SPA)             │
│         React + TypeScript          │
│           Vite (dev/build)          │
└────────────────┬────────────────────┘
                 │ HTTP (REST/JSON)
                 │ JWT in Authorization header
┌────────────────▼────────────────────┐
│            REST API                 │
│       Node.js + Express             │
│   Helmet | CORS | Rate Limit        │
└────────────────┬────────────────────┘
                 │ Sequelize ORM
┌────────────────▼────────────────────┐
│           PostgreSQL                │
└─────────────────────────────────────┘
```

---

## 2. Tech Stack

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Node.js | 18+ | JavaScript runtime |
| Express | latest | HTTP framework |
| Sequelize | latest | PostgreSQL ORM |
| pg / pg-hstore | latest | PostgreSQL driver |
| bcryptjs | latest | Password hashing |
| jsonwebtoken | latest | JWT generation and validation |
| helmet | latest | HTTP security headers |
| cors | latest | Cross-origin request control |
| express-rate-limit | latest | Brute force protection |
| dotenv | latest | Environment variable loading |

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 18 | UI library |
| TypeScript | latest | Static typing |
| Vite | latest | Bundler and dev server |
| Context API | — | Authentication state management |

---

## 3. Directory Structure

```
oficina/
│
├── src/                          # Backend source code
│   ├── config/
│   │   └── database.js           # Sequelize connection setup
│   ├── controllers/              # Business logic per domain
│   │   ├── authController.js     # Login, registration, password change
│   │   ├── clientController.js   # Client CRUD
│   │   ├── vehicleController.js  # Vehicle CRUD
│   │   ├── partController.js     # Parts CRUD
│   │   ├── orderController.js    # Service order CRUD
│   │   └── financeController.js  # Financial reports
│   ├── middleware/
│   │   ├── auth.js               # JWT token validation
│   │   └── role.js               # Role-based access control (admin/staff)
│   ├── models/                   # Sequelize models (DB ↔ object mapping)
│   │   ├── index.js              # Loads and associates all models
│   │   ├── user.js
│   │   ├── client.js
│   │   ├── vehicle.js
│   │   ├── part.js
│   │   ├── order.js
│   │   ├── orderPart.js          # Junction table: order ↔ part
│   │   └── orderStatusHistory.js # Status change history
│   ├── routes/
│   │   └── index.js              # All API route definitions
│   └── server.js                 # Entry point, bootstrap, Express setup
│
├── frontend/                     # Frontend source code
│   └── src/
│       ├── auth/
│       │   ├── AuthContext.tsx   # Auth context (token, user)
│       │   └── RequireAuth.tsx   # Route guard (redirects if unauthenticated)
│       ├── components/
│       │   └── layout/
│       │       └── AppLayout.tsx # Main layout with sidebar/menu
│       ├── lib/
│       │   ├── api.ts            # HTTP client (auto-attaches JWT token)
│       │   └── storage.ts        # Token persistence in localStorage
│       └── pages/
│           ├── LoginPage.tsx
│           ├── LandingPage.tsx
│           ├── DashboardPage.tsx
│           ├── ClientsPage.tsx
│           ├── VehiclesPage.tsx
│           ├── OrdersPage.tsx
│           ├── PartsPage.tsx
│           ├── FinancePage.tsx
│           ├── SettingsPage.tsx
│           └── NotFoundPage.tsx
│
├── scripts/
│   └── demo-flow.js              # Script to seed the database with demo data
│
├── .env.example                  # Environment variables template
├── .gitignore
├── package.json                  # Backend dependencies and scripts
├── REQUIREMENTS.md
└── DOCUMENTATION.md
```

---

## 4. Database

### Data Model (Entities and Relationships)

```
users
  id, name, email, passwordHash, role (admin|funcionario)

clients
  id, name, phone, document

vehicles
  id, clientId (FK → clients), plate (unique), model, brand, year

parts
  id, name, quantity, minQuantity, price

orders
  id, clientId (FK → clients), vehicleId (FK → vehicles),
  problemDescription, diagnosis,
  laborValue, totalValue,
  status (em_analise|aguardando_peca|em_reparo|finalizado|entregue),
  paid, paymentDate

order_parts                        ← junction table
  id, orderId (FK → orders), partId (FK → parts),
  quantity, unitPrice

order_status_history
  id, orderId (FK → orders), userId (FK → users),
  status, note, createdAt
```

### Relationships

```
Client  1 ──< n  Vehicle
Client  1 ──< n  Order
Vehicle 1 ──< n  Order
Order   n ──< m  Part       (via order_parts)
Order   1 ──< n  OrderStatusHistory
User    1 ──< n  OrderStatusHistory
```

### Sync Strategy

Sequelize uses `sync({ alter: true })` on startup. This means:
- Tables are created automatically if they don't exist
- New columns are added without dropping existing data
- **Not recommended for production** — use migrations instead

---

## 5. REST API — Endpoints

### Authentication

| Method | Route | Auth | Role | Description |
|--------|-------|------|------|-------------|
| POST | `/api/auth/login` | No | — | Login, returns JWT |
| POST | `/api/auth/register` | Yes | admin | Registers a new user |
| PUT | `/api/auth/change-password` | Yes | any | Changes the logged-in user's password |

### Clients

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/clients` | Yes | List all clients |
| POST | `/api/clients` | Yes | Create a new client |
| PUT | `/api/clients/:id` | Yes | Update a client |
| DELETE | `/api/clients/:id` | Yes | Delete a client |
| GET | `/api/clients/:id/history` | Yes | Client's service order history |

### Vehicles

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/clients/:clientId/vehicles` | Yes | List vehicles for a client |
| POST | `/api/vehicles` | Yes | Create a vehicle |
| PUT | `/api/vehicles/:id` | Yes | Update a vehicle |
| DELETE | `/api/vehicles/:id` | Yes | Delete a vehicle |
| GET | `/api/vehicles/:id/history` | Yes | Vehicle's service order history |

### Parts

| Method | Route | Auth | Role | Description |
|--------|-------|------|------|-------------|
| GET | `/api/parts` | Yes | any | List all parts |
| POST | `/api/parts` | Yes | admin | Create a part |
| PUT | `/api/parts/:id` | Yes | admin | Update a part |
| DELETE | `/api/parts/:id` | Yes | admin | Delete a part |

### Service Orders

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/orders` | Yes | List orders (filters: status, clientId, vehicleId) |
| GET | `/api/orders/:id` | Yes | Get order details |
| POST | `/api/orders` | Yes | Create an order |
| PUT | `/api/orders/:id` | Yes | Update an order |
| DELETE | `/api/orders/:id` | Yes | Delete an order |

### Finance

| Method | Route | Auth | Role | Description |
|--------|-------|------|------|-------------|
| GET | `/api/finance/summary` | Yes | admin | Total revenue (filters: from, to) |
| GET | `/api/finance/daily` | Yes | admin | Daily revenue grouped by date |
| GET | `/api/finance/paid` | Yes | any | Orders filtered by payment status |

### Monitoring

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/health` | No | Server status check |

---

## 6. Authentication and Authorization

### Login Flow

```
1. Client sends POST /api/auth/login { email, password }
2. Backend looks up the user by email
3. Backend compares the password using bcrypt
4. If valid, generates a JWT with { id, role } and configurable expiration
5. Client stores the token and sends it on every request:
   Authorization: Bearer <token>
```

### Auth Middleware (`src/middleware/auth.js`)

Validates the JWT on every protected request and populates `req.user` with the user's data.

### Role Middleware (`src/middleware/role.js`)

Checks whether `req.user.role` matches the role required by the route. Returns 403 if unauthorized.

---

## 7. Critical Business Logic

### Order Creation (Atomic Transaction)

Order creation uses a database transaction to guarantee that:
1. The order is created
2. Each part's stock is decremented
3. The total is calculated (labor + sum of parts)
4. The first status history entry is inserted

If any step fails, the entire operation is rolled back.

### Total Calculation

```
totalValue = laborValue + Σ (quantity × unitPrice) for each part in the order
```

The total is automatically recalculated whenever the order is created or updated.

---

## 8. Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Express server port |
| `NODE_ENV` | `development` | Runtime environment |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | — | Database name |
| `DB_USER` | — | Database user |
| `DB_PASSWORD` | — | Database password |
| `JWT_SECRET` | — | Secret key for signing tokens |
| `JWT_EXPIRES_IN` | `1d` | Token expiration time |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed origin(s) |
| `ADMIN_DEFAULT_EMAIL` | `admin@workshop.local` | Default admin email |
| `ADMIN_DEFAULT_PASSWORD` | — | Default admin password |
| `ADMIN_RESET` | `false` | If `true`, resets the admin password on next startup |

---

## 9. Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### Step by Step

```bash
# 1. Clone the repository
git clone https://github.com/your-username/auto-repair-shop.git
cd auto-repair-shop

# 2. Create the database
# In PostgreSQL:
CREATE DATABASE oficina_db;

# 3. Set up backend environment variables
cp .env.example .env
# Edit .env with your credentials

# 4. Install dependencies and start the backend
npm install
npm run dev

# 5. Set up and start the frontend (in a separate terminal)
cd frontend
cp .env.example .env
npm install
npm run dev
```

Backend available at `http://localhost:3000`
Frontend available at `http://localhost:5173`

---

## 10. Security

| Measure | Implementation |
|---|---|
| Password hashing | bcrypt with 10 salt rounds |
| JWT tokens | Configurable expiration, validated on every request |
| Rate limiting | 20 login attempts per 15 minutes per IP |
| HTTP headers | Helmet sets Content-Security-Policy, X-Frame-Options, etc. |
| CORS | Restricted to a configured list of allowed origins |
| Secrets | Never committed — isolated in `.env` (listed in `.gitignore`) |
