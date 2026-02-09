-- =====================================================
-- SISTEMA DE GESTIÓN DE PERSONAL - ESQUEMA COMPLETO Y CORREGIDO
-- =====================================================

-- 1. EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLAS PRINCIPALES (Ordenadas por dependencia)

-- Tabla: companies (Empresas)
CREATE TABLE IF NOT EXISTS companies (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    name TEXT NOT NULL,
    city TEXT,
    address TEXT,
    map_link TEXT,
    currency TEXT DEFAULT 'PLN',
    settings JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: user_profiles (Perfiles de usuario)
CREATE TABLE IF NOT EXISTS user_profiles (
    id TEXT PRIMARY KEY, -- Se vincula con auth.users.id
    email TEXT NOT NULL,
    full_name TEXT,
    phone TEXT,
    avatar_url TEXT,
    role TEXT DEFAULT 'worker' CHECK (role IN ('super_admin', 'company_admin', 'manager', 'worker')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: user_company_assignments (Relación Usuario-Empresa)
CREATE TABLE IF NOT EXISTS user_company_assignments (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    user_id TEXT NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'viewer')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, company_id)
);

-- Tabla: employees (Empleados)
CREATE TABLE IF NOT EXISTS employees (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    number INTEGER NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    pin TEXT,
    position TEXT,
    citizenship TEXT,
    passport_number TEXT,
    hire_date DATE,
    hourly_rate DECIMAL(10,2) DEFAULT 0,
    housing_deduction DECIMAL(10,2) DEFAULT 0,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'terminated')),
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(company_id, number)
);

-- Tabla: agency_projects (Proyectos de Agencia)
CREATE TABLE IF NOT EXISTS agency_projects (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'activo' CHECK (status IN ('activo', 'pausado', 'finalizado')),
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: housing_locations (Viviendas)
CREATE TABLE IF NOT EXISTS housing_locations (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    map_link TEXT,
    status TEXT DEFAULT 'available' CHECK (status IN ('available', 'full', 'maintenance')),
    total_capacity INTEGER DEFAULT 0,
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: housing_rooms (Habitaciones)
CREATE TABLE IF NOT EXISTS housing_rooms (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    housing_id TEXT NOT NULL REFERENCES housing_locations(id) ON DELETE CASCADE,
    room_number TEXT NOT NULL,
    type TEXT DEFAULT 'shared' CHECK (type IN ('single', 'double', 'shared')),
    capacity INTEGER NOT NULL DEFAULT 1,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: room_occupants (Ocupantes)
CREATE TABLE IF NOT EXISTS room_occupants (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    room_id TEXT NOT NULL REFERENCES housing_rooms(id) ON DELETE CASCADE,
    employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    removed_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    UNIQUE(room_id, employee_id)
);

-- Tabla: attendance_logs (Asistencia)
CREATE TABLE IF NOT EXISTS attendance_logs (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('entry', 'exit')),
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    manual BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: absence_records (Ausencias)
CREATE TABLE IF NOT EXISTS absence_records (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('justified', 'unjustified', 'late')),
    hours DECIMAL(4,2),
    reason TEXT,
    approved BOOLEAN DEFAULT false,
    approved_by TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: advances (Adelantos)
CREATE TABLE IF NOT EXISTS advances (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    reason TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'paid')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: incidents (Incidencias)
CREATE TABLE IF NOT EXISTS incidents (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    employee_id TEXT REFERENCES employees(id) ON DELETE SET NULL,
    type TEXT NOT NULL CHECK (type IN ('voivodeship', 'payment', 'personal', 'medical', 'other')),
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
    title TEXT NOT NULL,
    description TEXT,
    assigned_to TEXT,
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: incident_comments (Comentarios de Incidencias)
CREATE TABLE IF NOT EXISTS incident_comments (
    id TEXT PRIMARY KEY DEFAULT substr(md5(random()::text), 1, 32),
    incident_id TEXT NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    comment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. HABILITAR RLS (Seguridad a nivel de fila)
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_company_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE agency_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_occupants ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE absence_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE advances ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_comments ENABLE ROW LEVEL SECURITY;

-- 4. POLÍTICAS DE SEGURIDAD (Permisivas para empezar, ajustar luego)
-- Política genérica para permitir acceso a usuarios autenticados (Modo desarrollo)
CREATE POLICY "Acceso total a autenticados" ON companies FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON user_profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON user_company_assignments FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON employees FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON agency_projects FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON housing_locations FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON housing_rooms FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON room_occupants FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON attendance_logs FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON absence_records FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON advances FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON incidents FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Acceso total a autenticados" ON incident_comments FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 5. FUNCIONES Y TRIGGERS PARA UPDATED_AT
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers (Se crean solo si las tablas existen)
DROP TRIGGER IF EXISTS update_companies_updated_at ON companies;
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_employees_updated_at ON employees;
CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_agency_projects_updated_at ON agency_projects;
CREATE TRIGGER update_agency_projects_updated_at BEFORE UPDATE ON agency_projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_housing_locations_updated_at ON housing_locations;
CREATE TRIGGER update_housing_locations_updated_at BEFORE UPDATE ON housing_locations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_incidents_updated_at ON incidents;
CREATE TRIGGER update_incidents_updated_at BEFORE UPDATE ON incidents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
