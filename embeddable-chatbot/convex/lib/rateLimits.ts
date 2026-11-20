import { RateLimiter, MINUTE, DAY, type RateLimitConfig } from '@convex-dev/rate-limiter';
import { components } from '../_generated/api';
import type { ActionCtx } from '../_generated/server';

/**
 * Rate limits for chat queries. They exist for two reasons: to keep one caller from hogging the
 * service, and to cap the damage if an API key leaks (a publishable key is public by design, so
 * the limits are what stands between it and a drained balance).
 *
 * Every limit is a token bucket (`rate` tokens per `period`, up to `capacity` saved up, so short
 * bursts are fine and the average is capped) except the daily ceiling, a fixed window.
 *
 * Publishable keys serve website visitors, so they are limited per visitor IP, per IP across
 * every key, and per key. Secret keys are called from one backend, which is a single IP making
 * many calls on behalf of users, so they get generous per-IP numbers and no cross-key IP limit.
 *
 * Counters live in a Convex component, so they are shared by every app-server instance.
 */
export const LIMITS = {
  /** A visitor IP across all publishable keys. */
  pkIpAny: { kind: 'token bucket', rate: 60, period: MINUTE, capacity: 20 },
  /** A visitor IP on one publishable key. */
  pkIpKey: { kind: 'token bucket', rate: 30, period: MINUTE, capacity: 10 },
  /** One publishable key, all visitors together. */
  pkKey: { kind: 'token bucket', rate: 120, period: MINUTE, capacity: 40 },
  pkDaily: { kind: 'fixed window', rate: 5_000, period: DAY },
  /** One SDK session (a browser tab's chat), per minute and per day. */
  pkSessionMin: { kind: 'token bucket', rate: 10, period: MINUTE, capacity: 10 },
  pkSessionDay: { kind: 'fixed window', rate: 100, period: DAY },
  /** One verified end user (host-signed identity token), per day, across sessions and devices. */
  pkUserDay: { kind: 'fixed window', rate: 200, period: DAY },

  /** An IP on one secret key (normally the customer's own server). */
  skIpKey: { kind: 'token bucket', rate: 240, period: MINUTE, capacity: 60 },
  /** One secret key. */
  skKey: { kind: 'token bucket', rate: 600, period: MINUTE, capacity: 150 },
  skDaily: { kind: 'fixed window', rate: 50_000, period: DAY },
} as const satisfies Record<string, RateLimitConfig>;

type LimitName = keyof typeof LIMITS;

const rateLimiter = new RateLimiter(components.rateLimiter, LIMITS);

export type KeyType = 'publishable' | 'secret';

/** What a limit applies to, as reported back to the caller. */
export type LimitScope = 'ip' | 'ip_key' | 'key' | 'daily' | 'session' | 'user';

export interface QueryClient {
  keyType: KeyType;
  /** The API key's id. Missing when a group is queried by its slug (no key). */
  keyId?: string;
  groupId: string;
  /** Salted hash of the caller's IP, or missing when it could not be determined. */
  ipHash?: string;
  /** Salted hash of the SDK session id (untrusted, client-generated). Publishable keys only. */
  sessionHash?: string;
  /** Salted hash of the verified end-user id from a signed identity token. Publishable keys only. */
  userHash?: string;
}

export type LimitDecision =
  | { ok: true }
  | { ok: false; retryAfterMs: number; scope: LimitScope; limit: number; windowMs: number };

interface Check {
  name: LimitName;
  key: string;
  scope: LimitScope;
}

function checksFor(client: QueryClient): Check[] {
  // Requests without a key are limited per group, as publishable traffic.
  const subject = client.keyId ?? `group:${client.groupId}`;
  const pk = client.keyType === 'publishable';
  const checks: Check[] = [];

  // Narrowest first. A caller who is over their own limit never reaches the shared ones.
  if (client.ipHash) {
    if (pk) checks.push({ name: 'pkIpAny', key: client.ipHash, scope: 'ip' });
    checks.push({ name: pk ? 'pkIpKey' : 'skIpKey', key: `${subject}:${client.ipHash}`, scope: 'ip_key' });
  }
  if (pk && client.userHash) {
    checks.push({ name: 'pkUserDay', key: `${subject}:${client.userHash}`, scope: 'user' });
  }
  if (pk && client.sessionHash) {
    checks.push({ name: 'pkSessionMin', key: `${subject}:${client.sessionHash}`, scope: 'session' });
    checks.push({ name: 'pkSessionDay', key: `${subject}:${client.sessionHash}`, scope: 'session' });
  }
  checks.push({ name: pk ? 'pkKey' : 'skKey', key: subject, scope: 'key' });
  checks.push({ name: pk ? 'pkDaily' : 'skDaily', key: subject, scope: 'daily' });
  return checks;
}

/**
 * Applies every limit that concerns this request, in one parallel round trip.
 *
 * A refused request must not use up the shared key's tokens, or one blocked caller could hammer
 * a leaked key and lock everybody else out. So when any limit refuses, the tokens the other
 * limits just took are given back. The common case (allowed) costs a single hop; only refusals
 * pay for the refund.
 */
export async function enforceQueryLimits(ctx: ActionCtx, client: QueryClient): Promise<LimitDecision> {
  const checks = checksFor(client);
  const results = await Promise.all(checks.map((c) => rateLimiter.limit(ctx, c.name, { key: c.key })));

  let worst: { retryAfterMs: number; check: Check } | null = null;
  results.forEach((r, i) => {
    if (r.ok) return;
    const retryAfterMs = r.retryAfter ?? 0;
    if (!worst || retryAfterMs > worst.retryAfterMs) worst = { retryAfterMs, check: checks[i] };
  });
  if (!worst) return { ok: true };

  await Promise.all(
    results.flatMap((r, i) => (r.ok ? [rateLimiter.credit(ctx, checks[i].name, { key: checks[i].key })] : []))
  );

  const { retryAfterMs, check } = worst as { retryAfterMs: number; check: Check };
  const config = LIMITS[check.name];
  return { ok: false, retryAfterMs, scope: check.scope, limit: config.rate, windowMs: config.period };
}