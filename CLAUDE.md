# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal task manager with a **Python FastAPI backend** and **React Native (Expo) mobile frontend**.

## Commands

### Backend

```bash
cd backend

# First-time setup (requires Python 3.13 — system default is 3.14 which pydantic doesn't support yet)
python3.13 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

# Run the dev server (auto-reload)
uvicorn app.main:app --reload

# API docs available at http://localhost:8000/docs
```

The SQLite database (`tasks.db`) is auto-created in `backend/` on first run.

### Mobile

```bash
cd mobile

# Start Expo dev server
npx expo start

# Run on iOS simulator
npx expo start --ios

# Run on Android emulator
npx expo start --android
```

**Physical device**: Change `BASE_URL` in `mobile/api/client.ts` from `localhost` to your machine's local IP (e.g., `http://192.168.1.x:8000`).

## Architecture

### Backend (`backend/app/`)

- `main.py` — FastAPI app entrypoint; creates DB tables, registers routers, adds CORS
- `database.py` — SQLAlchemy engine + `get_db` dependency; SQLite file at `backend/tasks.db`
- `models.py` — ORM models: `Task`, `Subtask`, `Tag`, many-to-many `task_tags` join table
- `schemas.py` — Pydantic v2 schemas (separate `Create`, `Update`, and response schemas per entity)
- `routers/tasks.py` — CRUD + filtering by `completed`, `priority`, `tag_id`
- `routers/subtasks.py` — Nested under `/tasks/{task_id}/subtasks/`
- `routers/tags.py` — CRUD for tags

### Mobile (`mobile/`)

Uses **Expo Router** (file-based routing) with **TanStack React Query** for server state.

- `api/client.ts` — All API calls via Axios; `BASE_URL` must be updated for physical devices
- `hooks/useTasks.ts` — React Query hooks for every entity (tasks, subtasks, tags); all mutations invalidate `["tasks"]` or `["tags"]` query keys
- `types/index.ts` — Shared TypeScript types mirroring the backend schemas
- `app/_layout.tsx` — Root layout; wraps everything in `QueryClientProvider`
- `app/(tabs)/index.tsx` — Active tasks list with search and priority filter
- `app/(tabs)/completed.tsx` — Completed tasks list
- `app/task/new.tsx` — Create task modal (priority, due date, tags, subtasks)
- `app/task/[id].tsx` — Task detail: toggle complete, manage subtasks, delete
- `app/tags.tsx` — Create/delete tags with color picker

### Data Model

```
Task ──< Subtask
Task >──< Tag  (via task_tags)
```

Task priority values: `"low"` | `"medium"` | `"high"`

## Key Conventions

- Backend PATCH endpoints use `model_dump(exclude_unset=True)` — only send fields you want to change
- All timestamps are UTC ISO 8601 strings; the mobile app parses them with `new Date()`
- Tag colors are hex strings (e.g., `"#6366f1"`); the UI appends `"33"` for a 20% opacity background
- Expo Router path params come as strings — cast `id` to `Number()` before API calls
