<<<<<<< HEAD
# Auto Repair Shop Management System

A full-stack web application for managing auto repair shops, built with **Node.js**, **React**, and **PostgreSQL**. Manage clients, vehicles, service orders, parts inventory, and finances from a single dashboard.

## Tech Stack

**Backend**
- Node.js + Express
- Sequelize ORM + PostgreSQL
- JWT authentication
- Helmet + express-rate-limit (security)
- bcryptjs for password hashing

**Frontend**
- React 18 + TypeScript
- Vite
- Context API for authentication state

## Features

- Secure JWT-based authentication with role-based access control
- Dashboard with shop overview
- Client management
- Vehicle management (linked to clients)
- Service orders with full status history
- Parts inventory control
- Financial reporting module
- Settings panel

## Running Locally

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### Backend

```bash
# At the project root
cp .env.example .env
# Fill in your database credentials in .env

npm install
npm run dev
```

Server runs at `http://localhost:3000`.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

### Database

Create the database before starting:

```sql
CREATE DATABASE oficina_db;
```

On first run, Sequelize automatically creates all tables via `sync`.

## Project Structure

```
oficina/
├── src/
│   ├── config/         # Database connection (Sequelize)
│   ├── controllers/    # Business logic (clients, vehicles, orders, parts, finance)
│   ├── middleware/     # JWT auth, rate limiting
│   ├── models/         # Sequelize models
│   ├── routes/         # REST API routes
│   └── server.js       # Entry point
├── frontend/
│   └── src/
│       ├── auth/       # Authentication context
│       ├── components/ # Reusable components
│       └── pages/      # Pages (Dashboard, Clients, Vehicles, Orders, Parts, Finance)
├── scripts/            # Utility scripts
├── .env.example        # Environment variables template
└── package.json
```

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 3000) |
| `DB_HOST` | PostgreSQL host |
| `DB_NAME` | Database name |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `JWT_SECRET` | Secret key for JWT signing |
| `ADMIN_DEFAULT_EMAIL` | Default admin email |
| `ADMIN_DEFAULT_PASSWORD` | Default admin password |

## License

MIT
=======
# Projects
My Personal Projects
>>>>>>> 47dee997cbff8564825657e93ec7eac9d83daac1
