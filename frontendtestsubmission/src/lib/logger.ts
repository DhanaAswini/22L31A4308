import { LogEntry } from '@/types/url-shortener';

class Logger {
  private logs: LogEntry[] = [];

  info(message: string, data?: any) {
    const entry: LogEntry = {
      timestamp: new Date(),
      level: 'info',
      message,
      data,
    };
    this.logs.push(entry);
    console.log(`[INFO] ${message}`, data || '');
  }

  warn(message: string, data?: any) {
    const entry: LogEntry = {
      timestamp: new Date(),
      level: 'warn',
      message,
      data,
    };
    this.logs.push(entry);
    console.warn(`[WARN] ${message}`, data || '');
  }

  error(message: string, data?: any) {
    const entry: LogEntry = {
      timestamp: new Date(),
      level: 'error',
      message,
      data,
    };
    this.logs.push(entry);
    console.error(`[ERROR] ${message}`, data || '');
  }

  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  clearLogs() {
    this.logs = [];
  }
}

export const logger = new Logger();