import { Pool } from 'pg';
import { databaseConfig } from './database.config';
import { logger } from '../common/logger';

// Create PostgreSQL connection pool
const pool = new Pool({
  host: databaseConfig.host,
  port: databaseConfig.port,
  database: databaseConfig.database,
  user: databaseConfig.user,
  password: databaseConfig.password,
  max: databaseConfig.pool.max,
  min: databaseConfig.pool.min,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Handle pool errors
pool.on('error', (err: Error) => {
  logger.error('Unexpected error on idle PostgreSQL client', err);
});

export default pool;
