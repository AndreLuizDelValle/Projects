# PRD - Mechanical Workshop Management System

## 1. Overview

### 1.1 Product name
Mechanical Workshop Management System.

### 1.2 Objective
Centralize workshop operations in a single web platform, including:
- client and vehicle records,
- service order lifecycle,
- parts and inventory control,
- basic finance (payments and revenue),
- authentication and role-based permissions.

### 1.3 Target users
- Workshop owner (admin role),
- Operational and administrative employees (employee role).

---

## 2. Functional Scope

### 2.1 Authentication and users
- Email/password login.
- User registration with roles:
  - `admin`
  - `funcionario` (employee)
- Permission-based access control:
  - Admin: full access, including finance and parts management.
  - Employee: operational access (clients, vehicles, orders).

### 2.2 Clients
- Create client (`name`, `phone`, `taxId`).
- Update client.
- Delete client.
- List clients.
- View order history by client.

### 2.3 Vehicles
- Create vehicle linked to a client (`plate`, `model`, `brand`, `year`).
- Update vehicle.
- Delete vehicle.
- List client vehicles.
- View order history by vehicle.

### 2.4 Service orders
- Create service order with:
  - client,
  - vehicle,
  - problem description,
  - diagnosis,
  - used parts,
  - total value.
- Update service order.
- Delete service order.
- List service orders.
- Filter service orders by:
  - client,
  - vehicle,
  - status.
- Update service order status:
  - `em_analise`
  - `aguardando_peca`
  - `em_reparo`
  - `finalizado`
  - `entregue`
- Track status history changes.

### 2.5 Parts and inventory
- Create part (`name`, `quantity`, `minQuantity`, `price`).
- Update part.
- Delete part.
- List parts.
- List low stock parts (`quantity <= minQuantity`).
- Decrease stock automatically when parts are used in service orders.

### 2.6 Finance
- Mark service order payment (`paid` or `pending`).
- Query paid and pending service orders.
- Calculate revenue by date range (daily and summary).
- Provide finance summary view.

---

## 3. Non-Functional Requirements

### 3.1 Technology
- Backend: Node.js + Express + Sequelize + PostgreSQL + JWT.
- Frontend: React + Vite + TypeScript + Tailwind.

### 3.2 Security
- Password hashing.
- JWT-protected routes.
- Role-based access control.
- Login endpoint rate limiting.

### 3.3 Usability
- Responsive desktop-first web interface.
- Simple sidebar navigation.
- Clear feedback messages for common actions.

---

## 4. Main Flows

### 4.1 Service workflow
1. User logs in.
2. User creates/selects a client.
3. User creates/selects a client vehicle.
4. User creates service order with issue and diagnosis.
5. User adds parts to the service order (stock decreases).
6. User updates status during service progress.
7. User marks payment after completion.

### 4.2 Inventory workflow
1. Admin creates a part.
2. System lists parts and highlights low stock.
3. When a part is used in a service order, stock is reduced automatically.

---

## 5. High-Level Acceptance Criteria
1. Users can log in and access only what their role allows.
2. Clients, vehicles, and parts CRUD operations work correctly.
3. Service orders can be created, listed, updated, and deleted.
4. Service order status history is persisted.
5. Inventory updates when parts are used in service orders.
6. Finance module shows totals and payment status filters.
7. Frontend consumes backend APIs and shows success/error feedback.

---

## 6. Out of Scope (current version)
- Native mobile app.
- Electronic invoice integration.
- Online payment gateway integration.
- Multi-branch and multi-company support.

---

## 7. Current Deliverables
- Functional REST API with authentication, business modules, and PostgreSQL.
- Web panel with landing page, login, and operational screens.
- Foundation ready for next steps (migrations, deployment, and automated tests).
