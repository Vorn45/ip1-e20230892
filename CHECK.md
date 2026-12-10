# Pre-Submission Checklist

> Fill this before each score check.

## Check 1 – Project Setup
- [ ] README.md describes how to run both frontend and backend *(root `README.md` currently documents frontend only; backend instructions are in `api/README.md`)*
- [ ] AI_LOG.md has entries for all AI usage *(`AI_LOG.md` not yet created; project progress is tracked in `docs/ACTION_LOG.md`)*
- [x] DECISIONS.md documents design choices
- [x] SPEC.md contains user stories and acceptance criteria
- [x] Wireframes exist in `docs/wireframes/`
- [x] Frontend runs with `npm run dev`
- [x] Backend runs with `npm run start:dev`

## Check 2 – Core Features (M1 Prototype)
- [x] Vue 3 + TypeScript (Vite) app in `web/` with strict type-check (`npm run check`) and ESLint (`npm run lint`)
- [x] Multi-route navigation including parameterized detail views (`/`, `/dashboard`, `/tasks`, `/tasks/new`, `/tasks/:id`, `/projects`, `/projects/new`, `/projects/:id`)
- [x] Client-side form validation (`CreateTaskView.vue`, `CreateProjectView.vue`)
- [x] Pinia stores (`taskStore`, `projectStore`, `userStore`, `langStore`) backed by `services/api.ts` mock layer
- [x] Explicit `LoadingState.vue`, `EmptyState.vue`, and `ErrorState.vue` states across views
- [ ] Replace M1 mock service layer with live NestJS API integration *(M3)*

## Check 3 – Data & API (M2)
- [x] ERD (`docs/ERD.md`) and REST API contract (`docs/api.md`) documented in `docs/`
- [x] PostgreSQL + Prisma schema (`api/prisma/schema.prisma`), initial migration (`20261204063508_init`), and seed script (`api/prisma/seed.ts`) applied to `PlanningDB`
- [x] Modular NestJS API in `api/src/resources/` (`1-account/2-profile` Users, `2-user/1-home`, `2-user/4-project`, `2-user/2-task` Tasks & Comments)
- [x] CRUD endpoints for Projects, Tasks, and Comments (+ Users lookup & Home summary) with `class-validator` DTOs and global `ValidationPipe`
- [x] Consistent HTTP status codes (`200`, `201`, `204`, `400`, `403`, `404`) and standard error JSON
- [x] `docker-compose.yml`, `api/Dockerfile`, and `web/Dockerfile` created and validated (`docker compose config -q`)
- [ ] Start Docker Desktop daemon locally and verify full containerized stack (`docker compose up -d --build`)
- [ ] Connect frontend stores/views to live `/api` endpoints *(M3)*

## Check 4 – Auth & Security *(M3 Upcoming)*
- [ ] TBD

## Check 5 – Polish & UX *(M4 Upcoming)*
- [ ] TBD

## Check 6 – CI/CD *(M5 Upcoming)*
- [ ] GitHub Actions workflow exists in `.github/workflows/`
- [ ] CI pipeline passes
