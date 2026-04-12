import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { appConfig } from './config/app.config';
import { logger } from './common/logger';
import { db, testDatabaseConnection, closeDatabaseConnection } from './common/database';
import { getRedisClient, closeRedisConnection } from './common/redis';
import { errorHandler, notFoundHandler } from './common/middleware/error-handler';
import { apiLimiter } from './common/middleware/rate-limit';
import apiRoutes from './routes';

const app: Application = express();

// Trust proxy headers from Nginx/Cloudflare so rate limiter sees real client IPs
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: false, // Disable CSP for now to allow images
}));

// CORS configuration - allow all origins in development for network access
app.use(cors({
  origin: appConfig.nodeEnv === 'development' ? true : appConfig.cors.origins, // Allow all origins in dev
  credentials: true, // Always allow credentials for auth
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static media files with CORS headers
// Use process.cwd() to get the backend directory (where npm run dev is executed)
const mediaPath = path.join(process.cwd(), 'media');
app.use('/media', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET');
  res.header('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(mediaPath));
logger.info(`Serving media files from: ${mediaPath}`);

// Request logging
app.use((req, res, next) => {
  logger.debug(`${req.method} ${req.path}`);
  next();
});

// Rate limiting - Apply to all API routes
app.use('/api', apiLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: appConfig.nodeEnv,
    version: '1.0.0',
  });
});

// DB health check endpoint
app.get('/health/db', async (req, res) => {
  try {
    await db.raw('SELECT 1');
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch (error: any) {
    res.status(503).json({ status: 'error', database: 'disconnected', message: error.message });
  }
});

// API routes
app.use('/api', apiRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

// Initialize connections and start server
async function startServer() {
  try {
    // Test database connection
    const dbConnected = await testDatabaseConnection();
    if (!dbConnected) {
      throw new Error('Database connection failed');
    }

    // Test Redis connection (optional)
    try {
      await getRedisClient();
    } catch (redisError) {
      logger.warn('Redis connection failed, continuing without cache:', redisError);
    }

    // Start server
    const PORT = appConfig.port;
    const HOST = appConfig.nodeEnv === 'production' ? '0.0.0.0' : '0.0.0.0'; // Listen on all interfaces
    
    app.listen(PORT, HOST, () => {
      logger.info(`🚀 Server running on ${HOST}:${PORT}`);
      logger.info(`📝 Environment: ${appConfig.nodeEnv}`);
      logger.info(`🔗 API URL: ${appConfig.apiUrl}`);
      logger.info(`🏥 Health check: ${appConfig.apiUrl}/health`);
      logger.info(`🌐 Network access: Server is accessible from other devices on the network`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  await closeDatabaseConnection();
  await closeRedisConnection();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully...');
  await closeDatabaseConnection();
  await closeRedisConnection();
  process.exit(0);
});

startServer();

export default app;

