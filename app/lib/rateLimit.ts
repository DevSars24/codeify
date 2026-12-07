/**
 * In-memory sliding-window rate limiter.
 *
 * Uses the "sliding window counter" algorithm: two fixed buckets per key
 * (current + previous) weighted by how far we are into the current window.
 * That gives near-exact sliding behaviour with O(1) memory per key and no
 * timers, which suits serverless runtimes.
 *
 * Scope: state lives in the process, so limits are per server instance.
 * That is enough to stop a single client hammering the AI endpoints, but on
 * a multi-instance deployment the effective ceiling is (limit x instances).
 * Swap `store` for Redis/Upstash if you need a hard global cap.
 */

export interface RateLimitRule {
  /** Max requests allowed per window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  /** Limit of the rule that is closest to being exhausted. */
  limit: number;
  /** Requests left under that rule. */
  remaining: number;
  /** Seconds until the client may retry (0 when allowed). */
  retryAfterSec: number;
  /** Unix seconds when the tightest window resets. */
  resetAt: number;
}

interface Bucket {
  windowStart: number;
  count: number;
  prevCount: number;
}

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/**
 * Named policies. A request must pass every rule in its policy, so `ai`
 * allows short bursts while still capping total daily spend per user.
 */
export const RATE_LIMIT_POLICIES = {
  /** LLM-backed endpoints: review, simulate, assess, mentor. */
  ai: [
    { limit: 15, windowMs: MINUTE },
    { limit: 300, windowMs: DAY },
  ],
  /** Expensive multi-submission evaluation. */
  aiHeavy: [
    { limit: 4, windowMs: MINUTE },
    { limit: 60, windowMs: DAY },
  ],
  /** Cheap reads served from memory or the database. */
  read: [{ limit: 60, windowMs: MINUTE }],
  /** Mutations: saving attempts, admin writes. */
  write: [{ limit: 20, windowMs: MINUTE }],
  /** Media uploads and realtime tokens. */
  sensitive: [{ limit: 10, windowMs: MINUTE }],
} as const satisfies Record<string, readonly RateLimitRule[]>;

export type RateLimitPolicy = keyof typeof RATE_LIMIT_POLICIES;

const MAX_KEYS = 20_000;
const SWEEP_EVERY = 500;

export class RateLimiter {
  private store = new Map<string, Bucket>();
  private callsSinceSweep = 0;
  private readonly maxKeys: number;

  constructor(maxKeys = MAX_KEYS) {
    this.maxKeys = maxKeys;
  }

  /** Checks every rule and, only if all pass, records the hit. */
  check(key: string, rules: readonly RateLimitRule[], now = Date.now()): RateLimitResult {
    this.maybeSweep(now);

    let tightest: RateLimitResult | null = null;
    const touched: Bucket[] = [];

    for (const rule of rules) {
      const bucket = this.roll(`${key}|${rule.windowMs}`, rule.windowMs, now);
      const elapsed = now - bucket.windowStart;
      const weight = 1 - elapsed / rule.windowMs;
      const used = bucket.prevCount * weight + bucket.count;
      const resetAt = Math.ceil((bucket.windowStart + rule.windowMs) / 1000);

      if (used + 1 > rule.limit) {
        // Time until enough of the previous window has slid out, capped at
        // the end of the current window.
        const overflow = used + 1 - rule.limit;
        const untilSlide =
          bucket.prevCount > 0 ? (overflow / bucket.prevCount) * rule.windowMs : rule.windowMs - elapsed;
        const waitMs = Math.min(Math.max(untilSlide, 1000), rule.windowMs - elapsed || rule.windowMs);
        return {
          allowed: false,
          limit: rule.limit,
          remaining: 0,
          retryAfterSec: Math.max(1, Math.ceil(waitMs / 1000)),
          resetAt,
        };
      }

      const remaining = Math.max(0, Math.floor(rule.limit - used - 1));
      if (!tightest || remaining / rule.limit < tightest.remaining / tightest.limit) {
        tightest = { allowed: true, limit: rule.limit, remaining, retryAfterSec: 0, resetAt };
      }
      touched.push(bucket);
    }

    for (const bucket of touched) bucket.count += 1;

    return tightest ?? { allowed: true, limit: 0, remaining: 0, retryAfterSec: 0, resetAt: 0 };
  }

  reset(): void {
    this.store.clear();
    this.callsSinceSweep = 0;
  }

  get size(): number {
    return this.store.size;
  }

  /** Returns the bucket for `id`, advancing its window if time has passed. */
  private roll(id: string, windowMs: number, now: number): Bucket {
    let bucket = this.store.get(id);

    if (!bucket) {
      if (this.store.size >= this.maxKeys) this.evictOldest();
      bucket = { windowStart: now, count: 0, prevCount: 0 };
      this.store.set(id, bucket);
      return bucket;
    }

    const windowsPassed = Math.floor((now - bucket.windowStart) / windowMs);
    if (windowsPassed === 1) {
      bucket.prevCount = bucket.count;
      bucket.count = 0;
      bucket.windowStart += windowMs;
    } else if (windowsPassed > 1) {
      bucket.prevCount = 0;
      bucket.count = 0;
      bucket.windowStart = now;
    }
    return bucket;
  }

  private evictOldest(): void {
    const oldest = this.store.keys().next().value;
    if (oldest !== undefined) this.store.delete(oldest);
  }

  /** Drops buckets idle for two full windows. Runs inline, no timers. */
  private maybeSweep(now: number): void {
    if (++this.callsSinceSweep < SWEEP_EVERY) return;
    this.callsSinceSweep = 0;

    for (const [id, bucket] of this.store) {
      const windowMs = Number(id.slice(id.lastIndexOf("|") + 1));
      if (now - bucket.windowStart > windowMs * 2) this.store.delete(id);
    }
  }
}

// Survive dev-mode module reloads so limits are not reset on every edit.
const globalForLimiter = globalThis as unknown as { __rateLimiter?: RateLimiter };
export const rateLimiter = (globalForLimiter.__rateLimiter ??= new RateLimiter());

/** Best-effort client IP from proxy headers. */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.resetAt),
  };
  if (!result.allowed) headers["Retry-After"] = String(result.retryAfterSec);
  return headers;
}

function formatWait(seconds: number): string {
  if (seconds < 60) return `${seconds} second${seconds === 1 ? "" : "s"}`;
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  const hours = Math.ceil(minutes / 60);
  return `${hours} hour${hours === 1 ? "" : "s"}`;
}

/**
 * Applies a named policy to a request.
 *
 * Signed-in users are keyed by user id so people behind a shared IP (a
 * campus network, say) do not throttle each other; anonymous traffic falls
 * back to IP.
 *
 * Returns a ready-to-send 429 `Response` when the caller is over the limit,
 * otherwise `null` plus headers to attach to the successful response.
 */
export function enforceRateLimit(
  req: Request,
  policy: RateLimitPolicy,
  userId?: string | null
): { limited: Response | null; headers: Record<string, string> } {
  if (process.env.RATE_LIMIT_DISABLED === "true") {
    return { limited: null, headers: {} };
  }

  const identity = userId ? `u:${userId}` : `ip:${getClientIp(req)}`;
  const result = rateLimiter.check(`${policy}:${identity}`, RATE_LIMIT_POLICIES[policy]);
  const headers = rateLimitHeaders(result);

  if (result.allowed) return { limited: null, headers };

  const message = `You're going a little fast. Please try again in ${formatWait(result.retryAfterSec)}.`;
  const limited = Response.json(
    {
      error: message,
      code: "RATE_LIMITED",
      retryAfter: result.retryAfterSec,
    },
    { status: 429, headers }
  );
  return { limited, headers };
}
