# PlanFlow – Team Project Planning & Task Tracker
**Course:** Internet Programming (Year 4, Capstone Project)  
**Student:** Piseth Panhavorn (ID: `e20230892`)  
**Repository:** [https://github.com/Vorn45/ip1-e20230892](https://github.com/Vorn45/ip1-e20230892)  
**Current Milestone:** `m2` (Week 7 – Backend API, PostgreSQL + Prisma & M1 Frontend Prototype)

---

## 📌 Milestone Status Overview

### M1 – Frontend Prototype (`web/`)
- [x] **Wireframes in `docs/`:** Authentic 18-page Balsamiq design specification (`docs/wireframes/balsamiq_wireframes.pdf`) and screen mapping (`docs/wireframes/README.md`).
- [x] **Vue 3 + TypeScript (Vite):** Strict mode enabled (`npm run check` / `vue-tsc -b` and `npm run lint` pass with 0 errors).
- [x] **Interactive Routes:** `/dashboard`, `/tasks`, `/tasks/new`, `/tasks/:id`, `/projects`, `/projects/new`, `/projects/:id`.
- [x] **Client-Side Validation & States:** Real-time validation in `CreateTaskView.vue` and `CreateProjectView.vue`, plus `LoadingState`, `EmptyState`, and `ErrorState` components.
- [x] **Pinia Stores & UI:** `taskStore`, `projectStore`, `userStore`, `langStore`, Iconify MDI icons (`@iconify/vue`), **Kantumruy Pro** typography, and Apache ECharts visualizations (`BaseEChart.vue`).

### M2 – Backend API & Database (`api/`)
- [x] **ERD & API Contract (`docs/`):** Full PostgreSQL ERD (`docs/ERD.md`) and REST contract (`docs/api.md`).
- [x] **Prisma Schema, Migration & Seed:** PostgreSQL schema (`api/prisma/schema.prisma`) with `User`, `Project`, `Task`, `Comment`, and `TaskStatusHistory`, initial migration (`20261204063508_init`), and idempotent seed script (`api/prisma/seed.ts`).
- [x] **Modular NestJS API (`/api` prefix):**
  - `1-account/2-profile` (`UsersModule`): `GET /api/users`, `GET /api/users/:id` (omitting `passwordHash`)
  - `2-user/1-home` (`HomeModule`): `GET /api/home/summary`
  - `2-user/4-project` (`ProjectsModule`): CRUD `/api/projects`, `/api/projects/:id`
  - `2-user/2-task` (`TasksModule` & `CommentsController`): CRUD + search/filter/pagination `/api/tasks`, status workflow transitions `PATCH /api/tasks/:id/status`, and task comments CRUD
- [x] **Validation & Status Codes:** Global `ValidationPipe` (`whitelist: true, transform: true`), DTOs with `class-validator`, and consistent `200`, `201`, `204`, `400`, `403`, `404` JSON responses.
- [x] **Unit & E2E Tests:** Vitest unit (`npm test`) and end-to-end (`npm run test:e2e`) suites + `oxlint` lint passing against PostgreSQL.
- [x] **Docker Configuration:** `docker-compose.yml`, `api/Dockerfile`, `web/Dockerfile`, and `web/nginx.conf` validated with `docker compose config -q`. *(Requires Docker Desktop running locally for `docker compose up -d --build`.)*

---

## 🚀 Prerequisites

- **Node.js** >= 20 and **npm** >= 9
- **PostgreSQL 16** (local database `PlanningDB`, or via `docker compose`)
- *(Optional)* **Docker Desktop** for full-stack containerized run

---

## ⚙️ How to Run the Backend (`api/`)

### 1. Configure Environment Variables
Create `api/.env` from `api/.env.example` and replace credentials with your local PostgreSQL password (never commit `.env`):
```bash
cd api
cp .env.example .env
```
Default format in `api/.env.example`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/PlanningDB?schema=public"
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

### 2. Install, Migrate, Seed & Start
```bash
cd api

# 1. Install dependencies
npm install

# 2. Generate Prisma Client & apply PostgreSQL migrations
npx prisma generate
npx prisma migrate dev

# 3. Seed sample data into PlanningDB
npm run seed

# 4. Run build, lint, unit tests, and e2e tests
npm run build
npm run lint
npm test
npm run test:e2e

# 5. Start NestJS development server (http://localhost:3000/api)
npm run start:dev
```

Backend runs locally at: **`http://localhost:3000/api`** (root health check at **`http://localhost:3000/`**).

---

## 🖥️ How to Run the Frontend (`web/`)

```bash
cd web

# 1. Install dependencies
npm install

# 2. Strict TypeScript check & ESLint
npm run check
npm run lint

# 3. Production build
npm run build

# 4. Start Vite development server (http://localhost:5173/)
npm run dev
```

Frontend runs locally at: **`http://localhost:5173/`**.

---

## 🐳 Run Full Stack with Docker Compose

When Docker Desktop is running, start PostgreSQL (`db` mapped to host port `5433`), NestJS (`api` on port `3000`), and Vue + Nginx (`web` on port `5173`) together:
```bash
# Build and start all services
docker compose up -d --build

# Seed sample data into the containerized Postgres DB (first run)
docker compose exec api npm run seed

# Stop containers
docker compose down
```

---

## 📁 Repository Structure
```text
├── api/                              # NestJS + Prisma + PostgreSQL Backend API
│   ├── prisma/
│   │   ├── migrations/               # PostgreSQL migration history
│   │   ├── schema.prisma             # Relational schema & workflow enums
│   │   └── seed.ts                   # Idempotent seed script (PlanningDB)
│   ├── src/
│   │   ├── common/                   # deadlineIndicator & actor context helpers
│   │   ├── prisma/                   # Global PrismaService module
│   │   └── resources/
│   │       ├── 1-account/2-profile/  # UsersModule (GET /api/users)
│   │       ├── 2-user/1-home/        # HomeModule (GET /api/home/summary)
│   │       ├── 2-user/2-task/        # TasksModule & CommentsController
│   │       └── 2-user/4-project/     # ProjectsModule (CRUD /api/projects)
│   ├── test/                         # Vitest E2E tests (milestone2.e2e-spec.ts)
│   ├── .env.example                  # Local PostgreSQL environment template
│   └── Dockerfile                    # Production NestJS container
├── docs/
│   ├── wireframes/
│   │   ├── balsamiq_wireframes.pdf   # Complete 18-page UX design specification
│   │   └── README.md                 # Wireframe page mapping table
│   ├── ACTION_LOG.md                 # Detailed implementation & verification log
│   ├── api.md                        # M2 REST API contract
│   ├── ERD.md                        # Entity-Relationship & status workflow diagram
│   ├── SPEC.md                       # Functional specifications
│   └── TEAM_WORKFLOW.md              # Multi-role agent workflow reference
├── web/                              # Vue 3 + TypeScript Frontend Application
│   ├── src/
│   │   ├── components/               # HeaderBar, BaseEChart, Loading/Empty/Error states
│   │   ├── plugins/                  # icons.ts (Iconify MDI offline bundle)
│   │   ├── resources/                # Views organized by 1-account / 2-user / shared
│   │   ├── router/                   # Vue Router routes
│   │   ├── services/                 # M1 mock service layer & seed data
│   │   ├── stores/                   # Pinia stores (taskStore, projectStore, userStore, langStore)
│   │   └── types/                    # TypeScript interfaces
│   ├── Dockerfile                    # Multi-stage Vite + Nginx container
│   └── nginx.conf                    # SPA fallback & /api proxy configuration
├── AI_LOG.md                         # Transparent AI usage log
├── CHECK.md                          # Pre-submission checklist
├── DECISIONS.md                      # Architecture & design decisions
├── docker-compose.yml                # Multi-container stack (db, api, web)
├── MILESTONES.md                     # Milestone tracking & design questions
└── PROPOSAL.md                       # Project proposal & user stories
```
