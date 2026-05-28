import Redis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

// Single Redis instance for caching (not BullMQ)
let redisClient: Redis | null = null;

export function getRedis(): Redis {
  if (!redisClient) {
    redisClient = new Redis(REDIS_URL, {
      enableReadyCheck: false,
      lazyConnect: true,
      maxRetriesPerRequest: null,
      retryStrategy(times) {
        if (times > 3) {
          // Returning null stops retrying and fails the connection
          return null;
        }
        return Math.min(times * 200, 1000);
      },
    });

    redisClient.on('connect', () => console.log('✅ Redis connected'));
    redisClient.on('error', (err) => {
      // Only log the first few errors to avoid flooding
      console.warn('⚠️ Redis error (non-fatal):', err.message);
    });
  }
  return redisClient;
}

// NOTE: BullMQ uses its own bundled ioredis.
// We pass REDIS_URL string directly to BullMQ queues/workers.
export { REDIS_URL };

export default getRedis;
