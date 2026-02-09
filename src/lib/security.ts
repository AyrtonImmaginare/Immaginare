import { logger } from './logger';

export interface SecurityCheckResult {
  passed: boolean;
  violations: string[];
  recommendations?: string[];
}

export interface SecurityOptions {
  strict?: boolean;
  allowSpecialChars?: boolean;
  maxLength?: number;
  minLength?: number;
}

const SECURITY_CONSTANTS = {
  MAX_INPUT_LENGTH: 1000,
  MIN_INPUT_LENGTH: 1,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  UUID_REGEX: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  PASSWORD_REGEX: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  SUSPICIOUS_PATTERNS: [
    /<script[^>]*>.*?<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /union|select|insert|update|delete|drop/gi
  ]
} as const;

export class SecurityValidator {
  
  static validateSecureId(id: string, fieldName: string = 'ID'): SecurityCheckResult {
    const violations: string[] = [];

    if (!id) {
      violations.push(`${fieldName} es requerido`);
      return { passed: false, violations };
    }

    if (typeof id !== 'string') {
      violations.push(`${fieldName} debe ser una cadena de texto`);
      return { passed: false, violations };
    }

    if (id.length > SECURITY_CONSTANTS.MAX_INPUT_LENGTH) {
      violations.push(`${fieldName} excede la longitud máxima permitida`);
    }

    if (!SECURITY_CONSTANTS.UUID_REGEX.test(id)) {
      violations.push(`${fieldName} no tiene el formato UUID válido`);
    }

    for (const pattern of SECURITY_CONSTANTS.SUSPICIOUS_PATTERNS) {
      if (pattern.test(id)) {
        violations.push(`${fieldName} contiene patrones sospechosos`);
        break;
      }
    }

    return {
      passed: violations.length === 0,
      violations
    };
  }

  static validateSecureInput(input: string, fieldName: string = 'Input', options: SecurityOptions = {}): SecurityCheckResult {
    const violations: string[] = [];

    if (!input) {
      violations.push(`${fieldName} es requerido`);
      return { passed: false, violations };
    }

    if (typeof input !== 'string') {
      violations.push(`${fieldName} debe ser una cadena de texto`);
      return { passed: false, violations };
    }

    const maxLength = options.maxLength || SECURITY_CONSTANTS.MAX_INPUT_LENGTH;
    const minLength = options.minLength || SECURITY_CONSTANTS.MIN_INPUT_LENGTH;

    if (input.length > maxLength) {
      violations.push(`${fieldName} excede la longitud máxima permitida`);
    }

    if (input.length < minLength) {
      violations.push(`${fieldName} debe tener al menos ${minLength} caracteres`);
    }

    for (const pattern of SECURITY_CONSTANTS.SUSPICIOUS_PATTERNS) {
      if (pattern.test(input)) {
        violations.push(`${fieldName} contiene patrones sospechosos`);
        break;
      }
    }

    return {
      passed: violations.length === 0,
      violations
    };
  }

  static validateSecureEmail(email: string, fieldName: string = 'Email'): SecurityCheckResult {
    const violations: string[] = [];

    if (!email) {
      violations.push(`${fieldName} es requerido`);
      return { passed: false, violations };
    }

    if (typeof email !== 'string') {
      violations.push(`${fieldName} debe ser una cadena de texto`);
      return { passed: false, violations };
    }

    if (!SECURITY_CONSTANTS.EMAIL_REGEX.test(email)) {
      violations.push(`${fieldName} no tiene un formato válido`);
    }

    for (const pattern of SECURITY_CONSTANTS.SUSPICIOUS_PATTERNS) {
      if (pattern.test(email)) {
        violations.push(`${fieldName} contiene patrones sospechosos`);
        break;
      }
    }

    return {
      passed: violations.length === 0,
      violations
    };
  }

  static validateSecurePassword(password: string, fieldName: string = 'Password'): SecurityCheckResult {
    const violations: string[] = [];

    if (!password) {
      violations.push(`${fieldName} es requerido`);
      return { passed: false, violations };
    }

    if (typeof password !== 'string') {
      violations.push(`${fieldName} debe ser una cadena de texto`);
      return { passed: false, violations };
    }

    if (password.length < 8) {
      violations.push(`${fieldName} debe tener al menos 8 caracteres`);
    }

    if (!SECURITY_CONSTANTS.PASSWORD_REGEX.test(password)) {
      violations.push(`${fieldName} debe contener mayúsculas, minúsculas, números y caracteres especiales`);
    }

    return {
      passed: violations.length === 0,
      violations
    };
  }

  static validateSecureData(data: any, dataType: string = 'Data'): SecurityCheckResult {
    const violations: string[] = [];

    if (!data) {
      violations.push(`${dataType} es requerido`);
      return { passed: false, violations };
    }

    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'string') {
        const inputValidation = this.validateSecureInput(value, key);
        if (!inputValidation.passed) {
          violations.push(...inputValidation.violations.map(v => `${key}: ${v}`));
        }
      }
    }

    return {
      passed: violations.length === 0,
      violations
    };
  }
}

// Función global para validación de seguridad
export function performSecurityCheck(input: string, fieldName: string = 'Input', options?: SecurityOptions): SecurityCheckResult {
  return SecurityValidator.validateSecureInput(input, fieldName, options);
}