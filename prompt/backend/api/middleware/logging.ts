import { Request, Response, NextFunction } from 'express';
import { logger } from '../../lib/logger.js';
import { generateRequestId, getClientIP, getUserAgent, createLogContext } from '../../lib/utils.js';

// Extend Request interface to include custom properties
declare global {
  namespace Express {
    interface Request {
      id: string;
      logger?: typeof logger;
      startTime: number;
    }
  }
}

// Request ID middleware
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  req.id = generateRequestId();
  req.startTime = Date.now();

  // Set response headers
  res.setHeader('X-Request-ID', req.id);
  res.setHeader('X-Response-Time', 'calculating');

  next();
}

// Request logger middleware
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const startTime = req.startTime;

  // Create child logger with request context
  req.logger = logger.child(createLogContext(req));

  // Log incoming request
  req.logger.info('Incoming request', {
    headers: {
      'content-type': req.headers['content-type'],
      'content-length': req.headers['content-length'],
      'user-agent': req.headers['user-agent']
    }
  });

  // Capture response data
  const originalSend = res.send;
  res.send = function(body) {
    res.responseBody = body;
    return originalSend.call(this, body);
  };

  // Log response when finished
  res.on('finish', () => {
    const responseTime = Date.now() - startTime;
    const contentLength = res.get('content-length') || 0;

    req.logger!.info('Request completed', {
      statusCode: res.statusCode,
      responseTimeMs: responseTime,
      contentLength: parseInt(contentLength.toString()) || 0,
      success: res.statusCode >= 200 && res.statusCode < 400
    });

    // Update response time header
    res.setHeader('X-Response-Time', `${responseTime}ms`);
  });

  next();
}

// API logging middleware for database storage
export function apiLogger(req: Request, res: Response, next: NextFunction) {
  const startTime = req.startTime;

  res.on('finish', async () => {
    try {
      // Only log API endpoints
      if (!req.path.startsWith('/api/')) {
        return;
      }

      const responseTime = Date.now() - startTime;
      const requestSize = req.headers['content-length']
        ? parseInt(req.headers['content-length'])
        : undefined;
      const responseSize = res.get('content-length')
        ? parseInt(res.get('content-length')!)
        : undefined;

      // This would be stored in database - for now we'll just log
      logger.info('API call completed', {
        endpoint: req.path,
        method: req.method,
        statusCode: res.statusCode,
        responseTimeMs: responseTime,
        requestSizeBytes: requestSize,
        responseSizeBytes: responseSize,
        userAgent: getUserAgent(req),
        ipAddress: getClientIP(req),
        success: res.statusCode >= 200 && res.statusCode < 400
      });

    } catch (error) {
      logger.error('Failed to log API call', {
        error: error instanceof Error ? error.message : 'Unknown error',
        requestId: req.id
      });
    }
  });

  next();
}

// Error logging middleware
export function errorLogger(err: Error, req: Request, res: Response, next: NextFunction) {
  req.logger?.error('Request error', {
    error: err.message,
    stack: err.stack,
    statusCode: res.statusCode
  });

  next(err);
}

// Combine all logging middleware
export function setupLogging(app: any) {
  app.use(requestIdMiddleware);
  app.use(requestLogger);
  app.use(apiLogger);
}