/**
 * Structured Logger for Amanhecer
 *
 * This logger is designed to output logs in a structured JSON format,
 * which can be ingested by SigNoz or other observability tools.
 * In a real production setup, this would wrap a library like Winston or Pino
 * configured with OpenTelemetry transports.
 */

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogPayload {
    message: string;
    [key: string]: any;
}

class Logger {
    private log(level: LogLevel, payload: LogPayload) {
        const timestamp = new Date().toISOString();
        const structuredLog = {
            timestamp,
            level,
            ...payload,
        };

        // In production, this console.log is intercepted by OTel/SigNoz collectors
        // or we could use pino/winston here.
        console[level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log'](
            JSON.stringify(structuredLog)
        );
    }

    info(message: string, meta: Record<string, any> = {}) {
        this.log('info', { message, ...meta });
    }

    warn(message: string, meta: Record<string, any> = {}) {
        this.log('warn', { message, ...meta });
    }

    error(message: string, error?: unknown, meta: Record<string, any> = {}) {
        const errorMeta = error instanceof Error
            ? { errorName: error.name, errorMessage: error.message, stack: error.stack }
            : { error };

        this.log('error', { message, ...errorMeta, ...meta });
    }

    debug(message: string, meta: Record<string, any> = {}) {
        if (process.env.NODE_ENV === 'development') {
            this.log('debug', { message, ...meta });
        }
    }
}

export const logger = new Logger();
