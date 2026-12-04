# PlanFlow — Database Entity-Relationship Diagram (ERD)

This document defines the relational database schema for **PlanFlow** (**PostgreSQL + Prisma**) used in Milestone 2+.

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ PROJECT : "owns (ownerId)"
    PROJECT ||--o{ TASK : "contains (projectId)"

    USER ||--o{ TASK : "requests (requesterId)"
    USER ||--o{ TASK : "assigned to (assigneeId)"
    USER ||--o{ TASK : "reviews (reviewerId)"

    TASK ||--o{ COMMENT : "has (taskId)"
    USER ||--o{ COMMENT : "authors (authorId)"

    TASK ||--o{ TASK_STATUS_HISTORY : "logs (taskId)"
    USER ||--o{ TASK_STATUS_HISTORY : "changed by (changedById)"

    USER {
        int id PK
        string email UK
        string passwordHash
        string name
        string nameKm
        enum role "MANAGER or MEMBER"
        string roleTitleKm
        string phone
        datetime createdAt
        datetime updatedAt
    }

    PROJECT {
        int id PK
        string title
        string titleKm
        string description
        string descriptionKm
        enum status "PLANNING ACTIVE COMPLETED ARCHIVED"
        datetime deadline
        int ownerId FK
        datetime createdAt
        datetime updatedAt
    }

    TASK {
        int id PK
        string code UK
        string title
        string titleKm
        string category
        string categoryKm
        string description
        enum status "TaskStatus enum"
        enum priority "LOW MEDIUM HIGH URGENT"
        float estimatedHours
        datetime startDate
        datetime dueDate
        datetime reviewDueDate
        datetime completedAt
        int projectId FK
        int requesterId FK
        int assigneeId FK
        int reviewerId FK
        datetime createdAt
        datetime updatedAt
    }

    COMMENT {
        int id PK
        string content
        int taskId FK
        int authorId FK
        datetime createdAt
        datetime updatedAt
    }

    TASK_STATUS_HISTORY {
        int id PK
        int taskId FK
        enum fromStatus
        enum toStatus
        string note
        int changedById FK
        datetime createdAt
    }
```

---

## 2. Task Status Lifecycle (`TASK.status`)

```mermaid
stateDiagram-v2
    [*] --> BACKLOG
    BACKLOG --> NEW
    NEW --> NEEDS_CLARIFICATION : Missing info
    NEEDS_CLARIFICATION --> NEW : Clarified
    NEW --> CONFIRMED : Requirements clear
    CONFIRMED --> SCHEDULED : Assignee and deadline set
    SCHEDULED --> IN_PROGRESS
    IN_PROGRESS --> READY_FOR_REVIEW : Submit for review
    READY_FOR_REVIEW --> COMPLETED : Accepted
    READY_FOR_REVIEW --> REOPENED : Issues found
    REOPENED --> IN_PROGRESS : Rework
    COMPLETED --> [*]

    IN_PROGRESS --> ON_HOLD : Paused
    ON_HOLD --> IN_PROGRESS : Resumed
    NEW --> CANCELLED
    CONFIRMED --> CANCELLED
```

---

## 3. Relations & Business Rules

1. **User → Project (`1-N`)**: One `User` (`MANAGER`) can own many `Project` records (`Project.ownerId`). Every project has a single owner.
2. **Project → Task (`1-N`)**: One `Project` contains many `Task` records (`Task.projectId`). Deleting a project cascades to its tasks.
3. **User → Task (`1-N` across 3 roles)**:
   - `requesterId`: Product Owner / Requester who creates or clarifies the task.
   - `assigneeId`: Developer / Member assigned to execute the task (nullable until `SCHEDULED`).
   - `reviewerId`: Tester / Reviewer / Lead responsible for QA verification.
4. **Task → Comment (`1-N`) & User → Comment (`1-N`)**: Each `Comment` belongs to one `Task` and one `User` author.
5. **Task → TaskStatusHistory (`1-N`)**: Tracks every status change (`fromStatus` → `toStatus`, optional note, actor, timestamp) to power activity feeds and reopen/clarification audit trails.

### Computed Deadline Indicator Rule
> **Overdue is a time condition — not a task status.**

`OVERDUE`, `DUE_SOON`, `ON_TRACK`, and `NO_DEADLINE` are calculated dynamically at query/response time rather than stored inside `TaskStatus`:
- **`NO_DEADLINE`**: `dueDate IS NULL`
- **`OVERDUE`**: `dueDate < NOW()` and `status NOT IN (COMPLETED, CANCELLED)`
- **`DUE_SOON`**: `dueDate` is within threshold (e.g. next 48 hours) and not completed/cancelled
- **`ON_TRACK`**: otherwise
