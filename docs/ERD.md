# Entity Relationship Diagram

Database: PostgreSQL 15

## Tables

### users
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | generated with gen_random_uuid() |
| first_name | VARCHAR(50) | |
| last_name | VARCHAR(50) | |
| email | VARCHAR(255) | unique |
| password | VARCHAR(255) | bcrypt hashed |
| role | VARCHAR(20) | 'user' or 'admin' |
| preferred_stack | TEXT[] | |
| preferred_contract_types | TEXT[] | |
| created_at | TIMESTAMPTZ | |

### offers
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| external_id | VARCHAR(255) | unique, from source API |
| source | VARCHAR(255) | e.g. 'welovedevs' |
| title | VARCHAR(255) | |
| description | TEXT | markdown stripped |
| company_name | VARCHAR(255) | |
| city | VARCHAR(255) | |
| country | VARCHAR(255) | ISO 3166-1 alpha-2 |
| location_display | VARCHAR(255) | raw string from API |
| contract_type_raw | VARCHAR(255) | original API value |
| contract_type_unified | VARCHAR(255) | PERMANENT / FIXED_TERM / INTERNSHIP / APPRENTICESHIP / FREELANCE |
| remote_type | VARCHAR(255) | FULL / PARTIAL / ON_SITE |
| salary_min_original | INT | in original currency × 1000 |
| salary_max_original | INT | in original currency × 1000 |
| original_currency | VARCHAR(10) | ISO 4217 |
| salary_min_eur | INT | converted to EUR × 1000 |
| salary_max_eur | INT | converted to EUR × 1000 |
| experience_years | INT | |
| tech_stack | TEXT[] | list of skill names |
| posted_at | TIMESTAMP | UTC |
| updated_at | TIMESTAMP | UTC |
| ai_summary | TEXT | filled by AI pipeline |
| is_active | BOOLEAN | |
| is_duplicate | BOOLEAN | |
| eu_work_permit_required | BOOLEAN | |

### applications
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| user_id | UUID FK → users.id | cascade delete |
| offer_id | INT FK → offers.id | cascade delete |
| status | ENUM | saved / applied / interview / accepted / rejected |
| applied_at | TIMESTAMP | |

### board
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| user_id | UUID FK → users.id | cascade delete |
| title | VARCHAR(255) | |
| color | VARCHAR(50) | hex color |
| created_at | TIMESTAMP | |

### board_offers
| Column | Type | Notes |
|--------|------|-------|
| board_id | INT FK → board.id | composite PK |
| offer_id | INT FK → offers.id | cascade delete |

### technologies
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| name | VARCHAR(255) | unique |

### offers_technologies
| Column | Type | Notes |
|--------|------|-------|
| technology_id | INT FK → technologies.id | composite PK |
| offer_id | INT FK → offers.id | cascade delete |

### chatbot_messages
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| user_id | UUID FK → users.id | cascade delete |
| message | TEXT | |
| is_bot | BOOLEAN | |
| firstname | VARCHAR(255) | |
| created_at | TIMESTAMP | |

## Relationships

```
users ──< applications >── offers
users ──< board ──< board_offers >── offers
offers ──< offers_technologies >── technologies
users ──< chatbot_messages
```
