# MediStock ⇄ Smart-Inventory-Management — Integration Report

Backend: Spring Boot (`server.port=8085`), JWT (HS256, 60 min), every route except `POST /api/auth/login` and `POST /api/auth/register` requires a JWT; access is role-based (see section 5).
Frontend: React 18 + Vite (`http://localhost:5173`, the only CORS origin the backend allows).

## 1. Backend API contract (source of truth)

| Method & path | Request body / params | Response |
|---|---|---|
| `POST /api/auth/login` | `{username, password}` | `{token, expiresAt, username, fullName, role}` |
| `GET /api/medicines` | `search`, `page` (≥0), `size` (1–100) | `{content[], page, size, totalElements, totalPages}` |
| `POST /api/medicines` (201) | `{name, manufacturer, category?, unitPrice, reorderLevel, batch:{batchNumber, quantity, expiryDate}}` | `MedicineResponse` |
| `GET /api/medicines/{id}` | – | `MedicineResponse` |
| `PUT /api/medicines/{id}` | `{name, manufacturer, category?, unitPrice, reorderLevel}` | `MedicineResponse` |
| `POST /api/medicines/{id}/batches` (201) | `{batchNumber, quantity, expiryDate}` (expiry must not be in the past) | `MedicineResponse` |
| `PUT /api/medicines/{id}/batches/{batchId}` | `{batchNumber, quantity, expiryDate}` | `MedicineResponse` |
| `GET /api/medicines/low-stock` | – | `[{id, name, reorderLevel, availableQuantity}]` |
| `GET /api/medicines/expiring?days=` | `days` 1–365 (default 30) | `[{medicineId, medicineName, batchId, batchNumber, quantity, expiryDate, daysLeft}]` (not-yet-expired batches only) |
| `POST /api/sales` (201) | `{items:[{medicineId, quantity 1–10000}]}` (1–100 items) | `{id, soldAt, totalAmount, lines:[{medicineId, medicineName, batchNumber, quantity, unitPrice, lineTotal}]}` |
| `GET /api/reports/daily-sales?date=` | `date` optional, ISO | `{date, saleCount, unitsSold, totalRevenue, items:[{medicineId, medicineName, quantity, amount}]}` |

`MedicineResponse = {id, name, manufacturer, category, unitPrice, reorderLevel, availableQuantity, batches:[{id, batchNumber, quantity, expiryDate, expired}]}`

Errors: `{timestamp, status, error: CODE, message, path, fieldErrors:{field: msg}}` with codes `VALIDATION_FAILED` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `RESOURCE_NOT_FOUND` (404), `DUPLICATE_RESOURCE` / `INSUFFICIENT_STOCK` / `STOCK_BUSY` / `DATA_CONFLICT` (409), `EXPIRED_MEDICINE` (422).

## 2. Differences found (frontend as received vs backend)

### Payload / field mismatches (these broke features)
| # | Where | Frontend had | Backend expects | Effect |
|---|---|---|---|---|
| 1 | Base URL | `http://localhost:8080` | server runs on **8085** | every call failed with a network error |
| 2 | Create/update medicine | `sellingPrice` | `unitPrice` (`@NotNull`) | 400 validation error on every create and update |
| 3 | Medicine list/sales/cart price | read `sellingPrice ?? price` | `unitPrice` | price showed “—”, cart total was ₹0 |
| 4 | Medicine form | `genericName` | field does not exist | silently dropped by backend; removed from UI |
| 5 | Medicine form | only `name` required | `manufacturer` also `@NotBlank` | avoidable 400s |
| 6 | Stock column | summed **all** batches client-side | `availableQuantity` (excludes expired) | expired stock counted as sellable |
| 7 | Low-stock page | read `usableStock ?? quantity ?? stock` | `availableQuantity` | stock column showed “—”; also showed a non-existent **Batch** column |
| 8 | Daily report: sales count | `numberOfSales / totalTransactions / salesCount` | `saleCount` | showed “—” |
| 9 | Daily report: units | `itemsSold / totalItemsSold / totalQuantity` | `unitsSold` | showed “—” (dashboard too) |
| 10 | Daily report: revenue | `totalSales ?? totalRevenue …` | `totalRevenue` | worked only by luck of the fallback chain |
| 11 | Report date | `new Date().toISOString().slice(0,10)` (UTC) | server uses `Asia/Kolkata` | wrong day between 00:00–05:30 IST; now the date param is omitted so the server picks “today” |
| 12 | Login | accepted `token/jwt/accessToken/access_token`, ignored `expiresAt`; label “Username / Email” | `{token, expiresAt}`, username only | no expiry handling; misleading label |
| 13 | Error handling | showed `message` only | `fieldErrors` map + `error` code | “Please check the highlighted fields” but nothing highlighted; errors in modals were hidden behind the backdrop |
| 14 | Expiry page | computed “Expired” client-side | `/expiring` never returns expired batches; batches have an `expired` flag | “Expired” badge could never appear; used browser time zone |
| 15 | Pagination counts | “N results” = rows on page; “Total medicines” = first ≤100 | `totalElements`, `totalPages` | wrong totals beyond 100 medicines |
| 16 | Inventory / Sales / Dashboard | `list({size:100})` once | max 100 per page | medicines beyond #100 invisible in batch screen, POS and dashboard stock |
| 17 | Sale response | ignored | receipt with batch allocation + server total | user never saw the final bill |
| 18 | Ports/CORS | – | allows only `http://localhost:5173`, methods GET/POST/PUT | frontend must run on 5173 (documented) |

### Endpoints that had no frontend
| Endpoint | Gap | Now |
|---|---|---|
| `GET /api/medicines/{id}` | never called | new **Medicine Detail** page `/medicines/:id` (stats + batch table with expired flags, edit medicine, add/correct batch) |
| `POST /api/sales` response | discarded | **Sale receipt** (sale id, time, per-batch lines, total) |
| `/medicines/expiring` vs expired stock | expired stock invisible | “Expired stock still on the shelf” table on Expiry page |
| `daysLeft` in expiring | unused | “Days left” column / dashboard badge |
| Low-stock → restock | no path | “Restock” button opens Add-Batch modal |

### Frontend-only problems fixed
- `/batches` and `/inventory` rendered the same page (duplicate sidebar entry) → `/inventory` redirects to `/batches`.
- Header: hard-coded bell “3”, hard-coded “Admin”, search box did nothing → real low-stock + expiring count, JWT username, Enter searches Medicines.
- Dashboard/Report used `<a href>` (full reload) → router `Link`s; raw JSON dump on Reports replaced with chart + table.
- Session: token only checked for presence → expiry checked, auto-logout at `expiresAt`, 401 clears session.
- Unused `data/mockData.js` and `unwrapList` guesswork removed.
- Form constraints match DTO validation: max lengths (150/150/80/60), price ≥ 0 step 0.01, qty ≥ 0, expiry date ≥ today for new batches.

## 3. Files changed
`.env.example` · `README.md` · `src/App.jsx` · `src/services/api.js` · `src/services/session.js` *(new)* · `src/utils/format.js` *(new)* · `src/components/{Field,MedicineModal,BatchModal}.jsx` *(new)* · `Header.jsx` · `Sidebar.jsx` · `ProtectedRoute.jsx` · `src/pages/{Login,Dashboard,Medicines,Inventory,Alerts,Sales,Reports}.jsx` (rewritten) · `src/pages/MedicineDetail.jsx` *(new)* · `src/styles.css` (appended) · `src/data/mockData.js` *(deleted)*

## 4. Backend issues / gaps (not changed — backend left untouched)
1. **🔴 Secrets committed**: `application.properties` contains the Supabase DB URL **with password**. Rotate it and load from env vars (`${DB_URL}`, `${DB_PASSWORD}`); keep the file out of git history.
2. Defaults `admin/admin123` and a dev JWT secret — set `ADMIN_PASSWORD` and `JWT_SECRET` outside local dev.
3. No `GET /api/sales` (sales history) — the Sales History screen can only point to the daily report. Suggested: `GET /api/sales?from&to&page&size`.
4. No way to deactivate/delete a medicine or batch although `Medicine.active` exists (list already filters on it). Suggested: `DELETE /api/medicines/{id}` (soft delete). CORS currently allows only GET/POST/PUT — add DELETE/PATCH if you add such routes.
5. No `genericName` field, and no endpoint listing expired batches (frontend derives it from `GET /api/medicines`).
6. CORS allows a single origin; add `127.0.0.1:5173` or a list if needed. (Alternative: Vite dev proxy.)
7. `spring.flyway.enabled=true` but there is no Flyway dependency/migrations (schema is created via `ddl-auto=update`) — set it to false or add Flyway.
8. `updateBatch` lets an admin set an expired date or change quantity without audit trail — acceptable for “correction”, but consider logging.

## 5. Round 2 - backend changes (roles, registration, user management)

### Backend permissions (SecurityConfig) and how the UI follows them
| Capability | ADMIN | PHARMACIST | CASHIER |
|---|:-:|:-:|:-:|
| View medicines / low-stock / expiring, record sales | yes | yes | yes |
| Add / edit medicines, add / correct batches | yes | yes | no |
| Daily sales report | yes | yes | no |
| `/api/users` (list, create, update) | yes | no | no |

### New / changed endpoints now used
| Endpoint | Frontend |
|---|---|
| `POST /api/auth/login` (now returns `username, fullName, role`) | stored in session; header shows real name and role (was hard-coded "Administrator") |
| `403 ACCOUNT_DISABLED` on login | backend message shown on the login form |
| `POST /api/auth/register` (public; `role` **required**, only `PHARMACIST` or `CASHIER`; account is created **disabled**) | new `/register` page with a required Role dropdown (no Admin option), client-side validation matching the DTO, friendly "awaiting approval" message; link from Login. Backend answers `400 VALIDATION_FAILED` if the role is missing and `400 BAD_REQUEST` for any other role |
| `GET /api/users` | new **User Management** page `/users` (admin only): search, status filter, counts |
| `POST /api/users` | "Add User" modal (name, username, password, role), server field errors shown inline |
| `PUT /api/users/{id}` | edit role / status modal + one-click Approve / Disable; own row locked (backend returns 409 `OPERATION_NOT_ALLOWED`) |

### Role-aware UI (avoids screens that would only return 403)
- Sidebar hides Reports (cashier) and the new Administration group (non-admin); `/reports` and `/users` show "Access denied" if opened directly.
- Cashier is read-only on Medicines, Medicine Detail, Batch Management, Low Stock (no Restock) and Expiry.
- Dashboard no longer calls the daily-sales report for cashiers (it returned 403 and produced an error banner); a cashier sees an "Expiring (30 days)" card instead.
- Sales History no longer points cashiers at the Reports page.
- Sessions saved before this update still work: role and username fall back to the JWT claims.

### Other
- Expiry page: expired batches that still hold stock now have a **Correct batch** action (managers) so they can be zeroed out; the page previously said "remove or correct" with no way to do it.
- Removed an unused import (`Settings`) from the sidebar.

### Still open on the backend (unchanged)
1. Database URL **and password** are committed in `application.properties` - rotate the password and load it from environment variables.
2. A user disabled after login keeps a valid JWT until it expires (<= 60 min); the resource server does not re-check `enabled`.
3. No `GET /api/sales` (sales history), no delete / deactivate for medicines or batches, no password-change endpoint.
4. No endpoint to list pending registrations separately; the UI treats "disabled" accounts as pending (the requested role is stored on the account, so admins see it in User Management).

Files changed in round 2: `src/services/{api,session}.js` · `src/App.jsx` · `src/components/{Sidebar,Header}.jsx` · `src/components/RoleRoute.jsx` *(new)* · `src/pages/{Login,Dashboard,Medicines,MedicineDetail,Inventory,Alerts,Sales}.jsx` · `src/pages/{Register,Users}.jsx` *(new)* · `src/styles.css` (appended)
