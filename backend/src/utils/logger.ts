type LogLevel = 'info' | 'warn' | 'error' | 'debug'

interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context?: Record<string, unknown>
  userId?: string
  requestId?: string
}

class Logger {
  private requestId = 0

  private formatEntry(level: LogLevel, message: string, context?: Record<string, unknown>): string {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
    }
    return JSON.stringify(entry)
  }

  private getNextRequestId(): string {
    return `req-${++this.requestId}-${Date.now()}`
  }

  info(message: string, context?: Record<string, unknown>) {
    console.log(this.formatEntry('info', message, context))
  }

  warn(message: string, context?: Record<string, unknown>) {
    console.warn(this.formatEntry('warn', message, context))
  }

  error(message: string, context?: Record<string, unknown>) {
    console.error(this.formatEntry('error', message, context))
  }

  debug(message: string, context?: Record<string, unknown>) {
    if (process.env.NODE_ENV === 'development') {
      console.debug(this.formatEntry('debug', message, context))
    }
  }

  middleware(req: { method: string; path: string; ip?: string }, res: { statusCode: number }, duration: number) {
    this.info(`${req.method} ${req.path}`, {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
    })
  }
}

export const logger = new Logger()