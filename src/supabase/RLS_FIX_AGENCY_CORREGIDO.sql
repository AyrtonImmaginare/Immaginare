-- =========================================================
-- FIX RLS PARA ADMIN SIN COMPANY_ID (CORREGIDO TIPOS)
-- =========================================================
-- 1. Políticas para housing_locations (viviendas)
--    Permitir a super_admin y admin sin company_id ver todas las viviendas

DROP POLICY IF EXISTS "housing_locations_admin_all" ON housing_locations;
CREATE POLICY "housing_locations_admin_all" ON housing_locations
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 2. Políticas para housing_rooms (habitaciones)
DROP POLICY IF EXISTS "housing_rooms_admin_all" ON housing_rooms;
CREATE POLICY "housing_rooms_admin_all" ON housing_rooms
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 3. Políticas para room_occupants (ocupantes)
DROP POLICY IF EXISTS "room_occupants_admin_all" ON room_occupants;
CREATE POLICY "room_occupants_admin_all" ON room_occupants
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 4. Políticas para companies (empresas)
DROP POLICY IF EXISTS "companies_admin_all" ON companies;
CREATE POLICY "companies_admin_all" ON companies
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 5. Políticas para employees (empleados)
DROP POLICY IF EXISTS "employees_admin_all" ON employees;
CREATE POLICY "employees_admin_all" ON employees
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 6. Políticas para user_profiles (perfiles de usuario)
DROP POLICY IF EXISTS "user_profiles_admin_all" ON user_profiles;
CREATE POLICY "user_profiles_admin_all" ON user_profiles
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 7. Políticas para user_company_assignments (asignaciones de empresa)
DROP POLICY IF EXISTS "user_company_assignments_admin_all" ON user_company_assignments;
CREATE POLICY "user_company_assignments_admin_all" ON user_company_assignments
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 8. Políticas para incidents (incidentes)
DROP POLICY IF EXISTS "incidents_admin_all" ON incidents;
CREATE POLICY "incidents_admin_all" ON incidents
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 9. Políticas para incident_comments (comentarios de incidentes)
DROP POLICY IF EXISTS "incident_comments_admin_all" ON incident_comments;
CREATE POLICY "incident_comments_admin_all" ON incident_comments
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 10. Políticas para attendance_logs (registros de asistencia)
DROP POLICY IF EXISTS "attendance_logs_admin_all" ON attendance_logs;
CREATE POLICY "attendance_logs_admin_all" ON attendance_logs
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 11. Políticas para absence_records (registros de ausencia)
DROP POLICY IF EXISTS "absence_records_admin_all" ON absence_records;
CREATE POLICY "absence_records_admin_all" ON absence_records
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 12. Políticas para advances (adelantos)
DROP POLICY IF EXISTS "advances_admin_all" ON advances;
CREATE POLICY "advances_admin_all" ON advances
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 13. Políticas para agency_projects (proyectos de agencia)
DROP POLICY IF EXISTS "agency_projects_admin_all" ON agency_projects;
CREATE POLICY "agency_projects_admin_all" ON agency_projects
    FOR ALL TO authenticated USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    ) WITH CHECK (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- Mensaje final
SELECT '🎉 POLÍTICAS RLS PARA ADMIN SIN COMPANY_ID APLICADAS (TIPOS CORREGIDOS)' as mensaje_final;