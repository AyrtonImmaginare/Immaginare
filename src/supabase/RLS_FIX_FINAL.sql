-- =========================================================
-- FIX RLS PARA ADMIN SIN COMPANY_ID (VERSIÓN FINAL - FIX COMPLETO)
-- =========================================================
-- Esta versión corrige todos los problemas de RLS para admin

-- PRIMERO: Limpiar todas las políticas existentes que puedan estar causando conflictos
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

-- SEGUNDO: Crear políticas que permitan acceso completo a admin users
-- Las políticas se aplican en OR con las existentes, no las reemplazan

-- 1. Políticas para housing_locations (viviendas)
CREATE POLICY "housing_locations_admin_access" ON housing_locations
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 2. Políticas para housing_rooms (habitaciones)
CREATE POLICY "housing_rooms_admin_access" ON housing_rooms
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 3. Políticas para room_occupants (ocupantes)
CREATE POLICY "room_occupants_admin_access" ON room_occupants
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 4. Políticas para companies (empresas)
CREATE POLICY "companies_admin_access" ON companies
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 5. Políticas para employees (empleados)
CREATE POLICY "employees_admin_access" ON employees
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 6. Políticas para user_profiles (perfiles de usuario)
CREATE POLICY "user_profiles_admin_access" ON user_profiles
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 7. Políticas para user_company_assignments (asignaciones de empresa)
CREATE POLICY "user_company_assignments_admin_access" ON user_company_assignments
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 8. Políticas para incidents (incidentes)
CREATE POLICY "incidents_admin_access" ON incidents
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 9. Políticas para incident_comments (comentarios de incidentes)
CREATE POLICY "incident_comments_admin_access" ON incident_comments
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 10. Políticas para attendance_logs (registros de asistencia)
CREATE POLICY "attendance_logs_admin_access" ON attendance_logs
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 11. Políticas para absence_records (registros de ausencia)
CREATE POLICY "absence_records_admin_access" ON absence_records
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 12. Políticas para advances (adelantos)
CREATE POLICY "advances_admin_access" ON advances
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 13. Políticas para agency_projects (proyectos de agencia)
CREATE POLICY "agency_projects_admin_access" ON agency_projects
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- Mensaje final
SELECT '🎉 POLÍTICAS RLS PARA ADMIN CORREGIDAS - ACCESO COMPLETO PARA ADMIN USERS' as mensaje_final;