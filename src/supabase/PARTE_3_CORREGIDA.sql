-- =========================================================
-- PARTE 3 CORREGIDA: TRIGGERS Y DATOS INICIALES
-- =========================================================

-- 🚨 CORRECCIÓN: No insertamos en user_profiles directamente
-- Los usuarios deben crearse primero en auth.users mediante registro

-- =============================================
-- TRIGGERS FOR AUTOMATIC TIMESTAMPS
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers to all tables with updated_at
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_company_assignments_updated_at BEFORE UPDATE ON user_company_assignments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_company_configs_updated_at BEFORE UPDATE ON company_configs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_attendance_logs_updated_at BEFORE UPDATE ON attendance_logs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_work_shifts_updated_at BEFORE UPDATE ON work_shifts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employee_shift_assignments_updated_at BEFORE UPDATE ON employee_shift_assignments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_absence_records_updated_at BEFORE UPDATE ON absence_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leave_requests_updated_at BEFORE UPDATE ON leave_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_company_housing_locations_updated_at BEFORE UPDATE ON company_housing_locations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_housing_rooms_updated_at BEFORE UPDATE ON housing_rooms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_housing_assignments_updated_at BEFORE UPDATE ON housing_assignments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payroll_records_updated_at BEFORE UPDATE ON payroll_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payroll_items_updated_at BEFORE UPDATE ON payroll_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_advances_updated_at BEFORE UPDATE ON advances
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_incidents_updated_at BEFORE UPDATE ON incidents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_incident_comments_updated_at BEFORE UPDATE ON incident_comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- TRIGGERS FOR AUDIT LOGGING
-- =============================================

-- Function to log changes
CREATE OR REPLACE FUNCTION log_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs (user_id, company_id, action, resource_type, resource_id, old_values, new_values)
        VALUES (
            auth.uid(),
            COALESCE(NEW.company_id, OLD.company_id),
            'update',
            TG_TABLE_NAME,
            NEW.id,
            to_jsonb(OLD),
            to_jsonb(NEW)
        );
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (user_id, company_id, action, resource_type, resource_id, new_values)
        VALUES (
            auth.uid(),
            NEW.company_id,
            'create',
            TG_TABLE_NAME,
            NEW.id,
            to_jsonb(NEW)
        );
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs (user_id, company_id, action, resource_type, resource_id, old_values)
        VALUES (
            auth.uid(),
            OLD.company_id,
            'delete',
            TG_TABLE_NAME,
            OLD.id,
            to_jsonb(OLD)
        );
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Apply audit triggers to critical tables
CREATE TRIGGER audit_employees AFTER INSERT OR UPDATE OR DELETE ON employees
    FOR EACH ROW EXECUTE FUNCTION log_changes();

CREATE TRIGGER audit_attendance_logs AFTER INSERT OR UPDATE OR DELETE ON attendance_logs
    FOR EACH ROW EXECUTE FUNCTION log_changes();

CREATE TRIGGER audit_payroll_records AFTER INSERT OR UPDATE OR DELETE ON payroll_records
    FOR EACH ROW EXECUTE FUNCTION log_changes();

CREATE TRIGGER audit_advances AFTER INSERT OR UPDATE OR DELETE ON advances
    FOR EACH ROW EXECUTE FUNCTION log_changes();

CREATE TRIGGER audit_incidents AFTER INSERT OR UPDATE OR DELETE ON incidents
    FOR EACH ROW EXECUTE FUNCTION log_changes();

-- =============================================
-- TRIGGERS FOR HOUSING OCCUPANCY
-- =============================================

-- Function to update housing occupancy
CREATE OR REPLACE FUNCTION update_housing_occupancy()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Update room occupancy
        UPDATE housing_rooms 
        SET current_occupancy = current_occupancy + 1
        WHERE id = NEW.room_id;
        
        -- Update location occupancy
        UPDATE company_housing_locations 
        SET current_occupancy = current_occupancy + 1
        WHERE id = NEW.housing_location_id;
        
        RETURN NEW;
        
    ELSIF TG_OP = 'DELETE' THEN
        -- Update room occupancy
        UPDATE housing_rooms 
        SET current_occupancy = current_occupancy - 1
        WHERE id = OLD.room_id;
        
        -- Update location occupancy
        UPDATE company_housing_locations 
        SET current_occupancy = current_occupancy - 1
        WHERE id = OLD.housing_location_id;
        
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_housing_occupancy_trigger AFTER INSERT OR DELETE ON housing_assignments
    FOR EACH ROW EXECUTE FUNCTION update_housing_occupancy();

-- =============================================
-- TRIGGERS FOR ATTENDANCE VALIDATION
-- =============================================

-- Function to validate attendance sequence
CREATE OR REPLACE FUNCTION validate_attendance_sequence()
RETURNS TRIGGER AS $$
DECLARE
    last_log RECORD;
    is_valid BOOLEAN := true;
BEGIN
    -- Get the last attendance log for this employee
    SELECT * INTO last_log
    FROM attendance_logs 
    WHERE employee_id = NEW.employee_id 
    AND DATE(timestamp) = DATE(NEW.timestamp)
    ORDER BY timestamp DESC 
    LIMIT 1;
    
    -- Validate sequence
    IF last_log IS NOT NULL THEN
        IF last_log.type = 'IN' AND NEW.type = 'IN' THEN
            RAISE WARNING 'Invalid sequence: IN after IN for employee %', NEW.employee_id;
            is_valid := false;
        ELSIF last_log.type = 'OUT' AND NEW.type = 'OUT' THEN
            RAISE WARNING 'Invalid sequence: OUT after OUT for employee %', NEW.employee_id;
            is_valid := false;
        END IF;
    ELSE
        -- First log of the day must be IN
        IF NEW.type != 'IN' THEN
            RAISE WARNING 'First log of the day must be IN for employee %', NEW.employee_id;
            is_valid := false;
        END IF;
    END IF;
    
    IF is_valid THEN
        RETURN NEW;
    ELSE
        RETURN NULL;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validate_attendance_sequence_trigger BEFORE INSERT ON attendance_logs
    FOR EACH ROW EXECUTE FUNCTION validate_attendance_sequence();

-- =============================================
-- DATOS DEMO PARA PRESENTACIÓN (sin user_profiles)
-- =============================================

-- Insert default company
INSERT INTO companies (id, name, legal_name, city, address, currency, director_name, director_email, is_active) 
VALUES (
    'demo_company_001', 
    'Empresa Demo S.A.', 
    'Empresa Demo Sociedad Anónima', 
    'Madrid', 
    'Calle Demo 123, 28001 Madrid', 
    'EUR', 
    'Juan Pérez García', 
    'admin@empresademo.com', 
    true
) ON CONFLICT (id) DO NOTHING;

-- Insert company config
INSERT INTO company_configs (company_id, config, attendance_rules, payroll_settings, notification_settings) 
VALUES (
    'demo_company_001', 
    '{}', 
    '{
        "max_early_minutes": 15,
        "max_late_minutes": 15,
        "min_hours_per_day": 8,
        "overtime_threshold": 40,
        "break_duration_minutes": 30
    }', 
    '{
        "payment_frequency": "monthly",
        "overtime_rate": 1.5,
        "night_shift_rate": 1.25,
        "holiday_rate": 2.0
    }', 
    '{
        "absence_alerts": true,
        "late_arrival_alerts": true,
        "overtime_alerts": true
    }'
) ON CONFLICT (company_id) DO NOTHING;

-- Insert demo employees
INSERT INTO employees (id, company_id, employee_number, first_name, last_name, email, phone, position, hourly_rate, status, qr_code) 
VALUES 
    ('emp_demo_001', 'demo_company_001', 'EMP001', 'Carlos', 'Rodríguez', 'carlos@empresa.com', '+34600123456', 'Operario de Producción', 12.50, 'active', 'QR001'),
    ('emp_demo_002', 'demo_company_001', 'EMP002', 'María', 'González', 'maria@empresa.com', '+34600123457', 'Supervisora de Línea', 15.00, 'active', 'QR002'),
    ('emp_demo_003', 'demo_company_001', 'EMP003', 'Antonio', 'Fernández', 'antonio@empresa.com', '+34600123458', 'Mantenimiento', 14.00, 'active', 'QR003'),
    ('emp_demo_004', 'demo_company_001', 'EMP004', 'Laura', 'Martínez', 'laura@empresa.com', '+34600123459', 'Control de Calidad', 13.50, 'active', 'QR004'),
    ('emp_demo_005', 'demo_company_001', 'EMP005', 'Manuel', 'López', 'manuel@empresa.com', '+34600123460', 'Operario de Logística', 11.50, 'active', 'QR005')
ON CONFLICT (id) DO NOTHING;

-- Insert demo housing location
INSERT INTO company_housing_locations (id, company_id, name, address, city, capacity, current_occupancy, cost_per_person, status, type) 
VALUES (
    'housing_demo_001', 
    'demo_company_001', 
    'Residencia Central', 
    'Calle Residencia 45, 28002 Madrid', 
    'Madrid', 
    20, 
    0, 
    15.00, 
    'active', 
    'shared'
) ON CONFLICT (id) DO NOTHING;

-- Insert demo housing rooms
INSERT INTO housing_rooms (id, housing_location_id, room_number, type, capacity, current_occupancy, monthly_cost, status) 
VALUES 
    ('room_demo_001', 'housing_demo_001', '101', 'shared', 4, 0, 200.00, 'available'),
    ('room_demo_002', 'housing_demo_001', '102', 'shared', 4, 0, 200.00, 'available'),
    ('room_demo_003', 'housing_demo_001', '103', 'double', 2, 0, 150.00, 'available'),
    ('room_demo_004', 'housing_demo_001', '104', 'double', 2, 0, 150.00, 'available'),
    ('room_demo_005', 'housing_demo_001', '105', 'single', 1, 0, 100.00, 'available')
ON CONFLICT (id) DO NOTHING;

-- Insert demo incidents
INSERT INTO incidents (id, company_id, employee_id, title, description, type, priority, status, assigned_to, created_by) 
VALUES 
    ('inc_demo_001', 'demo_company_001', 'emp_demo_001', 'Problema con alojamiento', 'La habitación 101 tiene una gotera en el techo que necesita reparación urgente', 'housing', 'high', 'open', 'admin@system.com', 'admin@system.com'),
    ('inc_demo_002', 'demo_company_001', 'emp_demo_002', 'Solicitud de cambio de turno', 'María necesita cambiar su turno de tarde a mañana por motivos personales', 'personal', 'medium', 'open', 'admin@system.com', 'admin@system.com'),
    ('inc_demo_003', 'demo_company_001', null, 'Mantenimiento de maquinaria', 'La línea 3 de producción necesita mantenimiento preventivo', 'workplace', 'medium', 'in_progress', 'admin@system.com', 'admin@system.com')
ON CONFLICT (id) DO NOTHING;

-- Insert demo incident comments
INSERT INTO incident_comments (incident_id, author, content, role) 
VALUES 
    ('inc_demo_001', 'Carlos Rodríguez', 'El agua cae justo encima de mi cama, no puedo dormir así', 'worker'),
    ('inc_demo_001', 'Admin', 'He contactado al mantenimiento, estarán allí en 2 horas', 'admin'),
    ('inc_demo_002', 'María González', 'Necesito el cambio a partir del próximo mes, ¿sería posible?', 'worker'),
    ('inc_demo_003', 'Admin', 'El técnico ha confirmado que vendrá mañana a las 9 AM', 'admin')
ON CONFLICT DO NOTHING;

-- Insert demo attendance logs
INSERT INTO attendance_logs (id, company_id, employee_id, type, timestamp, source, location, created_at) 
VALUES 
    ('log_demo_001', 'demo_company_001', 'emp_demo_001', 'IN', NOW() - INTERVAL '2 hours', 'qr', 'Entrada Principal', NOW() - INTERVAL '2 hours'),
    ('log_demo_002', 'demo_company_001', 'emp_demo_002', 'IN', NOW() - INTERVAL '1.5 hours', 'qr', 'Entrada Principal', NOW() - INTERVAL '1.5 hours'),
    ('log_demo_003', 'demo_company_001', 'emp_demo_003', 'IN', NOW() - INTERVAL '1 hour', 'qr', 'Entrada Principal', NOW() - INTERVAL '1 hour'),
    ('log_demo_004', 'demo_company_001', 'emp_demo_004', 'IN', NOW() - INTERVAL '45 minutes', 'qr', 'Entrada Principal', NOW() - INTERVAL '45 minutes'),
    ('log_demo_005', 'demo_company_001', 'emp_demo_005', 'IN', NOW() - INTERVAL '30 minutes', 'qr', 'Entrada Principal', NOW() - INTERVAL '30 minutes')
ON CONFLICT (id) DO NOTHING;

-- 🎯 VERIFICACIÓN FINAL DE PARTE 3
-- Ejecuta esto después de pegar la parte 3:
SELECT '✅ PARTE 3 COMPLETADA EXITOSAMENTE!' as mensaje,
       COUNT(*) as total_tablas,
       'Triggers activados + Datos demo cargados' as detalle
FROM information_schema.tables 
WHERE table_schema = 'public';

-- Verificar datos demo
SELECT 'Datos de prueba cargados ✅' as info,
       (SELECT COUNT(*) FROM companies) as empresas,
       (SELECT COUNT(*) FROM employees) as empleados,
       (SELECT COUNT(*) FROM incidents) as incidencias,
       (SELECT COUNT(*) FROM company_housing_locations) as viviendas,
       (SELECT COUNT(*) FROM attendance_logs) as registros_asistencia;

-- Mensaje final
SELECT '🎉 ¡TU SISTEMA DE GESTIÓN DE PERSONAL ESTÁ COMPLETAMENTE CONFIGURADO!' as mensaje_final,
       '📋 Puedes iniciar sesión y empezar a usarlo' as instruccion,
       '💡 Los datos demo están listos para mostrar a los jefes' as recordatorio;