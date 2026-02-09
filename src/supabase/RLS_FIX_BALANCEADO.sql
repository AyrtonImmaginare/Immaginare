-- =========================================================
-- FIX RLS PARA ADMIN SIN COMPANY_ID (VERSIÓN BALANCEADA)
-- =========================================================
-- Esta versión permite a usuarios autenticados acceder a datos
-- pero mantiene algo de seguridad

-- 1. Políticas para housing_locations (viviendas)
DROP POLICY IF EXISTS "housing_locations_access" ON housing_locations;
CREATE POLICY "housing_locations_access" ON housing_locations
    FOR ALL TO authenticated USING (
        -- Admin users can access all
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        ) OR
        -- Regular users can access their company's data
        EXISTS (
            SELECT 1 FROM user_company_assignments
            WHERE user_id::text = auth.uid()::text 
            AND company_id = housing_locations.company_id 
            AND is_active = true
        )
    );

-- 2. Políticas para housing_rooms (habitaciones)
DROP POLICY IF EXISTS "housing_rooms_access" ON housing_rooms;
CREATE POLICY "housing_rooms_access" ON housing_rooms
    FOR ALL TO authenticated USING (
        -- Admin users can access all
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        ) OR
        -- Regular users can access through housing location
        EXISTS (
            SELECT 1 FROM housing_locations
            WHERE housing_locations.id = housing_rooms.housing_id
            AND EXISTS (
                SELECT 1 FROM user_company_assignments
                WHERE user_id::text = auth.uid()::text 
                AND company_id = housing_locations.company_id 
                AND is_active = true
            )
        )
    );

-- 3. Políticas para room_occupants (ocupantes)
DROP POLICY IF EXISTS "room_occupants_access" ON room_occupants;
CREATE POLICY "room_occupants_access" ON room_occupants
    FOR ALL TO authenticated USING (
        -- Admin users can access all
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        ) OR
        -- Regular users can access through housing location
        EXISTS (
            SELECT 1 FROM housing_rooms
            WHERE housing_rooms.id = room_occupants.room_id
            AND EXISTS (
                SELECT 1 FROM housing_locations
                WHERE housing_locations.id = housing_rooms.housing_id
                AND EXISTS (
                    SELECT 1 FROM user_company_assignments
                    WHERE user_id::text = auth.uid()::text 
                    AND company_id = housing_locations.company_id 
                    AND is_active = true
                )
            )
        )
    );

-- 4. Políticas para companies (empresas)
DROP POLICY IF EXISTS "companies_access" ON companies;
CREATE POLICY "companies_access" ON companies
    FOR ALL TO authenticated USING (
        -- Admin users can access all
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        ) OR
        -- Regular users can access their assigned companies
        EXISTS (
            SELECT 1 FROM user_company_assignments
            WHERE user_id::text = auth.uid()::text 
            AND company_id = companies.id 
            AND is_active = true
        )
    );

-- 5. Políticas para employees (empleados)
DROP POLICY IF EXISTS "employees_access" ON employees;
CREATE POLICY "employees_access" ON employees
    FOR ALL TO authenticated USING (
        -- Admin users can access all
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        ) OR
        -- Regular users can access their company's employees
        EXISTS (
            SELECT 1 FROM user_company_assignments
            WHERE user_id::text = auth.uid()::text 
            AND company_id = employees.company_id 
            AND is_active = true
        )
    );

-- 6. Políticas para user_profiles (perfiles de usuario)
DROP POLICY IF EXISTS "user_profiles_access" ON user_profiles;
CREATE POLICY "user_profiles_access" ON user_profiles
    FOR ALL TO authenticated USING (
        -- Users can always see their own profile
        id::text = auth.uid()::text OR
        -- Admin users can see all profiles
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 7. Políticas para user_company_assignments (asignaciones de empresa)
DROP POLICY IF EXISTS "user_company_assignments_access" ON user_company_assignments;
CREATE POLICY "user_company_assignments_access" ON user_company_assignments
    FOR ALL TO authenticated USING (
        -- Users can see their own assignments
        user_id::text = auth.uid()::text OR
        -- Admin users can see all assignments
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        )
    );

-- 8. Políticas para incidents (incidentes)
DROP POLICY IF EXISTS "incidents_access" ON incidents;
CREATE POLICY "incidents_access" ON incidents
    FOR ALL TO authenticated USING (
        -- Admin users can access all
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        ) OR
        -- Regular users can access their company's incidents
        EXISTS (
            SELECT 1 FROM user_company_assignments
            WHERE user_id::text = auth.uid()::text 
            AND company_id = incidents.company_id 
            AND is_active = true
        )
    );

-- 9. Políticas para incident_comments (comentarios de incidentes)
DROP POLICY IF EXISTS "incident_comments_access" ON incident_comments;
CREATE POLICY "incident_comments_access" ON incident_comments
    FOR ALL TO authenticated USING (
        -- Admin users can access all
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        ) OR
        -- Regular users can access through incident
        EXISTS (
            SELECT 1 FROM incidents
            WHERE incidents.id = incident_comments.incident_id
            AND EXISTS (
                SELECT 1 FROM user_company_assignments
                WHERE user_id::text = auth.uid()::text 
                AND company_id = incidents.company_id 
                AND is_active = true
            )
        )
    );

-- 10. Políticas para attendance_logs (registros de asistencia)
DROP POLICY IF EXISTS "attendance_logs_access" ON attendance_logs;
CREATE POLICY "attendance_logs_access" ON attendance_logs
    FOR ALL TO authenticated USING (
        -- Admin users can access all
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        ) OR
        -- Regular users can access their company's attendance logs
        EXISTS (
            SELECT 1 FROM user_company_assignments
            WHERE user_id::text = auth.uid()::text 
            AND company_id = attendance_logs.company_id 
            AND is_active = true
        )
    );

-- 11. Políticas para absence_records (registros de ausencia)
DROP POLICY IF EXISTS "absence_records_access" ON absence_records;
CREATE POLICY "absence_records_access" ON absence_records
    FOR ALL TO authenticated USING (
        -- Admin users can access all
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        ) OR
        -- Regular users can access their company's absence records
        EXISTS (
            SELECT 1 FROM user_company_assignments
            WHERE user_id::text = auth.uid()::text 
            AND company_id = absence_records.company_id 
            AND is_active = true
        )
    );

-- 12. Políticas para advances (adelantos)
DROP POLICY IF EXISTS "advances_access" ON advances;
CREATE POLICY "advances_access" ON advances
    FOR ALL TO authenticated USING (
        -- Admin users can access all
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        ) OR
        -- Regular users can access their company's advances
        EXISTS (
            SELECT 1 FROM user_company_assignments
            WHERE user_id::text = auth.uid()::text 
            AND company_id = advances.company_id 
            AND is_active = true
        )
    );

-- 13. Políticas para agency_projects (proyectos de agencia)
DROP POLICY IF EXISTS "agency_projects_access" ON agency_projects;
CREATE POLICY "agency_projects_access" ON agency_projects
    FOR ALL TO authenticated USING (
        -- Admin users can access all
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id::text = auth.uid()::text AND role IN ('super_admin','admin','company_admin')
        ) OR
        -- Regular users can access their company's projects
        EXISTS (
            SELECT 1 FROM user_company_assignments
            WHERE user_id::text = auth.uid()::text 
            AND company_id = agency_projects.company_id 
            AND is_active = true
        )
    );

-- Mensaje final
SELECT '🎉 POLÍTICAS RLS BALANCEADAS APLICADAS - ADMIN PUEDE ACCEDER A TODO' as mensaje_final;