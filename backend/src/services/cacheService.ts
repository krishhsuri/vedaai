import { getRedis } from '../lib/redis';

const CACHE_TTL = 60 * 60 * 24; // 24 hours

export async function cacheSet(key: string, value: unknown): Promise<void> {
  try {
    const redis = getRedis();
    await redis.setex(key, CACHE_TTL, JSON.stringify(value));
  } catch (error) {
    console.warn('Cache set failed (non-fatal):', error);
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  try {
    const redis = getRedis();
    const data = await redis.get(key);
    return data ? (JSON.parse(data) as T) : null;
  } catch (error) {
    console.warn('Cache get failed (non-fatal):', error);
    return null;
  }
}

export async function cacheDel(key: string): Promise<void> {
  try {
    const redis = getRedis();
    await redis.del(key);
  } catch (error) {
    console.warn('Cache del failed (non-fatal):', error);
  }
}

export async function setJobState(
  jobId: string,
  state: { status: string; message?: string; progress?: number }
): Promise<void> {
  await cacheSet(`job:${jobId}`, state);
}

export async function getJobState(jobId: string): Promise<{
  status: string;
  message?: string;
  progress?: number;
} | null> {
  return cacheGet(`job:${jobId}`);
}
