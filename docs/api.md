# PlanFlow — Milestone 2 REST API Contract

This document defines the **Milestone 2 REST API contract** for **PlanFlow** (**NestJS + Prisma + PostgreSQL**).
It aligns the backend resource modules in `api/src/resources/`, the database schema in [`api/prisma/schema.prisma`](../api/prisma/schema.prisma), [`docs/ERD.md`](./ERD.md), and [`docs/SPEC.md`](./SPEC.md).

---

## 1. Base URL, Conventions & Resource Mapping

- **Base URL:** `http://localhost:3000/api`
- **Global Prefix:** All routes below are mounted under `/api` (via `app.setGlobalPrefix('api')` in `api/src/main.ts`, listening on `PORT ?? 3000`).
- **Content-Type:** `application/json; charset=utf-8`
- **Date / Time Format:** ISO 8601 UTC strings (e.g., `"2026-12-15T17:00:00.000Z"`).
- **Identifiers:** Auto-incrementing positive integers (`Int`). Path parameters `:id` are validated with NestJS `ParseIntPipe` (non-numeric IDs return `400 Bad Request`).
- **Sensitive Field Projection:** `User.passwordHash` is **never** returned in any API response.
- **M2 Actor Context Note:** Full JWT authentication and route guards are scheduled for Milestone 3 (`MILESTONES.md`). In Milestone 2, mutating endpoints accept explicit actor IDs in the request body (`ownerId`, `requesterId`, `changedById`, `authorId`) and/or optional request headers (`x-user-id`, `x-user-role`) to enforce role (`MANAGER` vs `MEMBER`) and ownership checks (`403 Forbidden`).

### Resource Module Mapping (`api/src/resources/`)

| Resource Group | Backend Folder | Endpoints |
| :--- | :--- | :--- |
| **Users (Team Lookup)** | `api/src/resources/1-account/2-profile` | `GET /api/users`, `GET /api/users/:id` |
| **Home / Dashboard** | `api/src/resources/2-user/1-home` | `GET /api/home/summary` |
| **Projects** | `api/src/resources/2-user/4-project` | `GET /api/projects`, `GET /api/projects/:id`, `POST /api/projects`, `PATCH /api/projects/:id`, `DELETE /api/projects/:id` |
| **Tasks** | `api/src/resources/2-user/2-task` | `GET /api/tasks`, `GET /api/tasks/:id`, `POST /api/tasks`, `PATCH /api/tasks/:id`, `PATCH /api/tasks/:id/status`, `DELETE /api/tasks/:id` |
| **Comments** | `api/src/resources/2-user/2-task` | `GET /api/tasks/:id/comments`, `POST /api/tasks/:id/comments`, `PATCH /api/comments/:id`, `DELETE /api/comments/:id` |

> **Frontend Type Alignment Note (M1 -> M2/M3):** `web/src/types/index.ts` still uses the Milestone 1 prototype status union (`'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE'`) and omits `TaskStatusHistory` and `deadlineIndicator`. When integrating in Milestone 3, `web/src/types/index.ts` will be updated to match the Prisma enums and response shapes documented here.

---

## 2. HTTP Status Codes & Error JSON Format

### Success Status Codes

| Status Code | Meaning | Usage |
| :--- | :--- | :--- |
| `200 OK` | Request succeeded | `GET` queries and `PATCH` updates returning JSON |
| `201 Created` | Resource created | `POST` requests creating a project, task, or comment |
| `204 No Content` | Deleted with empty body | `DELETE` requests (`DELETE /api/projects/:id`, `DELETE /api/tasks/:id`, `DELETE /api/comments/:id`) |

### Standard Error JSON Format

All error responses use NestJS's standard JSON error payload:

```json
{
  "statusCode": 400,
  "message": ["title should not be empty"],
  "error": "Bad Request"
}
```

- `statusCode` (`number`): HTTP error code (`400`, `403`, `404`).
- `message` (`string | string[]`): Human-readable error message or `class-validator` field error list.
- `error` (`string`): Standard HTTP status phrase (`"Bad Request"`, `"Forbidden"`, `"Not Found"`).

#### `400 Bad Request` — Validation / Invalid Query / Invalid Transition

```json
{
  "statusCode": 400,
  "message": [
    "status must be one of the following values: BACKLOG, NEW, NEEDS_CLARIFICATION, CONFIRMED, SCHEDULED, IN_PROGRESS, READY_FOR_REVIEW, COMPLETED, REOPENED, ON_HOLD, CANCELLED"
  ],
  "error": "Bad Request"
}
```

#### `403 Forbidden` — Role or Ownership Violation

```json
{
  "statusCode": 403,
  "message": "Only a MANAGER can approve and mark a task as COMPLETED.",
  "error": "Forbidden"
}
```

#### `404 Not Found` — Missing Entity

```json
{
  "statusCode": 404,
  "message": "Task with id 999 not found.",
  "error": "Not Found"
}
```

---

## 3. Shared Enums & Computed `deadlineIndicator`

### Database Enums (`api/prisma/schema.prisma`)

- **`Role`**: `MANAGER` | `MEMBER`
- **`ProjectStatus`**: `PLANNING` | `ACTIVE` | `COMPLETED` | `ARCHIVED`
- **`TaskPriority`**: `LOW` | `MEDIUM` | `HIGH` | `URGENT`
- **`TaskStatus`**:
  - `BACKLOG`
  - `NEW`
  - `NEEDS_CLARIFICATION`
  - `CONFIRMED`
  - `SCHEDULED`
  - `IN_PROGRESS`
  - `READY_FOR_REVIEW`
  - `COMPLETED`
  - `REOPENED`
  - `ON_HOLD`
  - `CANCELLED`

### Computed `deadlineIndicator` Rule

> **Overdue is a time condition — not a stored `TaskStatus`.**

Every task payload returned by the API includes a dynamically computed `deadlineIndicator` field derived from `dueDate`, `status`, and the current server UTC timestamp (`now`):

| Value | Condition |
| :--- | :--- |
| `NO_DEADLINE` | `dueDate === null` |
| `OVERDUE` | `dueDate !== null` AND `dueDate < now` AND `status NOT IN ('COMPLETED', 'CANCELLED')` |
| `DUE_SOON` | `dueDate !== null` AND `now <= dueDate <= now + 48 hours` AND `status NOT IN ('COMPLETED', 'CANCELLED')` |
| `ON_TRACK` | Otherwise (i.e. `dueDate > now + 48 hours`, OR `dueDate !== null` and `status IN ('COMPLETED', 'CANCELLED')`) |

---

## 4. Home / Dashboard (`2-user/1-home`)

### `GET /api/home/summary`

Returns aggregated task metrics, six core workflow status counts, and newly assigned tasks for the dashboard view.

#### Query Parameters (Optional)

| Param | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `projectId` | `number` | — | Scope metrics to a single project |
| `assigneeId` | `number` | — | Scope metrics to a specific assignee |
| `newlyAssignedLimit` | `number` | `5` | Max items in `newlyAssignedTasks` (1–20) |

#### Response `200 OK`

- `totalTasks`: Total tasks matching the scope.
- `completedTasks`: Count of tasks where `status === 'COMPLETED'`.
- `remainingTasks`: Count of active unfinished tasks (`status NOT IN ('COMPLETED', 'CANCELLED')`).
- `overdueTasks`: Count of tasks where computed `deadlineIndicator === 'OVERDUE'`.
- `completionRate`: Percentage `0–100` rounded to 2 decimal places (`totalTasks === 0 ? 0 : round((completedTasks / totalTasks) * 100, 2)`).
- `statusCounts`: Breakdown counts for `NEW`, `CONFIRMED`, `NEEDS_CLARIFICATION`, `IN_PROGRESS`, `READY_FOR_REVIEW`, and `COMPLETED`.
- `newlyAssignedTasks`: Most recent assigned tasks (e.g. `assigneeId != null`, ordered by `createdAt DESC`) with computed `deadlineIndicator` and assignee summary.

```json
{
  "totalTasks": 24,
  "completedTasks": 15,
  "remainingTasks": 8,
  "overdueTasks": 2,
  "completionRate": 62.5,
  "statusCounts": {
    "NEW": 2,
    "CONFIRMED": 1,
    "NEEDS_CLARIFICATION": 1,
    "IN_PROGRESS": 3,
    "READY_FOR_REVIEW": 2,
    "COMPLETED": 15
  },
  "newlyAssignedTasks": [
    {
      "id": 12,
      "code": "#000b-012",
      "title": "Design Dashboard Summary Card",
      "titleKm": "រចនាផ្ទាំងសង្ខេបការងារ",
      "category": "UI/UX Design",
      "categoryKm": "ឌីហ្សាញ UI/UX",
      "status": "NEW",
      "priority": "HIGH",
      "dueDate": "2026-12-06T10:00:00.000Z",
      "deadlineIndicator": "DUE_SOON",
      "projectId": 1,
      "assigneeId": 2,
      "assignee": {
        "id": 2,
        "name": "Sokha Chan",
        "nameKm": "សុខា ចាន់",
        "role": "MEMBER",
        "roleTitleKm": "អ្នកអភិវឌ្ឍន៍ Frontend"
      },
      "createdAt": "2026-12-04T06:00:00.000Z"
    }
  ]
}
```

---

## 5. Projects (`2-user/4-project`)

### `GET /api/projects`

Lists projects ordered by `createdAt DESC`.

#### Query Parameters (Optional)

| Param | Type | Description |
| :--- | :--- | :--- |
| `status` | `ProjectStatus` | Filter by `PLANNING`, `ACTIVE`, `COMPLETED`, `ARCHIVED` |
| `ownerId` | `number` | Filter by project owner ID |
| `search` | `string` | Case-insensitive match on `title`, `titleKm`, `description` |

#### Response `200 OK`

```json
[
  {
    "id": 1,
    "title": "PlanFlow Capstone Portal",
    "titleKm": "ប្រព័ន្ធគ្រប់គ្រងគម្រោង PlanFlow",
    "description": "Full-stack team project and task planning platform.",
    "descriptionKm": "ប្រព័ន្ធសម្រាប់រៀបចំផែនការ និងតាមដានការងារក្រុម។",
    "status": "ACTIVE",
    "deadline": "2026-12-30T17:00:00.000Z",
    "ownerId": 1,
    "owner": {
      "id": 1,
      "name": "Piseth Panhavorn",
      "nameKm": "ពិសិដ្ឋ បញ្ញាវន្ត័",
      "role": "MANAGER",
      "roleTitleKm": "ប្រធានក្រុមឌីហ្សាញ UI/UX"
    },
    "_count": {
      "tasks": 12
    },
    "createdAt": "2026-11-20T08:00:00.000Z",
    "updatedAt": "2026-12-01T09:30:00.000Z"
  }
]
```

---

### `GET /api/projects/:id`

Returns a single project with its `owner` and associated `tasks` (each including `deadlineIndicator`).

#### Responses
- `200 OK`: Project object with nested `owner` and `tasks`.
- `400 Bad Request`: Invalid `:id`.
- `404 Not Found`: Project does not exist.

```json
{
  "id": 1,
  "title": "PlanFlow Capstone Portal",
  "titleKm": "ប្រព័ន្ធគ្រប់គ្រងគម្រោង PlanFlow",
  "description": "Full-stack team project and task planning platform.",
  "descriptionKm": "ប្រព័ន្ធសម្រាប់រៀបចំផែនការ និងតាមដានការងារក្រុម។",
  "status": "ACTIVE",
  "deadline": "2026-12-30T17:00:00.000Z",
  "ownerId": 1,
  "owner": {
    "id": 1,
    "name": "Piseth Panhavorn",
    "nameKm": "ពិសិដ្ឋ បញ្ញាវន្ត័",
    "role": "MANAGER",
    "roleTitleKm": "ប្រធានក្រុមឌីហ្សាញ UI/UX"
  },
  "tasks": [
    {
      "id": 12,
      "code": "#000b-012",
      "title": "Design Dashboard Summary Card",
      "titleKm": "រចនាផ្ទាំងសង្ខេបការងារ",
      "status": "NEW",
      "priority": "HIGH",
      "dueDate": "2026-12-06T10:00:00.000Z",
      "deadlineIndicator": "DUE_SOON",
      "assigneeId": 2
    }
  ],
  "createdAt": "2026-11-20T08:00:00.000Z",
  "updatedAt": "2026-12-01T09:30:00.000Z"
}
```

---

### `POST /api/projects`

Creates a new project. Only `MANAGER` users may own/create projects.

#### Request Body

| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `title` | `string` | Yes | Non-empty string |
| `titleKm` | `string` | No | Optional Khmer title |
| `description` | `string` | Yes | Non-empty string |
| `descriptionKm` | `string` | No | Optional Khmer description |
| `status` | `ProjectStatus` | No | Defaults to `PLANNING` |
| `deadline` | `string (ISO 8601)` | Yes | Valid ISO date string |
| `ownerId` | `number` | Yes | Must reference an existing `User` with `role === 'MANAGER'` |

```json
{
  "title": "Mobile Companion App",
  "titleKm": "កម្មវិធីទូរស័ព្ទ PlanFlow",
  "description": "Lightweight companion view for task status updates.",
  "status": "PLANNING",
  "deadline": "2027-01-20T17:00:00.000Z",
  "ownerId": 1
}
```

#### Responses
- `201 Created`: Returns the created `Project` record.
- `400 Bad Request`: Validation failure or invalid `ownerId`.
- `403 Forbidden`: Owner/actor has role `MEMBER`.
- `404 Not Found`: `ownerId` user not found.

```json
{
  "id": 2,
  "title": "Mobile Companion App",
  "titleKm": "កម្មវិធីទូរស័ព្ទ PlanFlow",
  "description": "Lightweight companion view for task status updates.",
  "descriptionKm": null,
  "status": "PLANNING",
  "deadline": "2027-01-20T17:00:00.000Z",
  "ownerId": 1,
  "createdAt": "2026-12-04T07:00:00.000Z",
  "updatedAt": "2026-12-04T07:00:00.000Z"
}
```

---

### `PATCH /api/projects/:id`

Updates an existing project's details or lifecycle status.

#### Request Body (All fields optional)

`title`, `titleKm`, `description`, `descriptionKm`, `status` (`ProjectStatus`), `deadline` (`ISO 8601`).

```json
{
  "status": "ACTIVE",
  "deadline": "2027-01-25T17:00:00.000Z"
}
```

#### Responses
- `200 OK`: Updated `Project` record.
- `400 Bad Request`: Validation failure.
- `403 Forbidden`: Caller is `MEMBER` or not the project owner.
- `404 Not Found`: Project does not exist.

---

### `DELETE /api/projects/:id`

Deletes a project and cascades to its tasks (per Prisma `onDelete: Cascade`).

#### Responses
- `204 No Content`: Empty body.
- `400 Bad Request`: Invalid `:id`.
- `403 Forbidden`: Caller is `MEMBER` or not the project owner.
- `404 Not Found`: Project does not exist.

---

## 6. Tasks (`2-user/2-task`)

### `GET /api/tasks`

Searches, filters, and paginates tasks across projects. Each returned task includes its computed `deadlineIndicator`.

#### Query Parameters

| Param | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `search` | `string` | — | Case-insensitive search across `code`, `title`, `titleKm`, `category`, `categoryKm` |
| `status` | `TaskStatus \| 'ALL'` | — | Filter by exact `TaskStatus` (ignored if `'ALL'`) |
| `priority` | `TaskPriority \| 'ALL'` | — | Filter by exact `TaskPriority` (ignored if `'ALL'`) |
| `projectId` | `number` | — | Filter by project ID |
| `assigneeId` | `number` | — | Filter by assignee ID |
| `deadlineIndicator` | `NO_DEADLINE \| OVERDUE \| DUE_SOON \| ON_TRACK` | — | Filter by computed deadline state |
| `page` | `number` | `1` | 1-based page number (`>= 1`) |
| `limit` | `number` | `10` | Page size (`1–100`) |

#### Response `200 OK`

```json
{
  "data": [
    {
      "id": 12,
      "code": "#000b-012",
      "title": "Design Dashboard Summary Card",
      "titleKm": "រចនាផ្ទាំងសង្ខេបការងារ",
      "category": "UI/UX Design",
      "categoryKm": "ឌីហ្សាញ UI/UX",
      "description": "Implement the 5-segment progress bar and 6 status rows.",
      "status": "IN_PROGRESS",
      "priority": "HIGH",
      "estimatedHours": 6,
      "startDate": "2026-12-03T02:00:00.000Z",
      "dueDate": "2026-12-06T10:00:00.000Z",
      "reviewDueDate": "2026-12-07T10:00:00.000Z",
      "completedAt": null,
      "deadlineIndicator": "DUE_SOON",
      "projectId": 1,
      "requesterId": 1,
      "assigneeId": 2,
      "reviewerId": 1,
      "assignee": {
        "id": 2,
        "name": "Sokha Chan",
        "nameKm": "សុខា ចាន់",
        "role": "MEMBER",
        "roleTitleKm": "អ្នកអភិវឌ្ឍន៍ Frontend"
      },
      "_count": {
        "comments": 3
      },
      "createdAt": "2026-12-02T08:00:00.000Z",
      "updatedAt": "2026-12-04T05:15:00.000Z"
    }
  ],
  "page": 1,
  "limit": 10,
  "totalCount": 1,
  "totalPages": 1
}
```

---

### `GET /api/tasks/:id`

Returns full task details including `deadlineIndicator`, related users (`requester`, `assignee`, `reviewer`), `project`, `comments`, and `statusHistory`.

#### Responses
- `200 OK`: Full task detail payload.
- `400 Bad Request`: Invalid `:id`.
- `404 Not Found`: Task not found.

```json
{
  "id": 12,
  "code": "#000b-012",
  "title": "Design Dashboard Summary Card",
  "titleKm": "រចនាផ្ទាំងសង្ខេបការងារ",
  "category": "UI/UX Design",
  "categoryKm": "ឌីហ្សាញ UI/UX",
  "description": "Implement the 5-segment progress bar and 6 status rows.",
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "estimatedHours": 6,
  "startDate": "2026-12-03T02:00:00.000Z",
  "dueDate": "2026-12-06T10:00:00.000Z",
  "reviewDueDate": "2026-12-07T10:00:00.000Z",
  "completedAt": null,
  "deadlineIndicator": "DUE_SOON",
  "projectId": 1,
  "requesterId": 1,
  "assigneeId": 2,
  "reviewerId": 1,
  "project": {
    "id": 1,
    "title": "PlanFlow Capstone Portal",
    "titleKm": "ប្រព័ន្ធគ្រប់គ្រងគម្រោង PlanFlow",
    "status": "ACTIVE"
  },
  "requester": {
    "id": 1,
    "name": "Piseth Panhavorn",
    "nameKm": "ពិសិដ្ឋ បញ្ញាវន្ត័",
    "role": "MANAGER"
  },
  "assignee": {
    "id": 2,
    "name": "Sokha Chan",
    "nameKm": "សុខា ចាន់",
    "role": "MEMBER"
  },
  "reviewer": {
    "id": 1,
    "name": "Piseth Panhavorn",
    "nameKm": "ពិសិដ្ឋ បញ្ញាវន្ត័",
    "role": "MANAGER"
  },
  "comments": [
    {
      "id": 5,
      "content": "Progress bar spacing matches the Figma layout.",
      "taskId": 12,
      "authorId": 2,
      "author": {
        "id": 2,
        "name": "Sokha Chan",
        "nameKm": "សុខា ចាន់",
        "role": "MEMBER",
        "roleTitleKm": "អ្នកអភិវឌ្ឍន៍ Frontend"
      },
      "createdAt": "2026-12-04T04:00:00.000Z",
      "updatedAt": "2026-12-04T04:00:00.000Z"
    }
  ],
  "statusHistory": [
    {
      "id": 1,
      "taskId": 12,
      "fromStatus": null,
      "toStatus": "NEW",
      "note": "Task created",
      "changedById": 1,
      "changedBy": {
        "id": 1,
        "name": "Piseth Panhavorn",
        "nameKm": "ពិសិដ្ឋ បញ្ញាវន្ត័",
        "role": "MANAGER"
      },
      "createdAt": "2026-12-02T08:00:00.000Z"
    },
    {
      "id": 2,
      "taskId": 12,
      "fromStatus": "NEW",
      "toStatus": "IN_PROGRESS",
      "note": "Started implementation",
      "changedById": 2,
      "changedBy": {
        "id": 2,
        "name": "Sokha Chan",
        "nameKm": "សុខា ចាន់",
        "role": "MEMBER"
      },
      "createdAt": "2026-12-03T02:00:00.000Z"
    }
  ],
  "createdAt": "2026-12-02T08:00:00.000Z",
  "updatedAt": "2026-12-04T05:15:00.000Z"
}
```

---

### `POST /api/tasks`

Creates a new task under a project. Auto-generates `code` (e.g., `#000b-013`) if omitted, and logs an initial `TaskStatusHistory` entry if `requesterId` is provided.

#### Request Body

| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `code` | `string` | No | Unique task code; auto-generated if omitted |
| `title` | `string` | Yes | Non-empty string |
| `titleKm` | `string` | No | Optional Khmer title |
| `category` | `string` | Yes | Non-empty string |
| `categoryKm` | `string` | No | Optional Khmer category |
| `description` | `string` | Yes | Non-empty string |
| `status` | `TaskStatus` | No | Defaults to `NEW` |
| `priority` | `TaskPriority` | No | Defaults to `MEDIUM` |
| `estimatedHours` | `number` | No | Non-negative float |
| `startDate` | `string (ISO 8601)` | No | Planned start date |
| `dueDate` | `string (ISO 8601)` | No | Target deadline (`null` -> `NO_DEADLINE`) |
| `reviewDueDate` | `string (ISO 8601)` | No | QA/review deadline |
| `projectId` | `number` | Yes | Must reference an existing `Project` |
| `requesterId` | `number` | No | Must reference an existing `User` |
| `assigneeId` | `number` | No | Must reference an existing `User` |
| `reviewerId` | `number` | No | Must reference an existing `User` |

```json
{
  "title": "Build Tasks Pagination Endpoint",
  "titleKm": "បង្កើត API បែងចែកទំព័រការងារ",
  "category": "Backend API",
  "categoryKm": "អភិវឌ្ឍន៍ Backend",
  "description": "Implement GET /api/tasks with search, filters, and page/limit pagination.",
  "priority": "HIGH",
  "estimatedHours": 4,
  "dueDate": "2026-12-10T17:00:00.000Z",
  "projectId": 1,
  "requesterId": 1,
  "assigneeId": 2,
  "reviewerId": 1
}
```

#### Responses
- `201 Created`: Created task with computed `deadlineIndicator`.
- `400 Bad Request`: Validation error or duplicate `code`.
- `403 Forbidden`: `MEMBER` attempting to create/assign a task on a restricted project.
- `404 Not Found`: Referenced `projectId` or user ID does not exist.

```json
{
  "id": 13,
  "code": "#000b-013",
  "title": "Build Tasks Pagination Endpoint",
  "titleKm": "បង្កើត API បែងចែកទំព័រការងារ",
  "category": "Backend API",
  "categoryKm": "អភិវឌ្ឍន៍ Backend",
  "description": "Implement GET /api/tasks with search, filters, and page/limit pagination.",
  "status": "NEW",
  "priority": "HIGH",
  "estimatedHours": 4,
  "startDate": null,
  "dueDate": "2026-12-10T17:00:00.000Z",
  "reviewDueDate": null,
  "completedAt": null,
  "deadlineIndicator": "ON_TRACK",
  "projectId": 1,
  "requesterId": 1,
  "assigneeId": 2,
  "reviewerId": 1,
  "createdAt": "2026-12-04T07:10:00.000Z",
  "updatedAt": "2026-12-04T07:10:00.000Z"
}
```

---

### `PATCH /api/tasks/:id`

Updates editable task fields (`title`, `titleKm`, `category`, `categoryKm`, `description`, `priority`, `estimatedHours`, `startDate`, `dueDate`, `reviewDueDate`, `assigneeId`, `reviewerId`).
Use `PATCH /api/tasks/:id/status` for workflow status transitions.

```json
{
  "priority": "URGENT",
  "dueDate": "2026-12-05T17:00:00.000Z",
  "estimatedHours": 6
}
```

#### Responses
- `200 OK`: Updated task with recomputed `deadlineIndicator`.
- `400 Bad Request`: Validation error.
- `403 Forbidden`: `MEMBER` modifying a task not assigned to them.
- `404 Not Found`: Task or referenced user not found.

---

### `PATCH /api/tasks/:id/status`

Transitions a task's workflow status, appends a `TaskStatusHistory` audit entry, and automatically manages `completedAt`.

#### Request Body

| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `status` | `TaskStatus` | Yes | Target workflow status |
| `changedById` | `number` | Yes | `User.id` performing the transition |
| `note` | `string` | No | Optional transition/review note stored in `TaskStatusHistory.note` |

#### Business Rules
1. **Audit Trail:** Inserts a `TaskStatusHistory` record (`taskId`, `fromStatus: currentStatus`, `toStatus: status`, `note`, `changedById`).
2. **Completion Timestamp:**
   - When `status === 'COMPLETED'`, sets `completedAt = new Date()`.
   - When transitioning out of `COMPLETED` (e.g., to `REOPENED`), resets `completedAt = null`.
3. **Role & Ownership Enforcement (`403 Forbidden`):**
   - A `MEMBER` can only transition tasks where `task.assigneeId === changedById`.
   - A `MEMBER` cannot set `status` to `COMPLETED` (final review approval is restricted to `MANAGER`).

```json
{
  "status": "COMPLETED",
  "changedById": 1,
  "note": "Verified pagination counts and empty states."
}
```

#### Responses
- `200 OK`: Updated task with `deadlineIndicator`, `completedAt`, and updated `statusHistory`.
- `400 Bad Request`: Invalid `TaskStatus` or disallowed lifecycle transition.
- `403 Forbidden`: Role or ownership violation.
- `404 Not Found`: Task or `changedById` user not found.

```json
{
  "id": 13,
  "code": "#000b-013",
  "title": "Build Tasks Pagination Endpoint",
  "status": "COMPLETED",
  "priority": "HIGH",
  "dueDate": "2026-12-10T17:00:00.000Z",
  "completedAt": "2026-12-04T08:00:00.000Z",
  "deadlineIndicator": "ON_TRACK",
  "statusHistory": [
    {
      "id": 3,
      "taskId": 13,
      "fromStatus": "READY_FOR_REVIEW",
      "toStatus": "COMPLETED",
      "note": "Verified pagination counts and empty states.",
      "changedById": 1,
      "createdAt": "2026-12-04T08:00:00.000Z"
    }
  ],
  "updatedAt": "2026-12-04T08:00:00.000Z"
}
```

---

### `DELETE /api/tasks/:id`

Deletes a task and cascades to its `Comment` and `TaskStatusHistory` records.

#### Responses
- `204 No Content`: Empty body.
- `400 Bad Request`: Invalid `:id`.
- `403 Forbidden`: Caller is `MEMBER` or lacks delete permission.
- `404 Not Found`: Task does not exist.

---

## 7. Comments (`2-user/2-task`)

### `GET /api/tasks/:id/comments`

Lists all comments on task `:id`, ordered by `createdAt ASC`, with author summary.

#### Responses
- `200 OK`: Array of comments.
- `400 Bad Request`: Invalid `:id`.
- `404 Not Found`: Task `:id` does not exist.

```json
[
  {
    "id": 5,
    "content": "Progress bar spacing matches the Figma layout.",
    "taskId": 12,
    "authorId": 2,
    "author": {
      "id": 2,
      "name": "Sokha Chan",
      "nameKm": "សុខា ចាន់",
      "role": "MEMBER",
      "roleTitleKm": "អ្នកអភិវឌ្ឍន៍ Frontend"
    },
    "createdAt": "2026-12-04T04:00:00.000Z",
    "updatedAt": "2026-12-04T04:00:00.000Z"
  }
]
```

---

### `POST /api/tasks/:id/comments`

Adds a new comment to task `:id`.

#### Request Body

| Field | Type | Required | Notes |
| :--- | :--- | :--- | :--- |
| `content` | `string` | Yes | Non-empty comment text |
| `authorId` | `number` | Yes | Must reference an existing `User` |

```json
{
  "content": "Ready for QA verification on staging.",
  "authorId": 2
}
```

#### Responses
- `201 Created`: Created comment with `author` summary.
- `400 Bad Request`: Empty `content` or invalid body.
- `404 Not Found`: Task `:id` or `authorId` user not found.

---

### `PATCH /api/comments/:id`

Updates an existing comment's content. Only the comment author (or a `MANAGER`) may edit it.

#### Request Body

```json
{
  "content": "Updated: Ready for QA verification after lint fix.",
  "authorId": 2
}
```

#### Responses
- `200 OK`: Updated comment.
- `400 Bad Request`: Empty `content` or invalid `:id`.
- `403 Forbidden`: Caller is neither the comment author nor a `MANAGER`.
- `404 Not Found`: Comment `:id` not found.

---

### `DELETE /api/comments/:id`

Deletes a comment. Only the comment author (or a `MANAGER`) may delete it.

#### Responses
- `204 No Content`: Empty body.
- `400 Bad Request`: Invalid `:id`.
- `403 Forbidden`: Caller is neither the comment author nor a `MANAGER`.
- `404 Not Found`: Comment `:id` not found.

---

## 8. Users (`1-account` / Team Lookup)

### `GET /api/users`

Lists team members for assignee/reviewer/owner selection and role switching. Excludes `passwordHash`.

#### Query Parameters (Optional)

| Param | Type | Description |
| :--- | :--- | :--- |
| `role` | `Role` | Filter by `MANAGER` or `MEMBER` |

#### Response `200 OK`

```json
[
  {
    "id": 1,
    "email": "piseth.panhavorn@planflow.local",
    "name": "Piseth Panhavorn",
    "nameKm": "ពិសិដ្ឋ បញ្ញាវន្ត័",
    "role": "MANAGER",
    "roleTitleKm": "ប្រធានក្រុមឌីហ្សាញ UI/UX",
    "phone": "010 84 36 12",
    "createdAt": "2026-11-20T08:00:00.000Z",
    "updatedAt": "2026-11-27T09:00:00.000Z"
  },
  {
    "id": 2,
    "email": "sokha.chan@planflow.local",
    "name": "Sokha Chan",
    "nameKm": "សុខា ចាន់",
    "role": "MEMBER",
    "roleTitleKm": "អ្នកអភិវឌ្ឍន៍ Frontend",
    "phone": "012 45 67 89",
    "createdAt": "2026-11-20T08:05:00.000Z",
    "updatedAt": "2026-11-20T08:05:00.000Z"
  }
]
```

---

### `GET /api/users/:id`

Returns a single user profile by ID. Excludes `passwordHash`.

#### Responses
- `200 OK`: User object (without `passwordHash`).
- `400 Bad Request`: Invalid `:id`.
- `404 Not Found`: User `:id` does not exist.
