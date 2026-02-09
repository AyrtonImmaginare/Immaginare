-- Agregar fecha de inicio a empleados y reforzar upsert de ausencias
-- Ejecutar este snippet en Supabase (SQL editor o CLI) en el schema 'public'

alter table public.employees
  add column if not exists start_date date;

-- La tabla absence_records ya tiene una restricción única (company_id, employee_id, date)
-- que permite el upsert usado por la app. Se asegura el índice por si no existiera.
create unique index if not exists absence_records_company_employee_date_idx
  on public.absence_records(company_id, employee_id, date);
