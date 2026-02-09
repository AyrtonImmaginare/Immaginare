import { logger } from './logger';
import { DataValidator, validateAndLog } from './validation';
import { getSupabaseClient, isSupabaseEnabled } from './supabaseClient';
import { CompanyConfig, defaultCompanyConfig } from './companyConfig';

// Definición de tipos para las entidades
export type Company = {
  id: string;
  name: string;
  city?: string;
  currency: string;
  address?: string;
  director_name?: string;
  director_phone?: string;
  notices_email?: string;
  created_at?: string;
  updated_at?: string;
};

export type Employee = {
  id: string;
  companyId?: string;
  company_id?: string;
  number: number;
  name: string;
  position: string;
  housing?: string;
  isDriver: boolean;
  is_driver?: boolean;
  hourlyRate?: number;
  hourly_rate?: number;
  housingDeduction?: number;
  housing_deduction?: number;
  startDate?: string;
  start_date?: string;
  created_at?: string;
};

export type AttendanceLog = {
  id: string;
  companyId?: string;
  company_id?: string;
  employeeId?: string;
  employee_id?: string;
  type: 'IN' | 'OUT';
  ts: string;
  source: string;
  createdBy?: string;
  created_by?: string;
  videoPath?: string;
  video_path?: string;
  created_at?: string;
};

export type Advance = {
  id: string;
  companyId?: string;
  company_id?: string;
  employeeId?: string;
  employee_id?: string;
  amount: number;
  ts: string;
  note?: string;
  createdBy?: string;
  created_by?: string;
  created_at?: string;
};

export type HousingLocation = {
  id: string;
  company_id: string;
  name: string;
  address: string;
  created_at?: string;
};

export type AbsenceRecord = {
  id: string;
  companyId?: string;
  company_id?: string;
  employeeId?: string;
  employee_id?: string;
  date: string;
  status: 'aviso' | 'no_aviso'; // 'aviso' = con aviso, 'no_aviso' = sin aviso
  created_at?: string;
};

const normalizeCompanyId = (value: { companyId?: string; company_id?: string } | string | undefined) => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value.companyId ?? value.company_id ?? '';
};

const normalizeEmployeeId = (value: { employeeId?: string; employee_id?: string } | string | undefined) => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value.employeeId ?? value.employee_id ?? '';
};

const normalizeNumber = (value: unknown) => {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.trunc(value);
  if (typeof value === 'string') {
    const parsed = parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

const splitName = (value: string | undefined) => {
  const clean = (value ?? '').trim();
  if (!clean) return { firstName: '', lastName: '' };
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
};

const combineName = (firstName?: string | null, lastName?: string | null, fallback?: string | null) => {
  const name = [firstName, lastName].filter(Boolean).join(' ').trim();
  return name || (fallback ?? '');
};

const normalizeEmployeeRow = (row: any): Employee => {
  const companyId = row.company_id ?? row.companyId ?? '';
  const number = normalizeNumber(row.employee_number ?? row.number);
  const name = combineName(row.first_name, row.last_name, row.name);
  const housing = row.housing ?? row.housing_location_id ?? row.address ?? undefined;
  const isDriver = Boolean(row.is_driver ?? row.isDriver ?? false);
  const hourlyRate = row.hourly_rate ?? row.hourlyRate ?? undefined;
  const housingDeduction = row.housing_deduction ?? row.housingDeduction ?? undefined;
  const startDate = row.start_date ?? row.hire_date ?? row.startDate ?? undefined;
  return {
    id: row.id,
    companyId,
    company_id: companyId,
    number,
    name,
    position: row.position ?? '',
    housing,
    isDriver,
    is_driver: isDriver,
    hourlyRate,
    hourly_rate: hourlyRate,
    housingDeduction,
    housing_deduction: housingDeduction,
    startDate,
    start_date: startDate,
    created_at: row.created_at,
  };
};

const employeeToDbRow = (companyId: string, employee: Employee) => {
  const { firstName, lastName } = splitName(employee.name);
  return {
    id: employee.id,
    company_id: companyId,
    employee_number: String(employee.number),
    first_name: firstName || employee.name,
    last_name: lastName || null,
    position: employee.position ?? null,
    housing_location_id: employee.housing ?? null,
    is_driver: employee.isDriver ?? employee.is_driver ?? false,
    hourly_rate: employee.hourlyRate ?? employee.hourly_rate ?? null,
    housing_deduction: employee.housingDeduction ?? employee.housing_deduction ?? null,
    hire_date: employee.startDate ?? employee.start_date ?? null,
  };
};

const normalizeAttendanceRow = (row: any): AttendanceLog => {
  const companyId = row.company_id ?? row.companyId ?? '';
  const employeeId = row.employee_id ?? row.employeeId ?? '';
  const ts = row.ts ?? row.timestamp ?? row.created_at ?? '';
  const videoPath = row.videoPath ?? row.video_path ?? row.evidence_url ?? row.evidenceUrl ?? undefined;
  return {
    id: row.id,
    companyId,
    company_id: companyId,
    employeeId,
    employee_id: employeeId,
    type: row.type,
    ts,
    source: row.source ?? 'qr',
    createdBy: row.created_by ?? row.createdBy ?? undefined,
    created_by: row.created_by ?? row.createdBy ?? undefined,
    videoPath,
    video_path: videoPath,
    created_at: row.created_at ?? row.createdAt,
  };
};

const attendanceToDbRow = (companyId: string, log: AttendanceLog) => {
  const employeeId = normalizeEmployeeId(log);
  const ts = log.ts;
  const videoPath = log.videoPath ?? log.video_path ?? undefined;
  return {
    id: log.id,
    company_id: companyId,
    employee_id: employeeId,
    type: log.type,
    timestamp: ts,
    source: log.source,
    created_by: log.createdBy ?? log.created_by ?? null,
    evidence_url: videoPath ?? null,
    evidence_type: videoPath ? (videoPath.includes('.webm') || videoPath.includes('.mp4') ? 'video' : 'photo') : null,
  };
};

const normalizeAdvanceRow = (row: any): Advance => {
  const companyId = row.company_id ?? row.companyId ?? '';
  const employeeId = row.employee_id ?? row.employeeId ?? '';
  const ts = row.ts ?? row.created_at ?? (row.advance_date ? `${row.advance_date}T00:00:00` : '');
  return {
    id: row.id,
    companyId,
    company_id: companyId,
    employeeId,
    employee_id: employeeId,
    amount: typeof row.amount === 'number' ? row.amount : Number(row.amount ?? 0),
    ts,
    note: row.note ?? row.reason ?? undefined,
    createdBy: row.created_by ?? row.createdBy ?? undefined,
    created_by: row.created_by ?? row.createdBy ?? undefined,
    created_at: row.created_at ?? undefined,
  };
};

const advanceToDbRow = (companyId: string, advance: Advance, currency: string | null) => {
  return {
    id: advance.id,
    company_id: companyId,
    employee_id: normalizeEmployeeId(advance),
    amount: advance.amount,
    currency: currency ?? 'EUR',
    advance_date: advance.ts.slice(0, 10),
    reason: advance.note ?? null,
  };
};

const normalizeAbsenceRow = (row: any): AbsenceRecord => {
  const companyId = row.company_id ?? row.companyId ?? '';
  const employeeId = row.employee_id ?? row.employeeId ?? '';
  const date = row.date ?? row.absence_date ?? '';
  return {
    id: row.id,
    companyId,
    company_id: companyId,
    employeeId,
    employee_id: employeeId,
    date,
    status: row.status,
    created_at: row.created_at ?? undefined,
  };
};

const absenceToDbRow = (companyId: string, employeeId: string, date: string, status: 'aviso' | 'no_aviso') => {
  return {
    id: `${companyId}-${employeeId}-${date}`,
    company_id: companyId,
    employee_id: employeeId,
    absence_date: date,
    status,
  };
};

// Operaciones CRUD para compañías
export async function listCompanies(): Promise<Company[]> {
  logger.info('Data', 'Listando compañías');
  
  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        logger.error('Data', 'Error obteniendo compañías', { error: error.message });
        throw new Error(error.message);
      }

      if (!Array.isArray(data)) {
        logger.warn('Data', 'Datos de compañías no es un array', { data });
        return [];
      }

      // Validar cada compañía antes de retornar
      const validatedCompanies: Company[] = [];
      for (const company of data) {
        const validationResult = DataValidator.validateCompany(company);
        if (validationResult.isValid) {
          validatedCompanies.push(company);
        } else {
          logger.warn('Data', 'Compañía con datos inválidos encontrada', { 
            companyId: company.id, 
            errors: validationResult.errors 
          });
        }
      }

      logger.info('Data', `Retornando ${validatedCompanies.length} compañías válidas`);
      return validatedCompanies;
    } catch (error) {
      logger.error('Data', 'Error en la operación de listar compañías', { error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const companiesJson = localStorage.getItem('companies');
      const companies = companiesJson ? JSON.parse(companiesJson) : [];
      
      if (!Array.isArray(companies)) {
        logger.warn('Data', 'Datos de compañías en localStorage no es un array', { companies });
        return [];
      }

      // Validar cada compañía antes de retornar
      const validatedCompanies: Company[] = [];
      for (const company of companies) {
        const validationResult = DataValidator.validateCompany(company);
        if (validationResult.isValid) {
          validatedCompanies.push(company);
        } else {
          logger.warn('Data', 'Compañía con datos inválidos encontrada en localStorage', { 
            companyId: company.id, 
            errors: validationResult.errors 
          });
        }
      }

      logger.info('Data', `Retornando ${validatedCompanies.length} compañías válidas desde localStorage`);
      return validatedCompanies;
    } catch (error) {
      logger.error('Data', 'Error obteniendo compañías de localStorage', { error: (error as Error).message });
      return [];
    }
  }
}

export async function getCompanyProfile(companyId: string): Promise<Company | null> {
  logger.info('Data', 'Obteniendo perfil de compañía', { companyId });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    return null;
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('companies')
        .select('*')
        .eq('id', companyId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') { // No se encontró el registro
          logger.info('Data', 'Compañía no encontrada', { companyId });
          return null;
        }
        logger.error('Data', 'Error obteniendo compañía', { companyId, error: error.message });
        throw new Error(error.message);
      }

      if (!data) {
        logger.info('Data', 'Compañía no encontrada (sin datos)', { companyId });
        return null;
      }

      // Validar los datos antes de retornar
      const validationResult = DataValidator.validateCompany(data);
      if (validationResult.isValid) {
        logger.info('Data', 'Compañía encontrada y validada', { companyId });
        return data;
      } else {
        logger.warn('Data', 'Compañía encontrada pero con datos inválidos', { 
          companyId, 
          errors: validationResult.errors 
        });
        return null;
      }
    } catch (error) {
      logger.error('Data', 'Error en la operación de obtener compañía', { companyId, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const companiesJson = localStorage.getItem('companies');
      const companies = companiesJson ? JSON.parse(companiesJson) : [];
      
      if (!Array.isArray(companies)) {
        logger.warn('Data', 'Datos de compañías en localStorage no es un array', { companies });
        return null;
      }

      const company = companies.find((c: any) => c.id === companyId);
      if (!company) {
        logger.info('Data', 'Compañía no encontrada en localStorage', { companyId });
        return null;
      }

      // Validar los datos antes de retornar
      const validationResult = DataValidator.validateCompany(company);
      if (validationResult.isValid) {
        logger.info('Data', 'Compañía encontrada y validada en localStorage', { companyId });
        return company;
      } else {
        logger.warn('Data', 'Compañía encontrada en localStorage pero con datos inválidos', { 
          companyId, 
          errors: validationResult.errors 
        });
        return null;
      }
    } catch (error) {
      logger.error('Data', 'Error obteniendo compañía de localStorage', { companyId, error: (error as Error).message });
      return null;
    }
  }
}

export async function saveCompanyProfile(companyId: string, profile: Partial<Company>): Promise<Company> {
  logger.info('Data', 'Guardando perfil de compañía', { companyId, profile });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    throw new Error('ID de compañía inválido');
  }

  // Combinar el ID con el perfil
  const completeProfile: Company = {
    id: companyId,
    name: '',
    currency: 'PLN',
    ...profile
  };

  if (!validateAndLog(() => DataValidator.validateCompany(completeProfile), 'Data', 'validación de perfil de compañía')) {
    throw new Error('Datos de compañía inválidos');
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('companies')
        .upsert([completeProfile], { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        logger.error('Data', 'Error guardando compañía', { companyId, error: error.message });
        throw new Error(error.message);
      }

      logger.info('Data', 'Perfil de compañía guardado exitosamente', { companyId });
      return data;
    } catch (error) {
      logger.error('Data', 'Error en la operación de guardar compañía', { companyId, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const companiesJson = localStorage.getItem('companies');
      let companies = companiesJson ? JSON.parse(companiesJson) : [];

      if (!Array.isArray(companies)) {
        companies = [];
      }

      const existingIndex = companies.findIndex((c: any) => c.id === companyId);
      if (existingIndex >= 0) {
        companies[existingIndex] = { ...companies[existingIndex], ...completeProfile };
      } else {
        companies.push(completeProfile);
      }

      localStorage.setItem('companies', JSON.stringify(companies));
      logger.info('Data', 'Perfil de compañía guardado en localStorage', { companyId });
      return completeProfile;
    } catch (error) {
      logger.error('Data', 'Error guardando compañía en localStorage', { companyId, error: (error as Error).message });
      throw error;
    }
  }
}

// Operaciones CRUD para empleados
export async function listEmployees(companyId: string): Promise<Employee[]> {
  logger.info('Data', 'Listando empleados', { companyId });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    return [];
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const baseQuery = supabase
        .from('employees')
        .select('*')
        .eq('company_id', companyId);
      let { data, error } = await baseQuery.order('employee_number', { ascending: true });
      if (error) {
        const retry = await baseQuery.order('number', { ascending: true });
        data = retry.data;
        error = retry.error;
      }

      if (error) {
        logger.error('Data', 'Error obteniendo empleados', { companyId, error: error.message });
        throw new Error(error.message);
      }

      if (!Array.isArray(data)) {
        logger.warn('Data', 'Datos de empleados no es un array', { data });
        return [];
      }

      // Validar cada empleado antes de retornar
      const validatedEmployees: Employee[] = [];
      for (const employee of data) {
        const normalized = normalizeEmployeeRow(employee);
        const validationResult = DataValidator.validateEmployee(normalized);
        if (validationResult.isValid) {
          validatedEmployees.push(normalized);
        } else {
          logger.warn('Data', 'Empleado con datos inválidos encontrado', { 
            employeeId: employee.id,
            errors: validationResult.errors 
          });
        }
      }

      logger.info('Data', `Retornando ${validatedEmployees.length} empleados válidos`, { companyId });
      return validatedEmployees;
    } catch (error) {
      logger.error('Data', 'Error en la operación de listar empleados', { companyId, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const employeesJson = localStorage.getItem('employees');
      const employees = employeesJson ? JSON.parse(employeesJson) : [];
      
      if (!Array.isArray(employees)) {
        logger.warn('Data', 'Datos de empleados en localStorage no es un array', { employees });
        return [];
      }

      const companyEmployees = employees.filter((e: any) => (e.company_id ?? e.companyId) === companyId);

      // Validar cada empleado antes de retornar
      const validatedEmployees: Employee[] = [];
      for (const employee of companyEmployees) {
        const normalized = normalizeEmployeeRow(employee);
        const validationResult = DataValidator.validateEmployee(normalized);
        if (validationResult.isValid) {
          validatedEmployees.push(normalized);
        } else {
          logger.warn('Data', 'Empleado con datos inválidos encontrado en localStorage', { 
            employeeId: employee.id, 
            errors: validationResult.errors 
          });
        }
      }

      logger.info('Data', `Retornando ${validatedEmployees.length} empleados válidos desde localStorage`, { companyId });
      return validatedEmployees;
    } catch (error) {
      logger.error('Data', 'Error obteniendo empleados de localStorage', { companyId, error: (error as Error).message });
      return [];
    }
  }
}

export async function getEmployeeById(companyId: string, employeeId: string): Promise<Employee | null> {
  logger.info('Data', 'Obteniendo empleado por ID', { companyId, employeeId });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    return null;
  }
  
  if (!validateAndLog(() => DataValidator.validateEmployeeId(employeeId), 'Data', 'validación de ID de empleado')) {
    return null;
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('company_id', companyId)
        .eq('id', employeeId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') { // No se encontró el registro
          logger.info('Data', 'Empleado no encontrado', { companyId, employeeId });
          return null;
        }
        logger.error('Data', 'Error obteniendo empleado', { companyId, employeeId, error: error.message });
        throw new Error(error.message);
      }

      if (!data) {
        logger.info('Data', 'Empleado no encontrado (sin datos)', { companyId, employeeId });
        return null;
      }

      const normalized = normalizeEmployeeRow(data);
      const validationResult = DataValidator.validateEmployee(normalized);
      if (validationResult.isValid) {
        logger.info('Data', 'Empleado encontrado y validado', { companyId, employeeId });
        return normalized;
      } else {
        logger.warn('Data', 'Empleado encontrado pero con datos inválidos', { 
          companyId, 
          employeeId, 
          errors: validationResult.errors 
        });
        return null;
      }
    } catch (error) {
      logger.error('Data', 'Error en la operación de obtener empleado', { companyId, employeeId, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const employeesJson = localStorage.getItem('employees');
      const employees = employeesJson ? JSON.parse(employeesJson) : [];
      
      if (!Array.isArray(employees)) {
        logger.warn('Data', 'Datos de empleados en localStorage no es un array', { employees });
        return null;
      }

      const employee = employees.find((e: any) => (e.company_id ?? e.companyId) === companyId && e.id === employeeId);
      if (!employee) {
        logger.info('Data', 'Empleado no encontrado en localStorage', { companyId, employeeId });
        return null;
      }

      const normalized = normalizeEmployeeRow(employee);
      const validationResult = DataValidator.validateEmployee(normalized);
      if (validationResult.isValid) {
        logger.info('Data', 'Empleado encontrado y validado en localStorage', { companyId, employeeId });
        return normalized;
      } else {
        logger.warn('Data', 'Empleado encontrado en localStorage pero con datos inválidos', { 
          companyId, 
          employeeId, 
          errors: validationResult.errors 
        });
        return null;
      }
    } catch (error) {
      logger.error('Data', 'Error obteniendo empleado de localStorage', { companyId, employeeId, error: (error as Error).message });
      return null;
    }
  }
}

export async function saveEmployee(employee: Employee): Promise<Employee> {
  const companyId = normalizeCompanyId(employee);
  logger.info('Data', 'Guardando empleado', { employeeId: employee.id, companyId });
  
  if (!validateAndLog(() => DataValidator.validateEmployee(employee), 'Data', 'validación de empleado')) {
    throw new Error('Datos de empleado inválidos');
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const payload = employeeToDbRow(companyId, employee);
      const { data, error } = await supabase
        .from('employees')
        .upsert([payload], { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        logger.error('Data', 'Error guardando empleado', { employeeId: employee.id, error: error.message });
        throw new Error(error.message);
      }

      logger.info('Data', 'Empleado guardado exitosamente', { employeeId: employee.id });
      return normalizeEmployeeRow(data);
    } catch (error) {
      logger.error('Data', 'Error en la operación de guardar empleado', { employeeId: employee.id, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const employeesJson = localStorage.getItem('employees');
      let employees = employeesJson ? JSON.parse(employeesJson) : [];

      if (!Array.isArray(employees)) {
        employees = [];
      }

      const normalized = normalizeEmployeeRow({ ...employee, company_id: companyId });
      const existingIndex = employees.findIndex((e: any) => e.id === employee.id);
      if (existingIndex >= 0) {
        employees[existingIndex] = normalized;
      } else {
        employees.push(normalized);
      }

      localStorage.setItem('employees', JSON.stringify(employees));
      logger.info('Data', 'Empleado guardado en localStorage', { employeeId: employee.id });
      return normalized;
    } catch (error) {
      logger.error('Data', 'Error guardando empleado en localStorage', { employeeId: employee.id, error: (error as Error).message });
      throw error;
    }
  }
}

export async function createEmployee(
  companyId: string,
  input: {
    number: number;
    name: string;
    position: string;
    housing?: string;
    isDriver?: boolean;
    startDate?: string;
  }
): Promise<Employee[]> {
  const id = `${companyId}-${input.number}-${Date.now().toString(36)}`;
  const employee: Employee = {
    id,
    companyId,
    company_id: companyId,
    number: input.number,
    name: input.name,
    position: input.position,
    housing: input.housing,
    isDriver: Boolean(input.isDriver),
    is_driver: Boolean(input.isDriver),
    startDate: input.startDate,
    start_date: input.startDate,
  };
  await saveEmployee(employee);
  return listEmployees(companyId);
}

export async function deleteEmployee(companyId: string, employeeId: string): Promise<boolean> {
  logger.info('Data', 'Eliminando empleado', { companyId, employeeId });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    return false;
  }
  
  if (!validateAndLog(() => DataValidator.validateEmployeeId(employeeId), 'Data', 'validación de ID de empleado')) {
    return false;
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('employees')
        .delete()
        .match({ id: employeeId, company_id: companyId });

      if (error) {
        logger.error('Data', 'Error eliminando empleado', { companyId, employeeId, error: error.message });
        return false;
      }

      logger.info('Data', 'Empleado eliminado exitosamente', { companyId, employeeId });
      return true;
    } catch (error) {
      logger.error('Data', 'Error en la operación de eliminar empleado', { companyId, employeeId, error: (error as Error).message });
      return false;
    }
  } else {
    // Modo localStorage
    try {
      const employeesJson = localStorage.getItem('employees');
      let employees = employeesJson ? JSON.parse(employeesJson) : [];

      if (!Array.isArray(employees)) {
        employees = [];
      }

      const filteredEmployees = employees.filter((e: any) => !(e.id === employeeId && e.company_id === companyId));
      localStorage.setItem('employees', JSON.stringify(filteredEmployees));
      
      logger.info('Data', 'Empleado eliminado de localStorage', { companyId, employeeId });
      return true;
    } catch (error) {
      logger.error('Data', 'Error eliminando empleado de localStorage', { companyId, employeeId, error: (error as Error).message });
      return false;
    }
  }
}

// Operaciones CRUD para registros de asistencia
export async function listAttendanceLogs(companyId: string, options: { 
  employeeId?: string; 
  from?: string; 
  to?: string; 
  limit?: number; 
  offset?: number 
} = {}): Promise<AttendanceLog[]> {
  logger.info('Data', 'Listando registros de asistencia', { companyId, options });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    return [];
  }

  if (options.employeeId && !validateAndLog(() => DataValidator.validateEmployeeId(options.employeeId!), 'Data', 'validación de ID de empleado')) {
    return [];
  }

  if (options.from && !validateAndLog(() => DataValidator.validateTimestamp(options.from!), 'Data', 'validación de fecha inicial')) {
    return [];
  }

  if (options.to && !validateAndLog(() => DataValidator.validateTimestamp(options.to!), 'Data', 'validación de fecha final')) {
    return [];
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      let query = supabase
        .from('attendance_logs')
        .select('*')
        .eq('company_id', companyId)
        .order('timestamp', { ascending: false });

      if (options.employeeId) {
        query = query.eq('employee_id', options.employeeId);
      }

      if (options.from) {
        query = query.gte('timestamp', options.from);
      }

      if (options.to) {
        query = query.lte('timestamp', options.to);
      }

      if (options.limit) {
        query = query.limit(options.limit);
      }

      if (options.offset) {
        query = query.offset(options.offset);
      }

      const { data, error } = await query;

      if (error) {
        logger.error('Data', 'Error obteniendo registros de asistencia', { companyId, error: error.message });
        throw new Error(error.message);
      }

      if (!Array.isArray(data)) {
        logger.warn('Data', 'Datos de asistencia no es un array', { data });
        return [];
      }

      const normalized = data.map(normalizeAttendanceRow);
      logger.info('Data', `Retornando ${normalized.length} registros de asistencia`, { companyId });
      return normalized;
    } catch (error) {
      logger.error('Data', 'Error en la operación de listar asistencia', { companyId, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const logsJson = localStorage.getItem('attendance_logs');
      const logs = logsJson ? JSON.parse(logsJson) : [];
      
      if (!Array.isArray(logs)) {
        logger.warn('Data', 'Datos de asistencia en localStorage no es un array', { logs });
        return [];
      }

      let filteredLogs = logs.filter((log: any) => (log.company_id ?? log.companyId) === companyId);

      if (options.employeeId) {
        filteredLogs = filteredLogs.filter((log: any) => (log.employee_id ?? log.employeeId) === options.employeeId);
      }

      if (options.from) {
        const fromDate = new Date(options.from);
        filteredLogs = filteredLogs.filter((log: any) => new Date(log.ts) >= fromDate);
      }

      if (options.to) {
        const toDate = new Date(options.to);
        filteredLogs = filteredLogs.filter((log: any) => new Date(log.ts) <= toDate);
      }

      // Ordenar por timestamp descendente
      filteredLogs.sort((a: any, b: any) => new Date((b.ts ?? b.timestamp) || '').getTime() - new Date((a.ts ?? a.timestamp) || '').getTime());

      // Aplicar limit y offset
      if (options.offset) {
        filteredLogs = filteredLogs.slice(options.offset);
      }

      if (options.limit) {
        filteredLogs = filteredLogs.slice(0, options.limit);
      }

      const normalized = filteredLogs.map(normalizeAttendanceRow);
      logger.info('Data', `Retornando ${normalized.length} registros de asistencia desde localStorage`, { companyId });
      return normalized;
    } catch (error) {
      logger.error('Data', 'Error obteniendo asistencia de localStorage', { companyId, error: (error as Error).message });
      return [];
    }
  }
}

export async function saveAttendanceLog(log: AttendanceLog): Promise<AttendanceLog> {
  const companyId = normalizeCompanyId(log);
  const employeeId = normalizeEmployeeId(log);
  logger.info('Data', 'Guardando registro de asistencia', { logId: log.id, companyId, employeeId });
  
  if (!log || typeof log !== 'object') {
    logger.error('Data', 'Registro de asistencia inválido', { log });
    throw new Error('Registro de asistencia inválido');
  }

  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    throw new Error('ID de compañía inválido');
  }
  
  if (!validateAndLog(() => DataValidator.validateEmployeeId(employeeId), 'Data', 'validación de ID de empleado')) {
    throw new Error('ID de empleado inválido');
  }
  
  if (!validateAndLog(() => DataValidator.validateTimestamp(log.ts), 'Data', 'validación de timestamp')) {
    throw new Error('Timestamp inválido');
  }

  if (log.type !== 'IN' && log.type !== 'OUT') {
    logger.error('Data', 'Tipo de registro inválido', { type: log.type });
    throw new Error('Tipo de registro inválido (debe ser IN o OUT)');
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const payload = attendanceToDbRow(companyId, log);
      const { data, error } = await supabase
        .from('attendance_logs')
        .upsert([payload], { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        logger.error('Data', 'Error guardando registro de asistencia', { logId: log.id, error: error.message });
        throw new Error(error.message);
      }

      logger.info('Data', 'Registro de asistencia guardado exitosamente', { logId: log.id });
      return normalizeAttendanceRow(data);
    } catch (error) {
      logger.error('Data', 'Error en la operación de guardar asistencia', { logId: log.id, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const logsJson = localStorage.getItem('attendance_logs');
      let logs = logsJson ? JSON.parse(logsJson) : [];

      if (!Array.isArray(logs)) {
        logs = [];
      }

      const normalized = normalizeAttendanceRow({ ...log, company_id: companyId, employee_id: employeeId });
      const existingIndex = logs.findIndex((l: any) => l.id === log.id);
      if (existingIndex >= 0) {
        logs[existingIndex] = normalized;
      } else {
        logs.push(normalized);
      }

      localStorage.setItem('attendance_logs', JSON.stringify(logs));
      logger.info('Data', 'Registro de asistencia guardado en localStorage', { logId: log.id });
      return normalized;
    } catch (error) {
      logger.error('Data', 'Error guardando asistencia en localStorage', { logId: log.id, error: (error as Error).message });
      throw error;
    }
  }
}

export async function createAttendanceLog(
  companyId: string,
  payload: {
    id: string;
    companyId?: string;
    employeeId: string;
    type: 'IN' | 'OUT';
    ts: string;
    source: string;
    videoPath?: string;
  }
): Promise<AttendanceLog> {
  const log: AttendanceLog = {
    id: payload.id,
    companyId,
    company_id: companyId,
    employeeId: payload.employeeId,
    employee_id: payload.employeeId,
    type: payload.type,
    ts: payload.ts,
    source: payload.source,
    videoPath: payload.videoPath,
    video_path: payload.videoPath,
  };
  return saveAttendanceLog(log);
}

// Operaciones CRUD para adelantos
export async function listAdvances(companyId: string, options: { 
  employeeId?: string; 
  from?: string; 
  to?: string; 
  limit?: number; 
  offset?: number 
} = {}): Promise<Advance[]> {
  logger.info('Data', 'Listando adelantos', { companyId, options });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    return [];
  }

  if (options.employeeId && !validateAndLog(() => DataValidator.validateEmployeeId(options.employeeId!), 'Data', 'validación de ID de empleado')) {
    return [];
  }

  if (options.from && !validateAndLog(() => DataValidator.validateTimestamp(options.from!), 'Data', 'validación de fecha inicial')) {
    return [];
  }

  if (options.to && !validateAndLog(() => DataValidator.validateTimestamp(options.to!), 'Data', 'validación de fecha final')) {
    return [];
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      let query = supabase
        .from('advances')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });

      if (options.employeeId) {
        query = query.eq('employee_id', options.employeeId);
      }

      if (options.from) {
        query = query.gte('advance_date', options.from.slice(0, 10));
      }

      if (options.to) {
        query = query.lte('advance_date', options.to.slice(0, 10));
      }

      if (options.limit) {
        query = query.limit(options.limit);
      }

      if (options.offset) {
        query = query.offset(options.offset);
      }

      const { data, error } = await query;

      if (error) {
        logger.error('Data', 'Error obteniendo adelantos', { companyId, error: error.message });
        throw new Error(error.message);
      }

      if (!Array.isArray(data)) {
        logger.warn('Data', 'Datos de adelantos no es un array', { data });
        return [];
      }

      const normalized = data.map(normalizeAdvanceRow);
      logger.info('Data', `Retornando ${normalized.length} adelantos`, { companyId });
      return normalized;
    } catch (error) {
      logger.error('Data', 'Error en la operación de listar adelantos', { companyId, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const advancesJson = localStorage.getItem('advances');
      const advances = advancesJson ? JSON.parse(advancesJson) : [];
      
      if (!Array.isArray(advances)) {
        logger.warn('Data', 'Datos de adelantos en localStorage no es un array', { advances });
        return [];
      }

      let filteredAdvances = advances.filter((adv: any) => (adv.company_id ?? adv.companyId) === companyId);

      if (options.employeeId) {
        filteredAdvances = filteredAdvances.filter((adv: any) => (adv.employee_id ?? adv.employeeId) === options.employeeId);
      }

      if (options.from) {
        const fromDate = new Date(options.from);
        filteredAdvances = filteredAdvances.filter((adv: any) => new Date(adv.ts) >= fromDate);
      }

      if (options.to) {
        const toDate = new Date(options.to);
        filteredAdvances = filteredAdvances.filter((adv: any) => new Date(adv.ts) <= toDate);
      }

      // Ordenar por timestamp descendente
      filteredAdvances.sort((a: any, b: any) => new Date((b.ts ?? b.created_at) || '').getTime() - new Date((a.ts ?? a.created_at) || '').getTime());

      // Aplicar limit y offset
      if (options.offset) {
        filteredAdvances = filteredAdvances.slice(options.offset);
      }

      if (options.limit) {
        filteredAdvances = filteredAdvances.slice(0, options.limit);
      }

      const normalized = filteredAdvances.map(normalizeAdvanceRow);
      logger.info('Data', `Retornando ${normalized.length} adelantos desde localStorage`, { companyId });
      return normalized;
    } catch (error) {
      logger.error('Data', 'Error obteniendo adelantos de localStorage', { companyId, error: (error as Error).message });
      return [];
    }
  }
}

export async function saveAdvance(advance: Advance): Promise<Advance> {
  const companyId = normalizeCompanyId(advance);
  const employeeId = normalizeEmployeeId(advance);
  logger.info('Data', 'Guardando adelanto', { advanceId: advance.id, companyId, employeeId });
  
  if (!advance || typeof advance !== 'object') {
    logger.error('Data', 'Adelanto inválido', { advance });
    throw new Error('Adelanto inválido');
  }

  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    throw new Error('ID de compañía inválido');
  }
  
  if (!validateAndLog(() => DataValidator.validateEmployeeId(employeeId), 'Data', 'validación de ID de empleado')) {
    throw new Error('ID de empleado inválido');
  }
  
  if (!validateAndLog(() => DataValidator.validateTimestamp(advance.ts), 'Data', 'validación de timestamp')) {
    throw new Error('Timestamp inválido');
  }

  if (!validateAndLog(() => DataValidator.validateMonetaryValue(advance.amount), 'Data', 'validación de cantidad monetaria')) {
    throw new Error('Cantidad de adelanto inválida');
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const company = await getCompanyProfile(companyId);
      const payload = advanceToDbRow(companyId, advance, company?.currency ?? null);
      const { data, error } = await supabase
        .from('advances')
        .upsert([payload], { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        logger.error('Data', 'Error guardando adelanto', { advanceId: advance.id, error: error.message });
        throw new Error(error.message);
      }

      logger.info('Data', 'Adelanto guardado exitosamente', { advanceId: advance.id });
      return normalizeAdvanceRow(data);
    } catch (error) {
      logger.error('Data', 'Error en la operación de guardar adelanto', { advanceId: advance.id, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const advancesJson = localStorage.getItem('advances');
      let advances = advancesJson ? JSON.parse(advancesJson) : [];

      if (!Array.isArray(advances)) {
        advances = [];
      }

      const normalized = normalizeAdvanceRow({ ...advance, company_id: companyId, employee_id: employeeId });
      const existingIndex = advances.findIndex((a: any) => a.id === advance.id);
      if (existingIndex >= 0) {
        advances[existingIndex] = normalized;
      } else {
        advances.push(normalized);
      }

      localStorage.setItem('advances', JSON.stringify(advances));
      logger.info('Data', 'Adelanto guardado en localStorage', { advanceId: advance.id });
      return normalized;
    } catch (error) {
      logger.error('Data', 'Error guardando adelanto en localStorage', { advanceId: advance.id, error: (error as Error).message });
      throw error;
    }
  }
}

export async function createAdvance(companyId: string, advance: Advance): Promise<Advance> {
  const payload: Advance = {
    ...advance,
    companyId,
    company_id: companyId,
    employeeId: advance.employeeId ?? advance.employee_id ?? '',
    employee_id: advance.employeeId ?? advance.employee_id ?? '',
  };
  return saveAdvance(payload);
}

// Operaciones CRUD para ubicaciones de vivienda
export async function listHousingLocations(companyId: string): Promise<HousingLocation[]> {
  logger.info('Data', 'Listando ubicaciones de vivienda', { companyId });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    return [];
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('housing_locations')
        .select('*')
        .eq('company_id', companyId)
        .order('name', { ascending: true });

      if (error) {
        logger.error('Data', 'Error obteniendo ubicaciones de vivienda', { companyId, error: error.message });
        throw new Error(error.message);
      }

      if (!Array.isArray(data)) {
        logger.warn('Data', 'Datos de vivienda no es un array', { data });
        return [];
      }

      logger.info('Data', `Retornando ${data.length} ubicaciones de vivienda`, { companyId });
      return data;
    } catch (error) {
      logger.error('Data', 'Error en la operación de listar vivienda', { companyId, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const housingJson = localStorage.getItem('housing_locations');
      const housing = housingJson ? JSON.parse(housingJson) : [];
      
      if (!Array.isArray(housing)) {
        logger.warn('Data', 'Datos de vivienda en localStorage no es un array', { housing });
        return [];
      }

      const companyHousing = housing.filter((h: any) => h.company_id === companyId);

      logger.info('Data', `Retornando ${companyHousing.length} ubicaciones de vivienda desde localStorage`, { companyId });
      return companyHousing;
    } catch (error) {
      logger.error('Data', 'Error obteniendo vivienda de localStorage', { companyId, error: (error as Error).message });
      return [];
    }
  }
}

export async function upsertHousingLocation(companyId: string, location: Omit<HousingLocation, 'company_id'>): Promise<HousingLocation[]> {
  logger.info('Data', 'Insertando/actualizando ubicación de vivienda', { companyId, locationId: location.id });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    throw new Error('ID de compañía inválido');
  }

  if (!location || typeof location !== 'object' || !location.id || !location.name || !location.address) {
    logger.error('Data', 'Ubicación de vivienda incompleta', { location });
    throw new Error('Ubicación de vivienda incompleta');
  }

  const fullLocation: HousingLocation = {
    ...location,
    company_id: companyId
  };

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('housing_locations')
        .upsert([fullLocation], { onConflict: 'id' });

      if (error) {
        logger.error('Data', 'Error insertando/actualizando ubicación de vivienda', { locationId: location.id, error: error.message });
        throw new Error(error.message);
      }

      // Retornar la lista actualizada
      const updatedList = await listHousingLocations(companyId);
      logger.info('Data', 'Ubicación de vivienda guardada exitosamente', { locationId: location.id });
      return updatedList;
    } catch (error) {
      logger.error('Data', 'Error en la operación de vivienda', { locationId: location.id, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const housingJson = localStorage.getItem('housing_locations');
      let housing = housingJson ? JSON.parse(housingJson) : [];

      if (!Array.isArray(housing)) {
        housing = [];
      }

      const existingIndex = housing.findIndex((h: any) => h.id === location.id && h.company_id === companyId);
      if (existingIndex >= 0) {
        housing[existingIndex] = fullLocation;
      } else {
        housing.push(fullLocation);
      }

      localStorage.setItem('housing_locations', JSON.stringify(housing));
      
      // Retornar la lista actualizada
      const updatedList = await listHousingLocations(companyId);
      logger.info('Data', 'Ubicación de vivienda guardada en localStorage', { locationId: location.id });
      return updatedList;
    } catch (error) {
      logger.error('Data', 'Error guardando vivienda en localStorage', { locationId: location.id, error: (error as Error).message });
      throw error;
    }
  }
}

export async function deleteHousingLocation(companyId: string, locationId: string): Promise<HousingLocation[]> {
  logger.info('Data', 'Eliminando ubicación de vivienda', { companyId, locationId });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    throw new Error('ID de compañía inválido');
  }

  if (!locationId) {
    logger.error('Data', 'ID de ubicación de vivienda inválido', { locationId });
    throw new Error('ID de ubicación de vivienda inválido');
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('housing_locations')
        .delete()
        .match({ id: locationId, company_id: companyId });

      if (error) {
        logger.error('Data', 'Error eliminando ubicación de vivienda', { locationId, error: error.message });
        throw new Error(error.message);
      }

      // Retornar la lista actualizada
      const updatedList = await listHousingLocations(companyId);
      logger.info('Data', 'Ubicación de vivienda eliminada exitosamente', { locationId });
      return updatedList;
    } catch (error) {
      logger.error('Data', 'Error en la operación de eliminar vivienda', { locationId, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const housingJson = localStorage.getItem('housing_locations');
      let housing = housingJson ? JSON.parse(housingJson) : [];

      if (!Array.isArray(housing)) {
        housing = [];
      }

      const filteredHousing = housing.filter((h: any) => !(h.id === locationId && h.company_id === companyId));
      localStorage.setItem('housing_locations', JSON.stringify(filteredHousing));
      
      // Retornar la lista actualizada
      const updatedList = await listHousingLocations(companyId);
      logger.info('Data', 'Ubicación de vivienda eliminada de localStorage', { locationId });
      return updatedList;
    } catch (error) {
      logger.error('Data', 'Error eliminando vivienda de localStorage', { locationId, error: (error as Error).message });
      throw error;
    }
  }
}

// Operaciones CRUD para configuración de compañía
export async function loadCompanyConfig(companyId: string): Promise<CompanyConfig | null> {
  logger.info('Data', 'Cargando configuración de compañía', { companyId });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    return null;
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('company_configs')
        .select('config')
        .eq('company_id', companyId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') { // No se encontró el registro
          logger.info('Data', 'Configuración de compañía no encontrada', { companyId });
          return null;
        }
        logger.error('Data', 'Error obteniendo configuración de compañía', { companyId, error: error.message });
        throw new Error(error.message);
      }

      if (!data || !data.config) {
        logger.info('Data', 'Configuración de compañía no encontrada (sin datos)', { companyId });
        return null;
      }

      // Validar la configuración antes de retornar
      const configValidation = DataValidator.validateCompanyConfig(data.config);
      if (!configValidation.isValid) {
        logger.warn('Data', 'Configuración de compañía encontrada pero con datos inválidos', { 
          companyId, 
          errors: configValidation.errors 
        });
        return null;
      }

      logger.info('Data', 'Configuración de compañía cargada exitosamente', { companyId });
      return data.config;
    } catch (error) {
      logger.error('Data', 'Error en la operación de cargar configuración', { companyId, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const configsJson = localStorage.getItem('company_configs');
      const configs = configsJson ? JSON.parse(configsJson) : {};
      
      if (typeof configs !== 'object' || configs === null) {
        logger.warn('Data', 'Datos de configuración en localStorage no es un objeto', { configs });
        return null;
      }

      const companyConfig = configs[companyId];
      if (!companyConfig) {
        logger.info('Data', 'Configuración de compañía no encontrada en localStorage', { companyId });
        return null;
      }

      // Validar la configuración antes de retornar
      const configValidation = DataValidator.validateCompanyConfig(companyConfig);
      if (!configValidation.isValid) {
        logger.warn('Data', 'Configuración de compañía encontrada en localStorage pero con datos inválidos', { 
          companyId, 
          errors: configValidation.errors 
        });
        return null;
      }

      logger.info('Data', 'Configuración de compañía cargada desde localStorage', { companyId });
      return companyConfig;
    } catch (error) {
      logger.error('Data', 'Error cargando configuración de localStorage', { companyId, error: (error as Error).message });
      return null;
    }
  }
}

export async function saveCompanyConfig(companyId: string, config: CompanyConfig): Promise<void> {
  logger.info('Data', 'Guardando configuración de compañía', { companyId });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    throw new Error('ID de compañía inválido');
  }

  if (!validateAndLog(() => DataValidator.validateCompanyConfig(config), 'Data', 'validación de configuración de compañía')) {
    throw new Error('Configuración de compañía inválida');
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('company_configs')
        .upsert([{ company_id: companyId, config }], { onConflict: 'company_id' });

      if (error) {
        logger.error('Data', 'Error guardando configuración de compañía', { companyId, error: error.message });
        throw new Error(error.message);
      }

      logger.info('Data', 'Configuración de compañía guardada exitosamente', { companyId });
    } catch (error) {
      logger.error('Data', 'Error en la operación de guardar configuración', { companyId, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const configsJson = localStorage.getItem('company_configs');
      const configs = configsJson ? JSON.parse(configsJson) : {};
      
      configs[companyId] = config;
      localStorage.setItem('company_configs', JSON.stringify(configs));
      
      logger.info('Data', 'Configuración de compañía guardada en localStorage', { companyId });
    } catch (error) {
      logger.error('Data', 'Error guardando configuración en localStorage', { companyId, error: (error as Error).message });
      throw error;
    }
  }
}

// Operaciones CRUD para registros de ausencia
export async function listAbsenceRecords(companyId: string, options: { 
  employeeId?: string; 
  from?: string; 
  to?: string; 
  status?: 'aviso' | 'no_aviso';
  limit?: number; 
  offset?: number 
} = {}): Promise<AbsenceRecord[]> {
  logger.info('Data', 'Listando registros de ausencia', { companyId, options });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    return [];
  }

  if (options.employeeId && !validateAndLog(() => DataValidator.validateEmployeeId(options.employeeId!), 'Data', 'validación de ID de empleado')) {
    return [];
  }

  if (options.from && !validateAndLog(() => DataValidator.validateTimestamp(options.from!), 'Data', 'validación de fecha inicial')) {
    return [];
  }

  if (options.to && !validateAndLog(() => DataValidator.validateTimestamp(options.to!), 'Data', 'validación de fecha final')) {
    return [];
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      let query = supabase
        .from('absence_records')
        .select('*')
        .eq('company_id', companyId)
        .order('absence_date', { ascending: false });

      if (options.employeeId) {
        query = query.eq('employee_id', options.employeeId);
      }

      if (options.from) {
        query = query.gte('absence_date', options.from.slice(0, 10));
      }

      if (options.to) {
        query = query.lte('absence_date', options.to.slice(0, 10));
      }

      if (options.status) {
        query = query.eq('status', options.status);
      }

      if (options.limit) {
        query = query.limit(options.limit);
      }

      if (options.offset) {
        query = query.offset(options.offset);
      }

      const { data, error } = await query;

      if (error) {
        logger.error('Data', 'Error obteniendo registros de ausencia', { companyId, error: error.message });
        throw new Error(error.message);
      }

      if (!Array.isArray(data)) {
        logger.warn('Data', 'Datos de ausencia no es un array', { data });
        return [];
      }

      const normalized = data.map(normalizeAbsenceRow);
      logger.info('Data', `Retornando ${normalized.length} registros de ausencia`, { companyId });
      return normalized;
    } catch (error) {
      logger.error('Data', 'Error en la operación de listar ausencia', { companyId, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const recordsJson = localStorage.getItem('absence_records');
      const records = recordsJson ? JSON.parse(recordsJson) : [];
      
      if (!Array.isArray(records)) {
        logger.warn('Data', 'Datos de ausencia en localStorage no es un array', { records });
        return [];
      }

      let filteredRecords = records.filter((record: any) => (record.company_id ?? record.companyId) === companyId);

      if (options.employeeId) {
        filteredRecords = filteredRecords.filter((record: any) => (record.employee_id ?? record.employeeId) === options.employeeId);
      }

      if (options.from) {
        const fromDate = new Date(options.from);
        filteredRecords = filteredRecords.filter((record: any) => new Date(record.date) >= fromDate);
      }

      if (options.to) {
        const toDate = new Date(options.to);
        filteredRecords = filteredRecords.filter((record: any) => new Date(record.date) <= toDate);
      }

      if (options.status) {
        filteredRecords = filteredRecords.filter((record: any) => record.status === options.status);
      }

      // Ordenar por fecha descendente
      filteredRecords.sort((a: any, b: any) => new Date((b.date ?? b.absence_date) || '').getTime() - new Date((a.date ?? a.absence_date) || '').getTime());

      // Aplicar limit y offset
      if (options.offset) {
        filteredRecords = filteredRecords.slice(options.offset);
      }

      if (options.limit) {
        filteredRecords = filteredRecords.slice(0, options.limit);
      }

      const normalized = filteredRecords.map(normalizeAbsenceRow);
      logger.info('Data', `Retornando ${normalized.length} registros de ausencia desde localStorage`, { companyId });
      return normalized;
    } catch (error) {
      logger.error('Data', 'Error obteniendo ausencia de localStorage', { companyId, error: (error as Error).message });
      return [];
    }
  }
}

export async function saveAbsenceRecord(record: AbsenceRecord): Promise<AbsenceRecord> {
  const companyId = normalizeCompanyId(record);
  const employeeId = normalizeEmployeeId(record);
  logger.info('Data', 'Guardando registro de ausencia', { recordId: record.id, companyId, employeeId });
  
  if (!record || typeof record !== 'object') {
    logger.error('Data', 'Registro de ausencia inválido', { record });
    throw new Error('Registro de ausencia inválido');
  }

  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    throw new Error('ID de compañía inválido');
  }
  
  if (!validateAndLog(() => DataValidator.validateEmployeeId(employeeId), 'Data', 'validación de ID de empleado')) {
    throw new Error('ID de empleado inválido');
  }
  
  if (!record.date || !/^\d{4}-\d{2}-\d{2}$/.test(record.date)) {
    logger.error('Data', 'Fecha de ausencia inválida', { date: record.date });
    throw new Error('Fecha de ausencia inválida (debe ser YYYY-MM-DD)');
  }

  if (record.status !== 'aviso' && record.status !== 'no_aviso') {
    logger.error('Data', 'Estado de ausencia inválido', { status: record.status });
    throw new Error('Estado de ausencia inválido (debe ser "aviso" o "no_aviso")');
  }

  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const payload = absenceToDbRow(companyId, employeeId, record.date, record.status);
      const { data, error } = await supabase
        .from('absence_records')
        .upsert([payload], { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        logger.error('Data', 'Error guardando registro de ausencia', { recordId: record.id, error: error.message });
        throw new Error(error.message);
      }

      logger.info('Data', 'Registro de ausencia guardado exitosamente', { recordId: record.id });
      return normalizeAbsenceRow(data);
    } catch (error) {
      logger.error('Data', 'Error en la operación de guardar ausencia', { recordId: record.id, error: (error as Error).message });
      throw error;
    }
  } else {
    // Modo localStorage
    try {
      const recordsJson = localStorage.getItem('absence_records');
      let records = recordsJson ? JSON.parse(recordsJson) : [];

      if (!Array.isArray(records)) {
        records = [];
      }

      const normalized = normalizeAbsenceRow({ ...record, company_id: companyId, employee_id: employeeId });
      const existingIndex = records.findIndex((r: any) => r.id === record.id);
      if (existingIndex >= 0) {
        records[existingIndex] = normalized;
      } else {
        records.push(normalized);
      }

      localStorage.setItem('absence_records', JSON.stringify(records));
      logger.info('Data', 'Registro de ausencia guardado en localStorage', { recordId: record.id });
      return normalized;
    } catch (error) {
      logger.error('Data', 'Error guardando ausencia en localStorage', { recordId: record.id, error: (error as Error).message });
      throw error;
    }
  }
}

export async function upsertAbsence(
  companyId: string,
  employeeId: string,
  date: string,
  status: 'aviso' | 'no_aviso'
): Promise<AbsenceRecord> {
  const record: AbsenceRecord = {
    id: `${companyId}-${employeeId}-${date}`,
    companyId,
    company_id: companyId,
    employeeId,
    employee_id: employeeId,
    date,
    status,
  };
  return saveAbsenceRecord(record);
}

export async function uploadScanClip(
  companyId: string,
  employeeId: string,
  blob: Blob,
  options: { filenamePrefix?: string; contentType?: string } = {}
): Promise<{ path: string }> {
  if (!isSupabaseEnabled()) {
    return { path: '' };
  }
  const ext = (options.contentType ?? blob.type ?? '').includes('mp4')
    ? 'mp4'
    : (options.contentType ?? blob.type ?? '').includes('jpeg')
      ? 'jpg'
      : (options.contentType ?? blob.type ?? '').includes('png')
        ? 'png'
        : 'webm';
  const name = `${options.filenamePrefix ?? 'scan'}-${Date.now()}.${ext}`;
  const path = `${companyId}/${employeeId}/${name}`;
  const supabase = getSupabaseClient();
  const { error } = await supabase.storage
    .from('attendance_videos')
    .upload(path, blob, { contentType: options.contentType ?? blob.type ?? 'application/octet-stream', upsert: true });
  if (error) {
    logger.error('Data', 'Error subiendo evidencia', { companyId, employeeId, error: error.message });
    throw new Error(error.message);
  }
  return { path };
}

// Función para verificar si un empleado existe en una compañía
export async function employeeExists(companyId: string, employeeId: string): Promise<boolean> {
  logger.info('Data', 'Verificando existencia de empleado', { companyId, employeeId });
  
  if (!validateAndLog(() => DataValidator.validateCompanyId(companyId), 'Data', 'validación de ID de compañía')) {
    return false;
  }
  
  if (!validateAndLog(() => DataValidator.validateEmployeeId(employeeId), 'Data', 'validación de ID de empleado')) {
    return false;
  }

  try {
    const employee = await getEmployeeById(companyId, employeeId);
    const exists = !!employee;
    logger.info('Data', `Empleado ${exists ? 'existe' : 'no existe'}`, { companyId, employeeId });
    return exists;
  } catch (error) {
    logger.error('Data', 'Error verificando existencia de empleado', { companyId, employeeId, error: (error as Error).message });
    return false;
  }
}

// --- Work Shifts and Schedule Management ---

export type WorkShift = {
  id: string;
  companyId: string;
  name: string;
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  breakDurationMinutes: number;
  gracePeriodMinutes: number;
  overtimeThresholdMinutes: number;
  isActive: boolean;
  createdAt: string;
};

export type EmployeeShiftAssignment = {
  id: string;
  employeeId: string;
  shiftId: string;
  effectiveDate: string;
  endDate?: string;
  isActive: boolean;
  createdAt: string;
};

export async function listWorkShifts(companyId: string): Promise<WorkShift[]> {
  if (isSupabaseEnabled()) {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('work_shifts')
        .select('*')
        .eq('company_id', companyId)
        .eq('is_active', true)
        .order('name');

      if (error) {
        console.error('Error fetching work shifts:', error);
        return [];
      }

      if (!Array.isArray(data)) {
        console.warn('Work shifts data is not an array', { data });
        return [];
      }

      return data.map((shift: any) => ({
        id: shift.id,
        companyId: shift.company_id,
        name: shift.name,
        startTime: shift.start_time,
        endTime: shift.end_time,
        breakDurationMinutes: shift.break_duration_minutes,
        gracePeriodMinutes: shift.grace_period_minutes,
        overtimeThresholdMinutes: shift.overtime_threshold_minutes,
        isActive: shift.is_active,
        createdAt: shift.created_at,
      }));
    } catch (error) {
      console.error('Error in listWorkShifts:', error);
      return [];
    }
  } else {
    return [];
  }
}

export async function createWorkShift(companyId: string, shift: Omit<WorkShift, 'id' | 'companyId' | 'createdAt'>): Promise<WorkShift> {
  if (isSupabaseEnabled()) {
    try {
      const now = new Date().toISOString();
      const payload = {
        company_id: companyId,
        name: shift.name,
        start_time: shift.startTime,
        end_time: shift.endTime,
        break_duration_minutes: shift.breakDurationMinutes,
        grace_period_minutes: shift.gracePeriodMinutes,
        overtime_threshold_minutes: shift.overtimeThresholdMinutes,
        is_active: shift.isActive,
        created_at: now,
      };

      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('work_shifts')
        .insert(payload)
        .select()
        .single();

      if (error) {
        console.error('Error creating work shift:', error);
        throw error;
      }

      return {
        id: data.id,
        companyId: data.company_id,
        name: data.name,
        startTime: data.start_time,
        endTime: data.end_time,
        breakDurationMinutes: data.break_duration_minutes,
        gracePeriodMinutes: data.grace_period_minutes,
        overtimeThresholdMinutes: data.overtime_threshold_minutes,
        isActive: data.is_active,
        createdAt: data.created_at,
      };
    } catch (error) {
      console.error('Error in createWorkShift:', error);
      throw error;
    }
  } else {
    throw new Error('Work shift management requires Supabase');
  }
}

export async function assignEmployeeToShift(
  employeeId: string,
  shiftId: string,
  effectiveDate: string,
  endDate?: string
): Promise<EmployeeShiftAssignment> {
  if (isSupabaseEnabled()) {
    try {
      const now = new Date().toISOString();
      const payload = {
        employee_id: employeeId,
        shift_id: shiftId,
        effective_date: effectiveDate,
        end_date: endDate || null,
        is_active: true,
        created_at: now,
      };

      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('employee_shift_assignments')
        .insert(payload)
        .select()
        .single();

      if (error) {
        console.error('Error assigning employee to shift:', error);
        throw error;
      }

      return {
        id: data.id,
        employeeId: data.employee_id,
        shiftId: data.shift_id,
        effectiveDate: data.effective_date,
        endDate: data.end_date,
        isActive: data.is_active,
        createdAt: data.created_at,
      };
    } catch (error) {
      console.error('Error in assignEmployeeToShift:', error);
      throw error;
    }
  } else {
    throw new Error('Shift assignment requires Supabase');
  }
}

export async function getEmployeeCurrentShift(employeeId: string): Promise<WorkShift | null> {
  if (isSupabaseEnabled()) {
    try {
      const today = new Date().toISOString().split('T')[0];
      const supabase = getSupabaseClient();
      
      const { data, error } = await supabase
        .from('employee_shift_assignments')
        .select(`
          *,
          shift:work_shifts(*)
        `)
        .eq('employee_id', employeeId)
        .eq('is_active', true)
        .lte('effective_date', today)
        .or(`end_date.is.null,end_date.gte.${today}`)
        .order('effective_date', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No shift assignment found
          return null;
        }
        console.error('Error fetching employee current shift:', error);
        return null;
      }

      if (!data || !data.shift) {
        return null;
      }

      const shift = data.shift;
      return {
        id: shift.id,
        companyId: shift.company_id,
        name: shift.name,
        startTime: shift.start_time,
        endTime: shift.end_time,
        breakDurationMinutes: shift.break_duration_minutes,
        gracePeriodMinutes: shift.grace_period_minutes,
        overtimeThresholdMinutes: shift.overtime_threshold_minutes,
        isActive: shift.is_active,
        createdAt: shift.created_at,
      };
    } catch (error) {
      console.error('Error in getEmployeeCurrentShift:', error);
      return null;
    }
  } else {
    return null;
  }
}
