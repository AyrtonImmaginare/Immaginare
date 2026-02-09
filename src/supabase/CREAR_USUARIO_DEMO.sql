-- SCRIPT PARA CREAR USUARIO DEMO COMPLETO CON ACCESO A ADMIN
-- =========================================================
-- PASO 1: Crear usuario en auth.users (necesitas hacerlo desde la UI de Supabase o registro)

-- NOTA: Primero debes crear el usuario en Supabase Auth:
-- 1. Ve a: https://app.supabase.com/project/kbjhuhvivuxqtxnoxlbh
-- 2. Ve a: Authentication → Users → Add User
-- 3. Email: admin@demo.com
-- 4. Password: Demo123456!
-- 5. Desactiva "Confirm email" para pruebas
-- 6. Click "Create User"

-- PASO 2: Una vez creado el usuario, ejecuta esto para obtener su ID:
SELECT id, email FROM auth.users WHERE email = 'admin@demo.com';

-- PASO 3: Reemplaza el ID del usuario en el siguiente script y ejecútalo:

-- INSERTAR USUARIO EN PROFILES (usa el ID que obtuviste del paso 2)
INSERT INTO user_profiles (id, email, full_name, role, is_active) 
VALUES (
    'AQUI_VA_EL_ID_DEL_USUARIO', -- Reemplaza esto con el ID real
    'admin@demo.com', 
    'Administrador Demo', 
    'company_admin', 
    true
) ON CONFLICT (id) DO NOTHING;

-- ASIGNAR USUARIO A LA EMPRESA DEMO
INSERT INTO user_company_assignments (user_id, company_id, role, is_active) 
VALUES (
    'AQUI_VA_EL_ID_DEL_USUARIO', -- Reemplaza esto con el ID real
    'demo_company_001', 
    'admin', 
    true
) ON CONFLICT DO NOTHING;

-- ACTUALIZAR METADATOS DEL USUARIO (opcional)
-- Esto se puede hacer desde la aplicación después de login

-- VERIFICAR QUE TODO ESTÉ CORRECTO
SELECT 
    u.id, 
    u.email, 
    p.full_name, 
    p.role as profile_role,
    uca.company_id,
    uca.role as company_role
FROM auth.users u
JOIN user_profiles p ON u.id = p.id
JOIN user_company_assignments uca ON u.id = uca.user_id
WHERE u.email = 'admin@demo.com';