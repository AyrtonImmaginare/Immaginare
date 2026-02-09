-- INSTRUCCIONES PARA SUBIR EL ESQUEMA A SUPABASE
-- =================================================

-- PASO 1: Acceder a Supabase
-- 1. Ve a: https://app.supabase.com/project/kbjhuhvivuxqtxnoxlbh
-- 2. Inicia sesión con tu cuenta
-- 3. En el menú lateral, haz clic en "SQL Editor"

-- PASO 2: Ejecutar el esquema completo
-- 1. Abre el archivo: src/supabase/complete_schema.sql
-- 2. Selecciona TODO el contenido (Ctrl+A)
-- 3. Copia el contenido (Ctrl+C)
-- 4. Pégalo en el editor SQL de Supabase (Ctrl+V)
-- 5. Haz clic en "RUN" o presiona Ctrl+Enter

-- PASO 3: Verificar la instalación
-- Después de ejecutar, copia y pega estas consultas para verificar:

-- Verificar tablas creadas
SELECT table_name, table_type 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Verificar políticas RLS
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Verificar datos iniciales
SELECT 'Total compañías' as tipo, COUNT(*) as total FROM companies
UNION ALL
SELECT 'Total usuarios', COUNT(*) FROM user_profiles
UNION ALL
SELECT 'Total empleados', COUNT(*) FROM employees
UNION ALL
SELECT 'Total viviendas', COUNT(*) FROM company_housing_locations;

-- PASO 4: Si hay errores comunes
-- Error: "relation already exists" → Es normal, las tablas ya existían
-- Error: "permission denied" → Verifica que tienes permisos de admin
-- Error: "syntax error" → Revisa que copiaste TODO el archivo

-- PASO 5: Configuración adicional (opcional)
-- Si quieres datos de prueba para demostrar:

-- Insertar empresa de prueba
INSERT INTO companies (id, name, legal_name, city, address, currency, director_name, director_email, is_active) 
VALUES (
    'demo_company_001', 
    'Empresa Demo S.A.', 
    'Empresa Demo Sociedad Anónima', 
    'Madrid', 
    'Calle Demo 123', 
    'EUR', 
    'Juan Pérez', 
    'juan@empresademo.com', 
    true
) ON CONFLICT (id) DO NOTHING;

-- Insertar usuario demo
INSERT INTO user_profiles (id, email, full_name, role, is_active) 
VALUES (
    gen_random_uuid(), 
    'demo@empresa.com', 
    'Usuario Demo', 
    'company_admin', 
    true
) ON CONFLICT (email) DO NOTHING;

-- Asignar usuario a empresa
INSERT INTO user_company_assignments (user_id, company_id, role, is_active) 
VALUES (
    (SELECT id FROM user_profiles WHERE email = 'demo@empresa.com'), 
    'demo_company_001', 
    'admin', 
    true
) ON CONFLICT DO NOTHING;

-- PASO 6: Probar el sistema
-- 1. Ve a tu aplicación: http://localhost:3000
-- 2. Inicia sesión con: demo@empresa.com
-- 3. ¡Todo debería funcionar!

-- NOTA IMPORTANTE:
-- Si el archivo complete_schema.sql es muy grande, puedes ejecutarlo por partes:
-- 1. Primero las tablas (hasta -- ROW LEVEL SECURITY)
-- 2. Luego las políticas RLS
-- 3. Finalmente los triggers y datos iniciales

-- ¡ÉXITO! 🎉 Tu sistema está listo para la presentación a los jefes