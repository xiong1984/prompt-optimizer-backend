import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { config } from '../lib/config.js';
import { setupLogging } from './middleware/logging.js';
import { securityMiddleware, generalRateLimit } from './middleware/security.js';
import optimizeRouter from './routes/optimize.js';
import { statsRouter } from './routes/stats.js';
import { featuresRouter } from './routes/features.js';

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

app.use(cors({
  origin: config.ALLOWED_ORIGINS.split(','),
  credentials: true
}));

app.use(compression());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Setup logging and request ID
setupLogging(app);

// Security middleware
app.use(securityMiddleware);

// Rate limiting
app.use('/api', generalRateLimit);

// Routes
app.use('/api/optimize', optimizeRouter);
app.use('/api/stats', statsRouter);
app.use('/api/features', featuresRouter);

// Health check
app.get('/api/health', async (req, res) => {
  try {
    // Check database connection
    const { checkDatabaseConnection } = await import('../lib/supabase.js');
    const dbHealth = await checkDatabaseConnection();

    // Check DeepSeek API
    const { checkDeepSeekHealth } = await import('../lib/deepseek.js');
    const aiHealth = await checkDeepSeekHealth();

    const services = {
      express: 'connected',
      database: dbHealth.connected ? 'connected' : 'disconnected',
      aiService: aiHealth.connected ? 'connected' : 'disconnected'
    };

    const overallStatus = Object.values(services).every(status => status === 'connected')
      ? 'healthy'
      : 'degraded';

    res.json({
      success: true,
      data: {
        status: overallStatus,
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        services,
        errors: {
          database: dbHealth.error,
          aiService: aiHealth.error
        }
      },
      timestamp: new Date().toISOString(),
      requestId: req.id || 'health-check'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'HEALTH_CHECK_FAILED',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      timestamp: new Date().toISOString(),
      requestId: req.id || 'health-check-error'
    });
  }
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  req.logger?.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error'
    },
    timestamp: new Date().toISOString(),
    requestId: req.id
  });
});

// 404 handler
app.use((req: express.Request, res: express.Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Not found'
    },
    timestamp: new Date().toISOString(),
    requestId: req.id
  });
});

export default app;