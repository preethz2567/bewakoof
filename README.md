# Bewakoof Rebuilt (Reverse.Rebuilt.101)

Full-stack recreation of Bewakoof.com for the Reverse.Rebuilt.101 hackathon.

## Project Structure

```text
.
├── backend/              # Spring Boot 3 + Java 21 + Maven + JPA + Flyway + MySQL
│   ├── src/main/java/com/bewakoof/rebuilt/
│   │   ├── Application.java
│   │   ├── config/       # AppProperties, CorsConfig (WebMvcConfigurer)
│   │   ├── controller/   # HealthController (GET /api/health)
│   │   ├── dto/          # HealthResponse
│   │   ├── entity/       # JPA entities (added in Step 2)
│   │   ├── exception/    # GlobalExceptionHandler
│   │   ├── repository/   # Spring Data JPA repositories (added in Step 2)
│   │   └── service/      # HealthService (SELECT 1 check)
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/V1__init.sql
│   ├── Dockerfile        # Multi-stage Maven build -> Java 21 JRE runtime
│   └── pom.xml
├── frontend/             # React + Vite + TypeScript + Tailwind + React Router + TanStack Query
│   ├── src/
│   │   ├── App.tsx       # Hello page calling GET /api/health
│   │   ├── index.css     # Tailwind v4 + base design tokens
│   │   └── main.tsx      # QueryClient & BrowserRouter setup
│   ├── Dockerfile
│   └── package.json
├── docs/                 # Reconnaissance specs (RECON_REPORT, DESIGN_TOKENS, COMPONENTS, API_CAPTURE, DATA_MODEL)
├── docker-compose.yml    # MySQL 8 + Spring Boot + Vite dev stack
└── .env.example          # Environment variable template
```

## Quick Start (Docker Compose)

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
2. Start MySQL 8, the Spring Boot API, and the React frontend:
   ```bash
   docker compose up --build
   ```
3. Verify the running services:
   - Frontend: http://localhost:5173 (calls `GET /api/health` and displays API + DB status)
   - Backend Health API: http://localhost:8080/api/health
   - Swagger UI (OpenAPI): http://localhost:8080/swagger-ui.html
   - Actuator Health: http://localhost:8080/actuator/health
   - MySQL 8: `localhost:3306` (`bewakoof_rebuilt`, `utf8mb4`)

## Step Status

- [x] Reconnaissance & `docs/` specifications
- [x] Step 1: Monorepo scaffold (Spring Boot 3 + Java 21 + MySQL 8 + React/Vite + Docker Compose)
- [ ] Next: Flyway schema migration, entities, seed data, and core REST endpoints
