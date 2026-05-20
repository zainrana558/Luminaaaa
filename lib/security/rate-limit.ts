import { Redis } from "@upstash/redis";

const redis = process.env.UPSTASH_REDIS_REST_URL
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN || "",
    })
  : null;

interface RateLimitResult {
  allowed: boolean;
  resetIn: number;
}

export async function checkRateLimit(
  key: string,
  config: { limit: number; window: number }
): Promise<RateLimitResult> {
  if (!redis) {
    // If no Redis, allow all requests (dev mode)
    return { allowed: true, resetIn: config.window };
  }

  try {
    const current = await redis.get<number>(key);
    const resetIn = config.window;

    if (current && current >= config.limit) {
      return { allowed: false, resetIn };
    }

    await redis.incr(key);
    if (!current) {
      await redis.expire(key, config.window);
    }

    return { allowed: true, resetIn };
  } catch {
    return { allowed: true, resetIn: config.window };
  }
}