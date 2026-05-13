# Job Aggregator Europe

A fullstack platform that aggregates tech job offers from 18 European countries. Built by first-year CS students at Epitech Montpellier.

## Architecture

```
┌─────────────┐     HTTP      ┌─────────────┐     SQL      ┌──────────────┐
│  Next.js 14 │ ────────────► │  FastAPI    │ ───────────► │ PostgreSQL   │
│  (frontend) │  :3000→:8000  │  (backend)  │              │ 15 (db)      │
└─────────────┘               └─────────────┘              └──────────────┘
                                     │
                               WeLoveDevs API
                            (18 EU countries)
```

**Stack:** FastAPI · SQLAlchemy 2.0 · PostgreSQL 15 · Next.js 14 · Tailwind CSS · KeyBERT · sumy · Docker

## Prerequisites

- Docker ≥ 24 and Docker Compose v2 (`docker compose` not `docker-compose`)
- Git

For local development without Docker:
- Python 3.11+
- Node.js 20+
- PostgreSQL 15

## Quick Start (Docker)

```bash
# 1. Clone
git clone https://github.com/EpitechBachelorPromo2028/B-YEP-200-MPL-2-1-jobaggregator-2.git
cd B-YEP-200-MPL-2-1-jobaggregator-2

# 2. Configure environment
cp .env.example .env
# Edit .env — fill in POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB,
#              JWT_SECRET, and WELOVEDEVS_API_KEY

# 3. Build and start all services
docker compose up --build

# API:      http://localhost:8000
# Frontend: http://localhost:3000
# Metrics:  http://localhost:8000/metrics
```

Stop with `docker compose down`. Data persists in the `postgres_data` named volume.  
To also delete the database volume: `docker compose down -v`

## Environment Variables

Copy `.env.example` to `.env` and fill in the blanks:

| Variable | Description |
|---|---|
| `POSTGRES_USER` | PostgreSQL username |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `POSTGRES_DB` | Database name |
| `JWT_SECRET` | Secret key for signing JWT tokens (min 32 chars) |
| `WELOVEDEVS_API_KEY` | Your WeLoveDevs API key |
| `BACKEND_CORS_ORIGINS` | Allowed frontend origin (default: `http://localhost:3000`) |

All other variables have sensible defaults in `.env.example`.

## Local Development (without Docker)

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt

# Create a local .env with DATABASE_URL pointing to your local Postgres
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev      # http://localhost:3000
```

## API Overview

| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | — | Health check |
| `POST` | `/register` | — | Create account |
| `POST` | `/login` | — | Get JWT cookie |
| `POST` | `/logout` | — | Clear session |
| `GET` | `/offers` | — | List offers (paginated, filtered) |
| `GET` | `/offers/{id}` | — | Offer detail |
| `GET` | `/me` | user | Current user profile |
| `PATCH` | `/me` | user | Update preferences |
| `POST` | `/admin/ingest` | admin | Trigger ingestion pipeline |
| `PATCH` | `/admin/offers/{id}` | admin | Moderate offer |
| `GET` | `/admin/users` | admin | List all users |

### GET /offers — query parameters

| Param | Type | Example |
|---|---|---|
| `page` | int | `0` |
| `size` | int | `20` |
| `q` | str | `python backend` |
| `countries` | str | `FR,DE,NL` |
| `contract` | str | `PERMANENT` |
| `remote` | str | `FULL` |
| `min_salary` | int | `40000` |
| `max_salary` | int | `80000` |
| `stack` | str | `Python,Docker` |

## Running Tests

```bash
cd backend
pip install -r requirements.txt -r requirements-dev.txt
pytest tests/ -v
```

Lint checks:
```bash
flake8 app/ --max-line-length=120
black --check app/
isort --check-only --profile=black app/
```

## Data Pipeline

The ingestion pipeline runs on `POST /admin/ingest` (admin role required):

1. **Fetch** — pulls offers from WeLoveDevs API (rate-limited, retry on 429)
2. **Filter** — keeps only offers in the 18 configured EU countries
3. **Normalise** — maps fields, converts salaries to EUR, extracts tech stack
4. **Store** — upserts to PostgreSQL on `external_id` (safe for re-runs)
5. **AI** — KeyBERT extracts skills, sumy generates summary (async, post-store)

Supported countries: FR DE NL BE ES PT PL GB SE IT CH IE DK FI NO AT CZ RO

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── core/           # config, security, database session
│   │   ├── models/         # SQLAlchemy ORM models
│   │   ├── routes/         # FastAPI route handlers
│   │   ├── schemas/        # Pydantic request/response schemas
│   │   ├── services/
│   │   │   ├── ingestion/  # fetch → filter → normalise → store
│   │   │   └── ai/         # KeyBERT skill extraction, sumy summary
│   │   └── middleware/     # JWT auth, RBAC, rate limiting, error handler
│   └── tests/
├── frontend/
│   └── src/
│       ├── app/            # Next.js App Router pages
│       ├── components/     # Reusable UI components
│       └── lib/            # API client, constants
├── docs/                   # ADRs, ERD, wireframes, accessibility report
├── docker-compose.yml
└── .env.example
```

## CI

GitHub Actions runs on every push and PR to `main`:

| Job | Steps |
|---|---|
| **backend** | flake8 · black · isort · pytest (with live Postgres) |
| **frontend** | ESLint · tsc --noEmit · next build |
| **docker** | docker compose smoke test (main branch only) |

## Team

| Name | Role | Branch |
|---|---|---|
| Pon | Data Engineer / DevOps | `feature/docker` |
| Leo | Backend / AI | `feature/backend` |
| Mathis | Frontend / Security | `feat/auth-pages` |
| Ilias | Frontend (support) | — |
