-- =============================================
-- COMPLETE DATABASE SCHEMA FOR ATTENDANCE SYSTEM
-- =============================================

-- 1. AUTHENTICATION & USER MANAGEMENT
-- =============================================

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('super_admin', 'company_admin', 'manager', 'user')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Company assignments for users
CREATE TABLE IF NOT EXISTS user_company_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  company_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'manager', 'viewer')),
  permissions JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, company_id)
);

-- 2. COMPANY MANAGEMENT
-- =============================================

-- Companies table (enhanced)
CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  name TEXT NOT NULL,
  legal_name TEXT,
  tax_id TEXT,
  city TEXT,
  address TEXT,
  country TEXT DEFAULT 'ES',
  currency TEXT NOT NULL DEFAULT 'EUR',
  phone TEXT,
  email TEXT,
  website TEXT,
  director_name TEXT,
  director_phone TEXT,
  director_email TEXT,
  notices_email TEXT,
  timezone TEXT DEFAULT 'Europe/Madrid',
  language TEXT DEFAULT 'es',
  is_active BOOLEAN DEFAULT true,
  subscription_tier TEXT DEFAULT 'basic' CHECK (subscription_tier IN ('basic', 'pro', 'enterprise')),
  max_employees INTEGER DEFAULT 100,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Company settings and configuration
CREATE TABLE IF NOT EXISTS company_configs (
  company_id TEXT PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
  config JSONB NOT NULL DEFAULT '{}',
  attendance_rules JSONB DEFAULT '{
    "max_early_minutes": 15,
    "max_late_minutes": 15,
    "min_hours_per_day": 8,
    "overtime_threshold": 40,
    "break_duration_minutes": 30
  }',
  payroll_settings JSONB DEFAULT '{
    "payment_frequency": "monthly",
    "overtime_rate": 1.5,
    "night_shift_rate": 1.25,
    "holiday_rate": 2.0
  }',
  notification_settings JSONB DEFAULT '{
    "absence_alerts": true,
    "late_arrival_alerts": true,
    "overtime_alerts": true
  }',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. EMPLOYEE MANAGEMENT
-- =============================================

-- Employees table (enhanced)
CREATE TABLE IF NOT EXISTS employees (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  employee_number TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  position TEXT,
  department TEXT,
  hire_date DATE,
  birth_date DATE,
  nationality TEXT,
  passport_number TEXT,
  id_card_number TEXT,
  social_security_number TEXT,
  address TEXT,
  city TEXT,
  postal_code TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  bank_account TEXT,
  hourly_rate DECIMAL(10,2),
  monthly_salary DECIMAL(10,2),
  housing_location_id TEXT,
  housing_deduction DECIMAL(10,2) DEFAULT 0,
  is_driver BOOLEAN DEFAULT false,
  driver_license_number TEXT,
  driver_license_expiry DATE,
  shift TEXT DEFAULT 'Standard',
  work_schedule JSONB DEFAULT '{"monday": "09:00-18:00", "tuesday": "09:00-18:00", "wednesday": "09:00-18:00", "thursday": "09:00-18:00", "friday": "09:00-18:00"}',
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'terminated')),
  photo_url TEXT,
  qr_code TEXT UNIQUE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(company_id, employee_number)
);

-- Employee documents
CREATE TABLE IF NOT EXISTS employee_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('contract', 'id_card', 'passport', 'driver_license', 'medical_certificate', 'other')),
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  expiry_date DATE,
  is_active BOOLEAN DEFAULT true,
  uploaded_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ATTENDANCE MANAGEMENT
-- =============================================

-- Attendance logs (enhanced)
CREATE TABLE IF NOT EXISTS attendance_logs (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('IN', 'OUT', 'BREAK_START', 'BREAK_END')),
  timestamp TIMESTAMPTZ NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('qr', 'admin', 'manual', 'api')),
  location TEXT,
  gps_coordinates POINT,
  device_id TEXT,
  ip_address INET,
  evidence_type TEXT CHECK (evidence_type IN ('photo', 'video')),
  evidence_url TEXT,
  notes TEXT,
  validated_by TEXT,
  validated_at TIMESTAMPTZ,
  is_validated BOOLEAN DEFAULT false,
  created_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- Work shifts and schedules
CREATE TABLE IF NOT EXISTS work_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  break_duration_minutes INTEGER DEFAULT 30,
  grace_period_minutes INTEGER DEFAULT 15,
  overtime_threshold_minutes INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Employee shift assignments
CREATE TABLE IF NOT EXISTS employee_shift_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  shift_id UUID NOT NULL REFERENCES work_shifts(id) ON DELETE CASCADE,
  effective_date DATE NOT NULL,
  end_date DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(employee_id, effective_date)
);

-- 5. ABSENCE AND LEAVE MANAGEMENT
-- =============================================

-- Leave requests (enhanced)
CREATE TABLE IF NOT EXISTS leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  request_type TEXT NOT NULL CHECK (request_type IN ('vacation', 'sick', 'personal', 'medical', 'family', 'bereavement', 'jury_duty', 'military', 'other')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days_requested INTEGER NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  paid_leave BOOLEAN DEFAULT false,
  document_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- Absence records (enhanced)
CREATE TABLE IF NOT EXISTS absence_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  absence_date DATE NOT NULL,
  absence_type TEXT NOT NULL CHECK (absence_type IN ('unjustified', 'justified', 'sick', 'vacation', 'permission', 'holiday')),
  status TEXT NOT NULL CHECK (status IN ('aviso', 'no_aviso')),
  notification_time TIMESTAMPTZ,
  justification_reason TEXT,
  penalty_points INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE(company_id, employee_id, absence_date)
);

-- 6. PAYROLL AND FINANCIAL MANAGEMENT
-- =============================================

-- Advances (enhanced)
CREATE TABLE IF NOT EXISTS advances (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  advance_date DATE NOT NULL,
  repayment_date DATE,
  repayment_amount DECIMAL(10,2),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'repaid', 'cancelled')),
  reason TEXT,
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  deducted_from_payroll BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- Payroll records
CREATE TABLE IF NOT EXISTS payroll_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  payroll_period_start DATE NOT NULL,
  payroll_period_end DATE NOT NULL,
  base_salary DECIMAL(10,2) NOT NULL,
  overtime_hours DECIMAL(5,2) DEFAULT 0,
  overtime_pay DECIMAL(10,2) DEFAULT 0,
  bonus_amount DECIMAL(10,2) DEFAULT 0,
  commission_amount DECIMAL(10,2) DEFAULT 0,
  housing_deduction DECIMAL(10,2) DEFAULT 0,
  advance_deduction DECIMAL(10,2) DEFAULT 0,
  tax_deduction DECIMAL(10,2) DEFAULT 0,
  social_security_deduction DECIMAL(10,2) DEFAULT 0,
  other_deductions DECIMAL(10,2) DEFAULT 0,
  gross_pay DECIMAL(10,2) NOT NULL,
  net_pay DECIMAL(10,2) NOT NULL,
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'cancelled')),
  payment_date DATE,
  payment_method TEXT,
  bank_reference TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  UNIQUE(company_id, employee_id, payroll_period_start, payroll_period_end)
);

-- Payroll adjustments
CREATE TABLE IF NOT EXISTS payroll_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  payroll_record_id UUID REFERENCES payroll_records(id) ON DELETE CASCADE,
  adjustment_type TEXT NOT NULL CHECK (adjustment_type IN ('bonus', 'deduction', 'correction', 'overtime', 'commission')),
  amount DECIMAL(10,2) NOT NULL,
  description TEXT NOT NULL,
  effective_date DATE NOT NULL,
  created_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 7. HOUSING MANAGEMENT
-- =============================================

-- Housing locations (enhanced)
CREATE TABLE IF NOT EXISTS housing_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT,
  postal_code TEXT,
  country TEXT,
  contact_person TEXT,
  contact_phone TEXT,
  monthly_cost DECIMAL(10,2),
  capacity INTEGER,
  current_occupancy INTEGER DEFAULT 0,
  amenities JSONB DEFAULT '[]',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS company_housing_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT,
  total_capacity INTEGER DEFAULT 0,
  map_link TEXT,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'full', 'maintenance')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Housing assignments
CREATE TABLE IF NOT EXISTS housing_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  housing_location_id UUID NOT NULL REFERENCES housing_locations(id) ON DELETE CASCADE,
  room_number TEXT,
  bed_number TEXT,
  monthly_rent DECIMAL(10,2),
  move_in_date DATE NOT NULL,
  move_out_date DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. INCIDENTS AND SECURITY
-- =============================================

-- Security incidents
CREATE TABLE IF NOT EXISTS security_incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  employee_id TEXT REFERENCES employees(id) ON DELETE SET NULL,
  incident_type TEXT NOT NULL CHECK (incident_type IN ('security_breach', 'data_leak', 'unauthorized_access', 'safety_violation', 'theft', 'vandalism', 'other')),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  incident_date TIMESTAMPTZ NOT NULL,
  reported_by TEXT,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'closed')),
  resolution_notes TEXT,
  resolved_at TIMESTAMPTZ,
  resolved_by TEXT,
  evidence_urls TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('voivodeship', 'payment', 'personal', 'medical', 'other')),
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  company_id TEXT REFERENCES companies(id) ON DELETE CASCADE,
  housing_id UUID REFERENCES company_housing_locations(id) ON DELETE SET NULL,
  employee_id TEXT REFERENCES employees(id) ON DELETE SET NULL,
  assigned_to TEXT,
  created_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  user_id TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 9. NOTIFICATIONS AND COMMUNICATIONS
-- =============================================

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  recipient_id TEXT,
  recipient_type TEXT NOT NULL CHECK (recipient_type IN ('user', 'employee', 'company')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('info', 'warning', 'error', 'success')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  action_url TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 10. REPORTING AND ANALYTICS
-- =============================================

-- Report templates
CREATE TABLE IF NOT EXISTS report_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  report_type TEXT NOT NULL CHECK (report_type IN ('attendance', 'payroll', 'absence', 'performance', 'custom')),
  query_template TEXT NOT NULL,
  parameters JSONB DEFAULT '[]',
  output_format TEXT DEFAULT 'pdf' CHECK (output_format IN ('pdf', 'excel', 'csv')),
  schedule_config JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- Generated reports
CREATE TABLE IF NOT EXISTS generated_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  template_id UUID REFERENCES report_templates(id) ON DELETE SET NULL,
  report_name TEXT NOT NULL,
  report_type TEXT NOT NULL,
  parameters JSONB,
  file_url TEXT,
  file_size INTEGER,
  generated_by TEXT,
  generation_status TEXT DEFAULT 'pending' CHECK (generation_status IN ('pending', 'processing', 'completed', 'failed')),
  error_message TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

-- Companies indexes
CREATE INDEX IF NOT EXISTS idx_companies_name ON companies(name);
CREATE INDEX IF NOT EXISTS idx_companies_active ON companies(is_active);

-- Employees indexes
CREATE INDEX IF NOT EXISTS idx_employees_company_id ON employees(company_id);
CREATE INDEX IF NOT EXISTS idx_employee_number ON employees(company_id, employee_number);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_employees_name ON employees(first_name, last_name);

-- Attendance indexes
CREATE INDEX IF NOT EXISTS idx_attendance_logs_company_employee ON attendance_logs(company_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_timestamp ON attendance_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_type ON attendance_logs(type);

-- Payroll indexes
CREATE INDEX IF NOT EXISTS idx_payroll_records_company_employee ON payroll_records(company_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_payroll_records_period ON payroll_records(payroll_period_start, payroll_period_end);

-- Leave requests indexes
CREATE INDEX IF NOT EXISTS idx_leave_requests_employee ON leave_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_leave_requests_dates ON leave_requests(start_date, end_date);

-- Absence records indexes
CREATE INDEX IF NOT EXISTS idx_absence_records_company_employee ON absence_records(company_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_absence_records_date ON absence_records(absence_date);

-- Audit logs indexes
CREATE INDEX IF NOT EXISTS idx_audit_logs_company_timestamp ON audit_logs(company_id, timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);

-- =============================================
-- TRIGGERS FOR AUDIT AND MAINTENANCE
-- =============================================

-- Updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_company_configs_updated_at BEFORE UPDATE ON company_configs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_company_housing_locations_updated_at BEFORE UPDATE ON company_housing_locations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_incidents_updated_at BEFORE UPDATE ON incidents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Audit logging trigger
CREATE OR REPLACE FUNCTION log_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs (company_id, action, resource_type, resource_id, old_values, timestamp)
        VALUES (OLD.company_id, 'DELETE', TG_TABLE_NAME, OLD.id, row_to_json(OLD), NOW());
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs (company_id, action, resource_type, resource_id, old_values, new_values, timestamp)
        VALUES (NEW.company_id, 'UPDATE', TG_TABLE_NAME, NEW.id, row_to_json(OLD), row_to_json(NEW), NOW());
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (company_id, action, resource_type, resource_id, new_values, timestamp)
        VALUES (NEW.company_id, 'CREATE', TG_TABLE_NAME, NEW.id, row_to_json(NEW), NOW());
        RETURN NEW;
    END IF;
END;
$$ language 'plpgsql';

CREATE TRIGGER audit_employees AFTER INSERT OR UPDATE OR DELETE ON employees
    FOR EACH ROW EXECUTE FUNCTION log_changes();

CREATE TRIGGER audit_attendance_logs AFTER INSERT OR UPDATE OR DELETE ON attendance_logs
    FOR EACH ROW EXECUTE FUNCTION log_changes();

CREATE TRIGGER audit_payroll_records AFTER INSERT OR UPDATE OR DELETE ON payroll_records
    FOR EACH ROW EXECUTE FUNCTION log_changes();

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS on all tables
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_shift_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE absence_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE advances ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_housing_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_company_assignments ENABLE ROW LEVEL SECURITY;

-- Companies policies
CREATE POLICY "Companies visible to assigned users" ON companies
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_company_assignments.company_id = companies.id 
            AND user_company_assignments.user_id = auth.uid()
            AND user_company_assignments.is_active = true
        )
    );

-- Employees policies
CREATE POLICY "Employees visible to company users" ON employees
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_company_assignments.company_id = employees.company_id 
            AND user_company_assignments.user_id = auth.uid()
            AND user_company_assignments.is_active = true
        )
    );

CREATE POLICY "Company housing locations visible to company users" ON company_housing_locations
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_company_assignments.company_id = company_housing_locations.company_id 
            AND user_company_assignments.user_id = auth.uid()
            AND user_company_assignments.is_active = true
        )
    );

CREATE POLICY "Incidents visible to company users" ON incidents
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_company_assignments.company_id = incidents.company_id 
            AND user_company_assignments.user_id = auth.uid()
            AND user_company_assignments.is_active = true
        )
    );

-- Attendance logs policies
CREATE POLICY "Attendance logs visible to company users" ON attendance_logs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_company_assignments.company_id = attendance_logs.company_id 
            AND user_company_assignments.user_id = auth.uid()
            AND user_company_assignments.is_active = true
        )
    );

-- Payroll records policies
CREATE POLICY "Payroll records visible to company users" ON payroll_records
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_company_assignments.company_id = payroll_records.company_id 
            AND user_company_assignments.user_id = auth.uid()
            AND user_company_assignments.is_active = true
        )
    );

-- Leave requests policies
CREATE POLICY "Leave requests visible to company users" ON leave_requests
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_company_assignments 
            WHERE user_company_assignments.company_id = leave_requests.company_id 
            AND user_company_assignments.user_id = auth.uid()
            AND user_company_assignments.is_active = true
        )
    );

-- =============================================
-- INITIAL DATA INSERTION
-- =============================================

-- Insert default admin user (if not exists)
INSERT INTO user_profiles (id, email, full_name, role, is_active) 
VALUES (
    '00000000-0000-0000-0000-000000000001', 
    'admin@system.com', 
    'System Administrator', 
    'super_admin', 
    true
) ON CONFLICT (id) DO NOTHING;

-- Insert default company (if not exists)
INSERT INTO companies (id, name, legal_name, city, address, currency, director_name, director_email, is_active) 
VALUES (
    'default_company', 
    'Default Company', 
    'Default Company S.L.', 
    'Madrid', 
    'Calle Principal 123', 
    'EUR', 
    'System Admin', 
    'admin@company.com', 
    true
) ON CONFLICT (id) DO NOTHING;

-- Insert default company config
INSERT INTO company_configs (company_id, config, attendance_rules, payroll_settings, notification_settings) 
VALUES (
    'default_company', 
    '{}', 
    '{"max_early_minutes": 15, "max_late_minutes": 15, "min_hours_per_day": 8, "overtime_threshold": 40, "break_duration_minutes": 30}', 
    '{"payment_frequency": "monthly", "overtime_rate": 1.5, "night_shift_rate": 1.25, "holiday_rate": 2.0}', 
    '{"absence_alerts": true, "late_arrival_alerts": true, "overtime_alerts": true}'
) ON CONFLICT (company_id) DO NOTHING;
