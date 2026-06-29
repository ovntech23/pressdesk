# PressDesk ERP Backend API

The backend API for **PRESSDESK**, an on-premise Production ERP system built for printing and branding operations. Designed for deployment on a local area network (LAN) behind Coolify with zero external cloud dependencies.

---

## Tech Stack
* **Runtime**: Node.js (v20+) with Express
* **Database**: PostgreSQL (v16)
* **ORM**: Prisma Client & Migrations
* **Auth**: JWT-based Authentication & Role-Based Access Control (RBAC)
* **Real-time Notifications**: Socket.io for job Kanban stage synchronization
* **Containerization**: Docker & Docker Compose

---

## Setup & Local Development

### 1. Environment Configuration
Copy the `.env.example` file to `.env` inside the `server/` directory and configure the variables:
```bash
cp .env.example .env
```
Ensure you update `JWT_SECRET` and set the `DATABASE_URL` pointing to your target PostgreSQL database.

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Migrations & Database Seeding
To apply PostgreSQL migrations and populate the seed dataset (matching the exact shapes of the original frontend mockups):
```bash
# Generate Prisma Client
npx prisma generate

# Create and apply migrations
npx prisma migrate dev --name init

# Seed mock database values (hashed passwords: "password123")
npx prisma db seed
```

### 4. Start Development Server
```bash
npm run dev
```
The server will start on [http://localhost:4000/](http://localhost:4000/).

---

## Docker Deployment (via Coolify)

Orchestration is configured via the root [docker-compose.yml](../docker-compose.yml) file.

To run the PostgreSQL database container and Express app container locally:
```bash
# Start containers in detached mode
docker compose up -d
```
Upon startup, the app service automatically runs `npx prisma migrate deploy` to ensure database tables are up-to-date.

---

## API Documentation

All routes require a valid JWT passed in the request header: `Authorization: Bearer <token>`, except the login endpoint.

### 1. Authentication
* **`POST /api/auth/login`**: Authenticates user and returns user info + JWT token.

### 2. Customers
* **`GET /api/customers`**: Retrieves all customers.
* **`GET /api/customers/:id`**: Gets single customer details.
* **`POST /api/customers`**: Creates new customer. ID auto-generated (e.g., `CUS-107`). *(Roles: Admin, Manager, Sales)*
* **`PUT /api/customers/:id`**: Updates customer details. *(Roles: Admin, Manager, Sales)*
* **`DELETE /api/customers/:id`**: Deletes customer. *(Roles: Admin, Manager)*

### 3. Quotations
* **`GET /api/quotations`**: Retrieves all quotations.
* **`GET /api/quotations/:id`**: Gets single quotation details.
* **`POST /api/quotations`**: Creates new quotation. ID auto-generated (e.g., `QT-5086`). *(Roles: Admin, Manager, Sales)*
* **`PUT /api/quotations/:id`**: Updates quotation details. *(Roles: Admin, Manager, Sales)*
* **`DELETE /api/quotations/:id`**: Deletes quotation. *(Roles: Admin, Manager)*

### 4. Jobs (Kanban Board)
* **`GET /api/jobs`**: Retrieves all active jobs, formatting staff assigned details.
* **`GET /api/jobs/:id`**: Gets single job with its full audit trail (`statusHistory`).
* **`POST /api/jobs`**: Creates a new job with status `New`. Logs transition and emits `job_created` LAN socket. *(Roles: Admin, Manager, Sales)*
* **`PUT /api/jobs/:id/status`**: Updates status of a job (must be one of 10 fixed stages). Logs change in history and emits `job_status_changed` LAN socket.
* **`POST /api/jobs/convert-quote/:qid`**: Converts an approved quote to a new job, updating status to `Converted`. *(Roles: Admin, Manager, Sales)*
* **`DELETE /api/jobs/:id`**: Deletes job. *(Roles: Admin, Manager)*

### 5. Invoices & Payments
* **`GET /api/invoices`**: Retrieves all invoices.
* **`POST /api/invoices`**: Generates new invoice for a job. *(Roles: Admin, Manager, Finance, Sales)*
* **`PUT /api/invoices/:id/payment`**: Updates paid amount. *(Roles: Admin, Manager, Finance)*

### 6. Inventory (Materials)
* **`GET /api/materials`**: Retrieves all stock items.
* **`GET /api/materials/low-stock`**: Filters material items where `stock <= reorderLevel`.
* **`GET /api/materials/transactions`**: Retrieves inventory ledger transactions.
* **`POST /api/materials/transactions`**: Logs inventory input/output/wastage. Atomic transactions prevent stock from going negative.
* **`POST /api/materials`**: Registers new material catalog item. *(Roles: Admin, Manager)*
* **`PUT /api/materials/:id`**: Updates material details. *(Roles: Admin, Manager)*
* **`DELETE /api/materials/:id`**: Deletes material. *(Roles: Admin, Manager)*

### 7. Machines & Equipment
* **`GET /api/machines`**: List active machinery.
* **`GET /api/machines/logs`**: Get fleet operations logs.
* **`POST /api/machines/:id/logs`**: Log event (e.g. fault, maintenance). If `type` is `fault`, status automatically updates to `Fault`.
* **`POST /api/machines`**: Creates new machine. *(Roles: Admin, Manager)*
* **`PUT /api/machines/:id`**: Updates machine details. *(Roles: Admin, Manager)*
* **`DELETE /api/machines/:id`**: Deletes machine. *(Roles: Admin, Manager)*

### 8. Staff Productivity
* **`GET /api/staff`**: Returns staff list with dynamically calculated metrics (`jobsHandled`, `jobsCompleted`) and logged `errors`.

### 9. Dispatch
* **`GET /api/dispatch`**: Lists dispatch records.
* **`POST /api/dispatch`**: Creates dispatch entry. *(Roles: Admin, Manager, Sales)*
* **`PUT /api/dispatch/:id/deliver`**: Confirms delivery. Atomically updates dispatch status, updates job status to `Delivered`, logs transition history, and emits socket trigger.
* **`DELETE /api/dispatch/:id`**: Deletes dispatch record. *(Roles: Admin, Manager)*

### 10. Reports & Analytics
* **`GET /api/reports/dashboard`**: Aggregated stats for Chart.js widgets (monthly sales history, material category consumption totals, customer spend, staff workloads, and machine hours).

---

## LAN Synchronisation (Real-time Socket Events)
The server broadcasts the following messages to all connected Socket.io clients on the LAN:
1. **`job_created`**: Emitted when a new job is registered. Payload: `{ job }`.
2. **`job_status_changed`**: Emitted when a job moves to another stage. Payload: `{ jobId, fromStatus, toStatus, job }`.
