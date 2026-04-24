# HMCTS Task Manager

A full-stack task management application for HMCTS caseworkers. Built with NestJS (backend) and React (frontend), backed by PostgreSQL.

## AI Assistance

I used Claude as a development aid during this project. Specifically:

- **CSS styling** was largely AI-generated, using GOV.UK design guide as a reference.
- **Test scaffolding** — the initial structure of unit tests was generated, then reviewed and adjusted by me.
- **Boilerplate and wiring** — module setup, DTO structure, and Docker configuration were accelerated with AI assistance.

The architecture, API design, component structure, and application logic are my own. I use AI as a productivity tool to speed up the mechanical parts so I can focus on the decisions that matter.

## Architecture

```
├── backend/          NestJS REST API
│   └── src/tasks/    Task module (controller, service, repository, DTOs, tests)
├── frontend/         React TypeScript SPA
│   └── src/
│       ├── components/   TaskForm, TaskCard, TaskList
│       ├── hooks/        Page-level state and mutations
│       ├── schemas/      Zod validation at form/API boundaries
│       └── services/     API client layer
├── packages/contracts/  Shared task contracts and constants
└── docker-compose.yml    Full stack orchestration
```

### Technology Choices

**Backend: NestJS + TypeORM**
- NestJS provides a structured, modular architecture with built-in dependency injection, validation pipes, and Swagger integration. Its decorator-driven approach mirrors Spring Boot conventions, making it a natural fit for enterprise service development.
- TypeORM handles database schema and persistence, while a small repository abstraction keeps the service layer from depending directly on ORM APIs.
- `class-validator` provides declarative DTO validation with clear error messages.

**Frontend: React + TypeScript**
- Standard React with TypeScript for type safety across the stack.
- Clean separation between UI components, page-level state in a custom hook, API service layer, and validation schemas.
- GOV.UK Design System-inspired styling for consistency with HMCTS service standards.

**Shared Contracts**
- A small workspace package (`packages/contracts`) holds shared task enums, transport types, and constants used by both apps.
- Frontend runtime validation uses `zod`; backend runtime validation stays on Nest DTOs and `ValidationPipe`.
- I kept the transport contracts shared, but left each runtime validation system native to its framework rather than introducing schema generation/codegen for a small take-home.

**Database: PostgreSQL**
- Robust relational database with native UUID support, enum types, and timezone-aware timestamps.

## Quick Start

### With Docker (recommended)

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Documentation: http://localhost:3001/api-docs

### Without Docker

**Prerequisites:** Node.js 20+, PostgreSQL 16+

1. **Database setup**

```bash
createdb hmcts_tasks
```

2. **Backend**

```bash
cd backend
cp .env.example .env    # adjust credentials if needed
npm install
npm run start:dev
```

3. **Frontend**

```bash
cd frontend
npm install
npm start
```

### One-line Local Dev

From the repo root:

```bash
npm run dev
```

This starts the Postgres container, waits for it to be reachable on `localhost:5432`, then runs the Nest backend in watch mode and the React frontend dev server together.

## API Endpoints

| Method   | Endpoint              | Description              | Request Body                |
|----------|-----------------------|--------------------------|-----------------------------|
| `POST`   | `/tasks`              | Create a new task        | `CreateTaskDto`             |
| `GET`    | `/tasks`              | Retrieve all tasks       | —                           |
| `GET`    | `/tasks/:id`          | Retrieve a task by ID    | —                           |
| `PATCH`  | `/tasks/:id/status`   | Update a task's status   | `UpdateTaskStatusDto`       |
| `DELETE` | `/tasks/:id`          | Delete a task            | —                           |

### Create Task

```json
POST /tasks
{
  "title": "Review case documents",
  "description": "Review and summarise documents for case #1234",
  "status": "PENDING",
  "dueDate": "2026-05-01T09:00:00.000Z"
}
```

- `title` (string, required)
- `description` (string, optional)
- `status` (enum: `PENDING` | `IN_PROGRESS` | `COMPLETED`, required)
- `dueDate` (ISO 8601 datetime string, required)

### Update Task Status

```json
PATCH /tasks/:id/status
{
  "status": "IN_PROGRESS"
}
```

### Responses

- `201` — Task created
- `200` — Task retrieved or updated
- `204` — Task deleted
- `400` — Validation error (details in response body)
- `404` — Task not found

Full interactive API documentation is available at `/api-docs` (Swagger UI) when the backend is running.

## Running Tests

```bash
# All tests
npm test

# Backend only
cd backend && npm test

# Frontend only
cd frontend && npm test
```

### Test Coverage

**Backend (15 tests):** Service layer CRUD operations, error handling (NotFoundException for missing tasks), edge cases (optional description field).

**Frontend (9 tests):** Initial load and rendering, task filtering by status, status advancement workflow, delete with confirmation dialog, error and empty states.

**Backend e2e:** HTTP-level task creation, validation failures, status updates, and input trimming/normalisation.

## Design Decisions

- **UUID primary keys** rather than auto-increment integers. Avoids sequential ID enumeration and works well in distributed systems.
- **Validation at the API boundary** using `class-validator` with `whitelist: true` and `forbidNonWhitelisted: true` to reject unexpected fields.
- **Shared contracts, native validation** — transport types and enums are shared in a workspace package, while runtime validation stays framework-native (`zod` in React, DTO validation in Nest) to keep the code conventional.
- **PATCH for status updates** rather than PUT for the full task. The brief specifies "update the status of a task" as a distinct operation, so the endpoint reflects that single responsibility.
- **Ordered by due date** by default. Caseworkers need to see the most urgent tasks first.
- **Status progression in the UI** — tasks advance through PENDING → IN_PROGRESS → COMPLETED via a single button, reflecting a natural workflow rather than requiring a dropdown for every change.
- **GOV.UK-inspired styling** — HMCTS services follow GDS standards. The frontend uses GOV.UK colour variables, focus styles (yellow 3px outline for accessibility), and the same visual language caseworkers already use.
- **Conventional layering over overengineering** — `App.tsx` delegates async task orchestration to a custom hook, and the Nest service delegates persistence concerns to a repository, but the app deliberately avoids extra domain or codegen layers that would add ceremony without much value here.
