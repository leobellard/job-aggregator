# Job Aggregator Europe

A full-stack platform that aggregates tech job offers from European job boards, filters them to EU countries only, and exposes them through a REST API with a Next.js frontend.

---

## Team

| Name | GitHub | Role |
|------|--------|------|
| Pornraksa Suksawaeng | PornraksaSuksawaeng | Data Engineering / Backend |
| Ilias Dehri | IliasTAKEYOU | Security / Backend / CI |
| Leo Bellard | Leo bellard | AI / Frontend |
| Mathis Monnin | mathis091 | Frontend / Auth |

---

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) >= 24
- [Docker Compose](https://docs.docker.com/compose/) >= 2.20

---

## Setup

1. Copy the example env file:

```bash
cp .env.example .env
```

2. Fill in the required values in `.env`:

```
POSTGRES_USER=jobapp
POSTGRES_PASSWORD=yourpassword
POSTGRES_DB=jobdb

JWT_SECRET=your-secret-key-minimum-32-characters

WELOVEDEVS_API_KEY=your-api-key
```

---

## Run

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API docs | http://localhost:8000/docs |

---

## Project structure

```
.
├── backend/
│   ├── app/
│   │   ├── core/          # config, database, security
│   │   ├── middleware/    # global error handler
│   │   ├── models/        # SQLAlchemy models
│   │   ├── routes/        # auth, offers, users, admin
│   │   └── services/
│   │       └── ingestion/ # WeLoveDevs client, geo-filter, normaliser
│   └── tests/
├── frontend/
│   └── src/
│       ├── app/           # Next.js pages
│       └── components/    # reusable UI components
└── docs/
    └── ADR/               # Architecture Decision Records
```

---

## Useful commands

Run backend tests:
```bash
cd backend && .venv/bin/python -m pytest tests/ -v
```

Trigger ingestion (requires admin JWT cookie):
```bash
curl -X POST http://localhost:8000/admin/ingest
```

Stop containers:
```bash
docker compose down
```
