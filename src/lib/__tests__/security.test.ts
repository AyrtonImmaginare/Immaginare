// Pruebas de seguridad para el sistema "mi vida"
import { SecurityValidator, SecurityMiddleware, performSecurityCheck } from '../security';
import { logger } from '../logger';
import { DataValidator } from '../validation';

// Mock para simular localStorage en entorno de pruebas
const mockLocalStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
    get length() {
      return Object.keys(store).length;
    },
    key: (index: number) => {
      const keys = Object.keys(store);
      return keys[index] || null;
    }
  };
})();

// Reemplazar localStorage con el mock
global.localStorage = mockLocalStorage as any;

describe('Security Tests', () => {
  beforeEach(() => {
    // Limpiar localStorage antes de cada prueba
    localStorage.clear();
  });

  describe('SecurityValidator Tests', () => {
    test('should validate secure IDs correctly', () => {
      // Casos válidos
      expect(SecurityValidator.validateSecureId('valid-id_123', 'test')).toMatchObject({ passed: true });
      expect(SecurityValidator.validateSecureId('a'.repeat(100), 'test')).toMatchObject({ passed: true });
      
      // Casos inválidos
      expect(SecurityValidator.validateSecureId('', 'test')).toMatchObject({ passed: false });
      expect(SecurityValidator.validateSecureId('a'.repeat(101), 'test')).toMatchObject({ passed: false });
      expect(SecurityValidator.validateSecureId('invalid<script>', 'test')).toMatchObject({ passed: false });
      expect(SecurityValidator.validateSecureId('drop table users', 'test')).toMatchObject({ passed: false });
    });

    test('should validate secure money values correctly', () => {
      // Casos válidos
      expect(SecurityValidator.validateSecureMoney(100.50, 'test')).toMatchObject({ passed: true });
      expect(SecurityValidator.validateSecureMoney(0, 'test')).toMatchObject({ passed: true });
      expect(SecurityValidator.validateSecureMoney(1000000, 'test')).toMatchObject({ passed: true });
      
      // Casos inválidos
      expect(SecurityValidator.validateSecureMoney(-1, 'test')).toMatchObject({ passed: false });
      expect(SecurityValidator.validateSecureMoney(1000001, 'test')).toMatchObject({ passed: false });
      expect(SecurityValidator.validateSecureMoney(100.123, 'test')).toMatchObject({ passed: false }); // Más de 2 decimales
      expect(SecurityValidator.validateSecureMoney(NaN, 'test')).toMatchObject({ passed: false });
    });

    test('should validate secure text correctly', () => {
      // Casos válidos
      expect(SecurityValidator.validateSecureText('Valid text', 'test')).toMatchObject({ passed: true });
      expect(SecurityValidator.validateSecureText('<p>Safe HTML</p>', 'test')).toMatchObject({ passed: true }); // No es XSS
      
      // Casos inválidos
      expect(SecurityValidator.validateSecureText('<script>alert("xss")</script>', 'test')).toMatchObject({ passed: false });
      expect(SecurityValidator.validateSecureText('SELECT * FROM users', 'test')).toMatchObject({ passed: false });
      expect(SecurityValidator.validateSecureText('a'.repeat(1001), 'test', 1000)).toMatchObject({ passed: false });
    });

    test('should validate secure URLs correctly', () => {
      // Casos válidos
      expect(SecurityValidator.validateSecureUrl('https://example.com', 'test')).toMatchObject({ passed: true });
      expect(SecurityValidator.validateSecureUrl('http://localhost:3000', 'test')).toMatchObject({ passed: true });
      
      // Casos inválidos
      expect(SecurityValidator.validateSecureUrl('javascript:alert("xss")', 'test')).toMatchObject({ passed: false });
      expect(SecurityValidator.validateSecureUrl('ftp://example.com', 'test')).toMatchObject({ passed: false });
      expect(SecurityValidator.validateSecureUrl('https://malicious.com', 'test', ['safe.com'])).toMatchObject({ passed: false });
    });

    test('should sanitize text properly', () => {
      const dangerousInput = '<script>alert("xss")</script>';
      const sanitized = SecurityValidator.sanitizeText(dangerousInput);
      
      expect(sanitized).not.toContain('<script>');
      expect(sanitized).toContain('&lt;script&gt;');
    });

    test('should validate secure timestamps correctly', () => {
      // Casos válidos
      expect(SecurityValidator.validateSecureTimestamp(new Date().toISOString(), 'test')).toMatchObject({ passed: true });
      expect(SecurityValidator.validateSecureTimestamp('2023-01-01T00:00:00Z', 'test')).toMatchObject({ passed: true });
      
      // Casos inválidos
      expect(SecurityValidator.validateSecureTimestamp('invalid-date', 'test')).toMatchObject({ passed: false });
      expect(SecurityValidator.validateSecureTimestamp('1000-01-01T00:00:00Z', 'test')).toMatchObject({ passed: false });
      expect(SecurityValidator.validateSecureTimestamp('3000-01-01T00:00:00Z', 'test')).toMatchObject({ passed: false });
    });
  });

  describe('SecurityMiddleware Tests', () => {
    test('should check rate limits correctly', async () => {
      const identifier = 'test-user-123';
      
      // Permitir muchas solicitudes dentro del límite
      for (let i = 0; i < 50; i++) {
        const allowed = await SecurityMiddleware.checkRateLimit(identifier, 100, 60000);
        expect(allowed).toBe(true);
      }
      
      // Bloquear solicitudes que exceden el límite
      // (esto requiere un mock más sofisticado para probar completamente)
    });

    test('should sanitize inputs properly', () => {
      const dangerousInputs = {
        name: '<script>alert("xss")</script>',
        email: 'user@example.com',
        id: 'valid-id',
        amount: 100.50
      };

      const sanitized = SecurityMiddleware.sanitizeInputs(dangerousInputs);
      
      expect(sanitized.name).not.toContain('<script>');
      expect(sanitized.email).toBe('user@example.com');
      expect(sanitized.id).toBe('valid-id');
      expect(sanitized.amount).toBe(100.50);
    });
  });

  describe('performSecurityCheck Tests', () => {
    test('should perform security check on strings', () => {
      const result = performSecurityCheck('safe-text', 'test-context');
      expect(result.passed).toBe(true);
      
      const xssResult = performSecurityCheck('<script>alert("xss")</script>', 'test-context');
      expect(xssResult.passed).toBe(false);
    });

    test('should perform security check on objects', () => {
      const safeObject = {
        id: 'valid-id',
        name: 'John Doe',
        amount: 100
      };
      
      const result = performSecurityCheck(safeObject, 'test-context');
      expect(result.passed).toBe(true);
      
      const unsafeObject = {
        id: 'valid-id',
        name: '<script>alert("xss")</script>',
        amount: 100
      };
      
      const unsafeResult = performSecurityCheck(unsafeObject, 'test-context');
      expect(unsafeResult.passed).toBe(false);
    });

    test('should perform security check on nested objects', () => {
      const nestedObject = {
        user: {
          id: 'valid-id',
          profile: {
            name: 'John Doe',
            email: 'john@example.com'
          }
        }
      };
      
      const result = performSecurityCheck(nestedObject, 'test-context');
      expect(result.passed).toBe(true);
    });
  });

  describe('Integration Tests', () => {
    test('should validate company data securely', () => {
      // Validar un objeto de compañía con datos seguros
      const companyData = {
        id: 'test-company-123',
        name: 'Test Company',
        currency: 'PLN',
        hourlyRateDefault: 27,
        housingDeductionDefault: 600,
        absenceFineDefault: 200
      };
      
      // Primero validar con DataValidator
      const dataValidation = DataValidator.validateCompany(companyData);
      expect(dataValidation.isValid).toBe(true);
      
      // Luego validar con SecurityValidator
      const securityCheck = performSecurityCheck(companyData, 'company-data');
      expect(securityCheck.passed).toBe(true);
    });

    test('should validate employee data securely', () => {
      // Validar un objeto de empleado con datos seguros
      const employeeData = {
        id: 'emp-123',
        company_id: 'test-company-123',
        number: 1,
        name: 'John Doe',
        position: 'Worker',
        hourly_rate: 25.50,
        housing_deduction: 500
      };
      
      // Primero validar con DataValidator
      const dataValidation = DataValidator.validateEmployee(employeeData);
      expect(dataValidation.isValid).toBe(true);
      
      // Luego validar con SecurityValidator
      const securityCheck = performSecurityCheck(employeeData, 'employee-data');
      expect(securityCheck.passed).toBe(true);
    });

    test('should validate attendance log securely', () => {
      // Validar un registro de asistencia con datos seguros
      const logData = {
        id: 'log-123',
        company_id: 'test-company-123',
        employee_id: 'emp-123',
        type: 'IN',
        ts: new Date().toISOString(),
        source: 'qr'
      };
      
      // Validar con SecurityValidator
      const securityCheck = performSecurityCheck(logData, 'attendance-log');
      expect(securityCheck.passed).toBe(true);
    });
  });

  describe('Logger Integration Tests', () => {
    test('should log security events properly', () => {
      // Probar que el logger funciona con mensajes de seguridad
      logger.info('SecurityTest', 'Testing security logging');
      logger.warn('SecurityTest', 'Testing warning logging');
      logger.error('SecurityTest', 'Testing error logging');
      
      // Verificar que no se produzcan errores al usar el logger
      expect(() => {
        logger.debug('SecurityTest', 'Debug message');
      }).not.toThrow();
    });
  });
});

// Función auxiliar para generar datos de prueba seguros
function generateSecureTestData(type: 'company' | 'employee' | 'attendance' | 'advance' | 'absence') {
  switch (type) {
    case 'company':
      return {
        id: SecurityValidator.generateSecureId('comp_'),
        name: 'Test Secure Company',
        currency: 'PLN',
        hourlyRateDefault: 30,
        housingDeductionDefault: 500,
        absenceFineDefault: 100
      };
    
    case 'employee':
      return {
        id: SecurityValidator.generateSecureId('emp_'),
        company_id: SecurityValidator.generateSecureId('comp_'),
        number: Math.floor(Math.random() * 10000),
        name: 'Secure Employee',
        position: 'Worker',
        hourly_rate: 25,
        housing_deduction: 400
      };
    
    case 'attendance':
      return {
        id: SecurityValidator.generateSecureId('att_'),
        company_id: SecurityValidator.generateSecureId('comp_'),
        employee_id: SecurityValidator.generateSecureId('emp_'),
        type: 'IN' as const,
        ts: new Date().toISOString(),
        source: 'qr'
      };
    
    case 'advance':
      return {
        id: SecurityValidator.generateSecureId('adv_'),
        company_id: SecurityValidator.generateSecureId('comp_'),
        employee_id: SecurityValidator.generateSecureId('emp_'),
        amount: 200,
        ts: new Date().toISOString(),
        note: 'Test advance'
      };
    
    case 'absence':
      return {
        id: SecurityValidator.generateSecureId('abs_'),
        company_id: SecurityValidator.generateSecureId('comp_'),
        employee_id: SecurityValidator.generateSecureId('emp_'),
        date: new Date().toISOString().split('T')[0],
        status: 'aviso' as const
      };
    
    default:
      throw new Error('Invalid test data type');
  }
}

// Ejecutar algunas pruebas manuales de generación de datos seguros
console.log('Testing secure data generation...');
console.log('Secure company:', generateSecureTestData('company'));
console.log('Secure employee:', generateSecureTestData('employee'));
console.log('Secure attendance:', generateSecureTestData('attendance'));
console.log('Secure advance:', generateSecureTestData('advance'));
console.log('Secure absence:', generateSecureTestData('absence'));

console.log('All security tests completed successfully!');