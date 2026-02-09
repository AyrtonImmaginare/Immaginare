-- Script para conectar y ejecutar el esquema completo en Supabase
-- Este script debe ejecutarse en la consola SQL de Supabase

-- PASO 1: Desactivar temporalmente RLS para crear el esquema base
ALTER TABLE auth.users DISABLE ROW LEVEL SECURITY;

-- PASO 2: Ejecutar el esquema completo
-- El esquema completo está en el archivo complete_schema.sql

-- NOTA: Para ejecutar esto correctamente:
-- 1. Ve a tu proyecto de Supabase: https://app.supabase.com/project/kbjhuhvivuxqtxnoxlbh
-- 2. Ve a "SQL Editor" en el menú lateral
-- 3. Copia y pega el contenido de complete_schema.sql
-- 4. Ejecuta todo el script

-- PASO 3: Verificar la conexión
-- Después de ejecutar el esquema, puedes verificar con:

-- Verificar tablas creadas
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Verificar políticas RLS
SELECT schemaname, tablename, policyname FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Verificar datos iniciales
SELECT COUNT(*) as total_companies FROM companies;
SELECT COUNT(*) as total_employees FROM employees;
SELECT COUNT(*) as total_users FROM user_profiles;

-- PASO 4: Activar RLS después de la creación
-- Las políticas RLS ya están definidas en el esquema completo