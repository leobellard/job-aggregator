# ADR 003 — Data Model and Normalisation

## Context

The WeLoveDevs API returns job offers in its own format with fields like `formattedPlaces`, `contractTypes`, `remotePolicy`, and microsecond timestamps. We need a consistent internal format to store in PostgreSQL.

## Decision

We normalise every raw offer into a flat dict with these fields:

- `external_id` — original ID from the source API
- `source` — always `"welovedevs"` for now
- `title`, `description`, `company_name`
- `city`, `country` (ISO 3166-1 alpha-2), `location_display`
- `contract_type_raw`, `contract_type_unified` (PERMANENT / FIXED_TERM / INTERNSHIP / APPRENTICESHIP / FREELANCE)
- `remote_type` (FULL / PARTIAL / ON_SITE)
- `salary_min_original`, `salary_max_original`, `original_currency`
- `salary_min_eur`, `salary_max_eur` (converted using exchange rates from config)
- `experience_years`, `tech_stack` (list of strings)
- `posted_at`, `updated_at` (UTC datetime, converted from microsecond timestamps)
- `is_active`, `is_duplicate`, `eu_work_permit_required`
- `ai_summary` — reserved for AI enrichment pipeline

Salary values from the WeLoveDevs API are in thousands (50 = 50k/year), so we multiply by 1000 when storing.

## Consequences

- All data is source-agnostic once normalised — adding a new source only requires a new normaliser
- Currency conversion uses static exchange rates from config (not live rates)
- AI enrichment is decoupled from ingestion
