// Sistema de logging robusto para el sistema "mi vida"
export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR'
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  module: string;
  message: string;
  metadata?: Record<string, any>;
}

class Logger {
  private static instance: Logger;
  private logs: LogEntry[] = [];
  private maxLogs = 1000;
  
  private constructor() {}
  
  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }
  
  private addLog(level: LogLevel, module: string, message: string, metadata?: Record<string, any>): void {
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      module,
      message,
      metadata
    };
    
    this.logs.push(logEntry);
    
    // Mantener solo los logs más recientes
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }
    
    // También registrar en consola para desarrollo
    this.logToConsole(logEntry);
  }
  
  private logToConsole(entry: LogEntry): void {
    const formattedMessage = `[${entry.timestamp}] ${entry.level} - ${entry.module}: ${entry.message}`;
    
    switch (entry.level) {
      case LogLevel.ERROR:
        console.error(formattedMessage, entry.metadata || '');
        break;
      case LogLevel.WARN:
        console.warn(formattedMessage, entry.metadata || '');
        break;
      case LogLevel.INFO:
        console.info(formattedMessage, entry.metadata || '');
        break;
      case LogLevel.DEBUG:
        console.debug(formattedMessage, entry.metadata || '');
        break;
    }
  }
  
  debug(module: string, message: string, metadata?: Record<string, any>): void {
    this.addLog(LogLevel.DEBUG, module, message, metadata);
  }
  
  info(module: string, message: string, metadata?: Record<string, any>): void {
    this.addLog(LogLevel.INFO, module, message, metadata);
  }
  
  warn(module: string, message: string, metadata?: Record<string, any>): void {
    this.addLog(LogLevel.WARN, module, message, metadata);
  }
  
  error(module: string, message: string, metadata?: Record<string, any>): void {
    this.addLog(LogLevel.ERROR, module, message, metadata);
  }
  
  getLogs(): LogEntry[] {
    return [...this.logs]; // Devolver copia para evitar mutaciones externas
  }
  
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter(log => log.level === level);
  }
  
  clearLogs(): void {
    this.logs = [];
  }
}

export const logger = Logger.getInstance();

// Función para exportar logs (útil para debugging)
export const exportLogs = (): string => {
  const logs = logger.getLogs();
  return JSON.stringify(logs, null, 2);
};