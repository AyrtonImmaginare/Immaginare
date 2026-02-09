-- SQL COMPLETO PARA SUPABASE - DIVIDIDO EN PARTES MANAGEABLES
-- Proyecto: kbjhuhvivuxqtxnoxlbh.supabase.co
-- =========================================================

-- 🚨 IMPORTANTE: Ejecutar en orden - PARTE 1 🚨
-- Copiar y pegar ESTA SECCIÓN completa en SQL Editor de Supabase
-- =========================================================

-- =============================================
-- PARTE 1: TABLAS PRINCIPALES (1-300 líneas)
-- =============================================

-- 1. AUTHENTICATION & USER MANAGEMENT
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

-- Company settings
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
  video_path TEXT, -- NEW: Para guardar referencia al video
  notes TEXT,
  validated_by TEXT,
  validated_at TIMESTAMPTZ,
  is_validated BOOLEAN DEFAULT false,
  created_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- Work shifts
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
CREATE TABLE IF NOT EXISTS absence_records (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('aviso', 'no_aviso')),
  reason TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS leave_requests (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  leave_type TEXT NOT NULL CHECK (leave_type IN ('vacation', 'sick', 'personal', 'maternity', 'paternity', 'other')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days_requested INTEGER NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  approved_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 6. HOUSING MANAGEMENT
CREATE TABLE IF NOT EXISTS company_housing_locations (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT,
  postal_code TEXT,
  country TEXT DEFAULT 'ES',
  capacity INTEGER NOT NULL,
  current_occupancy INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'inactive')),
  type TEXT DEFAULT 'shared' CHECK (type IN ('shared', 'individual', 'mixed')),
  cost_per_person DECIMAL(10,2) DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  manager_name TEXT,
  manager_phone TEXT,
  manager_email TEXT,
  map_link TEXT,
  photos JSONB DEFAULT '[]',
  amenities JSONB DEFAULT '{}',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS housing_rooms (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  housing_location_id TEXT NOT NULL REFERENCES company_housing_locations(id) ON DELETE CASCADE,
  room_number TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('single', 'double', 'shared')),
  capacity INTEGER NOT NULL,
  current_occupancy INTEGER DEFAULT 0,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance')),
  monthly_cost DECIMAL(10,2) DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(housing_location_id, room_number)
);

CREATE TABLE IF NOT EXISTS housing_assignments (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  housing_location_id TEXT NOT NULL REFERENCES company_housing_locations(id) ON DELETE CASCADE,
  room_id TEXT REFERENCES housing_rooms(id) ON DELETE SET NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  monthly_cost DECIMAL(10,2) DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  is_active BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 7. PAYROLL MANAGEMENT
CREATE TABLE IF NOT EXISTS payroll_records (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  payroll_period_start DATE NOT NULL,
  payroll_period_end DATE NOT NULL,
  base_salary DECIMAL(10,2) NOT NULL DEFAULT 0,
  overtime_hours DECIMAL(5,2) DEFAULT 0,
  overtime_pay DECIMAL(10,2) DEFAULT 0,
  bonus_amount DECIMAL(10,2) DEFAULT 0,
  commission_amount DECIMAL(10,2) DEFAULT 0,
  housing_deduction DECIMAL(10,2) DEFAULT 0,
  advance_deduction DECIMAL(10,2) DEFAULT 0,
  tax_deduction DECIMAL(10,2) DEFAULT 0,
  social_security_deduction DECIMAL(10,2) DEFAULT 0,
  other_deductions DECIMAL(10,2) DEFAULT 0,
  gross_pay DECIMAL(10,2) NOT NULL DEFAULT 0,
  net_pay DECIMAL(10,2) NOT NULL DEFAULT 0,
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'cancelled')),
  payment_date DATE,
  payment_method TEXT CHECK (payment_method IN ('bank_transfer', 'cash', 'check')),
  bank_reference TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payroll_items (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  payroll_record_id TEXT NOT NULL REFERENCES payroll_records(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('base_salary', 'overtime', 'bonus', 'commission', 'housing_deduction', 'advance_deduction', 'tax_deduction', 'social_security', 'other_deduction')),
  description TEXT,
  quantity DECIMAL(10,2) DEFAULT 1,
  unit_price DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. ADVANCES MANAGEMENT
CREATE TABLE IF NOT EXISTS advances (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  company_id TEXT NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'EUR',
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'paid')),
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  approved_notes TEXT,
  repayment_method TEXT CHECK (repayment_method IN ('payroll_deduction', 'cash', 'bank_transfer')),
  repayment_start_date DATE,
  repayment_end_date DATE,
  monthly_deduction DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 9. INCIDENT MANAGEMENT
CREATE TABLE IF NOT EXISTS incidents (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  company_id TEXT NOT NULL,
  employee_id TEXT REFERENCES employees(id) ON DELETE SET NULL,
  housing_id TEXT REFERENCES company_housing_locations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('voivodeship', 'payment', 'personal', 'medical', 'housing', 'workplace', 'other')),
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  assigned_to TEXT,
  due_date DATE,
  resolution TEXT,
  resolved_at TIMESTAMPTZ,
  resolved_by TEXT,
  created_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS incident_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
  author TEXT NOT NULL,
  content TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'worker', 'system')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. AUDIT LOGGING
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
  company_id TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  severity TEXT DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'error', 'critical')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- 🎯 VERIFICACIÓN DE PARTE 1
-- Ejecuta esto después de pegar la parte 1:
SELECT 'Parte 1 completada ✅' as estado, 
       COUNT(*) as total_tablas,
       'Tablas creadas: user_profiles, companies, employees, attendance_logs, etc.' as detalle
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('user_profiles', 'companies', 'employees', 'attendance_logs');

-- RESULTADO: Debe mostrar 4+ tablas creadas
-- Si ves el mensaje, ¡PARTE 1 LISTA! Continúa con Parte 2...