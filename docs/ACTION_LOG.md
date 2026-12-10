# PlanFlow — Action & Progress Log

> Every task started or completed is documented here in Markdown inside `docs/` with exact files, changes, and verification results.

---

## 2026-11-27 · UI Polish: Header, Dashboard Summary, Favicon & Tab Title
**Status:** Completed & Pushed (`8088943`, `7a28e0c`)
- **Header & Profile (`web/src/components/HeaderBar.vue`, `web/src/services/mockData.ts`)**:
  - Updated header banner (removed Flow Map button, kept top-right utility controls).
  - Aligned overlapping circular avatar cleanly (`box-shadow: none`), normal font weights, aligned `👤` & `📞` column, and ordered lines as Name (`ពិសិដ្ឋ បញ្ញាវន្ត័`), Phone (`010 84 36 12`), Role (`ប្រធានក្រុមឌីហ្សាញ UI/UX`).
  - Added Cambodia (`km`) and UK (`en`) flag SVGs to the language toggle button.
  - Kept header pill tabs hidden on `/dashboard` (`v-if="route.path !== '/dashboard'"`) so only the single left-column tab bar displays.
- **Dashboard Layout & Work Summary (`web/src/resources/2-user/1-home/DashboardView.vue`)**:
  - Placed pill tabs into the left column so the Right Card (`ការងារចាត់តាំងថ្មី`) aligns flush at both top and bottom (`0.00px` difference).
  - Updated Left Card (`សង្ខេបការងារ`) with Total `745` (`36px`, `font-weight: 500`, `Kantumruy Pro`), 100% flex-filled 5-segment progress bar, `62%` completion card, and 6 categorized status rows.
- **Branding (`web/index.html`, `web/src/router/index.ts`, `web/public/logo.png`)**:
  - Tightly cropped `logo.png` (`402x402`), removed outer white background to make it transparent, and set dashboard tab title to `Task`.
- **Verified by:** Browser live verification + `npm run check` (`vue-tsc -b`) + `npm run lint` (`eslint src`).

---

## 2026-12-02 · Numbered Page Folder Structure (`resources/`) & Component Organization
**Status:** Completed *(Uncommitted in working tree)*
- **Reference Explored:** Reviewed `D:\Digitech\WmsV1` (`resources/1-account`, `resources/2-user`, `resources/3-org-admin`) as structural inspiration.
- **Frontend Views Reorganized (`web/src/resources/` & `web/src/router/index.ts`)**:
  - Replaced flat `web/src/views/` with numbered role/page folders:
    - `1-account/`: `1-auth/.gitkeep`, `2-profile/.gitkeep`
    - `2-user/`:
      - `1-home/DashboardView.vue`
      - `2-tasks/` (`TasksView.vue`, `CreateTaskView.vue`, `TaskDetailView.vue`, `TaskExplorerView.vue`)
      - `3-activity/.gitkeep`
      - `4-project/` (`ProjectsView.vue`, `CreateProjectView.vue`, `ProjectDetailView.vue`, `ProjectCard.vue`)
      - `5-report/.gitkeep`
    - `3-org-admin/.gitkeep`
    - `shared/NotFoundView.vue`
  - Kept shared layout & state components (`HeaderBar.vue`, `Navbar.vue`, `LoadingState.vue`, `EmptyState.vue`, `ErrorState.vue`) in `web/src/components/`.
  - Moved page-specific `ProjectCard.vue` into `web/src/resources/2-user/4-project/`.
- **Backend Mirror Scaffolded (`api/src/resources/`)**:
  - Created `1-account/` (`1-auth/`, `2-profile/`), `2-user/` (`1-home/`, `2-task/`, `3-activity/`, `4-project/`, `5-report/`), and `3-org-admin/`.
- **Verified by:** `npm run check` (`vue-tsc -b`), `npm run lint` (`eslint src`), `npm run build` (`vite build`, 77 modules), `api` `npm run build` (`nest build`), and live dev server check (`http://localhost:5173/dashboard` HTTP 200).

---

## 2026-12-04 · PostgreSQL + Prisma ERD & Database Schema
**Status:** Completed *(Uncommitted in working tree; pending live Postgres migration)*
- **Database Decision:** Chose **Prisma + PostgreSQL** over TypeORM to match M2 course requirements (`MILESTONES.md`, `DECISIONS.md`), native ESM setup, and Prisma Studio / pgAdmin / DBeaver compatibility.
- **ERD Documentation (`docs/ERD.md`)**:
  - Added full Mermaid `erDiagram` and `stateDiagram-v2` covering all 5 entities (`USER`, `PROJECT`, `TASK`, `COMMENT`, `TASK_STATUS_HISTORY`), `1-N` relationships, and the rule keeping `OVERDUE` / `DUE_SOON` / `ON_TRACK` as computed deadline indicators rather than stored statuses.
- **Prisma Schema (`api/prisma/schema.prisma`, `api/.env.example`)**:
  - Updated datasource provider from `sqlite` to `postgresql`.
  - Defined enums (`Role`, `ProjectStatus`, `TaskStatus` with all 11 workflow statuses, `TaskPriority`) and models (`User`, `Project`, `Task`, `Comment`, `TaskStatusHistory`) with foreign keys and query indexes.
- **Verified by:** `npx prisma validate`, `npx prisma generate` (Prisma Client `v6.19.3`), and `npm run build` (`nest build`) all exited with code `0`.

---

## 2026-12-04 · Leader + 4-Assistant Team Structure Setup
**Status:** Completed *(Uncommitted in working tree)*
- **Role Architecture (`docs/TEAM_WORKFLOW.md`):** Established Leader coordinator role + 4 specialist assistants registered via subagent definitions:
  1. `frontend-ui` — Vue 3 UI, `web/src/resources/`, Pinia stores, Khmer/English UI
  2. `backend-db` — NestJS API in `api/src/resources/`, Prisma, PostgreSQL
  3. `qa-tester` — Typecheck, ESLint, Vite/Nest builds, and Vitest unit/e2e suites
  4. `architect-docs` — Architecture specs, `docs/ERD.md`, `docs/api.md`, `docs/ACTION_LOG.md`
- **Verified by:** All 4 custom subagents defined and documented in `docs/TEAM_WORKFLOW.md`.

---

## 2026-12-04 · Create `api/.env` Template for PostgreSQL Migration
**Status:** Completed *(Waiting for local DB credentials & `planflow` DB creation to run migration)*
- **Changes (`api/.env`):** Created git-ignored environment file pointing `DATABASE_URL` to local PostgreSQL (`postgresql://postgres:YOUR_PASSWORD@localhost:5432/planflow?schema=public`) and `PORT=3000`.
- **Verified by:** Confirmed `postgresql-x64-16` listening on port `5432` and `api/.env` is ignored by `.gitignore`.

---

## 2026-12-04 · PostgreSQL `PlanningDB` Creation & Initial Prisma Migration
**Status:** Completed
- **Changes (`api/.env`, `api/prisma/migrations/`):** Configured git-ignored `api/.env` for local PostgreSQL 16 (`PlanningDB`), created `"PlanningDB"`, and applied initial Prisma migration (`init`) creating `User`, `Project`, `Task`, `Comment`, and `TaskStatusHistory` tables plus workflow enums.
- **Verified by:** `npx prisma migrate dev --name init` and table inspection in PostgreSQL (`PlanningDB`).

---

## 2026-12-04 · M2 Phase 1: API Contract (`docs/api.md`), `PrismaModule` & DB Seed (`PlanningDB`)
**Status:** Completed *(Team Lead + `architect-docs`, `backend-db`, `qa-tester`)*
- **API Contract (`docs/api.md`):** Defined Milestone 2 REST endpoints under `/api` aligned with `api/src/resources/` (`2-user/1-home`, `2-user/2-task`, `2-user/4-project`, `1-account/2-profile`), status transition rules, computed `deadlineIndicator` (`OVERDUE`, `DUE_SOON`, `ON_TRACK`, `NO_DEADLINE`), and error JSON contract (`400`/`403`/`404`).
- **NestJS Prisma Setup (`api/src/prisma/prisma.service.ts`, `prisma.module.ts`, `app.module.ts`, `main.ts`):** Added global `PrismaService` and `ConfigModule`, enabled CORS (`http://localhost:5173`) and global `ValidationPipe({ whitelist: true, transform: true })`, and installed `@nestjs/config`, `class-validator`, `class-transformer`, `tsx`.
- **Database Seed (`api/prisma/seed.ts`, `api/package.json`):** Created idempotent seed script (`npm run seed` / `prisma.seed`) populating `PlanningDB` with 4 Users, 3 Projects, 10 Tasks (across workflow statuses with overdue & due-soon dates), 6 Comments, and 10 `TaskStatusHistory` rows.
- **Verified by (`qa-tester`):**
  - `api/`: `npm run build` (PASS), `npm run lint` (`oxlint`, 0 warnings/errors), `npm test` (1/1 passed), `npm run test:e2e` (1/1 passed), and live PostgreSQL counts (`User`: 4, `Project`: 3, `Task`: 10, `Comment`: 6, `TaskStatusHistory`: 10).
  - `web/`: `npm run check` (PASS), `npm run lint` (PASS).

---

## 2026-12-10 · Docker Compose & Container Setup (`docker-compose.yml`)
**Status:** Partially Completed *(YAML & Dockerfiles created and validated; `docker compose up -d --build` blocked until Docker Desktop is started)*
- **Files Created:**
  - `docker-compose.yml` (`db`: PostgreSQL 16 on host port `5433` to avoid conflicting with local Postgres 16 on `5432`; `api`: NestJS + Prisma `migrate deploy` on port `3000`; `web`: Vue Nginx build on port `5173`)
  - `api/Dockerfile` & `api/.dockerignore`
  - `web/Dockerfile`, `web/nginx.conf`, & `web/.dockerignore`
- **Verified by:** `docker compose config -q` passed (`YAML VALID`); `docker compose up -d --build` could not connect because Docker Desktop engine (`//./pipe/dockerDesktopLinuxEngine`) is not running yet.

---

<!-- Template for new entries:

## YYYY-MM-DD · Action Title
**Status:** In Progress / Completed
- **Changes (`path/to/file`):** Summary of what was added, updated, or removed
- **Verified by:** Commands, tests, or browser checks run

---
-->
