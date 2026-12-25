# AI Usage Log

> One entry per meaningful AI use. Be honest and specific.

---

## 2026-10-20 · Project scaffolding
**Tool:** Antigravity (Claude)
**Asked:** Set up project folder structure with Vue 3 + Vite + TS frontend and NestJS + Prisma backend
**Kept:** Folder structure, framework initialization commands, markdown templates
**Rejected:** —
**Checked by:** Verified both `npm run dev` commands start correctly

---

## 2026-10-20 · Fix CI failure for api job
**Tool:** Antigravity (Gemini Flash)
**Asked:** Fix failing GitHub Actions CI on the `api` push job
**Kept:** Regenerated and synced `api/package-lock.json` with prisma dependencies, tested local `npm ci` and `npm run build`
**Rejected:** —
**Checked by:** Tested `npm ci` and `npm run build` locally in `api/` (both passed with exit code 0)

---

## 2026-11-06 · Milestone M0 proposal and design specifications
**Tool:** Antigravity (Gemini Flash)
**Asked:** Formulate M0 proposal according to course guidelines for full-stack Vue 3 + NestJS + PostgreSQL project
**Kept:** Project domain (Lab Equipment Lending System), 2 roles (Student, Lab Assistant), 8 user stories with 3 detailed acceptance criteria, MVP scope split, 4 relational entities (User, Category, Equipment, Loan), stretch feature (Search, filter and pagination), and `MILESTONES.md` design explanation for MVP scope reduction
**Rejected:** External file storage upload stretch feature to eliminate Docker disk mount complications during early milestones
**Checked by:** Verified strict alignment against M0 checklist and Appendix A template requirements

---

## 2026-11-11 · Pivot M0 proposal topic to PlanFlow (Project Planning)
**Tool:** Antigravity (Gemini)
**Asked:** Update M0 proposal and specifications after switching project topic to a Team Project Planning web app with Search, filter and pagination
**Kept:** PlanFlow domain (`MANAGER` and `MEMBER` roles), 4 entities (`User`, `Project`, `Task`, `Comment`), 9 user stories with acceptance criteria for top 3, ownership/review rules distinguishing it from a simple to-do list, updated `MILESTONES.md`, `docs/SPEC.md`, and `DECISIONS.md`
**Rejected:** File attachment uploads and automated email reminders (deferred to nice-to-have) to keep MVP focused on core planning workflows
**Checked by:** Verified alignment with Appendix A template and M0 checklist criteria

---

## 2026-11-15 · Milestone M1 Frontend Prototype implementation
**Tool:** Antigravity (Gemini)
**Asked:** Build M1 Frontend prototype for PlanFlow in Vue 3 + TypeScript with Pinia, Vue Router, mock service layer, client-side validation form, wireframes, and ESLint configuration
**Kept:** Vue 3 SPA architecture with parameterized routes, Pinia stores (`projectStore`, `taskStore`, `userStore`, `langStore`), mock API service layer (`services/api.ts`, `services/mockData.ts`, `public/mock/db.json`), reactive client-side form validation, Balsamiq wireframes PDF in `docs/wireframes/`, loading/empty/error state components, strict TypeScript compilation, ESLint configuration, and `MILESTONES.md` design explanation for store vs component state
**Rejected:** Overly strict stylistic single-line HTML element newline ESLint rules in favor of standard Vue essential linting to prioritize code correctness
**Checked by:** Verified `vue-tsc -b` passed with 0 errors, `npm run lint` passed with 0 errors, and `npm run build` succeeded with 0 errors

---

## 2026-11-15 · Integrate Material Design Icons & Kantumruy Pro Typography
**Tool:** Antigravity (Gemini)
**Asked:** Integrate Iconify MDI icons (`@iconify/vue`, `@iconify-json/mdi`) and configure Kantumruy Pro typography
**Kept:** Pre-bundled offline MDI icon definitions in `web/src/plugins/icons.ts`, `@fontsource/kantumruy-pro` font weights (400, 500, 600, 700) in `web/src/main.ts`, and updated CSS styles
**Rejected:** External-only CDN icon/font bundles in favor of offline-bundled assets
**Checked by:** Ran `npm run check`, `npm run lint`, and `npm run build` in `web/` (0 errors)

---

## 2026-12-02 · Folder Organization (`resources/`) & Header/Dashboard Alignment
**Tool:** Antigravity (Gemini)
**Asked:** Reorganize `web/` and `api/` source folders into numbered domain resource folders (`1-account/`, `2-user/`, `3-org-admin/`) and refine Header, Dashboard, Tasks Explorer, and Project Card UI
**Kept:** Numbered `web/src/resources/` and `api/src/resources/` folder convention, zero-jump `HeaderBar.vue` tabs, 4-tab `DashboardView.vue`, redesigned `ProjectCard.vue`, and Apache ECharts visualizations (`BaseEChart.vue`)
**Rejected:** Redundant Flow Map button and duplicate KPI summary strip on the Reports tab
**Checked by:** Verified `npm run check`, `npm run lint`, `npm run build`, and live browser rendering (`1440x900`)

---

## 2026-12-04 · PostgreSQL + Prisma ERD, Migration & Seed (`PlanningDB`)
**Tool:** Antigravity (Gemini)
**Asked:** Design the PostgreSQL relational database schema with Prisma ORM, document the ERD, migrate local PostgreSQL (`PlanningDB`), and seed realistic starter data
**Kept:** `docs/ERD.md` (5 entities: `User`, `Project`, `Task`, `Comment`, `TaskStatusHistory`), `api/prisma/schema.prisma`, initial migration (`20261204063508_init`), and idempotent `api/prisma/seed.ts` (4 users, 3 projects, 10 tasks, 6 comments, 10 status history rows)
**Rejected:** TypeORM and SQLite in favor of PostgreSQL + Prisma for type-safe migrations and schema ergonomics
**Checked by:** Verified `npx prisma validate`, `npx prisma migrate dev`, and live row counts in `PlanningDB`

---

## 2026-12-10 · Milestone M2 Backend API, Tests & Docker Setup
**Tool:** Antigravity (Gemini)
**Asked:** Implement Milestone 2 modular NestJS REST API under `/api`, write API contract docs, add DTO validation and Vitest unit/e2e tests, and configure Docker Compose
**Kept:** `docs/api.md`, `PrismaModule`/`PrismaService`, global `ValidationPipe` and `/api` prefix (`api/src/main.ts`), `UsersModule`, `HomeModule`, `ProjectsModule`, `TasksModule`, `CommentsController`, `api/test/milestone2.e2e-spec.ts`, `docker-compose.yml`, `api/Dockerfile`, `web/Dockerfile`, and `MILESTONES.md` `1-N` vs `N-N` explanation
**Rejected:** Speculative `N-N` join tables in M2 in favor of explicit `1-N` ownership foreign keys (`Project.ownerId`, `Task.projectId`, `requesterId`, `assigneeId`, `reviewerId`, `Comment.taskId`, `Comment.authorId`)
**Checked by:** Ran `npm run build`, `npm run lint` (`oxlint`: 0 warnings/errors across 37 files), `npm test` (6/6 passed), `npm run test:e2e` (10/10 passed), and `docker compose config -q` (exit 0)

---

<!-- Copy this template for each new entry:

## YYYY-MM-DD · Short description
**Tool:** tool name
**Asked:** what you asked
**Kept:** what you used from the output
**Rejected:** what you changed and why
**Checked by:** how you verified it works

---
-->
