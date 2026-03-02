# System Requirements — Auto Repair Shop Management

## 1. Overview

A web-based system for managing auto repair shops. It allows staff and administrators to manage clients, vehicles, service orders, parts inventory, and finances through a centralized interface.

---

## 2. Functional Requirements

### FR01 — Authentication

| ID | Description |
|----|-------------|
| FR01.1 | The system must allow login with email and password |
| FR01.2 | The system must return a valid JWT token after a successful login |
| FR01.3 | The system must block access to protected routes without a valid token |
| FR01.4 | Authenticated users must be able to change their own password |
| FR01.5 | Only administrators can register new users |
| FR01.6 | The system must create a default admin user on first startup |

---

### FR02 — Clients

| ID | Description |
|----|-------------|
| FR02.1 | The system must allow registering clients with name, phone, and document (CPF/CNPJ) |
| FR02.2 | The system must list all registered clients |
| FR02.3 | The system must allow editing client data |
| FR02.4 | The system must allow deleting a client |
| FR02.5 | The system must display a client's service order history |

---

### FR03 — Vehicles

| ID | Description |
|----|-------------|
| FR03.1 | The system must allow registering vehicles with plate, model, brand, and year |
| FR03.2 | Each vehicle must be linked to a client |
| FR03.3 | Vehicle plate must be unique across the system |
| FR03.4 | The system must list vehicles by client |
| FR03.5 | The system must allow editing and deleting vehicles |
| FR03.6 | The system must display a vehicle's service order history |

---

### FR04 — Service Orders

| ID | Description |
|----|-------------|
| FR04.1 | The system must allow opening a service order linked to a client and vehicle |
| FR04.2 | The order must record the problem description and diagnosis |
| FR04.3 | The order must record the labor cost |
| FR04.4 | The order must support associating parts with quantity and unit price |
| FR04.5 | The order total must be calculated automatically (labor + parts) |
| FR04.6 | The order must have a status field with the following values: `em_analise`, `aguardando_peca`, `em_reparo`, `finalizado`, `entregue` |
| FR04.7 | Every status change must be recorded in the history with timestamp, user, and a note |
| FR04.8 | The order must track payment status and payment date |
| FR04.9 | The system must list orders with filters by status, client, and vehicle |
| FR04.10 | When a part is added to an order, stock must be decremented automatically |
| FR04.11 | The system must prevent using a part with insufficient stock |

---

### FR05 — Parts Inventory

| ID | Description |
|----|-------------|
| FR05.1 | The system must allow registering parts with name, quantity, minimum quantity, and price |
| FR05.2 | The system must list all available parts |
| FR05.3 | The system must allow editing and deleting parts (admin only) |
| FR05.4 | Creating new parts is restricted to administrators |

---

### FR06 — Finance

| ID | Description |
|----|-------------|
| FR06.1 | The system must display total revenue (paid orders) with optional date range filter |
| FR06.2 | The system must display daily revenue grouped by date |
| FR06.3 | The system must allow listing orders filtered by payment status |
| FR06.4 | The finance module is accessible only to administrators |

---

### FR07 — Users and Permissions

| ID | Description |
|----|-------------|
| FR07.1 | The system must support two roles: `admin` and `funcionario` (staff) |
| FR07.2 | Administrators have full access to the system |
| FR07.3 | Staff can manage clients, vehicles, and orders, but cannot access the finance module or manage parts and users |

---

## 3. Non-Functional Requirements

| ID | Category | Description |
|----|----------|-------------|
| NFR01 | Security | Passwords stored with bcrypt hash (salt rounds: 10) |
| NFR02 | Security | JWT authentication with configurable expiration |
| NFR03 | Security | Rate limiting on the login endpoint (20 attempts / 15 minutes) |
| NFR04 | Security | HTTP security headers via Helmet |
| NFR05 | Security | CORS restricted to configured origins |
| NFR06 | Integrity | Order creation uses database transactions to ensure consistency |
| NFR07 | Performance | Request payload limited to 1 MB |
| NFR08 | Availability | `/health` endpoint for server monitoring |
| NFR09 | Maintainability | Sensitive variables isolated in a `.env` file |
| NFR10 | Usability | Responsive web interface accessible via browser |

---

## 4. Business Rules

| ID | Rule |
|----|------|
| BR01 | Vehicle plate must be unique across the system |
| BR02 | An order can only be created if both the client and vehicle exist |
| BR03 | The order total is automatically recalculated on every update to labor or parts |
| BR04 | A part's stock is reduced when it is added to an order |
| BR05 | It is not allowed to use a part in a quantity greater than the available stock |
| BR06 | When an order is deleted, its parts and status history are also removed |
| BR07 | The default admin password can be reset via the `ADMIN_RESET=true` environment variable |
| BR08 | User email must be unique across the system |

---

## 5. Main Use Cases

```
Actor: Staff
- Log in
- Create / edit / list clients
- Register / edit vehicles for clients
- Open a service order
- Update order status
- View client / vehicle history

Actor: Administrator (everything above, plus:)
- Register new users
- Manage parts inventory
- View financial reports
- Reset admin password
```
