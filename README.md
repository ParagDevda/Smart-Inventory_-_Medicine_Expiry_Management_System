# Smart Inventory – Medicine Expiry Management System

A medicine inventory management backend built with **Java 21** and **Spring Boot**. The project models medicines and their batches, exposes REST APIs for inventory operations, records sales, provides a daily sales report, and protects API endpoints with JWT-based authentication.

> **Repository status:** The backend contains the application implementation. The current `frontend/` directory is still the default React + Vite starter screen; it is not yet an implemented inventory dashboard.

## Technology Stack

### Backend
- Java 21
- Spring Boot 4.2.0
- Spring Data JPA / Hibernate
- Spring Security
- OAuth2 Resource Server support for JWT authentication
- Bean Validation
- Maven
- PostgreSQL
- Lombok

### Frontend
- React 19
- Vite
- JavaScript

## Repository Structure

```text
.
├── backend/
│   └── Smart-Inventory-Management/
│       ├── pom.xml
│       ├── compose.yaml
│       └── src/
│           ├── main/
│           │   ├── java/com/example/Smart_Inventory_Management/
│           │   │   ├── config/
│           │   │   ├── controller/
│           │   │   ├── dto/
│           │   │   ├── entity/
│           │   │   ├── exception/
│           │   │   ├── mapper/
│           │   │   ├── repository/
│           │   │   └── service/
│           │   └── resources/
│           │       └── application.properties
│           └── test/
└── frontend/
    ├── package.json
    └── src/
```

## Implemented Backend Areas

The following are based on the controllers, services, entities, and configuration present in the repository.

- **Authentication:** Login endpoint with JWT-based API authentication.
- **Medicine management:** Create, list, search, retrieve, and update medicines.
- **Batch management:** Add and update batches associated with a medicine.
- **Inventory alerts:** Endpoints for low-stock medicines and batches approaching expiry.
- **Sales:** Create sales through the sales API.
- **Reporting:** Retrieve a daily sales report for a selected date.
- **Authorization:** API routes other than login require the `ADMIN` role.
- **Admin initialization:** An admin account is seeded on application startup when the configured username does not already exist.

## API Endpoints

The backend controllers currently define these routes:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/login` | Authenticate and obtain a login response |
| `POST` | `/api/medicines` | Create a medicine |
| `GET` | `/api/medicines` | List medicines, with optional search and pagination |
| `GET` | `/api/medicines/{id}` | Retrieve a medicine |
| `PUT` | `/api/medicines/{id}` | Update a medicine |
| `POST` | `/api/medicines/{id}/batches` | Add a batch |
| `PUT` | `/api/medicines/{id}/batches/{batchId}` | Update a batch |
| `GET` | `/api/medicines/low-stock` | Retrieve low-stock information |
| `GET` | `/api/medicines/expiring?days=30` | Retrieve batches expiring within the requested number of days |
| `POST` | `/api/sales` | Create a sale |
| `GET` | `/api/reports/daily-sales?date=YYYY-MM-DD` | Retrieve a daily sales report |

The login route is public. Other API routes are protected and require an authenticated user with the `ADMIN` role. Request and response fields are defined by the DTO classes in `backend/Smart-Inventory-Management/src/main/java/com/example/Smart_Inventory_Management/dto/`.

## Prerequisites

- JDK 21
- Maven (or use the included Maven Wrapper)
- PostgreSQL database
- Node.js and npm (for the frontend)

## Backend Setup

1. Create a PostgreSQL database.
2. Open `backend/Smart-Inventory-Management/src/main/resources/application.properties`.
3. Configure the database connection and application secrets using environment variables or local configuration. Do not commit database credentials or JWT secrets.
4. From the backend project directory, run the application.

```bash
cd backend/Smart-Inventory-Management

# Windows
mvnw.cmd spring-boot:run

# macOS / Linux
./mvnw spring-boot:run
```

The application port is configured as `8085` in the checked-in `application.properties`.

### Configuration

The checked-in configuration currently targets PostgreSQL. Review these settings before running:

```properties
spring.datasource.url=...
spring.datasource.username=...
spring.datasource.password=...
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.hibernate.ddl-auto=update
app.time-zone=${APP_TIME_ZONE:Asia/Kolkata}
app.jwt.secret=${JWT_SECRET:...}
app.admin.username=${ADMIN_USERNAME:...}
app.admin.password=${ADMIN_PASSWORD:...}
app.cors.allowed-origin=http://localhost:5173
```

Supply values appropriate for your environment. Use a strong, private `JWT_SECRET` (at least 32 characters, as indicated by the project configuration). Change the seeded admin credentials before exposing the application outside a local development environment.

**Credential warning:** The uploaded repository configuration contains a database password in the datasource URL and password property. Treat that credential as exposed: rotate it at the database provider, remove it from tracked configuration/history as appropriate, and move secrets to environment variables. Do not reuse the exposed password.

## Frontend Setup

The frontend currently contains the unmodified React + Vite starter application.

```bash
cd frontend
npm install
npm run dev
```

Vite's development server normally prints the local URL in the terminal when it starts. The frontend package also defines:

```bash
npm run build
npm run lint
npm run preview
```

The current frontend starter does not yet provide the medicine inventory interface or API integration.

## Security Notes

- Login is permitted without a token; the other API routes require the `ADMIN` role.
- The security configuration is stateless and uses bearer-token JWT authentication.
- Configure secrets outside source control.
- Replace the development admin username/password and JWT secret before deployment.
- Configure the allowed CORS origin for the actual frontend deployment.

## Current Limitations / Verification Notes

- The frontend is still a React + Vite starter page.
- The repository's backend configuration points to PostgreSQL, not MySQL.
- The checked-in `compose.yaml` defines a PostgreSQL container, but its sample database/user values should be reviewed before use.
- The application configuration enables Flyway, but the inspected Maven dependencies do not currently include a Flyway dependency. Verify migration setup before relying on Flyway.
- No deployment workflow or production deployment instructions were identified in the inspected repository.

## License

No license file was present in the inspected repository. Unless a license is added, reuse and redistribution permissions are not explicitly granted.
