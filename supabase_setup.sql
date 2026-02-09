-- Agregar columna 'video_path' a la tabla 'attendance_logs' para guardar la referencia al video de seguridad
-- Esta columna almacenará la ruta relativa dentro del bucket 'attendance_videos'
alter table attendance_logs
add column if not exists video_path text;

-- CORRECCIÓN: Se eliminó el comando 'alter table' que causaba el error de permisos.
-- El almacenamiento de Supabase (storage) ya tiene RLS habilitado por defecto.

-- 1. Crear el bucket 'attendance_videos' si no existe
insert into storage.buckets (id, name, public)
values ('attendance_videos', 'attendance_videos', false)
on conflict (id) do nothing;

-- 2. Crear políticas de seguridad
-- Usamos un bloque DO para borrar políticas anteriores si existen y evitar errores al re-ejecutar.

do $$
begin
    -- Borrar políticas previas para evitar conflictos
    if exists ( select 1 from pg_policies where policyname = 'Permitir subir videos de asistencia' ) then
        drop policy "Permitir subir videos de asistencia" on storage.objects;
    end if;
    if exists ( select 1 from pg_policies where policyname = 'Permitir ver videos a usuarios autenticados' ) then
        drop policy "Permitir ver videos a usuarios autenticados" on storage.objects;
    end if;
    if exists ( select 1 from pg_policies where policyname = 'Permitir borrar videos a usuarios autenticados' ) then
        drop policy "Permitir borrar videos a usuarios autenticados" on storage.objects;
    end if;
end $$;

-- Política de SUBIDA (INSERT): Permitir a cualquier usuario (incluso anónimos si es necesario para kiosco)
create policy "Permitir subir videos de asistencia"
on storage.objects for insert
with check ( bucket_id = 'attendance_videos' );

-- Política de LECTURA (SELECT): Solo usuarios autenticados pueden ver los videos
create policy "Permitir ver videos a usuarios autenticados"
on storage.objects for select
using ( bucket_id = 'attendance_videos' and auth.role() = 'authenticated' );

-- Política de BORRADO (DELETE): Solo usuarios autenticados
create policy "Permitir borrar videos a usuarios autenticados"
on storage.objects for delete
using ( bucket_id = 'attendance_videos' and auth.role() = 'authenticated' );
