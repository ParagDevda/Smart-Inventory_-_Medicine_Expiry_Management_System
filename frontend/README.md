# MediStock – Smart Pharmacy Inventory Frontend

React + Vite frontend integrated with the **Smart-Inventory-Management** Spring Boot backend.
See **INTEGRATION_REPORT.md** for the full contract, every difference that was fixed and the backend gaps.

## Run

1. Start the backend (`server.port=8085`, CORS allows `http://localhost:5173`).
2. Frontend:
```powershell
npm install
Copy-Item .env.example .env     # VITE_API_BASE_URL=http://localhost:8085
npm run dev
```
Open http://localhost:5173 and sign in with the backend admin (default `admin` / `admin123`, or `ADMIN_USERNAME` / `ADMIN_PASSWORD`).
Other staff can use **Request an account** on the login page; an admin enables them under **User Management**.

## Screens → endpoints

| Screen | Endpoint(s) |
|---|---|
| Login | `POST /api/auth/login` |
| Register *(new)* | `POST /api/auth/register` |
| User Management *(new, admin only)* | `GET/POST /api/users`, `PUT /api/users/{id}` |
| Dashboard | `GET /api/medicines` (all pages), `/low-stock`, `/expiring?days=30`, `GET /api/reports/daily-sales` |
| Medicines (search, paging, add, edit) | `GET/POST /api/medicines`, `PUT /api/medicines/{id}` |
| Medicine Detail *(new)* | `GET /api/medicines/{id}`, batch add/correct |
| Batch Management | `GET /api/medicines`, `POST /api/medicines/{id}/batches`, `PUT /api/medicines/{id}/batches/{batchId}` |
| Low Stock (with Restock) | `GET /api/medicines/low-stock` |
| Expiry (+ expired stock) | `GET /api/medicines/expiring?days=` |
| New Sale (with receipt) | `GET /api/medicines?search=`, `POST /api/sales` |
| Daily Report (admin, pharmacist) | `GET /api/reports/daily-sales?date=` |
| Sales History | no backend endpoint yet |

Build: `npm run build`. The JWT is kept in `localStorage` together with `expiresAt`; the app signs out automatically on expiry or any 401.
