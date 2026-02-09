-- Create Incident System Tables

create type incident_priority as enum ('low', 'medium', 'high');
create type incident_status as enum ('open', 'in_progress', 'resolved');
create type incident_type as enum ('company', 'apartment', 'worker', 'system');

create table if not exists public.incidents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  type incident_type not null,
  priority incident_priority not null default 'medium',
  status incident_status not null default 'open',
  company_id text references public.companies(id) on delete cascade,
  housing_id uuid references public.company_housing_locations(id) on delete set null,
  employee_id text references public.employees(id) on delete set null,
  assigned_to uuid, -- references auth.users(id) but usually we can't FK to auth.users easily in all setups, keeping as uuid
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create Housing Details Tables (Enhancing existing housing)

alter table public.company_housing_locations add column if not exists total_capacity int default 0;
alter table public.company_housing_locations add column if not exists map_link text;
alter table public.company_housing_locations add column if not exists status text default 'available'; -- available, full, maintenance

create table if not exists public.housing_rooms (
  id uuid primary key default gen_random_uuid(),
  housing_id uuid not null references public.company_housing_locations(id) on delete cascade,
  room_number text not null,
  capacity int not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.housing_assignments (
  id uuid primary key default gen_random_uuid(),
  housing_id uuid not null references public.company_housing_locations(id) on delete cascade,
  room_id uuid references public.housing_rooms(id) on delete set null,
  employee_id text not null references public.employees(id) on delete cascade,
  start_date date not null default current_date,
  end_date date,
  created_at timestamptz not null default now()
);

-- RLS Policies

alter table public.incidents enable row level security;
alter table public.housing_rooms enable row level security;
alter table public.housing_assignments enable row level security;

-- Incidents Policies
create policy "incidents_select" on public.incidents
  for select using (public.is_super_admin() or company_id = public.current_company_id());

create policy "incidents_write" on public.incidents
  for all using (public.is_super_admin() or company_id = public.current_company_id());

-- Housing Policies (Update existing if needed, add new)
create policy "housing_rooms_select" on public.housing_rooms
  for select using (public.is_super_admin() or exists (select 1 from public.company_housing_locations where id = housing_rooms.housing_id and company_id = public.current_company_id()));

create policy "housing_rooms_write" on public.housing_rooms
  for all using (public.is_super_admin());

create policy "housing_assignments_select" on public.housing_assignments
  for select using (public.is_super_admin() or exists (select 1 from public.company_housing_locations where id = housing_assignments.housing_id and company_id = public.current_company_id()));

create policy "housing_assignments_write" on public.housing_assignments
  for all using (public.is_super_admin());
