# Digital Help 360

Online application-help service (jobs, bank jobs, admissions, scholarships
and related government/online services) for customers in Bangladesh.
Customers submit a service request from the website; staff manage the
requests from a username/password-protected admin panel.

## Repository layout

| Folder      | What it is                                                        |
| ----------- | ----------------------------------------------------------------- |
| `frontend/` | Next.js website + API routes. **This is what gets deployed.**     |
| `backend/`  | Optional Laravel API. Not required for the website to run.        |

## Deploy (Vercel)

1. Import this repository into Vercel.
2. Set **Root Directory = `frontend`** (the Next.js app does not live at
   the repo root).
3. Set the environment variables below, then deploy.

### Environment variables

Set these in Vercel → Project → Settings → Environment Variables.
Names/placeholders are documented in `frontend/.env.example`; never
commit real values.

| Variable                        | Required? | Purpose                                                                 |
| ------------------------------- | --------- | ----------------------------------------------------------------------- |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | **Yes** | Admin login for `/admin` (session cookie). Set real values only in Vercel env, never in code. Without both, admin APIs return 503 (locked). |
| `ADMIN_SESSION_SECRET`          | No        | Long random secret for signing admin session cookies; derived from the credentials when empty. |
| `ADMIN_API_TOKEN`               | No        | Optional fallback `x-admin-token` header for scripts. |
| `BLOB_READ_WRITE_TOKEN`        | For production data | Private Vercel Blob store token (auto-created when the store is connected to the project). Orders + documents save privately; admin reads them server-side. |
| `SUPABASE_URL`                  | For production data | Supabase project URL for server-side storage. May be omitted if `NEXT_PUBLIC_SUPABASE_URL` is set. |
| `SUPABASE_SERVICE_ROLE_KEY`     | For production data | **Secret** service-role key. Server only — never expose it as a `NEXT_PUBLIC_*` variable. |
| `NEXT_PUBLIC_SUPABASE_URL`      | Optional  | Public Supabase URL (browser auth/client features).                     |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional  | Public anon key; row-level security restricts what it can access.       |
| `GEMINI_API_KEY`                | Optional  | Enables the AI assistant (`/api/ai`). Without it the assistant is unavailable. |
| `GEMINI_MODEL`                  | Optional  | Overrides the Gemini model used by `/api/ai`.                            |
| `CALLMEBOT_API_KEY`             | Optional  | **Secret.** Free CallMeBot key: new website order ele owner-er WhatsApp-e sathe sathe notification jabe. Setup niche dekhen. |
| `CALLMEBOT_PHONE`               | Optional  | Owner WhatsApp number with country code (default `8801926801880`). |
| `SUPABASE_DOCUMENTS_BUCKET`     | Optional  | Private storage bucket for order documents. Defaults to `customer-documents` (created by `frontend/supabase/schema.sql`). |

### Orders, documents and the admin panel

- Customers order from `/order` (the four highlighted services — CV,
  Bdjobs account update, LinkedIn profile update, National University
  apply — are featured on the homepage and in `/account`). Every order
  carries the customer's information, service-specific fields and
  optional documents (PDF/JPG/PNG, max 8 files, 5 MB each, 15 MB total).
- **With Supabase configured**, documents upload server-side to the
  private `customer-documents` bucket under `orders/<order-id>/…` and
  the admin panel links to them with short-lived signed URLs. Order
  details (reference, extra fields, document metadata) are stored on
  `service_requests` — re-run `frontend/supabase/schema.sql` once to add
  the new columns (the app falls back to legacy columns until then).
- **Without Supabase**, order information is still saved (local file in
  development) but files are NOT received on the server: the customer is
  told so and given a prefilled WhatsApp button to send the documents.
  Uploads are never faked.
- The admin panel (`/admin`, username/password login) shows only orders in three
  lists — Pending, In Processing (accepted), Completed. Accepting an
  order shows a ready Bengali confirm message with a one-tap WhatsApp
  send button. Automatic SMS/WhatsApp sending would need a WhatsApp
  Business / SMS provider account. Customers can see their status in
  `/account` (reference + mobile number lookup, `POST /api/orders/status`).
- Passwords/OTPs are never collected anywhere (Bdjobs/LinkedIn orders
  explicitly warn customers not to share them).

### Storage behaviour (important)

Service requests and the homepage trending banner are stored by
`frontend/src/lib/store.ts`:

- **Supabase configured** (`SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_URL` +
  `SUPABASE_SERVICE_ROLE_KEY`): requests go to the `service_requests`
  table and the banner to `site_settings`. This is the production setup.
- **Local development without Supabase:** a JSON file at
  `frontend/data/db.json` (git-ignored; contains customer names/phones —
  never commit it).
- **Vercel production without Supabase:** the filesystem is ephemeral, so
  booking submissions are rejected with an honest 500 error (and the
  admin panel shows a warning) instead of pretending to save data that
  would be lost. Set the Supabase variables to accept bookings.

### Activating Supabase

1. Create a project at supabase.com.
2. Dashboard → SQL Editor → paste the whole of
   `frontend/supabase/schema.sql` → Run. The script is re-runnable
   (safe to run again after edits; it does not delete data). It creates
   all tables, row-level-security policies, the profile-creation
   trigger, and the private `customer-documents` storage bucket.
3. Dashboard → Settings → API: copy the project URL and the
   `service_role` key into Vercel as `SUPABASE_URL` and
   `SUPABASE_SERVICE_ROLE_KEY` (and, if using browser auth, the URL +
   `anon` key as the `NEXT_PUBLIC_*` pair).
4. Redeploy. Submit a test booking and confirm it appears in `/admin`
   and in the Supabase `service_requests` table.

## Local development

```bash
cd frontend
cp .env.example .env.local   # fill in at least ADMIN_USERNAME + ADMIN_PASSWORD
npm install
npm run dev                  # http://localhost:3000
npm test                     # unit tests (node:test, no extra deps)
npm run lint
npm run build
```

## Optional Laravel backend

`backend/` is a Laravel app that is **not** needed for the website; the
Next.js API routes handle requests, the trending banner, and the AI
assistant. Only set it up if you specifically want the Laravel API. If
you do, copy `backend/.env.example` values into `backend/.env` — its
admin credentials are frontend-only — and see `backend/README.md`.

## Security notes

- Never store customer portal passwords or OTPs anywhere.
- `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`, and `GEMINI_API_KEY`
  are server-only secrets. Only `NEXT_PUBLIC_*` variables reach the
  browser.
- `service_requests` and `site_settings` have RLS enabled with no
  public policies: only the server (service role) can access them, so
  customer names/phone numbers are never publicly readable.

### Free WhatsApp notification on new order (CallMeBot)

Notun website order save holei owner-er WhatsApp-e sathe sathe message
pathanor free bebostha (CallMeBot personal-use API,
https://www.callmebot.com/blog/free-api-whatsapp-messages/):

1. CallMeBot bot number **+34 694 242 562** phone-er contacts-e save korun.
2. Oi number-e WhatsApp-e message pathan: `I allow callmebot to send me messages`
3. Bot reply-te ekta **APIKEY** dibe. Seta secret — code/chat-e na,
   Vercel env-e `CALLMEBOT_API_KEY` hishebe bosan (Production), tarpor redeploy.
4. Chaile `CALLMEBOT_PHONE`-e nijer number (country code soho) bosan;
   na bosale default owner number `8801926801880` use hobe.

Key na thakle notification hobe na, kintu order ager motoi save hobe.
Message-e sudhu service, customer naam, phone/WhatsApp, reference ar
admin link thake — document ba sensitive field jay na. Note: message-ti
CallMeBot third-party service hoye owner-er nijer WhatsApp-e jay.
