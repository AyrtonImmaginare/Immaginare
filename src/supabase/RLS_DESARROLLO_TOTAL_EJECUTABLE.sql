-- =========================================================
-- INSTRUCCIONES DE EJECUCIÓN PARA SUPABASE DASHBOARD
-- =========================================================
-- 1. Ve a tu dashboard de Supabase: https://app.supabase.com
-- 2. Selecciona tu proyecto
-- 3. Ve a "SQL Editor" en el menú lateral
-- 4. Copia y pega este script completo
-- 5. Haz clic en "RUN" para ejecutar
-- 6. Refresca tu aplicación para ver los cambios

-- =========================================================
-- FIX RLS PARA ADMIN SIN COMPANY_ID (VERSIÓN DESARROLLO - ACCESO TOTAL)
-- =========================================================
-- Esta versión permite acceso completo a todos los usuarios autenticados
-- Solo para desarrollo - NUNCA en producción

-- Deshabilitar RLS completamente en todas las tablas principales
ALTER TABLE housing_locations DISABLE ROW LEVEL SECURITY;
ALTER TABLE housing_rooms DISABLE ROW LEVEL SECURITY;
ALTER TABLE room_occupants DISABLE ROW LEVEL SECURITY;
ALTER TABLE companies DISABLE ROW LEVEL SECURITY;
ALTER TABLE employees DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_company_assignments DISABLE ROW LEVEL SECURITY;
ALTER TABLE incidents DISABLE ROW LEVEL SECURITY;
ALTER TABLE incident_comments DISABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE absence_records DISABLE ROW LEVEL SECURITY;
ALTER TABLE advances DISABLE ROW LEVEL SECURITY;
ALTER TABLE agency_projects DISABLE ROW LEVEL SECURITY;

-- Limpiar políticas existentes que puedan causar conflictos
DROP POLICY IF EXISTS "housing_locations_admin_all" ON housing_locations;
DROP POLICY IF EXISTS "housing_rooms_admin_all" ON housing_rooms;
DROP POLICY IF EXISTS "room_occupants_admin_all" ON room_occupants;
DROP POLICY IF EXISTS "companies_admin_all" ON companies;
DROP POLICY IF EXISTS "employees_admin_all" ON employees;
DROP POLICY IF EXISTS "user_profiles_admin_all" ON user_profiles;
DROP POLICY IF EXISTS "user_company_assignments_admin_all" ON user_company_assignments;
DROP POLICY IF EXISTS "incidents_admin_all" ON incidents;
DROP POLICY IF EXISTS "incident_comments_admin_all" ON incident_comments;
DROP POLICY IF EXISTS "attendance_logs_admin_all" ON attendance_logs;
DROP POLICY IF EXISTS "absence_records_admin_all" ON absence_records;
DROP POLICY IF EXISTS "advances_admin_all" ON advances;
DROP POLICY IF EXISTS "agency_projects_admin_all" ON agency_projects;

-- Crear políticas simples que permitan acceso total a usuarios autenticados
CREATE POLICY "housing_locations_all_access" ON housing_locations FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "housing_rooms_all_access" ON housing_rooms FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "room_occupants_all_access" ON room_occupants FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "companies_all_access" ON companies FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "employees_all_access" ON employees FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "user_profiles_all_access" ON user_profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "user_company_assignments_all_access" ON user_company_assignments FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "incidents_all_access" ON incidents FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "incident_comments_all_access" ON incident_comments FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "attendance_logs_all_access" ON attendance_logs FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "absence_records_all_access" ON absence_records FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "advances_all_access" ON advances FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "agency_projects_all_access" ON agency_projects FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Mensaje final
SELECT '🎉 RLS CONFIGURADO PARA DESARROLLO - ACCESO TOTAL PARA USUARIOS AUTENTICADOS' as mensaje_final;
SELECT '⚠️  ADVERTENCIA: Esta configuración es solo para desarrollo. En producción, implementa políticas más restrictivas.' as advertencia;