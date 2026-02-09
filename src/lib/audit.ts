// Sistema de auditoría para el sistema "mi vida"
import { logger, LogLevel } from './logger';
import { performSecurityCheck } from './security';

export interface AuditEvent {
  id: string;
  timestamp: string;
  userId?: string;
  companyId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  ip?: string;
  userAgent?: string;
  success: boolean;
  details?: Record<string, any>;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface AuditTrail {
  events: AuditEvent[];
  total: number;
  page: number;
  pageSize: number;
}

class AuditSystem {
  private static instance: AuditSystem;
  private auditLog: AuditEvent[] = [];
  private maxLogSize = 10000; // Máximo 10,000 eventos en memoria

  private constructor() {}

  public static getInstance(): AuditSystem {
    if (!AuditSystem.instance) {
      AuditSystem.instance = new AuditSystem();
    }
    return AuditSystem.instance;
  }

  /**
   * Registra un evento de auditoría
   */
  async logEvent(
    action: string,
    resource: string,
    options: {
      userId?: string;
      companyId?: string;
      resourceId?: string;
      ip?: string;
      userAgent?: string;
      success?: boolean;
      details?: Record<string, any>;
      severity?: 'low' | 'medium' | 'high' | 'critical';
    } = {}
  ): Promise<void> {
    try {
      // Validar entradas para seguridad
      const actionCheck = performSecurityCheck(action, 'Acción de auditoría');
      const resourceCheck = performSecurityCheck(resource, 'Recurso de auditoría');
      
      if (!actionCheck.passed || !resourceCheck.passed) {
        logger.error('Audit', 'Evento de auditoría contiene entradas inseguras', {
          action,
          resource,
          actionViolations: actionCheck.violations,
          resourceViolations: resourceCheck.violations
        });
        return;
      }

      // Validar userId si está presente
      if (options.userId) {
        const userIdCheck = performSecurityCheck(options.userId, 'ID de usuario de auditoría');
        if (!userIdCheck.passed) {
          logger.warn('Audit', 'ID de usuario no pasó verificación de seguridad', { violations: userIdCheck.violations });
          options.userId = undefined;
        }
      }

      // Validar companyId si está presente
      if (options.companyId) {
        const companyIdCheck = performSecurityCheck(options.companyId, 'ID de compañía de auditoría');
        if (!companyIdCheck.passed) {
          logger.warn('Audit', 'ID de compañía no pasó verificación de seguridad', { violations: companyIdCheck.violations });
          options.companyId = undefined;
        }
      }

      // Crear evento de auditoría
      const auditEvent: AuditEvent = {
        id: this.generateAuditId(),
        timestamp: new Date().toISOString(),
        userId: options.userId,
        companyId: options.companyId,
        action,
        resource,
        resourceId: options.resourceId,
        ip: options.ip,
        userAgent: options.userAgent,
        success: options.success ?? true,
        details: options.details,
        severity: options.severity ?? 'low'
      };

      // Agregar al log
      this.auditLog.push(auditEvent);

      // Mantener tamaño máximo
      if (this.auditLog.length > this.maxLogSize) {
        this.auditLog = this.auditLog.slice(-this.maxLogSize);
      }

      // Registrar en el logger principal para seguimiento
      logger.info('Audit', `Evento auditado: ${action} en ${resource}`, {
        eventId: auditEvent.id,
        userId: auditEvent.userId,
        companyId: auditEvent.companyId,
        success: auditEvent.success,
        severity: auditEvent.severity
      });

      // Guardar en almacenamiento persistente si está disponible
      await this.saveToStorage(auditEvent);

    } catch (error) {
      logger.error('Audit', 'Error registrando evento de auditoría', { error: (error as Error).message });
    }
  }

  /**
   * Genera un ID único para eventos de auditoría
   */
  private generateAuditId(): string {
    return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Guarda un evento de auditoría en almacenamiento persistente
   */
  private async saveToStorage(event: AuditEvent): Promise<void> {
    try {
      // En modo real, aquí conectaríamos con una base de datos de auditoría
      // Por ahora, usaremos localStorage como almacenamiento temporal
      
      // Obtener eventos existentes
      const storedEvents = localStorage.getItem('audit_events');
      const events: AuditEvent[] = storedEvents ? JSON.parse(storedEvents) : [];

      // Agregar nuevo evento
      events.push(event);

      // Mantener solo los últimos 1000 eventos
      if (events.length > 1000) {
        events.splice(0, events.length - 1000);
      }

      // Guardar en localStorage
      localStorage.setItem('audit_events', JSON.stringify(events));

    } catch (error) {
      logger.error('Audit', 'Error guardando evento de auditoría en almacenamiento', { error: (error as Error).message });
    }
  }

  /**
   * Obtiene eventos de auditoría
   */
  async getAuditTrail(
    options: {
      userId?: string;
      companyId?: string;
      action?: string;
      resource?: string;
      severity?: 'low' | 'medium' | 'high' | 'critical';
      fromDate?: string;
      toDate?: string;
      page?: number;
      pageSize?: number;
    } = {}
  ): Promise<AuditTrail> {
    try {
      // Obtener eventos de almacenamiento
      const storedEvents = localStorage.getItem('audit_events');
      const allEvents: AuditEvent[] = storedEvents ? JSON.parse(storedEvents) : [];

      // Filtrar eventos según opciones
      let filteredEvents = allEvents.filter(event => {
        if (options.userId && event.userId !== options.userId) return false;
        if (options.companyId && event.companyId !== options.companyId) return false;
        if (options.action && event.action !== options.action) return false;
        if (options.resource && event.resource !== options.resource) return false;
        if (options.severity && event.severity !== options.severity) return false;
        
        // Filtrar por fecha si se especifica
        if (options.fromDate) {
          const eventDate = new Date(event.timestamp);
          const fromDate = new Date(options.fromDate);
          if (eventDate < fromDate) return false;
        }
        
        if (options.toDate) {
          const eventDate = new Date(event.timestamp);
          const toDate = new Date(options.toDate);
          if (eventDate > toDate) return false;
        }
        
        return true;
      });

      // Ordenar por fecha descendente
      filteredEvents.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      // Paginación
      const page = options.page ?? 0;
      const pageSize = options.pageSize ?? 50;
      const startIndex = page * pageSize;
      const endIndex = startIndex + pageSize;
      
      const pagedEvents = filteredEvents.slice(startIndex, endIndex);
      const total = filteredEvents.length;

      logger.info('Audit', `Recuperados ${pagedEvents.length} eventos de auditoría`, { 
        page, 
        pageSize, 
        total,
        filters: Object.keys(options).filter(k => options[k as keyof typeof options] !== undefined)
      });

      return {
        events: pagedEvents,
        total,
        page,
        pageSize
      };

    } catch (error) {
      logger.error('Audit', 'Error recuperando eventos de auditoría', { error: (error as Error).message });
      return { events: [], total: 0, page: 0, pageSize: 50 };
    }
  }

  /**
   * Busca eventos de auditoría por palabra clave
   */
  async searchAuditEvents(searchTerm: string, options: { page?: number; pageSize?: number; } = {}): Promise<AuditTrail> {
    try {
      // Validar término de búsqueda
      const searchCheck = performSecurityCheck(searchTerm, 'Término de búsqueda de auditoría');
      if (!searchCheck.passed) {
        logger.warn('Audit', 'Término de búsqueda no pasó verificación de seguridad', { violations: searchCheck.violations });
        return { events: [], total: 0, page: 0, pageSize: 50 };
      }

      // Obtener eventos de almacenamiento
      const storedEvents = localStorage.getItem('audit_events');
      const allEvents: AuditEvent[] = storedEvents ? JSON.parse(storedEvents) : [];

      // Buscar en todos los campos relevantes
      const searchTermLower = searchTerm.toLowerCase();
      const filteredEvents = allEvents.filter(event => {
        return (
          event.action.toLowerCase().includes(searchTermLower) ||
          event.resource.toLowerCase().includes(searchTermLower) ||
          (event.userId && event.userId.toLowerCase().includes(searchTermLower)) ||
          (event.companyId && event.companyId.toLowerCase().includes(searchTermLower)) ||
          (event.resourceId && event.resourceId.toLowerCase().includes(searchTermLower)) ||
          (event.details && JSON.stringify(event.details).toLowerCase().includes(searchTermLower))
        );
      });

      // Ordenar por fecha descendente
      filteredEvents.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      // Paginación
      const page = options.page ?? 0;
      const pageSize = options.pageSize ?? 50;
      const startIndex = page * pageSize;
      const endIndex = startIndex + pageSize;
      
      const pagedEvents = filteredEvents.slice(startIndex, endIndex);
      const total = filteredEvents.length;

      logger.info('Audit', `Búsqueda de auditoría encontró ${pagedEvents.length} eventos`, { 
        searchTerm, 
        page, 
        pageSize, 
        total 
      });

      return {
        events: pagedEvents,
        total,
        page,
        pageSize
      };

    } catch (error) {
      logger.error('Audit', 'Error buscando eventos de auditoría', { error: (error as Error).message });
      return { events: [], total: 0, page: 0, pageSize: 50 };
    }
  }

  /**
   * Obtiene estadísticas de auditoría
   */
  async getAuditStats(options: { fromDate?: string; toDate?: string; } = {}): Promise<{
    totalEvents: number;
    eventsBySeverity: Record<string, number>;
    eventsByAction: Record<string, number>;
    eventsByResource: Record<string, number>;
    usersWithActivity: string[];
  }> {
    try {
      // Obtener eventos de almacenamiento
      const storedEvents = localStorage.getItem('audit_events');
      const allEvents: AuditEvent[] = storedEvents ? JSON.parse(storedEvents) : [];

      // Filtrar por fecha si se especifica
      let filteredEvents = allEvents;
      if (options.fromDate) {
        const fromDate = new Date(options.fromDate);
        filteredEvents = filteredEvents.filter(event => new Date(event.timestamp) >= fromDate);
      }
      
      if (options.toDate) {
        const toDate = new Date(options.toDate);
        filteredEvents = filteredEvents.filter(event => new Date(event.timestamp) <= toDate);
      }

      // Calcular estadísticas
      const stats = {
        totalEvents: filteredEvents.length,
        eventsBySeverity: {} as Record<string, number>,
        eventsByAction: {} as Record<string, number>,
        eventsByResource: {} as Record<string, number>,
        usersWithActivity: [] as string[]
      };

      const userIdSet = new Set<string>();

      for (const event of filteredEvents) {
        // Contar por severidad
        stats.eventsBySeverity[event.severity] = (stats.eventsBySeverity[event.severity] || 0) + 1;

        // Contar por acción
        stats.eventsByAction[event.action] = (stats.eventsByAction[event.action] || 0) + 1;

        // Contar por recurso
        stats.eventsByResource[event.resource] = (stats.eventsByResource[event.resource] || 0) + 1;

        // Agregar usuario si existe
        if (event.userId) {
          userIdSet.add(event.userId);
        }
      }

      stats.usersWithActivity = Array.from(userIdSet);

      logger.info('Audit', 'Estadísticas de auditoría generadas', { 
        totalEvents: stats.totalEvents,
        uniqueUsers: stats.usersWithActivity.length
      });

      return stats;

    } catch (error) {
      logger.error('Audit', 'Error generando estadísticas de auditoría', { error: (error as Error).message });
      return {
        totalEvents: 0,
        eventsBySeverity: {},
        eventsByAction: {},
        eventsByResource: {},
        usersWithActivity: []
      };
    }
  }

  /**
   * Borra eventos de auditoría antiguos
   */
  async cleanupOldEvents(maxAgeDays: number = 30): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - maxAgeDays);

      // Obtener eventos de almacenamiento
      const storedEvents = localStorage.getItem('audit_events');
      const allEvents: AuditEvent[] = storedEvents ? JSON.parse(storedEvents) : [];

      // Filtrar eventos recientes
      const recentEvents = allEvents.filter(event => new Date(event.timestamp) >= cutoffDate);

      // Contar cuántos se borraron
      const deletedCount = allEvents.length - recentEvents.length;

      // Guardar eventos recientes
      localStorage.setItem('audit_events', JSON.stringify(recentEvents));

      logger.info('Audit', `Limpieza de auditoría completada`, { 
        deletedCount, 
        remainingCount: recentEvents.length, 
        maxAgeDays 
      });

      return deletedCount;

    } catch (error) {
      logger.error('Audit', 'Error limpiando eventos de auditoría antiguos', { error: (error as Error).message });
      return 0;
    }
  }

  /**
   * Registra un evento de auditoría de seguridad
   */
  async logSecurityEvent(
    action: string,
    options: {
      userId?: string;
      companyId?: string;
      ip?: string;
      userAgent?: string;
      details?: Record<string, any>;
    } = {}
  ): Promise<void> {
    await this.logEvent(action, 'security', {
      ...options,
      severity: 'high' // Los eventos de seguridad son críticos
    });
  }

  /**
   * Registra un evento de auditoría de datos
   */
  async logDataEvent(
    action: string,
    resource: string,
    options: {
      userId?: string;
      companyId?: string;
      resourceId?: string;
      details?: Record<string, any>;
      success?: boolean;
    } = {}
  ): Promise<void> {
    await this.logEvent(action, `data.${resource}`, {
      ...options,
      severity: options.success === false ? 'high' : 'medium'
    });
  }
}

// Instancia global del sistema de auditoría
export const auditSystem = AuditSystem.getInstance();

// Funciones de utilidad para uso común

/**
 * Registra un intento de inicio de sesión
 */
export const logLoginAttempt = async (
  userId: string,
  success: boolean,
  ip?: string,
  userAgent?: string,
  details?: Record<string, any>
): Promise<void> => {
  await auditSystem.logEvent(
    success ? 'login_success' : 'login_failure',
    'authentication',
    {
      userId,
      ip,
      userAgent,
      success,
      details,
      severity: success ? 'low' : 'high'
    }
  );
};

/**
 * Registra un intento de acceso no autorizado
 */
export const logUnauthorizedAccess = async (
  userId: string,
  resource: string,
  resourceId?: string,
  ip?: string,
  details?: Record<string, any>
): Promise<void> => {
  await auditSystem.logSecurityEvent(
    'unauthorized_access',
    {
      userId,
      resource,
      resourceId,
      ip,
      details
    }
  );
};

/**
 * Registra una modificación de datos
 */
export const logDataModification = async (
  userId: string,
  action: string, // 'create', 'update', 'delete'
  resource: string,
  resourceId: string,
  details?: Record<string, any>
): Promise<void> => {
  await auditSystem.logDataEvent(
    action,
    resource,
    {
      userId,
      resourceId,
      details,
      success: true
    }
  );
};

/**
 * Registra un fallo en una operación de negocio
 */
export const logBusinessOperationFailure = async (
  userId: string,
  operation: string,
  resource: string,
  details?: Record<string, any>
): Promise<void> => {
  await auditSystem.logEvent(
    operation,
    resource,
    {
      userId,
      success: false,
      details,
      severity: 'high'
    }
  );
};