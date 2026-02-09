// Tipos globales para el sistema de gestión global de la agencia

// Tipos para empresas
export interface Empresa {
  id: string;
  nombre: string;
  ciudad: string;
  direccion: string;
  directorNombre: string;
  directorTelefono: string;
  emailContacto: string;
  moneda: string;
  totalEmpleados: number;
  asistenciaHoy: number;
  ultimaActualizacion: string;
  estado: 'activa' | 'inactiva' | 'suspendida';
}

export interface MetricasEmpresa {
  id: string;
  empleadosActivos: number;
  asistenciaHoy: number;
  horasTrabajadas: number;
  nominaMensual: number;
  camasDisponibles: number;
  procesosPendientes: number;
}

// Tipos para alojamientos
export interface Alojamiento {
  id: string;
  nombre: string;
  direccion: string;
  capacidadTotal: number;
  camasDisponibles: number;
  camasOcupadas: number;
  habitacionesTotales: number;
  habitacionesDisponibles: number;
}

export interface Habitacion {
  id: string;
  numero: string;
  tipo: string; // individual, doble, multiple
  capacidad: number;
  camasDisponibles: number;
  camasOcupadas: number;
  alojamientoId: string;
}

export interface Asignacion {
  id: string;
  empleadoId: string;
  empleadoNombre: string;
  habitacionId: string;
  habitacionNumero: string;
  alojamientoId: string;
  alojamientoNombre: string;
  fechaAsignacion: string;
  estado: 'activa' | 'cancelada' | 'finalizada';
}

// Tipos para procesos de residencia
export interface DocumentoResidencia {
  id: string;
  empleadoId: string;
  empleadoNombre: string;
  tipoDocumento: 'tarjeta' | 'permiso' | 'visado' | 'otro';
  numeroDocumento: string;
  fechaEmision: string;
  fechaVencimiento: string;
  estado: 'activo' | 'por_vencer' | 'vencido' | 'en_proceso';
  paisEmision: string;
  comentarios?: string;
  empresaId: string;
  empresaNombre: string;
}

export interface ProcesoTramite {
  id: string;
  empleadoId: string;
  empleadoNombre: string;
  tipoProceso: 'residencia' | 'trabajo' | 'reunificacion' | 'otros';
  estado: 'iniciado' | 'en_revision' | 'aprobado' | 'denegado' | 'completado';
  fechaInicio: string;
  fechaEstimadaFin: string;
  organismoEncargado: string;
  comentarios?: string;
  empresaId: string;
  empresaNombre: string;
}

// Tipos para nóminas
export interface Nomina {
  id: string;
  empleadoId: string;
  empleadoNombre: string;
  empresaId: string;
  empresaNombre: string;
  periodo: string; // YYYY-MM
  horasTrabajadas: number;
  horasExtras: number;
  salarioBase: number;
  salarioExtra: number;
  bonificaciones: number;
  deducciones: number;
  anticipos: number;
  multas: number;
  salarioBruto: number;
  salarioNeto: number;
  fechaPago: string;
  estado: 'pendiente' | 'procesando' | 'pagado' | 'rechazado';
}

export interface EmpresaNomina {
  id: string;
  nombre: string;
  ciudad: string;
  totalEmpleados: number;
  nominaMensual: number;
  nominaAcumulada: number;
  ultimaNomina: string;
}

// Tipos para empleados (usados en múltiples módulos)
export interface Empleado {
  id: string;
  nombre: string;
  apellido: string;
  paisOrigen: string;
  fechaNacimiento: string;
  telefono: string;
  email: string;
  fechaInicio: string;
  estado: 'activo' | 'inactivo' | 'suspendido';
  empresaId: string;
  empresaNombre: string;
  puesto: string;
  salarioBase: number;
}

// Tipos para la autenticación y autorización
export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: 'administrador_global' | 'administrador_empresa' | 'supervisor' | 'operador';
  permisos: string[];
  empresaId?: string; // Solo para roles que pertenecen a una empresa específica
  fechaCreacion: string;
  ultimoAcceso: string;
}

// Tipos para la respuesta de las APIs
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  statusCode?: number;
}

// Tipos para la paginación
export interface PaginationParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}