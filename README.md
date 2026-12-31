# Somonnoy (সমন্বয়)

**SEU CS Spark 2026 · Domain C — SDG 17 (Targets 17.16 / 17.17)**

A multi-tenant spatial-temporal conflict & coordination kernel connecting city corporations, utilities, NGOs, and citizens — built without duplicating existing government portals (*Amar Dhaka*, *333*, *grs.gov.bd*, *NGOAB Online Solution*, *NSDI-BD*).

---

## Live Link

**Live web app:** https://shomonnoy-urban-coordiantion.vercel.app/

---

## Architecture

- **Frontend (`frontend/`):** Next.js (App Router), React, TypeScript, Tailwind CSS, Leaflet + OpenStreetMap (zero paid API keys). Solid flat color palette inspired by Zuppo (`#03200c`, `#faf4df`, `#f5eed6`, `#204c39`, `#1cb262`) with `#972828` for critical conflicts/alerts. Zero gradients.
- **Backend (`backend/`):** Java 21 + Spring Boot 3.5.5 MVC, Spring Security (stateless JWT + BCrypt + `@PreAuthorize`), Spring Data JPA (`@Transactional` + `@Version` optimistic locking), PostgreSQL (with H2 `dev` profile), Bean Validation (`@Valid`), immutable append-only **SHA-256 hash chain**, and JUnit 5 tests.

---

## Pre-Created Demo Credentials (Synthetic Data Only)

| Organization | Role | Email | Password |
|---|---|---|---|
| DNCC Mock (City Corp) | `CENTRAL_COORDINATOR` | `coord@dncc.demo` | `DemoPass#2026` |
| WASA Mock (Utility) | `TENANT_ADMIN` | `admin@wasa.demo` | `DemoPass#2026` |
| DESCO Mock (Utility) | `TENANT_ADMIN` | `admin@desco.demo` | `DemoPass#2026` |
| NGO Alpha Mock (NGO) | `TENANT_ADMIN` | `admin@ngo-alpha.demo` | `DemoPass#2026` |
| NGO Alpha Mock (NGO) | `FIELD_OP` | `field@ngo-alpha.demo` | `DemoPass#2026` |
| Independent Compliance | `AUDITOR` | `auditor@somonnoy.demo` | `DemoPass#2026` |

> All names, wards (Ward 15 / Ward 16), leak histories, and campaigns are **100% synthetic demo data**. No real NIDs, phone numbers, or live government APIs are connected.

---

## Local Setup

### 1. Backend (`backend/`)
Copy `.env.example` to `.env` and supply a strong `JWT_SECRET` (32+ bytes).

```bash
# Run with H2 in-memory database (dev profile)
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Run with PostgreSQL
export DB_URL=jdbc:postgresql://localhost:5432/somonnoy
export DB_USER=postgres
export DB_PASSWORD=your_password
export JWT_SECRET=replace-with-32-plus-char-random-secret
mvn spring-boot:run

# Run automated JUnit 5 tests
mvn test
```

Or via Docker:
```bash
cd backend
docker build -t somonnoy-backend .
docker run -p 8080:8080 -e SPRING_PROFILES_ACTIVE=dev -e JWT_SECRET=replace-with-32-plus-char-random-secret somonnoy-backend
```

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
NEXT_PUBLIC_API_URL=http://localhost:8080 npm run dev
```

---

## Third-Party Libraries & AI Disclosure

- **Backend:** Spring Boot 3.5.5, Spring Web, Spring Security, Spring Data JPA, Jakarta Bean Validation, `io.jsonwebtoken:jjwt` (0.12.6), PostgreSQL JDBC Driver, H2 (dev/test), JUnit 5.
- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, Leaflet + OpenStreetMap tiles, Lucide React icons.
- **AI Assistance Disclosure:** Generative AI was used to assist in scaffolding architecture boilerplate, UI components, CSS tokens, and unit test drafts. All domain logic, positioning, synthetic scenarios, verification, and final commits are reviewed and owned by the team.

---

## Known Limitations & Future Roadmap

- Uses synthetic Ward-15 / Ward-16 GeoJSON segments (no live write APIs exist for WASA, DNCC, Titas, or NGOAB).
- Physical gate weighing, on-ground contractor compliance, and institutional policy enforcement require organizational agreements outside software.
- **Future Roadmap:** Full **NPT-Sync** adapter exporting Somonnoy operational logs into Bangladesh's "39+1" National Priority Targets schema.
