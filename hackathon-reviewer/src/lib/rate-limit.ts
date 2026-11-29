/**
 * Rate limits and connection caps.
 *
 * `rateLimit` keeps its counters in Postgres, so the limit holds across every
 * server instance (serverless instances do not share memory). It fails open: if
 * the database is down the request goes through rather than locking everyone out.
 *
 * `acquireSlot` caps how many long-lived connections one address may hold. It is
 * per instance only, which is enough for a streaming route: each instance
 * protects its own sockets.
 */

import crypto from 'node:crypto';
import { getRawClient, ensureDatabaseInitialized } from '@/db';

/** The caller's address. Uses the proxy headers set by the host, never a client-chosen value when a trusted one exists. */
export function clientIp(req: Request): string {
  const h = req.headers;
  const trusted = h.get('x-vercel-forwarded-for') || h.get('cf-connecting-ip') || h.get('x-real-ip');
  if (trusted) return trusted.split(',')[0].trim();
  const fwd = h.get('x-forwarded-for');
  // The last hop is the one our own proxy appended; earlier ones can be forged by the client
  if (fwd) return fwd.split(',').map((s) => s.trim()).filter(Boolean).pop() ?? 'unknown';
  return 'unknown';
}

/** A stable keyed hash of an address, so it can be stored and compared without keeping the address itself. */
export function hashIp(ip: string): string {
  const secret = (process.env.AUTH_SECRET || process.env.DATABASE_URL || 'oi-ip-hash').trim();
  return crypto.createHmac('sha256', secret).update(`ip:${ip}`).digest('hex').slice(0, 24);
}

export interface LimitResult {
  ok: boolean;
  /** Seconds until the window resets, when blocked */
  retryAfter: number;
}

export async function rateLimit(name: string, subject: string, limit: number, windowSec: number): Promise<LimitResult> {
  const windowMs = windowSec * 1000;
  const bucket = Math.floor(Date.now() / windowMs);
  const key = `${name}:${subject}:${bucket}`;
  const expiresAt = (bucket + 1) * windowMs;
  try {
    await ensureDatabaseInitialized();
    const sql = getRawClient();
    const [row] = await sql<{ count: number }[]>`
      INSERT INTO rate_limits (key, count, expires_at) VALUES (${key}, 1, ${expiresAt})
      ON CONFLICT (key) DO UPDATE SET count = rate_limits.count + 1
      RETURNING count`;
    // Housekeeping on a small share of calls
    if (Math.random() < 0.01) await sql`DELETE FROM rate_limits WHERE expires_at < ${Date.now()}`;
    if (row.count > limit) return { ok: false, retryAfter: Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000)) };
    return { ok: true, retryAfter: 0 };
  } catch (err) {
    console.warn('[rate-limit] check failed, letting the request through:', (err as Error).message);
    return { ok: true, retryAfter: 0 };
  }
}

/** A 429 response in the app's usual JSON shape. */
export function tooMany(retryAfter: number, what = 'requests') {
  return new Response(JSON.stringify({ success: false, error: `Too many ${what}. Try again in ${retryAfter} seconds.` }), {
    status: 429,
    headers: { 'Content-Type': 'application/json', 'Retry-After': String(retryAfter) },
  });
}

const slots = new Map<string, number>();

/** Take one of `max` slots for this key. Returns a release function, or null when none are free. */
export function acquireSlot(key: string, max: number): (() => void) | null {
  const used = slots.get(key) ?? 0;
  if (used >= max) return null;
  slots.set(key, used + 1);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const left = (slots.get(key) ?? 1) - 1;
    if (left <= 0) slots.delete(key);
    else slots.set(key, left);
  };
}
