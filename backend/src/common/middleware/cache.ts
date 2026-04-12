import { Request, Response, NextFunction } from 'express';

interface CacheEntry {
  data: string;
  expiresAt: number;
}

const store = new Map<string, CacheEntry>();

// Cleanup expired entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  store.forEach((entry, key) => {
    if (entry.expiresAt <= now) store.delete(key);
  });
}, 5 * 60 * 1000);

/**
 * Returns Express middleware that caches GET responses in memory.
 *
 * @param ttlSeconds  How long to cache the response (default 300s = 5 min)
 * @param keyPrefix   Optional prefix to group related entries for bulk invalidation
 */
export function cacheMiddleware(ttlSeconds = 300, keyPrefix = '') {
  return (req: Request, res: Response, next: NextFunction) => {
    // Only cache GET requests
    if (req.method !== 'GET') return next();

    const cacheKey = `${keyPrefix}:${req.originalUrl}`;
    const now = Date.now();
    const cached = store.get(cacheKey);

    if (cached && cached.expiresAt > now) {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('X-Cache', 'HIT');
      res.setHeader('Cache-Control', `public, max-age=${ttlSeconds}`);
      return res.send(cached.data);
    }

    // Intercept the response — only cache successful (2xx) responses
    const originalJson = res.json.bind(res);
    res.json = (body: any) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const serialized = JSON.stringify(body);
        store.set(cacheKey, {
          data: serialized,
          expiresAt: now + ttlSeconds * 1000,
        });
        res.setHeader('X-Cache', 'MISS');
        res.setHeader('Cache-Control', `public, max-age=${ttlSeconds}`);
      }
      return originalJson(body);
    };

    next();
  };
}

/**
 * Deletes all cache entries whose key starts with the given prefix.
 * Call this after any write operation that should invalidate cached data.
 */
export function invalidateCache(prefix: string) {
  store.forEach((_, key) => {
    if (key.startsWith(prefix)) store.delete(key);
  });
}

/** Wipes the entire in-memory cache. */
export function clearAllCache() {
  store.clear();
}
