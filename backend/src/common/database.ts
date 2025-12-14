import knex, { Knex } from 'knex';
import knexConfig from '../database/knexfile';
import { appConfig } from '../config/app.config';
import { logger } from './logger';

const environment = appConfig.nodeEnv as keyof typeof knexConfig;
const config = knexConfig[environment];

if (!config) {
  throw new Error(`No database configuration found for environment: ${environment}`);
}

export const db: Knex = knex(config);

// Test database connection
export async function testDatabaseConnection(): Promise<boolean> {
  try {
    await db.raw('SELECT 1');
    logger.info('✓ Database connection successful');
    return true;
  } catch (error) {
    logger.error('✗ Database connection failed:', error);
    return false;
  }
}

// Graceful shutdown
export async function closeDatabaseConnection(): Promise<void> {
  try {
    await db.destroy();
    logger.info('Database connection closed');
  } catch (error) {
    logger.error('Error closing database connection:', error);
  }
}

