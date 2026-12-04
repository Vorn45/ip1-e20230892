# PlanFlow — Multi-Assistant Team Workflow

> How tasks in **Projectv1 (PlanFlow)** are coordinated using a **Leader + 4 Specialist Assistants** structure.

---

## Team Roles & Ownership

| Role | Agent ID | Responsibility & Folder Ownership |
| :--- | :--- | :--- |
| **Team Lead (Coordinator)** | Main Agent | Breaks down goals, assigns parallel/sequential work, resolves API contracts, integrates changes, approves final quality, and logs progress. |
| **1. Frontend UI Assistant** | `frontend-ui` | Builds & styles Vue 3 + TS screens inside `web/src/resources/` (`1-account`, `2-user`, `3-org-admin`) and `web/src/components/`, Pinia stores, and Khmer/English UI (`langStore`). |
| **2. Backend & DB Assistant** | `backend-db` | Implements NestJS modules in `api/src/resources/`, DTO validation, RBAC guards (`MANAGER` / `MEMBER`), and Prisma + PostgreSQL schema/migrations/seeds (`api/prisma/`). |
| **3. QA & Verification Assistant** | `qa-tester` | Writes/runs `vitest` unit & e2e tests, TypeScript checks (`vue-tsc -b`), ESLint/oxlint, and production builds *(paired with the Browser Verifier for live UI screenshots)*. |
| **4. Architect & Docs Assistant** | `architect-docs` | Designs API contracts (`docs/api.md`), updates `docs/ERD.md` & `docs/SPEC.md`, verifies `web` ↔ `api` type alignment, and records work in `docs/ACTION_LOG.md`. |

---

## Standard Leader Execution Workflow

1. **Plan & Contract (`architect-docs`)**: Define endpoint payloads, DB schema alignment, and acceptance criteria.
2. **Parallel Implementation (`backend-db` + `frontend-ui`)**:
   - `backend-db` builds NestJS endpoints + Prisma queries.
   - `frontend-ui` builds/connects Vue pages & stores against the agreed contract.
3. **Verification (`qa-tester` + Browser Verifier)**:
   - Run `npm run check`, `npm run lint`, `npm run build`, and `vitest` tests.
   - Inspect live rendered pages in the browser.
4. **Review & Log (`Leader` → `docs/ACTION_LOG.md`)**:
   - Leader reviews diffs for cleanliness and correctness, appends a Markdown summary to `docs/ACTION_LOG.md`, and reports back to the user.
