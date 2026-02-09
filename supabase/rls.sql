create extension if not exists "pgcrypto";

create table if not exists public.companies (
  id text primary key,
  name text not null,
  city text,
  currency text not null default 'PLN',
  address text,
  director_name text,
  director_phone text,
  notices_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.companies add column if not exists city text;

create table if not exists public.company_housing_locations (
  id uuid primary key default gen_random_uuid(),
  company_id text not null references public.companies(id) on delete cascade,
  name text not null,
  address text not null,
  created_at timestamptz not null default now(),
  unique(company_id, name)
);

create table if not exists public.company_configs (
  company_id text primary key references public.companies(id) on delete cascade,
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.employees (
  id text primary key,
  company_id text not null references public.companies(id) on delete cascade,
  number int not null,
  name text not null,
  position text not null,
  housing text,
  is_driver boolean not null default false,
  hourly_rate numeric(12,2),
  housing_deduction numeric(12,2),
  created_at timestamptz not null default now(),
  unique(company_id, number)
);

create table if not exists public.attendance_logs (
  id text primary key,
  company_id text not null references public.companies(id) on delete cascade,
  employee_id text not null references public.employees(id) on delete cascade,
  type text not null check (type in ('IN','OUT')),
  ts timestamptz not null,
  source text not null default 'qr',
  created_by uuid,
  created_at timestamptz not null default now()
);

create index if not exists attendance_logs_company_ts_idx
on public.attendance_logs(company_id, ts desc);

create table if not exists public.advances (
  id text primary key,
  company_id text not null references public.companies(id) on delete cascade,
  employee_id text not null references public.employees(id) on delete cascade,
  amount numeric(12,2) not null,
  ts timestamptz not null,
  note text,
  created_by uuid,
  created_at timestamptz not null default now()
);

create index if not exists advances_company_ts_idx
on public.advances(company_id, ts desc);

create table if not exists public.absence_records (
  id uuid primary key default gen_random_uuid(),
  company_id text not null references public.companies(id) on delete cascade,
  employee_id text not null references public.employees(id) on delete cascade,
  date date not null,
  status text not null check (status in ('aviso', 'no_aviso')),
  created_at timestamptz not null default now(),
  unique(company_id, employee_id, date)
);

create or replace function public.current_company_id()
returns text
language sql
stable
as $$
  select nullif(auth.jwt() -> 'user_metadata' ->> 'company_id', '')
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'super_admin')::boolean, false)
$$;

alter table public.companies enable row level security;
alter table public.company_housing_locations enable row level security;
alter table public.company_configs enable row level security;
alter table public.employees enable row level security;
alter table public.attendance_logs enable row level security;
alter table public.advances enable row level security;
alter table public.absence_records enable row level security;

drop policy if exists "companies_select" on public.companies;
drop policy if exists "companies_write" on public.companies;
drop policy if exists "housing_select" on public.company_housing_locations;
drop policy if exists "housing_write" on public.company_housing_locations;
drop policy if exists "configs_select" on public.company_configs;
drop policy if exists "configs_write" on public.company_configs;
drop policy if exists "employees_select" on public.employees;
drop policy if exists "employees_write" on public.employees;
drop policy if exists "attendance_select" on public.attendance_logs;
drop policy if exists "attendance_write" on public.attendance_logs;
drop policy if exists "advances_select" on public.advances;
drop policy if exists "advances_write" on public.advances;
drop policy if exists "absences_select" on public.absence_records;
drop policy if exists "absences_write" on public.absence_records;

create policy "companies_select"
on public.companies
for select
using (id = public.current_company_id() or public.is_super_admin());

create policy "companies_write"
on public.companies
for all
using (public.is_super_admin())
with check (public.is_super_admin());

create policy "housing_select"
on public.company_housing_locations
for select
using (company_id = public.current_company_id() or public.is_super_admin());

create policy "housing_write"
on public.company_housing_locations
for all
using (company_id = public.current_company_id() or public.is_super_admin())
with check (company_id = public.current_company_id() or public.is_super_admin());

create policy "configs_select"
on public.company_configs
for select
using (company_id = public.current_company_id() or public.is_super_admin());

create policy "configs_write"
on public.company_configs
for all
using (company_id = public.current_company_id() or public.is_super_admin())
with check (company_id = public.current_company_id() or public.is_super_admin());

create policy "employees_select"
on public.employees
for select
using (company_id = public.current_company_id() or public.is_super_admin());

create policy "employees_write"
on public.employees
for all
using (company_id = public.current_company_id() or public.is_super_admin())
with check (company_id = public.current_company_id() or public.is_super_admin());

create policy "attendance_select"
on public.attendance_logs
for select
using (company_id = public.current_company_id() or public.is_super_admin());

create policy "attendance_write"
on public.attendance_logs
for all
using (company_id = public.current_company_id() or public.is_super_admin())
with check (company_id = public.current_company_id() or public.is_super_admin());

create policy "advances_select"
on public.advances
for select
using (company_id = public.current_company_id() or public.is_super_admin());

create policy "advances_write"
on public.advances
for all
using (company_id = public.current_company_id() or public.is_super_admin())
with check (company_id = public.current_company_id() or public.is_super_admin());

create policy "absences_select"
on public.absence_records
for select
using (company_id = public.current_company_id() or public.is_super_admin());

create policy "absences_write"
on public.absence_records
for all
using (company_id = public.current_company_id() or public.is_super_admin())
with check (company_id = public.current_company_id() or public.is_super_admin());
