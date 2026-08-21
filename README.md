# BB-Management

A small full-stack **basketball team & roster management** application, used to
demonstrate a working Cloud Agent development environment.

## Stack

- **Backend** — [FastAPI](https://fastapi.tiangolo.com/) + SQLAlchemy + SQLite (`backend/`)
- **Frontend** — React + TypeScript + [Vite](https://vitejs.dev/) (`frontend/`)

## Features

- Create and delete teams (name, city, coach)
- Add and remove players (name, position, jersey number) on a team roster
- Seed data with example NBA teams on first run
- REST API under `/api` with interactive docs at `/docs`

## Project layout

```
backend/    FastAPI app, SQLAlchemy models, pytest suite
frontend/   Vite + React + TypeScript UI
scripts/    install + dev-server helper scripts
.cursor/    Cloud Agent environment configuration
```

## Getting started

Install all dependencies (Python venv + Node modules):

```bash
bash scripts/install.sh
```

Run the backend (http://localhost:8000, docs at `/docs`):

```bash
bash scripts/dev-backend.sh
```

Run the frontend (http://localhost:5173, proxies `/api` to the backend):

```bash
bash scripts/dev-frontend.sh
```

## Tests & checks

```bash
# Backend
cd backend && source .venv/bin/activate && python -m pytest

# Frontend type-check + production build
cd frontend && npm run build
```

## Cloud Agent environment

The Cloud Agent environment is defined in `.cursor/environment.json`:

- `install` runs `scripts/install.sh` (installs `python3.12-venv`, Python deps, and Node deps)
- Two `terminals` start the backend and frontend dev servers
- Ports `8000` (API) and `5173` (UI) are exposed
