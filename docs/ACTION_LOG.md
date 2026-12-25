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

## 2026-12-10 · M2 Phase 2: NestJS API Modules, E2E Verification & Checklists
**Status:** Completed *(Team Lead + `backend-db`, `qa-tester`, `architect-docs`)*
- **Shared Helpers (`api/src/common/`, `api/src/main.ts`):**
  - Added global `/api` prefix excluding root `/` (`app.setGlobalPrefix('api', { exclude: ['/'] })`).
  - Added `deadline.util.ts` (`computeDeadlineIndicator`, `USER_SUMMARY_SELECT`, `USER_PUBLIC_SELECT` omitting `passwordHash`) and `actor.util.ts` (`x-user-id`, `x-user-role`).
- **Modular Resource APIs (`api/src/resources/`):**
  - `1-account/2-profile` (`UsersModule`): `GET /api/users`, `GET /api/users/:id`.
  - `2-user/1-home` (`HomeModule`): `GET /api/home/summary` (aggregated KPIs, overdue count, 6 workflow status counts, `newlyAssignedTasks`).
  - `2-user/4-project` (`ProjectsModule`): Full CRUD (`GET`, `POST`, `PATCH`, `DELETE`) with `class-validator` DTOs and `MANAGER` checks.
  - `2-user/2-task` (`TasksModule` & `CommentsModule`/`CommentsController`): Search/filter/pagination (`GET /api/tasks`), full task detail with history/comments (`GET /api/tasks/:id`), `PATCH /api/tasks/:id/status` audit transitions (`TaskStatusHistory` + `completedAt`), and task comment CRUD.
- **Checklists & Explanations (`MILESTONES.md`, `CHECK.md`):**
  - Checked all 5 M2 criteria in `MILESTONES.md` and documented the `1-N` vs `N-N` entity relationship explanation.
  - Filled Check 1–3 status accurately in `CHECK.md` (flagging remaining items: Docker Desktop runtime check, root `README.md` backend section, `AI_LOG.md` file check, and M3 live frontend integration).
- **Verified by (`qa-tester`):**
  - `api/`: `npm run build` (PASS), `npm run lint` (0 warnings/errors across 37 files), `npm test` (2 files, 6/6 tests passed), `npm run test:e2e` (2 files, 10/10 tests passed against `PlanningDB` with 0 leftover test rows).
  - `web/`: `npm run check` (PASS), `npm run lint` (PASS), `npm run build` (PASS, 77 modules).

---

## 2026-12-10 · Tasks Explorer (`TasksView.vue`) Sizing & Eye-Friendly UI Refinement
**Status:** Completed *(Team Lead + `frontend-ui` + `browser`)*
- **Alignment & Layout (`web/src/resources/2-user/2-tasks/TasksView.vue`):**
  - Centered `.tasks-page-layout` to `max-width: 1240px` matching `HeaderBar.vue` and `DashboardView.vue` (`0.00px` left/right alignment between tabs, `.sidebar-nav`, `+ បង្កើតថ្មី`, and `.wireframe-table-card`).
  - Styled `.sidebar-nav` as a contained `215px` rounded card (`#f8fafc`, `1px solid #e2e8f0`) instead of a viewport-edge strip.
- **Eye-Friendly Typography & Status Badges:**
  - Replaced cramped heavy `700`/`800` Khmer weights with readable `400`/`500`/`600`, increased search/pill/table/pager font sizes and row padding, and softened harsh black borders to calm slate `#cbd5e1`/`#e2e8f0`.
  - Added gentle pastel `.status-chip` colors for `.badge-todo`, `.badge-prog`, `.badge-rev`, and `.badge-done`.
  - Applied matching clean card styling to Kanban columns/cards and added `@media (max-width: 900px)` mobile stacking.
- **Verified by:** `npm run check` (`vue-tsc -b`) PASS, `npm run lint` (`eslint src`) PASS, and live desktop browser inspection (`1440x900`) on `http://localhost:5173/tasks`.

---

## 2026-12-10 · Cohesive Friendly UI Theme (`HeaderBar`, `DashboardView`, `TaskDetailView`)
**Status:** Completed *(Team Lead + `frontend-ui` + `browser`)*
- **Header (`web/src/components/HeaderBar.vue`):**
  - Replaced flat gray banner and heavy black wireframe borders with a soft cool-blue/lavender gradient banner (`#f8fafc` -> `#eff6ff` -> `#eef2ff`), `1px solid #cbd5e1`/`#e2e8f0` rounded controls, comfortable `400`/`500` Khmer typography sizes, and removed leftover `box-shadow` on `.avatar-large` and modals.
- **Dashboard (`web/src/resources/2-user/1-home/DashboardView.vue`):**
  - Unified Left Card, Tabs, and Right Card (`ការងារចាត់តាំងថ្មី`) with `1px solid #cbd5e1` rounded borders (`12px`), `+ បង្កើត` soft blue pill button, pastel task circle badges (`ក`, `ខ`, `គ`, `ឃ`, `ង`), and pastel status chips matching `/tasks`, while keeping exact `0.00px` top and bottom card alignment.
- **Task Detail (`web/src/resources/2-user/2-tasks/TaskDetailView.vue`):**
  - Standardized `max-width: 1240px`, removed `box-shadow`, softened borders to `#cbd5e1`/`#e2e8f0`, and eased headings from `800` to `500`/`600`.
- **Verified by:** `npm run check` (`vue-tsc -b`) PASS, `npm run lint` (`eslint src`) PASS, and live browser inspection (`1440x900`) on `/dashboard` and `/tasks/101` (`0.00px` flush alignment verified).

---

## 2026-12-10 · Fixed Tab Position & 4-Tab Left Card Switching (`DashboardView`, `HeaderBar`)
**Status:** Completed *(Team Lead + `frontend-ui` + `browser`)*
- **Zero-Jump Tab Positioning (`web/src/components/HeaderBar.vue`, `DashboardView.vue`):**
  - Matched `HeaderBar`'s `.wireframe-tabs` (`margin-top: 2rem; gap: 0.65rem;`) and `line-height: 1.5` so clicking across `/dashboard`, `/tasks`, and `/projects` keeps `.wireframe-tabs` locked at `x = 36.40px, y = 332.79px, height = 42.00px` (`0.00px` jump).
  - Wired all 4 `HeaderBar` tabs as `<router-link>` routes (`ការងារ`, `សកម្មភាព`, `គម្រោង`, `របាយការណ៍`).
- **4-Tab Left Card Switching (`web/src/resources/2-user/1-home/DashboardView.vue`):**
  - Added `activeTab` state synced with `?tab=` query param (`router.replace`), keeping Header, Tabs, and Right Card fixed while switching the Left Card across:
    1. `ការងារ` (`tasks`): Work Summary KPIs, 5-color progress bar, `62%` box, 6 status rows.
    2. `សកម្មភាព` (`activities`): Recent Activity feed (`សកម្មភាពថ្មីៗ`).
    3. `គម្រោង` (`projects`): Active Projects list (`គម្រោងសកម្ម`) + link to `/projects`.
    4. `របាយការណ៍` (`reports`): Progress report summary pills & priority breakdown bars.
- **Verified by:** `npm run check` (`vue-tsc -b`) PASS, `npm run lint` (`eslint src`) PASS, and live browser testing (`1440x900`) confirming `0.00px` tab movement across all 4 clicks and `0.00px` top/bottom card alignment across all tabs and routes (`/dashboard`, `/tasks`, `/projects`).

---

## 2026-12-10 · Scope `ការងារចាត់តាំងថ្មី` Right Card to `ការងារ` Tab Only
**Status:** Completed *(Team Lead + `browser`)*
- **Changes (`web/src/resources/2-user/1-home/DashboardView.vue`):**
  - Scoped `.dashboard-right-col` (`ការងារចាត់តាំងថ្មី`) with `v-if="activeTab === 'tasks'"` so it only renders on the **`ការងារ`** tab.
  - Added `.dashboard-grid-single` (`grid-template-columns: 1fr`) when `activeTab !== 'tasks'` so **`សកម្មភាព`**, **`គម្រោង`**, and **`របាយការណ៍`** expand across the full `1192px` inner width cleanly while keeping the 4 pill tabs locked in place.
- **Verified by:** `npm run check` (`vue-tsc -b`) PASS, `npm run lint` (`eslint src`) PASS, and live browser testing (`1440x900`) confirming `.tasks-card` count is `0` on `សកម្មភាព`/`គម្រោង`/`របាយការណ៍` and `.wireframe-tabs` stays at `(x = 124.00, y = 332.79)` (`0.00px` movement) across all 4 tabs.

---

## 2026-12-10 · Project Card Redesign (`ProjectCard.vue`) & Integration
**Status:** Completed *(Team Lead + `frontend-ui` + `browser`)*
- **Component Redesign (`web/src/resources/2-user/4-project/ProjectCard.vue`):**
  - Built clean flat card (`border: 1px solid #e2e8f0`, `border-radius: 14px`, `box-shadow: none`) with pale left accent strip (`amber`/`blue`/`emerald`/`purple`), dark circular cube emblem with colored border, `H` badge + 3-dot icon, horizontal colored progress bar, `ការងារ` & `សកម្មភាព` metric rows, overlapping team avatars (`P`, `A`, `S`, `R`, `+1`), and chat icon.
- **Shared Counts & Views (`taskStore.ts`, `DashboardView.vue`, `ProjectsView.vue`):**
  - Added `getProjectTaskCounts(projectId)` in `web/src/stores/taskStore.ts`.
  - Integrated `<ProjectCard>` into a 3-column responsive grid on both `/dashboard?tab=projects` and `/projects` (aligned to `1240px`).
- **Verified by:** `npm run check`, `npm run lint`, and live browser inspection on `/dashboard?tab=projects` and `/projects`.

---

## 2026-12-10 · Apache ECharts Integration in `របាយការណ៍` (Reports Tab)
**Status:** Completed *(Team Lead + `frontend-ui` + `browser`)*
- **Dependencies & Component (`web/package.json`, `web/src/components/BaseEChart.vue`):**
  - Installed `echarts` (`^6.1.0`) and created reusable tree-shaken `BaseEChart.vue` with `ResizeObserver`, deep option reactivity, and clean disposal.
- **Reports Visualizations (`web/src/resources/2-user/1-home/DashboardView.vue`):**
  - Added 4-pill KPI bar (`745` Total, `62%` Completion Rate, `462` Completed, `65` Overdue) and 3 Apache ECharts charts matching the reference examples:
    1. Rounded Donut (`pie-borderRadius`) — 6-status breakdown (`សមាមាត្រស្ថានភាពការងារ`)
    2. Smooth Area Line (`line-smooth`) — Weekly completion vs. created trend (`និន្នាការបញ្ចប់ការងារប្រចាំសប្តាហ៍`)
    3. Stacked Horizontal Bar (`bar-horizontal-stacked`) — Team workload (`ការងារតាមសមាជិកក្រុម`)
- **Verified by:** `npm run check` (`vue-tsc -b`), `npm run lint` (`eslint src`), `npm run build` (`vite build`), and live browser inspection (`1440x900`) on `/dashboard?tab=reports` confirming 3 `<canvas>` charts rendered with zero console errors.

---

## 2026-12-10 · Remove KPI Metric Pills from `របាយការណ៍` (Reports Tab)
**Status:** Completed *(Team Lead + `browser`)*
- **Reports Layout (`web/src/resources/2-user/1-home/DashboardView.vue`):**
  - Removed the 4-pill `.report-metrics-row` block (`745`, `62%`, `462`, `65`) and its unused CSS rules (`.report-metrics-row`, `.report-metric-pill`, `.metric-blue`, `.metric-indigo`, `.metric-green`, `.metric-red`, `.report-metric-value`, `.report-metric-label`, and mobile `.report-metrics-row` rule) so the `របាយការណ៍` tab opens directly with `របាយការណ៍វឌ្ឍនភាព` and the 3 Apache ECharts panels (`សមាមាត្រស្ថានភាពការងារ`, `និន្នាការបញ្ចប់ការងារប្រចាំសប្តាហ៍`, `ការងារតាមសមាជិកក្រុម`).
- **Verified by:** `npm run check` (`vue-tsc -b`), `npm run lint` (`eslint src`), `npm run build` (`vite build` in `1.57s`), and live browser verification (`1440x900`) on `http://localhost:5173/dashboard?tab=reports` confirming `.report-metrics-row` count = `0`, 3 `<canvas>` ECharts charts rendered, and zero console errors.

---

## 2026-12-25 · M2 Submission Documentation & Checklist Completion
**Status:** Completed
- **Documentation & Setup (`README.md`, `AI_LOG.md`, `CHECK.md`, `MILESTONES.md`, `docs/wireframes/README.md`, `api/.env.example`):**
  - Updated root `README.md` for Milestone 2 with setup, migration, seed, test, and run instructions for both `api/` and `web/` plus `docker compose`.
  - Restored and updated `AI_LOG.md` through M2 (`2026-10-20` to `2026-12-10`).
  - Removed stale references to deleted `.svg` wireframes in `MILESTONES.md` and `docs/wireframes/README.md`.
  - Aligned `api/.env.example` (`PlanningDB`, `PORT=3000`, `CORS_ORIGIN=http://localhost:5173`) and marked Check 1 complete in `CHECK.md`.
- **Verified by:** `api/` (`npm run build`, `npm run lint`, `npm test`, `npm run test:e2e`), `web/` (`npm run check`, `npm run lint`, `npm run build`), `docker compose config -q`, and `git status`.

---

<!-- Template for new entries:

## YYYY-MM-DD · Action Title
**Status:** In Progress / Completed
- **Changes (`path/to/file`):** Summary of what was added, updated, or removed
- **Verified by:** Commands, tests, or browser checks run

---
-->
