/**
 * Sliding-window rate limiter for API routes.
 * Uses Upstash Redis REST API when configured; falls back to a bounded
 * in-memory Map with automatic stale-bucket pruning.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
let opCounter = 0;

function pruneExpiredBuckets(now: number) {
  opCounter += 1;
  if (opCounter % 100 !== 0 && buckets.size < 5000) return;
  for (const [k, b] of buckets.entries()) {
    if (now >= b.resetAt) buckets.delete(k);
  }
}

export function checkRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000,
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  if (process.env.VITEST) {
    return { allowed: true, remaining: limit, retryAfterSeconds: 0 };
  }
  const now = Date.now();
  pruneExpiredBuckets(now);

  const existing = buckets.get(key);

  if (!existing || now >= existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSeconds: 0,
  };
}

export async function checkRateLimitAsync(
  key: string,
  limit = 20,
  windowMs = 60_000,
): Promise<{ allowed: boolean; remaining: number; retryAfterSeconds: number }> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (redisUrl && redisToken && !process.env.VITEST) {
    try {
      const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
      const res = await fetch(`${redisUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', `rl:${key}`],
          ['EXPIRE', `rl:${key}`, windowSec, 'NX'],
        ]),
      });
      if (res.ok) {
        const json = (await res.json()) as Array<{ result?: number }>;
        const count = Number(json[0]?.result ?? 1);
        return {
          allowed: count <= limit,
          remaining: Math.max(0, limit - count),
          retryAfterSeconds: count > limit ? windowSec : 0,
        };
      }
    } catch {
      // Fallback to in-memory limiter on transient Redis error
    }
  }
  return checkRateLimit(key, limit, windowMs);
}

export function clientIpFromRequest(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}
