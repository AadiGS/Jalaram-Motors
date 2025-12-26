import { config } from 'dotenv';

config();

export const appConfig = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3001', 10),
  appName: process.env.APP_NAME || 'Catalog Site',
  appUrl: process.env.APP_URL || 'http://localhost:3002',
  apiUrl: process.env.API_URL || 'http://localhost:3001',
  adminUrl: process.env.ADMIN_URL || 'http://localhost:3000',
  
  cors: {
    origins: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:3002').split(','),
    credentials: process.env.CORS_CREDENTIALS === 'true',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'changeme-use-strong-random-string',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
  },

  oauth: {
    tokenTTL: parseInt(process.env.OAUTH_TOKEN_TTL || '3600', 10),
  },

  defaultAdmin: {
    username: process.env.DEFAULT_ADMIN_USERNAME || 'admin',
    password: process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@123',
    email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com',
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    marketingMax: parseInt(process.env.RATE_LIMIT_MARKETING_MAX || '10', 10),
    otpMax: parseInt(process.env.RATE_LIMIT_OTP_MAX || '5', 10),
  },

  ipBlock: {
    durationMinutes: parseInt(process.env.IP_BLOCK_DURATION_MINUTES || '30', 10),
    threshold: parseInt(process.env.IP_BLOCK_THRESHOLD || '1000', 10),
  },

  features: {
    otpVerification: process.env.FEATURE_OTP_VERIFICATION === 'true',
    profanityFilter: process.env.FEATURE_PROFANITY_FILTER === 'true',
    marketingApi: process.env.FEATURE_MARKETING_API === 'true',
    bannerSlider: process.env.FEATURE_BANNER_SLIDER === 'true',
  },

  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
    sessionSecret: process.env.SESSION_SECRET || 'changeme-use-strong-random-string',
    csrfEnabled: process.env.CSRF_ENABLED === 'true',
  },

  logging: {
    level: process.env.LOG_LEVEL || 'debug',
    format: process.env.LOG_FORMAT || 'json',
    fileEnabled: process.env.LOG_FILE_ENABLED === 'true',
    filePath: process.env.LOG_FILE_PATH || './logs/app.log',
  },
};

// Production environment validation
if (process.env.NODE_ENV === 'production') {
  const warnings: string[] = [];
  
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'changeme-use-strong-random-string') {
    warnings.push('JWT_SECRET is not set or using default value - this is a security risk!');
  }
  
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === 'changeme-use-strong-random-string') {
    warnings.push('SESSION_SECRET is not set or using default value - this is a security risk!');
  }
  
  if (!process.env.DB_PASSWORD || process.env.DB_PASSWORD === 'changeme') {
    warnings.push('DB_PASSWORD is not set or using default value!');
  }
  
  if (warnings.length > 0) {
    console.warn('\n⚠️  PRODUCTION SECURITY WARNINGS:');
    warnings.forEach(w => console.warn(`   - ${w}`));
    console.warn('\n');
  }
}

