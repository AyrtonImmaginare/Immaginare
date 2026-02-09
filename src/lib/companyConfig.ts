import { logger } from './logger';
import { DataValidator } from './validation';
import { performSecurityCheck } from './security';

export interface BonusTier {
  minHours: number;
  bonusAmount: number;
}

export interface DepartmentConfig {
  name: string;
  positions: string[];
  overtimeAllowed: boolean;
  overtimeMultiplier: number;
}

export interface CompanyConfig {
  // Configuración general
  companyId: string;
  
  // Configuración de nómina
  hourlyRateDefault: number;
  housingDeductionDefault: number;
  absenceFineDefault: number;
  
  // Configuración de bonificaciones
  bonusTiers?: BonusTier[];
  
  // Configuración de departamentos
  departments?: DepartmentConfig[];
  
  // Configuración de horarios
  workStartTime?: string; // HH:MM
  workEndTime?: string; // HH:MM
  lunchBreakStart?: string; // HH:MM
  lunchBreakEnd?: string; // HH:MM
  
  // Configuración de seguridad
  requirePhotoEvidence?: boolean;
  requireVideoEvidence?: boolean;
  autoLogoutAfter?: number; // minutos
  
  // Configuración de notificaciones
  notifyAbsences?: boolean;
  notifyLateEntries?: boolean;
  notifyEarlyExits?: boolean;
  
  // Configuración de permisos
  allowAdvanceRequests?: boolean;
  allowLeaveRequests?: boolean;
  
  // Configuración de reportes
  weeklyReportDay?: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  monthlyReportDay?: number; // 1-31
  
  // Configuración de cálculos
  roundHoursToNearest?: number; // minutos (5, 10, 15, etc.)
  calculateOvertimeAfter?: number; // horas normales antes de horas extras
  overtimeMultiplier?: number;
  
  // Configuración regional
  locale?: string; // 'es-ES', 'pl-PL', etc.
  currency?: string; // 'EUR', 'PLN', etc.
  
  // Configuración de seguridad adicional
  maxConcurrentSessions?: number;
  sessionTimeout?: number; // minutos
  enforcePasswordPolicy?: boolean;
  
  // Fecha de actualización
  updatedAt?: string;
}

/**
 * Obtiene la configuración predeterminada para una compañía
 */
export function defaultCompanyConfig(overrides: Partial<CompanyConfig> = {}): CompanyConfig {
  const defaultConfig: CompanyConfig = {
    companyId: '',
    hourlyRateDefault: 27,
    housingDeductionDefault: 600,
    absenceFineDefault: 200,
    bonusTiers: [
      { minHours: 160, bonusAmount: 100 },
      { minHours: 180, bonusAmount: 200 },
      { minHours: 200, bonusAmount: 300 }
    ],
    departments: [],
    workStartTime: '08:00',
    workEndTime: '17:00',
    lunchBreakStart: '12:00',
    lunchBreakEnd: '13:00',
    requirePhotoEvidence: false,
    requireVideoEvidence: false,
    autoLogoutAfter: 240, // 4 horas
    notifyAbsences: true,
    notifyLateEntries: false,
    notifyEarlyExits: false,
    allowAdvanceRequests: true,
    allowLeaveRequests: true,
    weeklyReportDay: 'monday',
    monthlyReportDay: 1,
    roundHoursToNearest: 15, // Redondear a 15 minutos más cercanos
    calculateOvertimeAfter: 8, // Horas normales antes de horas extras
    overtimeMultiplier: 1.5,
    locale: 'pl-PL',
    currency: 'PLN',
    maxConcurrentSessions: 3,
    sessionTimeout: 120, // 2 horas
    enforcePasswordPolicy: true,
    updatedAt: new Date().toISOString(),
    ...overrides
  };

  // Validar la configuración predeterminada
  const validation = DataValidator.validateCompanyConfig(defaultConfig);
  if (!validation.isValid) {
    logger.warn('CompanyConfig', 'Configuración predeterminada contiene errores', { errors: validation.errors });
  }

  return defaultConfig;
}

/**
 * Valida una configuración de compañía
 */
export function validateCompanyConfig(config: CompanyConfig): boolean {
  if (!config) {
    logger.error('CompanyConfig', 'Configuración de compañía no puede ser nula');
    return false;
  }

  // Validar ID de compañía
  if (!config.companyId) {
    logger.error('CompanyConfig', 'ID de compañía es requerido');
    return false;
  }

  const idValidation = DataValidator.validateCompanyId(config.companyId);
  if (!idValidation.isValid) {
    logger.error('CompanyConfig', 'ID de compañía inválido', { errors: idValidation.errors });
    return false;
  }

  // Validar campos numéricos
  if (typeof config.hourlyRateDefault !== 'number' || config.hourlyRateDefault < 0) {
    logger.error('CompanyConfig', 'Tarifa por hora predeterminada inválida', { value: config.hourlyRateDefault });
    return false;
  }

  if (typeof config.housingDeductionDefault !== 'number' || config.housingDeductionDefault < 0) {
    logger.error('CompanyConfig', 'Deducción de vivienda predeterminada inválida', { value: config.housingDeductionDefault });
    return false;
  }

  if (typeof config.absenceFineDefault !== 'number' || config.absenceFineDefault < 0) {
    logger.error('CompanyConfig', 'Multa por ausencia predeterminada inválida', { value: config.absenceFineDefault });
    return false;
  }

  // Validar rangos razonables
  if (config.hourlyRateDefault > 1000) {
    logger.warn('CompanyConfig', 'Tarifa por hora predeterminada parece excesiva', { value: config.hourlyRateDefault });
  }

  if (config.housingDeductionDefault > 10000) {
    logger.warn('CompanyConfig', 'Deducción de vivienda predeterminada parece excesiva', { value: config.housingDeductionDefault });
  }

  if (config.absenceFineDefault > 1000) {
    logger.warn('CompanyConfig', 'Multa por ausencia predeterminada parece excesiva', { value: config.absenceFineDefault });
  }

  // Validar configuración de bonificaciones
  if (config.bonusTiers) {
    for (let i = 0; i < config.bonusTiers.length; i++) {
      const tier = config.bonusTiers[i];
      if (typeof tier.minHours !== 'number' || tier.minHours < 0) {
        logger.error('CompanyConfig', `Nivel de bonificación ${i} tiene horas mínimas inválidas`, { value: tier.minHours });
        return false;
      }
      if (typeof tier.bonusAmount !== 'number' || tier.bonusAmount < 0) {
        logger.error('CompanyConfig', `Nivel de bonificación ${i} tiene monto de bono inválido`, { value: tier.bonusAmount });
        return false;
      }
    }

    // Validar que los niveles estén en orden ascendente
    for (let i = 1; i < config.bonusTiers.length; i++) {
      if (config.bonusTiers[i].minHours <= config.bonusTiers[i - 1].minHours) {
        logger.error('CompanyConfig', `Niveles de bonificación no están en orden ascendente`, { 
          index: i,
          currentMin: config.bonusTiers[i].minHours,
          previousMin: config.bonusTiers[i - 1].minHours
        });
        return false;
      }
    }
  }

  // Validar horas de trabajo
  if (config.workStartTime && !isValidTimeFormat(config.workStartTime)) {
    logger.error('CompanyConfig', 'Formato de hora de inicio de trabajo inválido', { value: config.workStartTime });
    return false;
  }

  if (config.workEndTime && !isValidTimeFormat(config.workEndTime)) {
    logger.error('CompanyConfig', 'Formato de hora de fin de trabajo inválido', { value: config.workEndTime });
    return false;
  }

  if (config.lunchBreakStart && !isValidTimeFormat(config.lunchBreakStart)) {
    logger.error('CompanyConfig', 'Formato de hora de inicio de almuerzo inválido', { value: config.lunchBreakStart });
    return false;
  }

  if (config.lunchBreakEnd && !isValidTimeFormat(config.lunchBreakEnd)) {
    logger.error('CompanyConfig', 'Formato de hora de fin de almuerzo inválido', { value: config.lunchBreakEnd });
    return false;
  }

  // Validar configuración de seguridad
  if (config.autoLogoutAfter !== undefined && (typeof config.autoLogoutAfter !== 'number' || config.autoLogoutAfter < 0)) {
    logger.error('CompanyConfig', 'Tiempo de cierre de sesión automático inválido', { value: config.autoLogoutAfter });
    return false;
  }

  if (config.sessionTimeout !== undefined && (typeof config.sessionTimeout !== 'number' || config.sessionTimeout < 0)) {
    logger.error('CompanyConfig', 'Tiempo de expiración de sesión inválido', { value: config.sessionTimeout });
    return false;
  }

  if (config.maxConcurrentSessions !== undefined && (typeof config.maxConcurrentSessions !== 'number' || config.maxConcurrentSessions < 1)) {
    logger.error('CompanyConfig', 'Número máximo de sesiones concurrentes inválido', { value: config.maxConcurrentSessions });
    return false;
  }

  // Validar día de reporte semanal
  if (config.weeklyReportDay && !['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].includes(config.weeklyReportDay)) {
    logger.error('CompanyConfig', 'Día de reporte semanal inválido', { value: config.weeklyReportDay });
    return false;
  }

  // Validar día de reporte mensual
  if (config.monthlyReportDay && (typeof config.monthlyReportDay !== 'number' || config.monthlyReportDay < 1 || config.monthlyReportDay > 31)) {
    logger.error('CompanyConfig', 'Día de reporte mensual inválido', { value: config.monthlyReportDay });
    return false;
  }

  // Validar redondeo de horas
  if (config.roundHoursToNearest && ![1, 5, 10, 15, 30, 60].includes(config.roundHoursToNearest)) {
    logger.warn('CompanyConfig', 'Redondeo de horas no es un valor estándar', { value: config.roundHoursToNearest });
  }

  // Validar multiplicador de horas extras
  if (config.overtimeMultiplier !== undefined && (typeof config.overtimeMultiplier !== 'number' || config.overtimeMultiplier < 1)) {
    logger.error('CompanyConfig', 'Multiplicador de horas extras inválido', { value: config.overtimeMultiplier });
    return false;
  }

  // Validar configuración regional
  if (config.locale && typeof config.locale !== 'string') {
    logger.error('CompanyConfig', 'Configuración regional inválida', { value: config.locale });
    return false;
  }

  if (config.currency && typeof config.currency !== 'string') {
    logger.error('CompanyConfig', 'Moneda inválida', { value: config.currency });
    return false;
  }

  // Validar fechas
  if (config.updatedAt) {
    const dateValidation = DataValidator.validateTimestamp(config.updatedAt);
    if (!dateValidation.isValid) {
      logger.error('CompanyConfig', 'Fecha de actualización inválida', { value: config.updatedAt });
      return false;
    }
  }

  // Verificación de seguridad adicional
  const securityCheck = performSecurityCheck(config, 'Configuración de compañía');
  if (!securityCheck.passed) {
    logger.error('CompanyConfig', 'Configuración de compañía no pasó verificación de seguridad', { violations: securityCheck.violations });
    return false;
  }

  logger.debug('CompanyConfig', 'Configuración de compañía validada exitosamente', { companyId: config.companyId });
  return true;
}

/**
 * Verifica si un formato de hora es válido (HH:MM)
 */
function isValidTimeFormat(time: string): boolean {
  if (!time || typeof time !== 'string') {
    return false;
  }

  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
}

/**
 * Aplica configuración predeterminada a una configuración parcial
 */
export function applyDefaultCompanyConfig(partialConfig: Partial<CompanyConfig>): CompanyConfig {
  // Obtener la configuración predeterminada
  const defaultConfig = defaultCompanyConfig();

  // Combinar con la configuración parcial
  const mergedConfig: CompanyConfig = {
    ...defaultConfig,
    ...partialConfig,
    // Asegurar que companyId se mantenga si está en la configuración parcial
    companyId: partialConfig.companyId || defaultConfig.companyId,
    // Actualizar la fecha de modificación
    updatedAt: new Date().toISOString()
  };

  // Validar la configuración combinada
  if (!validateCompanyConfig(mergedConfig)) {
    logger.error('CompanyConfig', 'Configuración combinada no es válida', { companyId: mergedConfig.companyId });
    throw new Error('Configuración de compañía no válida');
  }

  return mergedConfig;
}

/**
 * Obtiene el bono correspondiente para un número de horas trabajadas
 */
export function getBonusForHours(hours: number, config: CompanyConfig): number {
  if (!config.bonusTiers || config.bonusTiers.length === 0) {
    return 0;
  }

  // Encontrar el nivel de bonificación más alto que cumpla con las horas trabajadas
  let maxBonus = 0;
  for (const tier of config.bonusTiers) {
    if (hours >= tier.minHours && tier.bonusAmount > maxBonus) {
      maxBonus = tier.bonusAmount;
    }
  }

  return maxBonus;
}

/**
 * Alias para getBonusForHours
 */
export function computeBonus(hours: number, config: CompanyConfig): number {
  return getBonusForHours(hours, config);
}

/**
 * Verifica si un empleado pertenece a un departamento específico
 */
export function isEmployeeInDepartment(employeePosition: string, departmentName: string, config: CompanyConfig): boolean {
  if (!config.departments || config.departments.length === 0) {
    return false;
  }

  const department = config.departments.find(dep => dep.name === departmentName);
  if (!department) {
    return false;
  }

  return department.positions.includes(employeePosition);
}

/**
 * Alias para isEmployeeInDepartment
 */
export function matchDepartment(employeePosition: string, departmentName: string, config: CompanyConfig): boolean {
  return isEmployeeInDepartment(employeePosition, departmentName, config);
}

/**
 * Verifica si un día es laboral para el empleado
 * Por ahora asume Lunes a Viernes
 */
export function isWorkdayForEmployee(date: Date, config: CompanyConfig): boolean {
  const day = date.getDay();
  // 0 = Domingo, 6 = Sábado
  return day !== 0 && day !== 6;
}

/**
 * Obtiene la tarifa por hora para un empleado (usa predeterminada si no está definida)
 */
export function getHourlyRateForEmployee(employeeHourlyRate: number | undefined, config: CompanyConfig): number {
  if (employeeHourlyRate !== undefined && employeeHourlyRate !== null && typeof employeeHourlyRate === 'number' && employeeHourlyRate >= 0) {
    return employeeHourlyRate;
  }
  
  return config.hourlyRateDefault;
}

/**
 * Obtiene la deducción de vivienda para un empleado (usa predeterminada si no está definida)
 */
export function getHousingDeductionForEmployee(employeeHousingDeduction: number | undefined, config: CompanyConfig): number {
  if (employeeHousingDeduction !== undefined && employeeHousingDeduction !== null && typeof employeeHousingDeduction === 'number' && employeeHousingDeduction >= 0) {
    return employeeHousingDeduction;
  }
  
  return config.housingDeductionDefault;
}

/**
 * Calcula horas extras basadas en la configuración de la compañía
 */
export function calculateOvertimeHours(regularHours: number, config: CompanyConfig): number {
  const normalHoursThreshold = config.calculateOvertimeAfter || 8;
  const overtimeHours = regularHours > normalHoursThreshold ? regularHours - normalHoursThreshold : 0;
  return overtimeHours;
}

/**
 * Calcula el pago por horas extras
 */
export function calculateOvertimePayment(overtimeHours: number, hourlyRate: number, config: CompanyConfig): number {
  const multiplier = config.overtimeMultiplier || 1.5;
  return overtimeHours * hourlyRate * multiplier;
}

/**
 * Redondea horas al intervalo más cercano según la configuración
 */
export function roundHoursToNearest(hours: number, config: CompanyConfig): number {
  const minutesToRound = config.roundHoursToNearest || 15;
  const minutes = hours * 60;
  const roundedMinutes = Math.round(minutes / minutesToRound) * minutesToRound;
  return roundedMinutes / 60;
}

/**
 * Verifica si un empleado puede solicitar un adelanto según la configuración
 */
export function canRequestAdvance(config: CompanyConfig): boolean {
  return config.allowAdvanceRequests === true;
}

/**
 * Verifica si un empleado puede solicitar permiso según la configuración
 */
export function canRequestLeave(config: CompanyConfig): boolean {
  return config.allowLeaveRequests === true;
}
