// Utilidades comunes para el sistema de gestión global de la agencia

import { Empresa, Empleado, Nomina, DocumentoResidencia } from './types';

/**
 * Formatear números como moneda
 */
export function formatCurrency(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

/**
 * Formatear fechas en el formato deseado
 */
export function formatDate(date: string | Date, locale: string = 'es-ES'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(dateObj);
}

/**
 * Formatear fechas en formato YYYY-MM-DD
 */
export function formatDateISO(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toISOString().split('T')[0];
}

/**
 * Calcular días restantes entre dos fechas
 */
export function daysUntil(targetDate: string | Date): number {
  const target = typeof targetDate === 'string' ? new Date(targetDate) : targetDate;
  const today = new Date();
  const diffTime = target.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Validar formato de email
 */
export function validateEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Validar formato de teléfono
 */
export function validatePhone(phone: string): boolean {
  // Permite formatos internacionales básicos
  const regex = /^\+?[1-9]\d{1,14}$/;
  return regex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

/**
 * Generar ID único
 */
export function generateId(prefix: string = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Calcular porcentaje de asistencia
 */
export function calculateAttendancePercentage(registered: number, expected: number): number {
  if (expected === 0) return 0;
  return Math.round((registered / expected) * 100 * 100) / 100; // Dos decimales
}

/**
 * Agrupar elementos por propiedad
 */
export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((result, item) => {
    const group = String(item[key]);
    if (!result[group]) {
      result[group] = [];
    }
    result[group].push(item);
    return result;
  }, {} as Record<string, T[]>);
}

/**
 * Filtrar y buscar en colecciones
 */
export function searchAndFilter<T>(
  items: T[],
  searchTerm: string,
  searchableFields: (keyof T)[],
  filters: Partial<T> = {}
): T[] {
  return items.filter(item => {
    // Filtros exactos
    const matchesFilters = Object.entries(filters).every(([key, value]) => {
      if (value === undefined || value === null) return true;
      return item[key as keyof T] === value;
    });

    if (!matchesFilters) return false;

    // Búsqueda textual
    if (!searchTerm) return true;

    const lowerSearchTerm = searchTerm.toLowerCase();
    return searchableFields.some(field => {
      const fieldValue = item[field];
      if (fieldValue === undefined || fieldValue === null) return false;
      return String(fieldValue).toLowerCase().includes(lowerSearchTerm);
    });
  });
}

/**
 * Ordenar colecciones
 */
export function sortCollection<T>(
  items: T[],
  sortBy: keyof T,
  sortOrder: 'asc' | 'desc' = 'asc'
): T[] {
  return [...items].sort((a, b) => {
    const valueA = a[sortBy];
    const valueB = b[sortBy];

    if (valueA == null && valueB == null) return 0;
    if (valueA == null) return sortOrder === 'asc' ? 1 : -1;
    if (valueB == null) return sortOrder === 'asc' ? -1 : 1;

    let comparison = 0;
    if (valueA instanceof Date && valueB instanceof Date) {
      comparison = valueA.getTime() - valueB.getTime();
    } else if (typeof valueA === 'string' && typeof valueB === 'string') {
      comparison = valueA.localeCompare(valueB);
    } else if (typeof valueA === 'number' && typeof valueB === 'number') {
      comparison = valueA - valueB;
    } else {
      comparison = String(valueA).localeCompare(String(valueB));
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });
}

/**
 * Calcular edad a partir de fecha de nacimiento
 */
export function calculateAge(birthDate: string | Date): number {
  const birth = typeof birthDate === 'string' ? new Date(birthDate) : birthDate;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  return age;
}

/**
 * Validar si un empleado tiene documentos de residencia válidos
 */
export function hasValidResidenceDocs(employeeId: string, documents: DocumentoResidencia[]): boolean {
  const employeeDocs = documents.filter(doc => doc.empleadoId === employeeId);
  const validDocs = employeeDocs.filter(doc => {
    const expirationDate = new Date(doc.fechaVencimiento);
    const today = new Date();
    return doc.estado !== 'vencido' && expirationDate > today;
  });

  return validDocs.length > 0;
}

/**
 * Calcular salario neto a partir del bruto y deducciones
 */
export function calculateNetSalary(grossSalary: number, deductions: number): number {
  return grossSalary - deductions;
}

/**
 * Calcular salario con horas extras
 */
export function calculateSalaryWithOvertime(
  baseHours: number,
  baseRate: number,
  extraHours: number,
  extraRate: number
): number {
  return (baseHours * baseRate) + (extraHours * extraRate);
}

/**
 * Obtener estado de vencimiento de documento
 */
export function getDocumentExpirationStatus(expirationDate: string): 'valid' | 'expiring_soon' | 'expired' {
  const expDate = new Date(expirationDate);
  const today = new Date();
  const daysDiff = daysUntil(expDate);

  if (daysDiff < 0) return 'expired';
  if (daysDiff <= 30) return 'expiring_soon';
  return 'valid';
}

/**
 * Formatear número de teléfono para visualización
 */
export function formatPhoneNumber(phone: string): string {
  // Remover caracteres no numéricos excepto el signo +
  const cleaned = phone.replace(/[^\d+]/g, '');
  
  // Formato simple: agrupar de a 3 dígitos
  const match = cleaned.match(/^(\+?)(\d{1,3})(\d{3})(\d{3})(\d{3})$/);
  if (match) {
    return `${match[1]}${match[2]} ${match[3]} ${match[4]} ${match[5]}`;
  }
  
  return phone;
}

/**
 * Calcular antigüedad de un empleado
 */
export function calculateSeniority(startDate: string | Date): number {
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - start.getTime());
  const diffYears = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 365));
  return diffYears;
}

/**
 * Obtener color basado en estado
 */
export function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    activo: 'bg-green-100 text-green-800',
    inactivo: 'bg-gray-100 text-gray-800',
    suspendido: 'bg-yellow-100 text-yellow-800',
    pendiente: 'bg-yellow-100 text-yellow-800',
    procesando: 'bg-blue-100 text-blue-800',
    pagado: 'bg-green-100 text-green-800',
    rechazado: 'bg-red-100 text-red-800',
    'por_vencer': 'bg-yellow-100 text-yellow-800',
    vencido: 'bg-red-100 text-red-800',
    aprobado: 'bg-green-100 text-green-800',
    denegado: 'bg-red-100 text-red-800',
    completado: 'bg-indigo-100 text-indigo-800',
    iniciado: 'bg-blue-100 text-blue-800',
    'en_revision': 'bg-yellow-100 text-yellow-800',
    activa: 'bg-green-100 text-green-800',
    cancelada: 'bg-red-100 text-red-800',
    finalizada: 'bg-gray-100 text-gray-800',
  };

  return statusColors[status] || 'bg-gray-100 text-gray-800';
}

/**
 * Obtener texto descriptivo para estado
 */
export function getStatusText(status: string): string {
  const statusTexts: Record<string, string> = {
    activo: 'Activo',
    inactivo: 'Inactivo',
    suspendido: 'Suspendido',
    pendiente: 'Pendiente',
    procesando: 'Procesando',
    pagado: 'Pagado',
    rechazado: 'Rechazado',
    'por_vencer': 'Por vencer',
    vencido: 'Vencido',
    aprobado: 'Aprobado',
    denegado: 'Denegado',
    completado: 'Completado',
    iniciado: 'Iniciado',
    'en_revision': 'En revisión',
    activa: 'Activa',
    cancelada: 'Cancelada',
    finalizada: 'Finalizada',
  };

  return statusTexts[status] || status;
}