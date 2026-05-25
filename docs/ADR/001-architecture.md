# ADR 001 — Overall Architecture

## Context

This is an Epitech school project (B-YEP-200). We need to build a job aggregator platform that fetches tech job offers from European job boards, filters them to EU countries only, and displays them to users through a web interface.

## Decision

We use a 3-tier architecture:

- **Frontend** — Next.js (React), communicates with the backend over REST
- **Backend** — FastAPI (Python), handles business logic, auth, and ingestion
- **Database** — PostgreSQL 15, stores normalised job offers and users

All services run in Docker containers and are orchestrated with Docker Compose.

## Consequences

- FastAPI is async by default, which fits the I/O-heavy ingestion workload
- Next.js gives us server-side rendering for SEO on job listing pages
- Docker Compose keeps local dev and CI consistent
- All CI runs on self-hosted runners (Epitech requirement — GitHub-hosted runners are not evaluated)
