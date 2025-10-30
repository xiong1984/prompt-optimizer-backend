import app from './api/index.js';
import { config } from './lib/config.js';
import { logger } from './lib/logger.js';
import { checkDatabaseConnection } from './lib/supabase.js';
import { checkDeepSeekHealth } from './lib/deepseek.js';

// Start server
async function startServer() {
  try {
    logger.info('Starting Prompt Optimizer API', {
      port: config.PORT,
      environment: config.NODE_ENV
    });

    // Check database connection
    logger.info('Checking database connection...');
    const dbHealth = await checkDatabaseConnection();
    if (dbHealth.connected) {
      logger.info('Database connection successful');
    } else {
      logger.error('Database connection failed', { error: dbHealth.error });
      // Continue anyway for development, but warn
      if (config.NODE_ENV === 'production') {
        process.exit(1);
      }
    }

    // Check DeepSeek API
    logger.info('Checking DeepSeek API connection...');
    const aiHealth = await checkDeepSeekHealth();
    if (aiHealth.connected) {
      logger.info('DeepSeek API connection successful');
    } else {
      logger.error('DeepSeek API connection failed', { error: aiHealth.error });
      // Continue anyway for development, but warn
      if (config.NODE_ENV === 'production') {
        process.exit(1);
      }
    }

    // Start HTTP server
    const server = app.listen(config.PORT, () => {
      logger.info('Server started successfully', {
        port: config.PORT,
        environment: config.NODE_ENV,
        pid: process.pid,
        memory: process.memoryUsage(),
        version: '1.0.0'
      });

      // Log available endpoints
      logger.info('Available endpoints', {
        health: '/api/health',
        optimize: '/api/optimize',
        stats: '/api/stats',
        features: '/api/features'
      });
    });

    // Handle server errors
    server.on('error', (error: any) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`Port ${config.PORT} is already in use`);
        process.exit(1);
      } else {
        logger.error('Server error', { error: error.message });
        process.exit(1);
      }
    });

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      logger.info(`Received ${signal}, starting graceful shutdown...`);

      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught exception', { error: error.message, stack: error.stack });
      process.exit(1);
    });

    // Handle unhandled rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled rejection', {
        reason: reason instanceof Error ? reason.message : reason,
        promise: promise.toString()
      });
      process.exit(1);
    });

    return server;

  } catch (error) {
    logger.error('Failed to start server', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    process.exit(1);
  }
}

// Start server if this file is run directly
if (require.main === module) {
  startServer();
}

export default startServer;