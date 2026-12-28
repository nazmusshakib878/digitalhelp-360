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
| `TELEGRAM_BOT_TOKEN`            | Optional  | **Secret.** Free Telegram bot token: new website order ele owner-er Telegram-e sathe sathe notification jabe. Setup niche dekhen. |
| `TELEGRAM_CHAT_ID`              | Optional  | Owner Telegram chat id (bot-ke message diye getUpdates theke nin). |
| `WHATABOT_API_KEY`              | Optional  | **Secret.** Whatabot key: new website order ele owner-er WhatsApp-e notification jabe. Setup niche dekhen. |
| `WHATABOT_PHONE`                | Optional  | Owner WhatsApp number with country code (default `8801926801880`). |
| `PINGWA_API_KEY`                | Optional  | **Secret.** Pingwa key (free 30 msgs/month, official Meta Cloud API): new website order ele owner-er WhatsApp-e notification jabe. Setup niche dekhen. |
| `CALLMEBOT_API_KEY`             | Optional  | **Secret.** Free CallMeBot key: new website order ele owner-er WhatsApp-e notification jabe. Setup niche dekhen. |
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

### Free instant notification on new order (Telegram / WhatsApp)

Notun website order save holei owner-ke sathe sathe message pathanor
bebostha. Jekono ekta ba sob provider set kora jabe; prottekta alada
vabe try hobe, ekta fail holeo order save hobe. Sob key/token secret —
code/chat-e na, sudhu Vercel env-e (Production) bosiye redeploy korun.
Message-e sudhu service, customer naam, phone/WhatsApp, reference ar
admin link thake — document ba sensitive field jay na. Admin page-e
dekhabe kon channel chalu ache.

**1. Telegram (free, sobcheye reliable — age eta korun)**

1. Telegram-e **@BotFather**-ke `/newbot` diye bot banan, bot token nin.
2. Nijer bot-ke ekta message pathan (Start chap din).
3. Browser-e `https://api.telegram.org/bot<TOKEN>/getUpdates` khule
   `chat.id` number-ta nin.
4. Vercel env-e `TELEGRAM_BOT_TOKEN` ar `TELEGRAM_CHAT_ID` bosan,
   redeploy korun.

**2. Whatabot WhatsApp**

1. Whatabot number **+54 9 11 3270-4925** contacts-e save korun
   (official: https://whatabot.io/get-started/).
2. Oi number-e WhatsApp-e pathan: `I allow whatabot to send me messages`
3. Bot reply-te API key dibe. Vercel env-e `WHATABOT_API_KEY` bosan
   (chaile `WHATABOT_PHONE`-e nijer number, na hole default
   `8801926801880`), redeploy korun.
4. Note: Whatabot-e message pack/subscription thakte pare — bot-ke
   `Remaining messages` likhe baki message check kore nin.

**3. CallMeBot WhatsApp (bot full thakle koyekdin por abar try)**

1. CallMeBot bot number **+34 694 242 562** contacts-e save korun.
2. WhatsApp-e pathan: `I allow callmebot to send me messages`
3. Bot APIKEY dile Vercel env-e `CALLMEBOT_API_KEY` bosan, redeploy.
   Bot "full" bolle notun bot number-er jonno koyekdin por
   https://www.callmebot.com/blog/free-api-whatsapp-messages/ check korun.

Key na thakle notification hobe na, kintu order ager motoi save hobe.
WhatsApp message third-party service (Whatabot/CallMeBot) hoye owner-er
nijer WhatsApp-e jay; Telegram message Telegram Bot API diye jay.

### Pingwa WhatsApp notification (free 30 msgs/month)

1. WhatsApp-e **+48 697 317 731** number-e message pathan: `join compare-callmebot`
2. Bot reply-te API key dibe (key chat-e kauke pathaben na).
3. Vercel Production env-e `PINGWA_API_KEY` bosan, redeploy.
4. Free tier-e mashe 30 ta notification; er beshi order hole baki gula admin-ei dekhte hobe.

