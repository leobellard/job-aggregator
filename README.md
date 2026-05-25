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

- [Docker Desktop for Mac](https://docs.docker.com/desktop/install/mac-install/) >= 4.x (includes Compose v2)
- Git

No Python, Node, or Postgres needed locally — everything runs inside containers.

---

## First-time setup

### 1. Clone the repo

```bash
git clone <repo-url>
cd B-YEP-200-MPL-2-1-jobaggregator-2
```

### 2. Create the env files

Docker Compose reads env vars from **`backend/.env`** (not the root `.env.example`).
You need to create **two files** with the same content:

```bash
cp .env.example .env
cp .env.example backend/.env
```

Then open **both files** and fill in the required values:

```env
# Database — pick any values you like locally
POSTGRES_USER=jobapp
POSTGRES_PASSWORD=changeme
POSTGRES_DB=jobdb

# JWT — must be at least 32 characters, keep it secret
JWT_SECRET=change-me-to-something-long-and-random-32chars
JWT_ALGORITHM=HS512
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60
JWT_REFRESH_TOKEN_EXPIRE_DAYS=7

# WeLoveDevs API — get your key at https://welovedevs.com/app/developer
WELOVEDEVS_API_KEY=your-api-key-here
```

Leave everything else at its default value.

> **Important:** Every time you change `backend/.env` you must run
> `docker compose up -d --force-recreate backend` (not just `restart`) to reload the env.

### 3. Start the stack

```bash
docker compose up --build
```

First build takes ~3–5 minutes. On subsequent starts:

```bash
docker compose up
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API docs (Swagger) | http://localhost:8000/docs |

---

## Load job offers (ingestion)

The database starts empty. To populate it you need an admin account.

### Step 1 — register an account

Go to http://localhost:3000/register and create an account.

### Step 2 — promote it to admin

```bash
docker compose exec db psql -U jobapp -d jobdb -c \
  "UPDATE users SET role = 'admin' WHERE email = 'your@email.com';"
```

Replace `jobapp` with your `POSTGRES_USER` and `your@email.com` with your registered email.

### Step 3 — trigger ingestion

```bash
# Login (saves the cookie to /tmp/c.txt)
curl -sc /tmp/c.txt -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com","password":"YourPassword123!"}'

# Trigger ingestion (runs in background, fetches ~500 EU offers)
curl -sb /tmp/c.txt -X POST http://localhost:8000/admin/ingest
```

The ingestion runs in the background and takes ~30–60 seconds. Refresh http://localhost:3000/jobs when done.

You can also trigger it from the admin UI at http://localhost:3000/admin (requires admin role).

---

## Useful commands

```bash
# Stop all containers
docker compose down

# Stop and wipe the database (full reset)
docker compose down -v

# Rebuild a single service after code changes
docker compose build backend
docker compose up -d --force-recreate backend

# View live backend logs
docker compose logs -f backend

# Run backend tests
docker compose exec backend /app/.venv/bin/pytest tests/ -v

# Open a Postgres shell
docker compose exec db psql -U jobapp -d jobdb
```

---

## Project structure

```
.
├── backend/
│   ├── app/
│   │   ├── core/          # config, database, security (JWT/bcrypt)
│   │   ├── models/        # SQLAlchemy ORM models (User, Offer)
│   │   ├── routes/        # auth, offers, users, admin
│   │   └── services/
│   │       └── ingestion/ # WeLoveDevs client, geo-filter, normaliser, pipeline
│   ├── tests/
│   └── schemas.sql        # reference schema (applied automatically on first boot)
├── frontend/
│   └── src/
│       ├── app/           # Next.js App Router pages
│       ├── components/    # reusable UI components
│       └── lib/           # API client (api.ts), TypeScript types
└── docs/
    └── ADR/               # Architecture Decision Records
```

---

## Password requirements

When registering, passwords must be **at least 12 characters** and contain:
- One uppercase letter
- One lowercase letter
- One digit
- One special character from `@$!%*?&`

Example: `MyPassword1!`
