import { createClient, RedisClientType } from 'redis';
import { redisConfig } from '../config/database.config';
import { logger } from './logger';

let redisClient: RedisClientType | null = null;

export async function getRedisClient(): Promise<RedisClientType> {
  if (redisClient) {
    return redisClient;
  }

  // Check if Redis is configured
  if (!redisConfig.host || !redisConfig.port || redisConfig.host === 'localhost') {
    logger.warn('Redis is not configured or unavailable, skipping connection');
    throw new Error('Redis is not configured');
  }

  redisClient = createClient({
    socket: {
      host: redisConfig.host,
      port: redisConfig.port,
      reconnectStrategy: false, // Don't retry connection
    },
    password: redisConfig.password || undefined,
    database: redisConfig.db,
  });

  // Remove error handler to prevent spam
  redisClient.on('error', (err) => {
    // Silently log once
    if (!redisClient) {
      logger.warn('Redis connection failed, continuing without cache');
    }
  });

  redisClient.on('connect', () => {
    logger.info('✓ Redis connection successful');
  });

  await redisClient.connect();

  return redisClient;
}

export async function closeRedisConnection(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    logger.info('Redis connection closed');
  }
}

// Helper functions
export async function setCache(key: string, value: string, ttl?: number): Promise<void> {
  const client = await getRedisClient();
  if (ttl) {
    await client.setEx(key, ttl, value);
  } else {
    await client.set(key, value);
  }
}

export async function getCache(key: string): Promise<string | null> {
  const client = await getRedisClient();
  return await client.get(key);
}

export async function deleteCache(key: string): Promise<void> {
  const client = await getRedisClient();
  await client.del(key);
}

export async function exists(key: string): Promise<boolean> {
  const client = await getRedisClient();
  const result = await client.exists(key);
  return result === 1;
}

