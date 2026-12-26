import { Env } from './types';

interface RateBucket {
  count: number;
  resetAt: number;
}

// Best-effort isolate-local fallback limiter (per Cloudflare PoP isolate).
// Attach a native Cloudflare Rate Limiting binding (env.RATE_LIMITER) in wrangler.toml
// for globally consistent enforcement.
const buckets = new Map<string, RateBucket>();
const MAX_TRACKED_KEYS = 5000;

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : fallback;
}

function pruneBuckets(now: number): void {
  if (buckets.size < MAX_TRACKED_KEYS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
  if (buckets.size >= MAX_TRACKED_KEYS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey) buckets.delete(oldestKey);
  }
}

export async function checkRateLimit(
  request: Request,
  env: Env
): Promise<RateLimitResult> {
  const clientIp =
    request.headers.get('CF-Connecting-IP')?.trim() ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown';

  const windowMs = parsePositiveInt(env.AI_RATE_LIMIT_WINDOW_MS, 60_000);
  const maxRequests = parsePositiveInt(env.AI_RATE_LIMIT_MAX, 20);

  if (env.RATE_LIMITER) {
    try {
      const outcome = await env.RATE_LIMITER.limit({ key: clientIp });
      return {
        allowed: outcome.success,
        retryAfterSeconds: Math.max(1, Math.ceil(windowMs / 1000)),
      };
    } catch {
      // Fall through to isolate-local limiter if binding fails temporarily.
    }
  }

  const now = Date.now();
  pruneBuckets(now);

  const current = buckets.get(clientIp);
  if (!current || current.resetAt <= now) {
    buckets.set(clientIp, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= maxRequests) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((current.resetAt - now) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  current.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
