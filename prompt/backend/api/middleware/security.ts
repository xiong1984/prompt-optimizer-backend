import { Request, Response, NextFunction } from 'express';
import { rateLimit } from 'express-rate-limit';
import { logger } from '../../lib/logger.js';

// Rate limiting configurations
export const createRateLimiter = (options: {
  windowMs: number;
  max: number;
  message?: string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}) => {
  return rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: options.message || 'Too many requests from this IP'
      }
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: options.skipSuccessfulRequests || false,
    skipFailedRequests: options.skipFailedRequests || false,
    handler: (req: Request, res: Response) => {
      logger.warn('Rate limit exceeded', {
        ip: req.ip,
        userAgent: req.headers['user-agent'],
        path: req.path,
        method: req.method
      });

      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: options.message || 'Too many requests from this IP'
        },
        timestamp: new Date().toISOString(),
        requestId: req.id
      });
    }
  });
};

// Different rate limiters for different endpoints
export const generalRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
  message: 'Too many requests from this IP, please try again later.'
});

export const optimizeRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 optimizations per 15 minutes
  message: 'Too many optimization requests from this IP, please try again later.'
});

export const authRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 auth attempts per 15 minutes
  message: 'Too many authentication attempts from this IP, please try again later.'
});

// Input validation middleware
export function validateInput(req: Request, res: Response, next: NextFunction) {
  // Check request body size
  const contentLength = req.headers['content-length'];
  if (contentLength && parseInt(contentLength) > 10 * 1024 * 1024) { // 10MB limit
    return res.status(413).json({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request body too large'
      },
      timestamp: new Date().toISOString(),
      requestId: req.id
    });
  }

  // Sanitize query parameters
  for (const [key, value] of Object.entries(req.query)) {
    if (typeof value === 'string') {
      req.query[key] = value.replace(/[<>]/g, '').slice(0, 1000);
    }
  }

  next();
}

// Content type validation
export function validateContentType(req: Request, res: Response, next: NextFunction) {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    const contentType = req.headers['content-type'];

    if (!contentType || !contentType.includes('application/json')) {
      return res.status(415).json({
        success: false,
        error: {
          code: 'UNSUPPORTED_MEDIA_TYPE',
          message: 'Content-Type must be application/json'
        },
        timestamp: new Date().toISOString(),
        requestId: req.id
      });
    }
  }

  next();
}

// CORS headers middleware (additional to express cors)
export function setCorsHeaders(req: Request, res: Response, next: NextFunction) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Expose-Headers', 'X-Request-ID, X-Response-Time');
  res.setHeader('Access-Control-Max-Age', '86400'); // 24 hours

  next();
}

// Security headers middleware
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  // Additional security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // Remove server information
  res.removeHeader('Server');

  next();
}

// IP blocking middleware (for malicious IPs)
export const blockedIPs = new Set<string>();

export function blockIPs(req: Request, res: Response, next: NextFunction) {
  const clientIP = req.ip || req.connection.remoteAddress;

  if (clientIP && blockedIPs.has(clientIP)) {
    logger.warn('Blocked IP attempted access', { ip: clientIP, path: req.path });

    return res.status(403).json({
      success: false,
      error: {
        code: 'IP_BLOCKED',
        message: 'Access denied'
      },
      timestamp: new Date().toISOString(),
      requestId: req.id
    });
  }

  next();
}

// Request timeout middleware
export function requestTimeout(timeoutMs: number = 30000) {
  return (req: Request, res: Response, next: NextFunction) => {
    const timeout = setTimeout(() => {
      if (!res.headersSent) {
        logger.warn('Request timeout', {
          requestId: req.id,
          path: req.path,
          method: req.method,
          timeoutMs
        });

        res.status(408).json({
          success: false,
          error: {
            code: 'REQUEST_TIMEOUT',
            message: 'Request timeout'
          },
          timestamp: new Date().toISOString(),
          requestId: req.id
        });
      }
    }, timeoutMs);

    res.on('finish', () => {
      clearTimeout(timeout);
    });

    next();
  };
}

// Combine all security middleware
export function securityMiddleware(req: Request, res: Response, next: NextFunction) {
  validateInput(req, res, () => {
    validateContentType(req, res, () => {
      setCorsHeaders(req, res, () => {
        securityHeaders(req, res, next);
      });
    });
  });
}

// Health check security (more lenient)
export function healthCheckSecurity(req: Request, res: Response, next: NextFunction) {
  // Only basic security for health checks
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
}