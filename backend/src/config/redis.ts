/**
 * Redis Client — Future Caching Layer
 *
 * Currently a no-op stub. When ready to enable:
 * 1. npm install ioredis
 * 2. Uncomment the real implementation below
 * 3. Set REDIS_URL in .env
 * 4. Replace stub methods in services with real calls
 */

// ─── Stub (Development / Pre-Redis phase) ────────────────────────────────────

export const redisClient = {
  get: async (_key: string): Promise<string | null> => null,
  set: async (_key: string, _value: string, _options?: { ex?: number }): Promise<void> => {},
  del: async (_key: string): Promise<void> => {},
  exists: async (_key: string): Promise<boolean> => false,
  expire: async (_key: string, _seconds: number): Promise<void> => {},
  flushdb: async (): Promise<void> => {},
};

export const withCache = async <T>(
  key: string,
  ttlSeconds: number,
  fetchFn: () => Promise<T>
): Promise<T> => {
  // Stub: always fetches from source
  // When Redis is enabled, check cache first
  return fetchFn();
};

// ─── Real Implementation (uncomment when Redis is ready) ─────────────────────

/*
import Redis from 'ioredis';
import { config } from '../config';
import { logger } from '../utils/logger';

const client = new Redis(config.redis.url, {
  password: config.redis.password || undefined,
  retryStrategy: (times) => Math.min(times * 50, 2000),
  lazyConnect: true,
});

client.on('connect', () => logger.info('Redis connected'));
client.on('error', (err) => logger.error(`Redis error: ${err}`));

export const redisClient = {
  get: async (key: string) => client.get(key),
  set: async (key: string, value: string, options?: { ex?: number }) => {
    if (options?.ex) await client.setex(key, options.ex, value);
    else await client.set(key, value);
  },
  del: async (key: string) => client.del(key),
  exists: async (key: string) => !!(await client.exists(key)),
  expire: async (key: string, seconds: number) => client.expire(key, seconds),
  flushdb: async () => client.flushdb(),
};

export const withCache = async <T>(key: string, ttlSeconds: number, fetchFn: () => Promise<T>): Promise<T> => {
  const cached = await client.get(key);
  if (cached) return JSON.parse(cached) as T;
  const result = await fetchFn();
  await client.setex(key, ttlSeconds, JSON.stringify(result));
  return result;
};

// Cache key helpers
export const cacheKeys = {
  jobsList: (filters: string) => `jobs:list:${filters}`,
  jobById: (id: string) => `jobs:${id}`,
  featuredJobs: () => 'jobs:featured',
  trendingJobs: () => 'jobs:trending',
  candidateDashboard: (userId: string) => `dashboard:candidate:${userId}`,
  employerDashboard: (userId: string) => `dashboard:employer:${userId}`,
};

export default client;
*/
