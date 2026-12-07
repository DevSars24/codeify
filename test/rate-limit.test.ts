import test from "node:test";
import assert from "node:assert/strict";
import { RateLimiter, getClientIp, rateLimitHeaders } from "../app/lib/rateLimit";

const MINUTE = 60_000;
const perMinute = (limit: number) => [{ limit, windowMs: MINUTE }];

test("allows up to the limit, then blocks", () => {
  const limiter = new RateLimiter();
  const t0 = 1_000_000;

  for (let i = 0; i < 5; i++) {
    const res = limiter.check("user", perMinute(5), t0 + i);
    assert.equal(res.allowed, true, `request ${i + 1} should pass`);
    assert.equal(res.remaining, 4 - i);
  }

  const blocked = limiter.check("user", perMinute(5), t0 + 10);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.retryAfterSec >= 1 && blocked.retryAfterSec <= 60);
});

test("blocked requests are not counted against the caller", () => {
  const limiter = new RateLimiter();
  const t0 = 1_000_000;
  for (let i = 0; i < 3; i++) limiter.check("user", perMinute(3), t0);

  // Hammering while blocked must not push the recovery time further out.
  for (let i = 0; i < 50; i++) assert.equal(limiter.check("user", perMinute(3), t0 + 100).allowed, false);

  // Two full windows later the slate is clean.
  assert.equal(limiter.check("user", perMinute(3), t0 + 2 * MINUTE + 1).allowed, true);
});

test("keys are isolated from each other", () => {
  const limiter = new RateLimiter();
  const t0 = 1_000_000;
  limiter.check("alice", perMinute(1), t0);

  assert.equal(limiter.check("alice", perMinute(1), t0 + 1).allowed, false);
  assert.equal(limiter.check("bob", perMinute(1), t0 + 1).allowed, true);
});

test("window slides: no burst of 2x the limit across a boundary", () => {
  const limiter = new RateLimiter();
  const t0 = 1_000_000;

  // Open the window at t0, then spend the rest of the budget right at its end...
  limiter.check("user", perMinute(10), t0);
  for (let i = 0; i < 9; i++) limiter.check("user", perMinute(10), t0 + MINUTE - 10);

  // ...a fixed-window counter would now allow 10 more. A sliding one must not.
  let allowed = 0;
  for (let i = 0; i < 10; i++) {
    if (limiter.check("user", perMinute(10), t0 + MINUTE + 10 + i).allowed) allowed++;
  }
  assert.ok(allowed <= 1, `expected at most 1 request just after the boundary, got ${allowed}`);

  // Half a window later roughly half the budget has come back.
  let later = 0;
  for (let i = 0; i < 10; i++) {
    if (limiter.check("user", perMinute(10), t0 + MINUTE * 1.5 + i).allowed) later++;
  }
  assert.ok(later >= 3 && later <= 6, `expected ~5 requests at mid-window, got ${later}`);
});

test("every rule in a policy must pass", () => {
  const limiter = new RateLimiter();
  const rules = [
    { limit: 2, windowMs: MINUTE },
    { limit: 3, windowMs: 60 * MINUTE },
  ];
  let now = 1_000_000;

  assert.equal(limiter.check("user", rules, now).allowed, true);
  assert.equal(limiter.check("user", rules, now).allowed, true);
  assert.equal(limiter.check("user", rules, now).allowed, false, "per-minute rule trips first");

  now += 3 * MINUTE; // minute window is clear again
  assert.equal(limiter.check("user", rules, now).allowed, true);

  now += 3 * MINUTE;
  const res = limiter.check("user", rules, now);
  assert.equal(res.allowed, false, "hourly rule now blocks");
  assert.equal(res.limit, 3);
});

test("store stays bounded under many distinct keys", () => {
  const limiter = new RateLimiter(100);
  for (let i = 0; i < 1000; i++) limiter.check(`ip-${i}`, perMinute(5), 1_000_000 + i);
  assert.ok(limiter.size <= 100, `store grew to ${limiter.size}`);
});

test("client IP comes from the first forwarded hop", () => {
  const req = (headers: Record<string, string>) => new Request("http://localhost/api", { headers });
  assert.equal(getClientIp(req({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })), "203.0.113.7");
  assert.equal(getClientIp(req({ "x-real-ip": "198.51.100.4" })), "198.51.100.4");
  assert.equal(getClientIp(req({})), "unknown");
});

test("429 responses carry Retry-After", () => {
  const blocked = rateLimitHeaders({ allowed: false, limit: 5, remaining: 0, retryAfterSec: 12, resetAt: 99 });
  assert.equal(blocked["Retry-After"], "12");
  assert.equal(blocked["X-RateLimit-Limit"], "5");

  const ok = rateLimitHeaders({ allowed: true, limit: 5, remaining: 3, retryAfterSec: 0, resetAt: 99 });
  assert.equal(ok["Retry-After"], undefined);
  assert.equal(ok["X-RateLimit-Remaining"], "3");
});
