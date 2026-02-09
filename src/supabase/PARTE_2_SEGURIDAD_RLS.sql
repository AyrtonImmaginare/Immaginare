-- =========================================================
-- PARTE 2: POLÍTICAS DE SEGURIDAD (RLS) - CRÍTICO PARA MULTI-EMPRESA
-- =========================================================

-- 🚨 IMPORTANTE: Estas políticas aseguran que cada empresa solo vea sus datos
-- Ejecutar DESPUÉS de la Parte 1

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_company_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_shift_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE absence_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_housing_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE advances ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- =============================================
-- RLS POLICIES - SECURITY RULES
-- =============================================

-- User profiles policies
CREATE POLICY "Users can view their own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = id);

-- Super admin can see all
CREATE POLICY "Super admin can view all profiles" ON user_profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role = 'super_admin'
        )
    );

-- Company assignments policies
CREATE POLICY "Users can view their company assignments" ON user_company_assignments
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Company admins can manage company assignments" ON user_company_assignments
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = user_company_assignments.company_id 
            AND role IN ('admin', 'manager')
            AND is_active = true
        )
    );

-- Companies policies
CREATE POLICY "Users can view their assigned companies" ON companies
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = companies.id 
            AND is_active = true
        )
    );

CREATE POLICY "Company admins can update their companies" ON companies
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = companies.id 
            AND role IN ('admin', 'manager')
            AND is_active = true
        )
    );

-- Company configs policies
CREATE POLICY "Company configs visible to company users" ON company_configs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = company_configs.company_id 
            AND is_active = true
        )
    );

-- Employees policies
CREATE POLICY "Employees visible to company users" ON employees
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = employees.company_id 
            AND is_active = true
        )
    );

-- Employee documents policies
CREATE POLICY "Employee documents visible to company users" ON employee_documents
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM employees 
            WHERE employees.id = employee_documents.employee_id 
            AND EXISTS (
                SELECT 1 FROM user_company_assignments 
                WHERE user_company_assignments.user_id = auth.uid() 
                AND user_company_assignments.company_id = employees.company_id 
                AND user_company_assignments.is_active = true
            )
        )
    );

-- Attendance logs policies
CREATE POLICY "Attendance logs visible to company users" ON attendance_logs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = attendance_logs.company_id 
            AND is_active = true
        )
    );

-- Work shifts policies
CREATE POLICY "Work shifts visible to company users" ON work_shifts
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = work_shifts.company_id 
            AND is_active = true
        )
    );

-- Employee shift assignments policies
CREATE POLICY "Employee shift assignments visible to company users" ON employee_shift_assignments
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM employees 
            WHERE employees.id = employee_shift_assignments.employee_id 
            AND EXISTS (
                SELECT 1 FROM user_company_assignments 
                WHERE user_company_assignments.user_id = auth.uid() 
                AND user_company_assignments.company_id = employees.company_id 
                AND user_company_assignments.is_active = true
            )
        )
    );

-- Absence records policies
CREATE POLICY "Absence records visible to company users" ON absence_records
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = absence_records.company_id 
            AND is_active = true
        )
    );

-- Leave requests policies
CREATE POLICY "Leave requests visible to company users" ON leave_requests
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = leave_requests.company_id 
            AND is_active = true
        )
    );

-- Company housing locations policies
CREATE POLICY "Company housing locations visible to company users" ON company_housing_locations
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = company_housing_locations.company_id 
            AND is_active = true
        )
    );

-- Housing rooms policies
CREATE POLICY "Housing rooms visible to company users" ON housing_rooms
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM company_housing_locations 
            WHERE company_housing_locations.id = housing_rooms.housing_location_id 
            AND EXISTS (
                SELECT 1 FROM user_company_assignments 
                WHERE user_company_assignments.user_id = auth.uid() 
                AND user_company_assignments.company_id = company_housing_locations.company_id 
                AND user_company_assignments.is_active = true
            )
        )
    );

-- Housing assignments policies
CREATE POLICY "Housing assignments visible to company users" ON housing_assignments
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = housing_assignments.company_id 
            AND is_active = true
        )
    );

-- Payroll records policies
CREATE POLICY "Payroll records visible to company users" ON payroll_records
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = payroll_records.company_id 
            AND is_active = true
        )
    );

-- Payroll items policies
CREATE POLICY "Payroll items visible to company users" ON payroll_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM payroll_records 
            WHERE payroll_records.id = payroll_items.payroll_record_id 
            AND EXISTS (
                SELECT 1 FROM user_company_assignments 
                WHERE user_company_assignments.user_id = auth.uid() 
                AND user_company_assignments.company_id = payroll_records.company_id 
                AND user_company_assignments.is_active = true
            )
        )
    );

-- Advances policies
CREATE POLICY "Advances visible to company users" ON advances
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = advances.company_id 
            AND is_active = true
        )
    );

-- Incidents policies
CREATE POLICY "Incidents visible to company users" ON incidents
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = incidents.company_id 
            AND is_active = true
        )
    );

-- Incident comments policies
CREATE POLICY "Incident comments visible to company users" ON incident_comments
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM incidents 
            WHERE incidents.id = incident_comments.incident_id 
            AND EXISTS (
                SELECT 1 FROM user_company_assignments 
                WHERE user_company_assignments.user_id = auth.uid() 
                AND user_company_assignments.company_id = incidents.company_id 
                AND user_company_assignments.is_active = true
            )
        )
    );

-- Audit logs policies
CREATE POLICY "Audit logs visible to company users" ON audit_logs
    FOR ALL USING (
        audit_logs.company_id IS NULL OR 
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_id = auth.uid() 
            AND company_id = audit_logs.company_id 
            AND is_active = true
        )
    );

-- 🎯 VERIFICACIÓN DE PARTE 2
-- Ejecuta esto después de pegar la parte 2:
SELECT 'Parte 2 (Seguridad) completada ✅' as estado,
       COUNT(*) as total_politicas,
       'Políticas RLS activadas para aislar datos por empresa' as detalle
FROM pg_policies 
WHERE schemaname = 'public';

-- RESULTADO: Debe mostrar 20+ políticas creadas
-- Si ves el mensaje, ¡PARTE 2 LISTA! Continúa con Parte 3...