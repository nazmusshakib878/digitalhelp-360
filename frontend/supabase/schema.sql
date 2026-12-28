-- Digital Help 360: Supabase Schema + Row Level Security (RLS)
-- Note: Never store portal passwords or OTPs in any table.
--
-- How to run: Supabase Dashboard -> SQL Editor -> paste this whole file -> Run.
-- The file is written to be re-runnable: tables/columns use IF NOT EXISTS,
-- every policy is dropped (IF EXISTS) before it is created, and constraints
-- added to pre-existing tables are guarded. Re-running it after an edit is
-- the intended way to apply changes; it does not delete data.
-- One exception: creating the unique index on payments.trx_id will fail if
-- duplicate TrxIDs already exist — resolve the duplicates, then re-run.

create extension if not exists "uuid-ossp";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer', 'staff', 'super_admin')),
  two_fa_enabled boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists full_name text not null default '';
alter table public.profiles add column if not exists phone text not null default '';
alter table public.profiles add column if not exists role text not null default 'customer';
alter table public.profiles add column if not exists two_fa_enabled boolean not null default false;

alter table public.profiles enable row level security;

-- SECURITY DEFINER helpers pin an empty search_path and fully qualify every
-- name, so a caller-controlled search_path cannot shadow public.profiles.
create or replace function public.is_admin_or_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('staff', 'super_admin')
  );
$$;

-- Auto-create a profile row when a user signs up (auth.users insert).
-- full_name / phone are read from the sign-up metadata if provided.
-- Role is always 'customer' here; promote staff manually in the dashboard.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Block self-promotion: only staff/super_admin (or the service role /
-- dashboard, where auth.uid() is null) may change a profile's role.
-- This replaces a self-referencing subquery in the UPDATE policy, which
-- Postgres rejects as infinite RLS recursion.
create or replace function public.prevent_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not public.is_admin_or_staff() then
    raise exception 'Only staff or super_admin can change a profile role';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_change on public.profiles;
create trigger profiles_prevent_role_change
  before update on public.profiles
  for each row execute function public.prevent_profile_role_change();

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
  for select using ((select auth.uid()) = id or public.is_admin_or_staff());

-- Fallback for accounts created before the trigger existed. A user may
-- only create their own row, and only as a customer.
drop policy if exists "Users can create own profile" on public.profiles;
create policy "Users can create own profile" on public.profiles
  for insert with check ((select auth.uid()) = id and role = 'customer');

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update
  using ((select auth.uid()) = id or public.is_admin_or_staff())
  with check ((select auth.uid()) = id or public.is_admin_or_staff());

-- 2. Services (all 14 homepage services)
create table if not exists public.services (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  title_bn text not null,
  title_en text not null,
  desc_bn text not null,
  desc_en text not null,
  fee_bdt integer not null default 0,
  required_docs jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.services add column if not exists required_docs jsonb not null default '[]'::jsonb;
alter table public.services add column if not exists is_active boolean not null default true;

alter table public.services enable row level security;
drop policy if exists "Anyone can read active services" on public.services;
create policy "Anyone can read active services" on public.services
  for select using (is_active = true or public.is_admin_or_staff());
drop policy if exists "Admins manage services" on public.services;
create policy "Admins manage services" on public.services
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

-- 3. Opportunities (Jobs, Bank Jobs, Admissions, Scholarships)
create table if not exists public.opportunities (
  id uuid primary key default uuid_generate_v4(),
  type text not null check (type in ('job', 'bank_job', 'xi_hsc', 'nu', 'public_uni', 'private_uni', 'scholarship')),
  title_bn text not null,
  title_en text not null,
  organization text not null,
  location text not null default 'ঢাকা',
  qualification text not null default '',
  deadline timestamptz,
  circular_pdf_url text,
  official_url text,
  is_featured boolean not null default false,
  status text not null default 'active' check (status in ('active', 'expired')),
  created_at timestamptz not null default now()
);
alter table public.opportunities add column if not exists is_featured boolean not null default false;
alter table public.opportunities add column if not exists status text not null default 'active';

alter table public.opportunities enable row level security;
drop policy if exists "Anyone can read opportunities" on public.opportunities;
create policy "Anyone can read opportunities" on public.opportunities
  for select using (true);
drop policy if exists "Admins manage opportunities" on public.opportunities;
create policy "Admins manage opportunities" on public.opportunities
  for all using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

-- 4. Applications
-- Status taxonomy: see frontend/src/lib/status.ts for how these map to the
-- coarser service-request statuses (pending/in_progress/completed).
create table if not exists public.applications (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  opportunity_id uuid references public.opportunities(id) on delete set null,
  service_title text not null,
  status text not null default 'new' check (status in ('new', 'documents_needed', 'processing', 'submitted', 'completed', 'cancelled')),
  assigned_staff_id uuid references public.profiles(id) on delete set null,
  staff_notes text not null default '',
  created_at timestamptz not null default now()
);
alter table public.applications add column if not exists assigned_staff_id uuid;
alter table public.applications add column if not exists staff_notes text not null default '';

alter table public.applications enable row level security;
drop policy if exists "Customers see only own applications" on public.applications;
create policy "Customers see only own applications" on public.applications
  for select using ((select auth.uid()) = customer_id or public.is_admin_or_staff());
drop policy if exists "Customers create own applications" on public.applications;
create policy "Customers create own applications" on public.applications
  for insert with check ((select auth.uid()) = customer_id);
drop policy if exists "Admins update applications" on public.applications;
create policy "Admins update applications" on public.applications
  for update using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

-- 5. Customer Documents (Private storage paths, signed URLs only)
create table if not exists public.customer_documents (
  id uuid primary key default uuid_generate_v4(),
  application_id uuid not null references public.applications(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  doc_type text not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

alter table public.customer_documents enable row level security;
drop policy if exists "Customers see only own documents" on public.customer_documents;
create policy "Customers see only own documents" on public.customer_documents
  for select using ((select auth.uid()) = customer_id or public.is_admin_or_staff());
drop policy if exists "Customers upload own documents" on public.customer_documents;
create policy "Customers upload own documents" on public.customer_documents
  for insert with check ((select auth.uid()) = customer_id);
drop policy if exists "Customers delete own documents" on public.customer_documents;
create policy "Customers delete own documents" on public.customer_documents
  for delete using ((select auth.uid()) = customer_id or public.is_admin_or_staff());

-- 5b. Private storage bucket for customer documents.
-- Path convention: <customer_id>/<filename> — the first folder must be the
-- owner's auth user id. Files are served via signed URLs only.
insert into storage.buckets (id, name, public)
values ('customer-documents', 'customer-documents', false)
on conflict (id) do update set public = false;

drop policy if exists "Customers read own document files" on storage.objects;
create policy "Customers read own document files" on storage.objects
  for select using (
    bucket_id = 'customer-documents'
    and ((storage.foldername(name))[1] = (select auth.uid())::text
         or public.is_admin_or_staff())
  );

drop policy if exists "Customers upload own document files" on storage.objects;
create policy "Customers upload own document files" on storage.objects
  for insert with check (
    bucket_id = 'customer-documents'
    and ((storage.foldername(name))[1] = (select auth.uid())::text
         or public.is_admin_or_staff())
  );

drop policy if exists "Customers update own document files" on storage.objects;
create policy "Customers update own document files" on storage.objects
  for update
  using (
    bucket_id = 'customer-documents'
    and ((storage.foldername(name))[1] = (select auth.uid())::text
         or public.is_admin_or_staff())
  )
  with check (
    bucket_id = 'customer-documents'
    and ((storage.foldername(name))[1] = (select auth.uid())::text
         or public.is_admin_or_staff())
  );

drop policy if exists "Customers delete own document files" on storage.objects;
create policy "Customers delete own document files" on storage.objects
  for delete using (
    bucket_id = 'customer-documents'
    and ((storage.foldername(name))[1] = (select auth.uid())::text
         or public.is_admin_or_staff())
  );

-- 6. Payments (Manual bKash / Nagad verification)
create table if not exists public.payments (
  id uuid primary key default uuid_generate_v4(),
  application_id uuid not null references public.applications(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  method text not null check (method in ('bkash', 'nagad')),
  trx_id text not null,
  amount_bdt integer not null check (amount_bdt > 0),
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  receipt_url text,
  verified_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.payments add column if not exists receipt_url text;
alter table public.payments add column if not exists verified_by uuid;

-- A TrxID must never be reusable for a second payment. A unique index
-- (rather than a table constraint) keeps this re-runnable; it fails if
-- duplicate TrxIDs already exist — clean those up and re-run.
create unique index if not exists payments_trx_id_unique_idx
  on public.payments (trx_id);

-- amount_bdt > 0 for tables created before the check existed above.
do $$
begin
  alter table public.payments
    add constraint payments_amount_bdt_positive check (amount_bdt > 0);
exception
  when duplicate_object then null;
end $$;

alter table public.payments enable row level security;
drop policy if exists "Customers see only own payments" on public.payments;
create policy "Customers see only own payments" on public.payments
  for select using ((select auth.uid()) = customer_id or public.is_admin_or_staff());
drop policy if exists "Customers submit own payments" on public.payments;
create policy "Customers submit own payments" on public.payments
  for insert with check ((select auth.uid()) = customer_id);
drop policy if exists "Admins verify payments" on public.payments;
create policy "Admins verify payments" on public.payments
  for update using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

-- 7. Support Tickets
create table if not exists public.support_tickets (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.support_tickets enable row level security;
drop policy if exists "Customers see only own tickets" on public.support_tickets;
create policy "Customers see only own tickets" on public.support_tickets
  for select using ((select auth.uid()) = customer_id or public.is_admin_or_staff());
drop policy if exists "Customers create own tickets" on public.support_tickets;
create policy "Customers create own tickets" on public.support_tickets
  for insert with check ((select auth.uid()) = customer_id);
drop policy if exists "Admins update tickets" on public.support_tickets;
create policy "Admins update tickets" on public.support_tickets
  for update using (public.is_admin_or_staff()) with check (public.is_admin_or_staff());

-- 8. Activity Logs (Admin/Staff audit trail)
create table if not exists public.activity_logs (
  id uuid primary key default uuid_generate_v4(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.activity_logs enable row level security;
drop policy if exists "Only admins read activity logs" on public.activity_logs;
create policy "Only admins read activity logs" on public.activity_logs
  for select using (public.is_admin_or_staff());
drop policy if exists "Admins insert activity logs" on public.activity_logs;
create policy "Admins insert activity logs" on public.activity_logs
  for insert with check (public.is_admin_or_staff());

-- 9. Service Requests (public booking form -> /api/requests)
-- Written/read ONLY by the Next.js server with the service-role key
-- (frontend/src/lib/store.ts). RLS is enabled with NO policies, so anon
-- and authenticated roles can neither read nor write; the service role
-- bypasses RLS. Customer names/phones must never be publicly readable.
-- Status values match frontend/src/lib/status.ts (REQUEST_STATUSES).
create table if not exists public.service_requests (
  id text primary key,
  name text not null check (char_length(name) between 2 and 100),
  phone text not null,
  service text not null check (char_length(service) between 1 and 200),
  note text not null default '' check (char_length(note) <= 1000),
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'in_processing', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- Order fields (phase 3): reference, contact extras, service-specific
-- information and document metadata. Document files themselves live in
-- the private 'customer-documents' storage bucket under
-- orders/<order-id>/<file>; `documents` holds name/size/type/uploaded/
-- storagePath metadata only. Re-running this file adds the columns.
alter table public.service_requests add column if not exists reference text;
alter table public.service_requests add column if not exists whatsapp text not null default '';
alter table public.service_requests add column if not exists email text not null default '';
alter table public.service_requests add column if not exists service_id text not null default '';
alter table public.service_requests add column if not exists deadline text not null default '';
alter table public.service_requests add column if not exists extra_fields jsonb not null default '{}'::jsonb;
alter table public.service_requests add column if not exists documents jsonb not null default '[]'::jsonb;
create unique index if not exists service_requests_reference_idx
  on public.service_requests (reference) where reference is not null;

-- Status values: pending -> in_processing (accepted) -> completed,
-- plus cancelled. Legacy 'in_progress' rows are migrated; the app also
-- maps the legacy value on read, so old rows keep working either way.
do $$
begin
  alter table public.service_requests
    drop constraint if exists service_requests_status_check;
  alter table public.service_requests
    add constraint service_requests_status_check
    check (status in ('pending', 'in_progress', 'in_processing', 'completed', 'cancelled'));
exception when others then
  raise notice 'service_requests status constraint update skipped: %', sqlerrm;
end $$;
update public.service_requests set status = 'in_processing' where status = 'in_progress';

create index if not exists service_requests_created_at_idx
  on public.service_requests (created_at desc);

alter table public.service_requests enable row level security;
-- Intentionally no policies: service-role access only.

-- 10. Site Settings (key/value; currently the homepage trending banner)
-- Same access model as service_requests: server-only via service role.
-- The banner lives under key 'trending_banner' as a JSON object with
-- badgeBn/badgeEn/seasonBn/seasonEn/titleBn/titleEn/subtitleBn/
-- subtitleEn/href string fields.
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
-- Intentionally no policies: service-role access only.

-- 11. Grants
-- RLS policies above decide row access; these grants decide table access
-- for PostgREST roles. (Supabase default privileges usually cover this,
-- but stating it keeps a fresh project working.)
grant select on public.services, public.opportunities to anon;
grant select, insert, update, delete on
  public.profiles, public.services, public.opportunities,
  public.applications, public.customer_documents, public.payments,
  public.support_tickets, public.activity_logs
  to authenticated;
grant all on all tables in schema public to service_role;

-- Server-only tables: no direct access for browser roles at all.
revoke all on public.service_requests, public.site_settings
  from anon, authenticated;
