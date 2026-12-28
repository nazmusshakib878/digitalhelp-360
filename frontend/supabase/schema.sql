-- Digital Help 360: Supabase Schema + Row Level Security (RLS)
-- Note: Never store portal passwords or OTPs in any table.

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

alter table public.profiles enable row level security;

create or replace function public.is_admin_or_staff()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('staff', 'super_admin')
  );
$$;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin_or_staff());

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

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

alter table public.services enable row level security;
create policy "Anyone can read active services" on public.services
  for select using (is_active = true or public.is_admin_or_staff());
create policy "Admins manage services" on public.services
  for all using (public.is_admin_or_staff());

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

alter table public.opportunities enable row level security;
create policy "Anyone can read opportunities" on public.opportunities
  for select using (true);
create policy "Admins manage opportunities" on public.opportunities
  for all using (public.is_admin_or_staff());

-- 4. Applications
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

alter table public.applications enable row level security;
create policy "Customers see only own applications" on public.applications
  for select using (auth.uid() = customer_id or public.is_admin_or_staff());
create policy "Customers create own applications" on public.applications
  for insert with check (auth.uid() = customer_id);
create policy "Admins update applications" on public.applications
  for update using (public.is_admin_or_staff());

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
create policy "Customers see only own documents" on public.customer_documents
  for select using (auth.uid() = customer_id or public.is_admin_or_staff());
create policy "Customers upload own documents" on public.customer_documents
  for insert with check (auth.uid() = customer_id);

-- 6. Payments (Manual bKash / Nagad verification)
create table if not exists public.payments (
  id uuid primary key default uuid_generate_v4(),
  application_id uuid not null references public.applications(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  method text not null check (method in ('bkash', 'nagad')),
  trx_id text not null,
  amount_bdt integer not null,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  receipt_url text,
  verified_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.payments enable row level security;
create policy "Customers see only own payments" on public.payments
  for select using (auth.uid() = customer_id or public.is_admin_or_staff());
create policy "Customers submit own payments" on public.payments
  for insert with check (auth.uid() = customer_id);
create policy "Admins verify payments" on public.payments
  for update using (public.is_admin_or_staff());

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
create policy "Customers see only own tickets" on public.support_tickets
  for select using (auth.uid() = customer_id or public.is_admin_or_staff());
create policy "Customers create own tickets" on public.support_tickets
  for insert with check (auth.uid() = customer_id);
create policy "Admins update tickets" on public.support_tickets
  for update using (public.is_admin_or_staff());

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
create policy "Only admins read activity logs" on public.activity_logs
  for select using (public.is_admin_or_staff());
create policy "Admins insert activity logs" on public.activity_logs
  for insert with check (public.is_admin_or_staff());
