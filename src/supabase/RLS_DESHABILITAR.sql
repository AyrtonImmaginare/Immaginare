-- =========================================================
-- FIX RLS PARA ADMIN SIN COMPANY_ID (VERSIÓN ULTRA-MÍNIMA - SIN RLS)
-- =========================================================
-- Esta versión deshabilita completamente RLS para desarrollo
-- Solo usar en desarrollo, NUNCA en producción

-- Deshabilitar RLS en todas las tablas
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

-- Mensaje final
SELECT '🎉 RLS COMPLETAMENTE DESHABILITADO - ACCESO TOTAL PARA DESARROLLO' as mensaje_final;