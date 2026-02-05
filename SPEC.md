# StatusLite — Technical Specification

## Overview
StatusLite is an ultra-minimalist hosted status page service. Users create status pages for their services, update statuses manually via a dashboard or programmatically via API, and share a clean public page showing current status and incident history.

## Architecture

### Tech Stack
- **Frontend/Backend:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS (dark theme)
- **Database:** Supabase (PostgreSQL)
- **Auth:** Token-based (anonymous, UUID token generated on page creation)
- **Deployment:** Docker (standalone output)

### Data Model

#### `status_pages`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Auto-generated |
| slug | TEXT (unique) | URL-friendly identifier |
| name | TEXT | Display name |
| description | TEXT? | Optional description |
| api_token | TEXT | Token for API access |
| created_at | TIMESTAMPTZ | Auto |
| updated_at | TIMESTAMPTZ | Auto |

#### `services`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Auto-generated |
| page_id | UUID (FK) | References status_pages |
| name | TEXT | Service name |
| status | TEXT | operational/degraded/outage/maintenance |
| description | TEXT? | Optional |
| sort_order | INTEGER | Display order |
| created_at | TIMESTAMPTZ | Auto |
| updated_at | TIMESTAMPTZ | Auto |

#### `incidents`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Auto-generated |
| page_id | UUID (FK) | References status_pages |
| title | TEXT | Incident title |
| description | TEXT? | Details |
| severity | TEXT | minor/major/critical |
| status | TEXT | investigating/identified/monitoring/resolved |
| created_at | TIMESTAMPTZ | Auto |
| updated_at | TIMESTAMPTZ | Auto |
| resolved_at | TIMESTAMPTZ? | When resolved |

### API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/pages | — | Create a new status page |
| GET | /api/pages/{slug} | — | Get page with services & incidents |
| GET | /api/pages/{slug}/services | — | List services |
| POST | /api/pages/{slug}/services | Token | Add a service |
| PATCH | /api/pages/{slug}/services/{id} | Token | Update service |
| DELETE | /api/pages/{slug}/services/{id} | Token | Remove service |
| GET | /api/pages/{slug}/incidents | — | List incidents |
| POST | /api/pages/{slug}/incidents | Token | Create incident |
| PATCH | /api/pages/{slug}/incidents/{id} | Token | Update incident |
| GET | /api/status/{slug} | — | Public status JSON |
| POST | /api/status/{slug} | Token | Programmatic status update |

### Pages
- `/` — Landing page with create form
- `/s/{slug}` — Public status page
- `/dashboard/{slug}` — Management dashboard

## Security
- API token stored in localStorage on client
- All mutations require Bearer token
- Supabase RLS enabled with public read, token-validated write
- No user accounts — anonymous token-based access

## Monetization
- **Free:** 1 page, 5 services
- **Pro ($7/mo):** Unlimited pages, services, custom domain, full API
