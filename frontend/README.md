# Digital Help 360 — Frontend

Next.js website and API routes for Digital Help 360 (online
application-help service: jobs, bank jobs, admissions, scholarships).
See the [root README](../README.md) for deployment (Vercel root
directory = `frontend`), environment variables, and Supabase setup.

## Local development

```bash
cp .env.example .env.local   # fill in at least ADMIN_USERNAME + ADMIN_PASSWORD
npm install
npm run dev                  # http://localhost:3000
```

Without Supabase variables, service requests and the trending banner
are stored in `data/db.json` (git-ignored — contains customer
names/phones, never commit it). In Vercel production without Supabase,
bookings are rejected with a 500 instead of being silently lost; set
`SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` for production storage.

## Scripts

| Command         | What it does                                   |
| --------------- | ---------------------------------------------- |
| `npm run dev`   | Development server                             |
| `npm run build` | Production build                               |
| `npm run start` | Serve the production build                     |
| `npm run lint`  | ESLint                                         |
| `npm test`      | Unit tests in `tests/` (built-in `node:test`)  |

## Layout

- `src/app/` — pages (home, services, jobs, bank-jobs, admissions,
  account, admin, ai-assistant, cv-maker, support, …) and API routes
  (`api/requests`, `api/trending`, `api/ai`).
- `src/lib/store.ts` — server-only persistence (Supabase via PostgREST
  when configured, local JSON file otherwise).
- `src/lib/status.ts` — request/application status taxonomy and mapping.
- `src/lib/admin-auth.ts` — admin session-cookie check for protected APIs (optional `ADMIN_API_TOKEN` header fallback).
- `src/lib/phone.ts` — Bangladeshi mobile number validation.
- `supabase/schema.sql` — full database schema + RLS; paste into the
  Supabase SQL Editor and run (re-runnable).
- `.env.example` — every environment variable, names/placeholders only.
