import pino from 'pino';
import { config } from './config.js';

// Create pino logger instance
const logger = pino({
  level: config.LOG_LEVEL,
  base: {
    pid: process.pid,
    hostname: process.env.HOSTNAME || 'localhost',
    service: 'prompt-optimizer-api'
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }),
    log: (object) => {
      // Remove any potentially sensitive data
      const { password, token, key, secret, ...safeObject } = object as any;
      return safeObject;
    }
  },
  // Development vs production formatting
  transport: config.NODE_ENV === 'development'
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname'
        }
      }
    : undefined
});

// Create child logger with additional context
export function createChildLogger(context: Record<string, any>) {
  return logger.child(context);
}

// Specialized loggers for different components
export const apiLogger = logger.child({ component: 'api' });
export const dbLogger = logger.child({ component: 'database' });
export const aiLogger = logger.child({ component: 'ai-service' });
export const securityLogger = logger.child({ component: 'security' });

// Helper functions for structured logging
export const loggers = {
  // Request logging
  request: {
    incoming: (requestId: string, method: string, url: string, userAgent?: string) => {
      logger.info({
        type: 'request_incoming',
        requestId,
        method,
        url,
        userAgent
      }, 'Incoming request');
    },

    completed: (requestId: string, statusCode: number, responseTime: number, success: boolean) => {
      logger.info({
        type: 'request_completed',
        requestId,
        statusCode,
        responseTime,
        success
      }, 'Request completed');
    },

    error: (requestId: string, error: string, statusCode?: number) => {
      logger.error({
        type: 'request_error',
        requestId,
        error,
        statusCode
      }, 'Request error');
    }
  },

  // Database logging
  database: {
    query: (operation: string, table: string, duration?: number, recordCount?: number) => {
      dbLogger.info({
        type: 'database_query',
        operation,
        table,
        duration,
        recordCount
      }, `Database ${operation} on ${table}`);
    },

    error: (operation: string, error: string, context?: Record<string, any>) => {
      dbLogger.error({
        type: 'database_error',
        operation,
        error,
        ...context
      }, `Database ${operation} failed`);
    },

    connection: (connected: boolean, error?: string) => {
      if (connected) {
        dbLogger.info({ type: 'database_connected' }, 'Database connected');
      } else {
        dbLogger.error({ type: 'database_connection_error', error }, 'Database connection failed');
      }
    }
  },

  // AI service logging
  aiService: {
    request: (requestId: string, provider: string, model: string, tokens?: number) => {
      aiLogger.info({
        type: 'ai_request',
        requestId,
        provider,
        model,
        tokens
      }, `AI request to ${provider}/${model}`);
    },

    response: (requestId: string, tokens: number, duration: number, cost?: number) => {
      aiLogger.info({
        type: 'ai_response',
        requestId,
        tokens,
        duration,
        cost
      }, 'AI response received');
    },

    error: (requestId: string, error: string, provider: string) => {
      aiLogger.error({
        type: 'ai_error',
        requestId,
        error,
        provider
      }, `AI request failed: ${error}`);
    }
  },

  // Security logging
  security: {
    rateLimit: (ip: string, endpoint: string, userAgent?: string) => {
      securityLogger.warn({
        type: 'rate_limit_exceeded',
        ip,
        endpoint,
        userAgent
      }, 'Rate limit exceeded');
    },

    blockedIP: (ip: string, reason: string) => {
      securityLogger.warn({
        type: 'ip_blocked',
        ip,
        reason
      }, 'IP address blocked');
    },

    suspiciousActivity: (event: string, details: Record<string, any>) => {
      securityLogger.warn({
        type: 'suspicious_activity',
        event,
        ...details
      }, `Suspicious activity: ${event}`);
    }
  },

  // Performance logging
  performance: {
    slowQuery: (query: string, duration: number, threshold: number) => {
      logger.warn({
        type: 'slow_query',
        query: query.substring(0, 100), // Truncate long queries
        duration,
        threshold
      }, `Slow query detected: ${duration}ms`);
    },

    highMemoryUsage: (used: number, total: number, threshold: number) => {
      logger.warn({
        type: 'high_memory_usage',
        used,
        total,
        threshold,
        percentage: (used / total) * 100
      }, `High memory usage: ${(used / total) * 100}%`);
    },

    longRunningRequest: (requestId: string, duration: number, endpoint: string) => {
      logger.warn({
        type: 'long_running_request',
        requestId,
        duration,
        endpoint
      }, `Long running request: ${duration}ms`);
    }
  }
};

// Export default logger and also as named export
export default logger;
export { logger };