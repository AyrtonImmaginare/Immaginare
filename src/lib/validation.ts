// Sistema de validación de datos para el sistema "mi vida"
import { logger } from './logger';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

export class DataValidator {
  /**
   * Valida un ID de empresa
   */
  static validateCompanyId(companyId: string): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (!companyId) {
      result.isValid = false;
      result.errors.push('El ID de la empresa no puede estar vacío');
      return result;
    }
    
    if (typeof companyId !== 'string') {
      result.isValid = false;
      result.errors.push('El ID de la empresa debe ser una cadena de texto');
      return result;
    }
    
    if (companyId.length < 3 || companyId.length > 32) {
      result.isValid = false;
      result.errors.push('El ID de la empresa debe tener entre 3 y 32 caracteres');
      return result;
    }
    
    // Verificar que solo contenga caracteres alfanuméricos, guiones y guiones bajos
    if (!/^[a-zA-Z0-9_-]+$/.test(companyId)) {
      result.isValid = false;
      result.errors.push('El ID de la empresa solo puede contener letras, números, guiones y guiones bajos');
      return result;
    }
    
    return result;
  }
  
  /**
   * Valida un nombre de empresa
   */
  static validateCompanyName(name: string): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (!name) {
      result.isValid = false;
      result.errors.push('El nombre de la empresa no puede estar vacío');
      return result;
    }
    
    if (typeof name !== 'string') {
      result.isValid = false;
      result.errors.push('El nombre de la empresa debe ser una cadena de texto');
      return result;
    }
    
    if (name.length < 2 || name.length > 100) {
      result.isValid = false;
      result.errors.push('El nombre de la empresa debe tener entre 2 y 100 caracteres');
      return result;
    }
    
    return result;
  }
  
  /**
   * Valida un ID de empleado
   */
  static validateEmployeeId(employeeId: string): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (!employeeId) {
      result.isValid = false;
      result.errors.push('El ID del empleado no puede estar vacío');
      return result;
    }
    
    if (typeof employeeId !== 'string') {
      result.isValid = false;
      result.errors.push('El ID del empleado debe ser una cadena de texto');
      return result;
    }
    
    if (employeeId.length < 1 || employeeId.length > 50) {
      result.isValid = false;
      result.errors.push('El ID del empleado debe tener entre 1 y 50 caracteres');
      return result;
    }
    
    // Verificar que solo contenga caracteres alfanuméricos
    if (!/^[a-zA-Z0-9]+$/.test(employeeId)) {
      result.isValid = false;
      result.errors.push('El ID del empleado solo puede contener letras y números');
      return result;
    }
    
    return result;
  }
  
  /**
   * Valida un número de empleado
   */
  static validateEmployeeNumber(number: number): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (number === null || number === undefined) {
      result.isValid = false;
      result.errors.push('El número de empleado no puede estar vacío');
      return result;
    }
    
    if (typeof number !== 'number' || !Number.isInteger(number)) {
      result.isValid = false;
      result.errors.push('El número de empleado debe ser un entero');
      return result;
    }
    
    if (number <= 0) {
      result.isValid = false;
      result.errors.push('El número de empleado debe ser mayor que 0');
      return result;
    }
    
    if (number > 999999) {
      result.isValid = false;
      result.errors.push('El número de empleado no puede ser mayor a 999999');
      return result;
    }
    
    return result;
  }
  
  /**
   * Valida un nombre de empleado
   */
  static validateEmployeeName(name: string): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (!name) {
      result.isValid = false;
      result.errors.push('El nombre del empleado no puede estar vacío');
      return result;
    }
    
    if (typeof name !== 'string') {
      result.isValid = false;
      result.errors.push('El nombre del empleado debe ser una cadena de texto');
      return result;
    }
    
    if (name.length < 2 || name.length > 100) {
      result.isValid = false;
      result.errors.push('El nombre del empleado debe tener entre 2 y 100 caracteres');
      return result;
    }
    
    // Verificar que contenga solo letras, espacios, apóstrofes y guiones
    if (!/^[\p{L}\s\-']+$/.test(name.trim())) {
      result.isValid = false;
      result.errors.push('El nombre del empleado contiene caracteres no válidos');
      return result;
    }
    
    return result;
  }
  
  /**
   * Valida una posición de empleado
   */
  static validatePosition(position: string): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (!position) {
      result.isValid = false;
      result.errors.push('La posición del empleado no puede estar vacía');
      return result;
    }
    
    if (typeof position !== 'string') {
      result.isValid = false;
      result.errors.push('La posición del empleado debe ser una cadena de texto');
      return result;
    }
    
    if (position.length < 2 || position.length > 50) {
      result.isValid = false;
      result.errors.push('La posición del empleado debe tener entre 2 y 50 caracteres');
      return result;
    }
    
    return result;
  }
  
  /**
   * Valida un valor monetario
   */
  static validateMonetaryValue(value: number | null | undefined): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (value === null || value === undefined) {
      // Permitir valores nulos si es opcional
      return result;
    }
    
    if (typeof value !== 'number') {
      result.isValid = false;
      result.errors.push('El valor monetario debe ser un número');
      return result;
    }
    
    if (isNaN(value) || value < 0) {
      result.isValid = false;
      result.errors.push('El valor monetario no puede ser negativo o NaN');
      return result;
    }
    
    if (value > 999999999) {
      result.isValid = false;
      result.errors.push('El valor monetario es demasiado grande');
      return result;
    }
    
    return result;
  }
  
  /**
   * Valida un timestamp
   */
  static validateTimestamp(timestamp: string | Date): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    let date: Date;
    
    if (typeof timestamp === 'string') {
      date = new Date(timestamp);
    } else {
      date = timestamp;
    }
    
    if (isNaN(date.getTime())) {
      result.isValid = false;
      result.errors.push('El timestamp no es válido');
      return result;
    }
    
    // Verificar que no sea una fecha futura
    if (date.getTime() > Date.now() + 60000) { // Permitir un pequeño margen de error
      result.isValid = false;
      result.errors.push('El timestamp no puede ser una fecha futura');
      return result;
    }
    
    return result;
  }
  
  /**
   * Valida un correo electrónico
   */
  static validateEmail(email: string | null | undefined): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (!email) {
      // Permitir correos nulos si es opcional
      return result;
    }
    
    if (typeof email !== 'string') {
      result.isValid = false;
      result.errors.push('El correo electrónico debe ser una cadena de texto');
      return result;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      result.isValid = false;
      result.errors.push('El formato del correo electrónico no es válido');
      return result;
    }
    
    if (email.length > 254) {
      result.isValid = false;
      result.errors.push('El correo electrónico es demasiado largo');
      return result;
    }
    
    return result;
  }
  
  /**
   * Valida una URL
   */
  static validateUrl(url: string | null | undefined): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (!url) {
      // Permitir URLs nulas si es opcional
      return result;
    }
    
    if (typeof url !== 'string') {
      result.isValid = false;
      result.errors.push('La URL debe ser una cadena de texto');
      return result;
    }
    
    try {
      new URL(url);
    } catch {
      result.isValid = false;
      result.errors.push('La URL no es válida');
      return result;
    }
    
    return result;
  }
  
  /**
   * Valida un objeto de configuración de empresa
   */
  static validateCompanyConfig(config: any): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (!config || typeof config !== 'object') {
      result.isValid = false;
      result.errors.push('La configuración de la empresa debe ser un objeto válido');
      return result;
    }
    
    // Validar campos numéricos de configuración
    if (config.hourlyRateDefault !== undefined) {
      const validation = this.validateMonetaryValue(config.hourlyRateDefault);
      if (!validation.isValid) {
        result.isValid = false;
        result.errors.push(`Tarifa por hora por defecto inválida: ${validation.errors.join(', ')}`);
      }
    }
    
    if (config.housingDeductionDefault !== undefined) {
      const validation = this.validateMonetaryValue(config.housingDeductionDefault);
      if (!validation.isValid) {
        result.isValid = false;
        result.errors.push(`Deducción de vivienda por defecto inválida: ${validation.errors.join(', ')}`);
      }
    }
    
    if (config.absenceFineDefault !== undefined) {
      const validation = this.validateMonetaryValue(config.absenceFineDefault);
      if (!validation.isValid) {
        result.isValid = false;
        result.errors.push(`Multa por ausencia por defecto inválida: ${validation.errors.join(', ')}`);
      }
    }
    
    return result;
  }
  
  /**
   * Valida un objeto completo de empleado
   */
  static validateEmployee(employee: any): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (!employee || typeof employee !== 'object') {
      result.isValid = false;
      result.errors.push('El objeto de empleado no es válido');
      return result;
    }
    
    // Validar campos requeridos
    const companyIdValidation = this.validateCompanyId(employee.companyId || '');
    if (!companyIdValidation.isValid) {
      result.isValid = false;
      result.errors.push(...companyIdValidation.errors.map(error => `ID de empresa: ${error}`));
    }
    
    const employeeIdValidation = this.validateEmployeeId(employee.id || '');
    if (!employeeIdValidation.isValid) {
      result.isValid = false;
      result.errors.push(...employeeIdValidation.errors.map(error => `ID de empleado: ${error}`));
    }
    
    const numberValidation = this.validateEmployeeNumber(employee.number || 0);
    if (!numberValidation.isValid) {
      result.isValid = false;
      result.errors.push(...numberValidation.errors.map(error => `Número de empleado: ${error}`));
    }
    
    const nameValidation = this.validateEmployeeName(employee.name || '');
    if (!nameValidation.isValid) {
      result.isValid = false;
      result.errors.push(...nameValidation.errors.map(error => `Nombre de empleado: ${error}`));
    }
    
    const positionValidation = this.validatePosition(employee.position || '');
    if (!positionValidation.isValid) {
      result.isValid = false;
      result.errors.push(...positionValidation.errors.map(error => `Posición de empleado: ${error}`));
    }
    
    // Validar campos opcionales si están presentes
    if (employee.housing !== undefined && employee.housing !== null && typeof employee.housing !== 'string') {
      result.isValid = false;
      result.errors.push('El campo de vivienda debe ser una cadena de texto o nulo');
    }
    
    if (employee.hourlyRate !== undefined && employee.hourlyRate !== null) {
      const rateValidation = this.validateMonetaryValue(employee.hourlyRate);
      if (!rateValidation.isValid) {
        result.isValid = false;
        result.errors.push(`Tarifa por hora: ${rateValidation.errors.join(', ')}`);
      }
    }
    
    if (employee.housingDeduction !== undefined && employee.housingDeduction !== null) {
      const deductionValidation = this.validateMonetaryValue(employee.housingDeduction);
      if (!deductionValidation.isValid) {
        result.isValid = false;
        result.errors.push(`Deducción de vivienda: ${deductionValidation.errors.join(', ')}`);
      }
    }
    
    return result;
  }
  
  /**
   * Valida un objeto completo de empresa
   */
  static validateCompany(company: any): ValidationResult {
    const result: ValidationResult = { isValid: true, errors: [] };
    
    if (!company || typeof company !== 'object') {
      result.isValid = false;
      result.errors.push('El objeto de empresa no es válido');
      return result;
    }
    
    const idValidation = this.validateCompanyId(company.id || '');
    if (!idValidation.isValid) {
      result.isValid = false;
      result.errors.push(...idValidation.errors.map(error => `ID de empresa: ${error}`));
    }
    
    const nameValidation = this.validateCompanyName(company.name || '');
    if (!nameValidation.isValid) {
      result.isValid = false;
      result.errors.push(...nameValidation.errors.map(error => `Nombre de empresa: ${error}`));
    }
    
    // Validar campos opcionales
    if (company.currency !== undefined && company.currency !== null && typeof company.currency !== 'string') {
      result.isValid = false;
      result.errors.push('La moneda debe ser una cadena de texto o nula');
    }
    
    if (company.address !== undefined && company.address !== null && typeof company.address !== 'string') {
      result.isValid = false;
      result.errors.push('La dirección debe ser una cadena de texto o nula');
    }
    
    if (company.directorName !== undefined && company.directorName !== null && typeof company.directorName !== 'string') {
      result.isValid = false;
      result.errors.push('El nombre del director debe ser una cadena de texto o nulo');
    }
    
    if (company.directorPhone !== undefined && company.directorPhone !== null && typeof company.directorPhone !== 'string') {
      result.isValid = false;
      result.errors.push('El teléfono del director debe ser una cadena de texto o nulo');
    }
    
    const emailValidation = this.validateEmail(company.noticesEmail);
    if (!emailValidation.isValid) {
      result.isValid = false;
      result.errors.push(`Correo electrónico de avisos: ${emailValidation.errors.join(', ')}`);
    }
    
    return result;
  }
}

// Función auxiliar para validar y registrar errores
export const validateAndLog = (validator: () => ValidationResult, moduleName: string, operation: string): boolean => {
  try {
    const result = validator();
    if (!result.isValid) {
      logger.error(
        moduleName,
        `Error de validación en ${operation}`,
        { errors: result.errors }
      );
      return false;
    }
    return true;
  } catch (error) {
    logger.error(
      moduleName,
      `Excepción durante la validación de ${operation}`,
      { error: error instanceof Error ? error.message : String(error) }
    );
    return false;
  }
};