# StatusLite ⚡

Ultra-minimalist hosted status pages. Create a beautiful status page for your services in seconds — no sign-up required.

![Status](https://img.shields.io/badge/status-operational-brightgreen)

## Features

- 🚀 **Instant Setup** — Create a status page in seconds, no account needed
- 📊 **Service Monitoring** — Track operational/degraded/outage/maintenance states
- 🔴 **Incident Tracking** — Log incidents with severity levels and status updates
- 🔌 **API-First** — Update statuses programmatically via REST API
- 🌙 **Dark Theme** — Beautiful dark UI by default
- 📱 **Responsive** — Works on all devices

## Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials

# Run the SQL migration in your Supabase SQL editor
# See: supabase/migrations/001_initial.sql

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to get started.

## API Usage

### Update service status programmatically

```bash
# Single service
curl -X POST https://your-domain.com/api/status/my-project \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "API Server", "status": "operational"}'

# Bulk update
curl -X POST https://your-domain.com/api/status/my-project \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"services": {"API Server": "operational", "Database": "degraded"}}'
```

### Get current status

```bash
curl https://your-domain.com/api/status/my-project
```

## Database Setup

Run the migration in `supabase/migrations/001_initial.sql` in your Supabase SQL editor. This creates:
- `status_pages` — Status page configurations
- `services` — Monitored services
- `incidents` — Incident log

## Docker

```bash
docker build -t statuslite .
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_URL=your-url \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key \
  statuslite
```

## Tech Stack

- **Next.js 14** — React framework with App Router
- **TypeScript** — Type safety
- **Tailwind CSS** — Utility-first styling
- **Supabase** — PostgreSQL database + real-time

## Pricing

| Feature | Free | Pro ($7/mo) |
|---------|------|-------------|
| Status pages | 1 | Unlimited |
| Services | 5 | Unlimited |
| Incidents | ✓ | ✓ |
| API access | ✓ | ✓ |
| Custom domain | ✗ | ✓ |

## License

MIT
