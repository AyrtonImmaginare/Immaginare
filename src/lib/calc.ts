import { validateAndLog } from './validation';
import { logger } from './logger';

export type AttendanceLog = {
  type: "IN" | "OUT";
  ts: string;
};

export type Employee = {
  companyId: string;
  position: string;
  hourlyRate?: number;
  housingDeduction?: number;
};

export function parseIsoLocal(ts: string) {
  // Validar el formato del timestamp
  if (!ts || typeof ts !== 'string') {
    logger.warn('Calc', 'Timestamp inválido proporcionado', { ts, type: typeof ts });
    throw new Error('Timestamp inválido');
  }

  // Validar formato ISO 8601 básico
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(ts)) {
    logger.warn('Calc', 'Formato de timestamp no es ISO 8601', { ts });
    throw new Error('Formato de timestamp inválido');
  }

  const date = new Date(ts);
  if (isNaN(date.getTime())) {
    logger.error('Calc', 'Timestamp no es una fecha válida', { ts });
    throw new Error('Fecha inválida');
  }

  return date;
}

export function formatDate(ts: string) {
  if (!validateAndLog(() => ({ 
    isValid: !!(ts && typeof ts === 'string'), 
    errors: ts ? [] : ['Timestamp no puede ser vacío'] 
  }), 'Calc', 'validación de timestamp')) {
    return 'Fecha inválida';
  }
  
  try {
    const d = parseIsoLocal(ts);
    return new Intl.DateTimeFormat("sv-SE", { year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  } catch (error) {
    logger.error('Calc', 'Error formateando fecha', { ts, error: (error as Error).message });
    return 'Fecha inválida';
  }
}

export function formatTime(ts: string) {
  if (!validateAndLog(() => ({ 
    isValid: !!(ts && typeof ts === 'string'), 
    errors: ts ? [] : ['Timestamp no puede ser vacío'] 
  }), 'Calc', 'validación de timestamp')) {
    return 'Hora inválida';
  }
  
  try {
    const d = parseIsoLocal(ts);
    return new Intl.DateTimeFormat("sv-SE", { hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
  } catch (error) {
    logger.error('Calc', 'Error formateando hora', { ts, error: (error as Error).message });
    return 'Hora inválida';
  }
}

export const MONEY_CURRENCY = "PLN";

export function formatCurrency(amount: number, currency: string = MONEY_CURRENCY) {
  if (!validateAndLog(() => ({ 
    isValid: typeof amount === 'number' && !isNaN(amount), 
    errors: typeof amount === 'number' && !isNaN(amount) ? [] : ['Cantidad debe ser un número válido'] 
  }), 'Calc', 'validación de cantidad monetaria')) {
    return 'NaN';
  }
  
  try {
    return new Intl.NumberFormat("pl-PL", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch (error) {
    logger.error('Calc', 'Error formateando moneda', { amount, currency, error: (error as Error).message });
    return 'Error de formato';
  }
}

export type WorkSession = {
  dateKey: string;
  inTs: string;
  outTs: string;
  hours: number;
};

function dateKey(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function computeWorkSessionsForEmployee(logs: AttendanceLog[]): WorkSession[] {
  if (!Array.isArray(logs)) {
    logger.error('Calc', 'Los registros de asistencia deben ser un array', { logs: typeof logs });
    return [];
  }

  if (logs.length === 0) {
    return [];
  }

  // Validar cada registro de asistencia
  for (const log of logs) {
    if (!log || typeof log !== 'object' || !log.type || !log.ts) {
      logger.warn('Calc', 'Registro de asistencia inválido encontrado', { log });
      continue;
    }
    
    if (log.type !== "IN" && log.type !== "OUT") {
      logger.warn('Calc', 'Tipo de registro inválido', { type: log.type });
      continue;
    }
    
    try {
      parseIsoLocal(log.ts);
    } catch (error) {
      logger.warn('Calc', 'Timestamp inválido en registro de asistencia', { ts: log.ts, error: (error as Error).message });
      continue;
    }
  }

  const sorted = [...logs]
    .filter(log => log && log.type && (log.type === "IN" || log.type === "OUT"))
    .sort((a, b) => {
      try {
        return parseIsoLocal(a.ts).getTime() - parseIsoLocal(b.ts).getTime();
      } catch {
        return 0;
      }
    });
    
  const sessions: WorkSession[] = [];
  let lastIn: AttendanceLog | null = null;

  for (const log of sorted) {
    if (log.type === "IN") {
      lastIn = log;
      continue;
    }
    if (log.type === "OUT" && lastIn) {
      try {
        const inD = parseIsoLocal(lastIn.ts);
        const outD = parseIsoLocal(log.ts);
        const diffHrs = Math.max(0, (outD.getTime() - inD.getTime()) / 36e5);
        
        // Validar que las horas sean razonables
        if (diffHrs > 24) {
          logger.warn('Calc', 'Sesión de trabajo excede 24 horas', { 
            inTs: lastIn.ts, 
            outTs: log.ts, 
            hours: diffHrs 
          });
          continue;
        }
        
        sessions.push({
          dateKey: dateKey(inD),
          inTs: lastIn.ts,
          outTs: log.ts,
          hours: Math.round(diffHrs * 100) / 100,
        });
        lastIn = null;
      } catch (error) {
        logger.error('Calc', 'Error calculando sesión de trabajo', { 
          inTs: lastIn.ts, 
          outTs: log.ts, 
          error: (error as Error).message 
        });
        lastIn = null;
      }
    }
  }

  return sessions;
}

export function sumHours(sessions: WorkSession[]) {
  if (!Array.isArray(sessions)) {
    logger.error('Calc', 'Las sesiones deben ser un array', { sessions: typeof sessions });
    return 0;
  }

  try {
    const total = Math.round(sessions.reduce((acc, s) => {
      if (typeof s.hours === 'number' && !isNaN(s.hours)) {
        return acc + s.hours;
      }
      logger.warn('Calc', 'Sesión con horas inválidas encontrada', { session: s });
      return acc;
    }, 0) * 100) / 100;
    
    return total;
  } catch (error) {
    logger.error('Calc', 'Error sumando horas', { error: (error as Error).message });
    return 0;
  }
}

export function monthKey(d: Date) {
  if (!(d instanceof Date) || isNaN(d.getTime())) {
    logger.error('Calc', 'Fecha inválida para monthKey', { date: d });
    throw new Error('Fecha inválida');
  }
  
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function inMonth(ts: string, ym: string) {
  if (!validateAndLog(() => ({ 
    isValid: !!(ts && ym), 
    errors: !ts ? ['Timestamp no puede ser vacío'] : !ym ? ['Mes no puede ser vacío'] : [] 
  }), 'Calc', 'validación de parámetros de mes')) {
    return false;
  }
  
  try {
    return monthKey(parseIsoLocal(ts)) === ym;
  } catch (error) {
    logger.error('Calc', 'Error verificando mes', { ts, ym, error: (error as Error).message });
    return false;
  }
}

function dayOfWeekFromDateKey(ymd: string) {
  if (!ymd || typeof ymd !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) {
    logger.error('Calc', 'Formato de fecha inválido para dayOfWeekFromDateKey', { ymd });
    throw new Error('Formato de fecha inválido');
  }
  
  const [yStr, mStr, dStr] = ymd.split("-");
  const y = Number(yStr);
  const m = Number(mStr) - 1;
  const d = Number(dStr);
  const date = new Date(y, m, d);
  
  if (isNaN(date.getTime())) {
    logger.error('Calc', 'Fecha inválida para dayOfWeekFromDateKey', { ymd });
    throw new Error('Fecha inválida');
  }
  
  return date.getDay();
}

export function isScheduledWorkday(employee: Pick<Employee, "companyId" | "position">, ymd: string) {
  if (!employee || !ymd) {
    logger.error('Calc', 'Parámetros inválidos para isScheduledWorkday', { employee: !!employee, ymd: !!ymd });
    return false;
  }
  
  try {
    const wd = dayOfWeekFromDateKey(ymd);
    // Domingo es 0, sábado es 6
    const off = new Set<number>([0]); // Domingo es día no laborable
    return !off.has(wd);
  } catch (error) {
    logger.error('Calc', 'Error verificando día laborable', { ymd, error: (error as Error).message });
    return false;
  }
}

export function expectedWorkdays(ym: string) {
  if (!ym || typeof ym !== 'string' || !/^\d{4}-\d{2}$/.test(ym)) {
    logger.error('Calc', 'Formato de mes inválido', { ym });
    return [];
  }
  
  try {
    const [yStr, mStr] = ym.split("-");
    const y = Number(yStr);
    const m = Number(mStr) - 1;
    const first = new Date(y, m, 1);
    const last = new Date(y, m + 1, 0);
    const days: string[] = [];
    
    if (isNaN(first.getTime()) || isNaN(last.getTime())) {
      logger.error('Calc', 'Fechas inválidas para cálculo de días laborables', { ym });
      return [];
    }
    
    for (let d = new Date(first); d <= last; d.setDate(d.getDate() + 1)) {
      const wd = d.getDay();
      const isWeekend = wd === 0; // Domingo
      if (!isWeekend) days.push(dateKey(d));
    }
    return days;
  } catch (error) {
    logger.error('Calc', 'Error calculando días laborables', { ym, error: (error as Error).message });
    return [];
  }
}

export function expectedWorkdaysForEmployee(ym: string, employee: Pick<Employee, "companyId" | "position">) {
  if (!ym || !employee) {
    logger.error('Calc', 'Parámetros inválidos para expectedWorkdaysForEmployee', { ym: !!ym, employee: !!employee });
    return [];
  }
  
  const allExpected = expectedWorkdays(ym);
  return allExpected.filter((d) => isScheduledWorkday(employee, d));
}

export type MonthlyPayrollRow = {
  employee: Employee;
  hours: number;
  gross: number;
  housingDeduction: number;
  advances: number;
  absences: number;
  absenceFines: number;
  net: number;
};

/**
 * Calcula la nómina mensual para un empleado
 */
export function calculateMonthlyPayrollForEmployee(
  employee: Employee,
  sessions: WorkSession[],
  advances: number = 0,
  absences: number = 0,
  absenceFine: number = 0
): MonthlyPayrollRow {
  if (!employee) {
    logger.error('Calc', 'Empleado no proporcionado para cálculo de nómina');
    throw new Error('Empleado no proporcionado');
  }

  const hours = sumHours(sessions);
  const hourlyRate = employee.hourlyRate || 0;
  
  if (typeof hourlyRate !== 'number' || isNaN(hourlyRate) || hourlyRate < 0) {
    logger.warn('Calc', 'Tarifa por hora inválida, usando 0', { hourlyRate, employeeId: employee.companyId });
  }
  
  const gross = Math.round(hours * hourlyRate * 100) / 100;
  const housingDeduction = employee.housingDeduction || 0;
  const absenceFines = Math.round(absences * absenceFine * 100) / 100;
  const net = Math.round((gross - housingDeduction - advances - absenceFines) * 100) / 100;

  return {
    employee,
    hours,
    gross,
    housingDeduction,
    advances,
    absences,
    absenceFines,
    net
  };
}

/**
 * Valida que un valor monetario esté dentro de límites razonables
 */
export function validateMonetaryValue(value: number, fieldName: string): boolean {
  if (typeof value !== 'number' || isNaN(value)) {
    logger.warn('Calc', `Valor no numérico para ${fieldName}`, { value });
    return false;
  }
  
  if (value < 0) {
    logger.warn('Calc', `Valor negativo no permitido para ${fieldName}`, { value });
    return false;
  }
  
  if (value > 999999999) { // 1 billón
    logger.warn('Calc', `Valor excesivamente alto para ${fieldName}`, { value });
    return false;
  }
  
  return true;
}