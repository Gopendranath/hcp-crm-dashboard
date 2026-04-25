type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: unknown;
  context?: string;
}

class Logger {
  private isDevelopment = import.meta.env.DEV;
  private logs: LogEntry[] = [];
  private maxLogs = 100;

  private formatMessage(level: LogLevel, message: string, context?: string): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? `[${context}]` : "";
    return `[${timestamp}] ${level.toUpperCase()} ${contextStr} ${message}`;
  }

  private createLogEntry(level: LogLevel, message: string, data?: unknown, context?: string): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      data,
      context,
    };
  }

  private storeLog(entry: LogEntry): void {
    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }
  }

  debug(message: string, data?: unknown, context?: string): void {
    if (this.isDevelopment) {
      const entry = this.createLogEntry("debug", message, data, context);
      this.storeLog(entry);
      console.debug(this.formatMessage("debug", message, context), data || "");
    }
  }

  info(message: string, data?: unknown, context?: string): void {
    const entry = this.createLogEntry("info", message, data, context);
    this.storeLog(entry);
    console.info(this.formatMessage("info", message, context), data || "");
  }

  warn(message: string, data?: unknown, context?: string): void {
    const entry = this.createLogEntry("warn", message, data, context);
    this.storeLog(entry);
    console.warn(this.formatMessage("warn", message, context), data || "");
  }

  error(message: string, error?: Error | unknown, context?: string): void {
    const entry = this.createLogEntry("error", message, error, context);
    this.storeLog(entry);
    console.error(this.formatMessage("error", message, context), error || "");
  }

  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  clearLogs(): void {
    this.logs = [];
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

export const logger = new Logger();
