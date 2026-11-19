import { getClientIp, hashIp } from './client-ip';
import { FixedWindowLimiter } from './memory';
import { rateLimitedResponse, type Refusal } from './respond';

/**
 * The app server's own limits, applied before any database call. They are cheap, in memory and
 * per instance, and aimed at two things the durable limits should not have to absorb:
 *
 *  - floods: one address sending far more requests than any person or integration would;
 *  - key guessing: one address trying key after key. Keys are long random strings, so this is
 *    about not being a free oracle, and about not paying a database lookup per attempt.
 */
const FLOOD_LIMIT = 120;
const FLOOD_WINDOW_MS = 60_000;
const AUTH_FAIL_LIMIT = 10;
const AUTH_FAIL_WINDOW_MS = 10 * 60_000;

const flood = new FixedWindowLimiter(FLOOD_LIMIT, FLOOD_WINDOW_MS);
const authFailures = new FixedWindowLimiter(AUTH_FAIL_LIMIT, AUTH_FAIL_WINDOW_MS);

export interface ClientContext {
  /** Salted hash of the caller's address; undefined when it could not be determined. */
  ipHash?: string;
}

export async function getClientContext(request: Request): Promise<ClientContext> {
  const hops = Number(process.env.TRUSTED_PROXY_HOPS);
  const ip = getClientIp(request.headers, {
    header: process.env.CLIENT_IP_HEADER,
    hops: Number.isFinite(hops) ? hops : undefined,
  });
  if (!ip) return {};
  return { ipHash: await hashIp(ip, process.env.CONVEX_SERVER_SECRET || 'docket') };
}

/** A 429 when this caller is over an edge limit; otherwise null and the request is counted. */
export function edgeGate(client: ClientContext, cors: Record<string, string>): Response | null {
  if (!client.ipHash) return null;

  const blocked = authFailures.peek(client.ipHash);
  if (!blocked.ok) return refuse({ retryAfterMs: blocked.retryAfterMs, scope: 'auth' }, cors);

  const hit = flood.hit(client.ipHash);
  if (!hit.ok) {
    return refuse({ retryAfterMs: hit.retryAfterMs, scope: 'ip', limit: hit.limit, windowMs: hit.windowMs }, cors);
  }
  return null;
}

/** Call when a key or origin check fails. Enough of these in a row blocks the address for a while. */
export function recordAuthFailure(client: ClientContext): void {
  if (client.ipHash) authFailures.record(client.ipHash);
}

// A flood would otherwise write a log line per refused request.
const lastLogged = new Map<string, number>();
const LOG_EVERY_MS = 30_000;

/** One line per scope and subject every 30 seconds. Never logs an address. */
export function logRefusal(refusal: Refusal, subject: string): void {
  const id = `${refusal.scope}:${subject}`;
  const now = Date.now();
  if (now - (lastLogged.get(id) ?? 0) < LOG_EVERY_MS) return;
  if (lastLogged.size > 1_000) lastLogged.clear();
  lastLogged.set(id, now);
  console.warn(`[ratelimit] refused scope=${refusal.scope} subject=${subject} retryAfterMs=${Math.round(refusal.retryAfterMs)}`);
}

function refuse(refusal: Refusal, cors: Record<string, string>): Response {
  logRefusal(refusal, 'edge');
  return rateLimitedResponse(refusal, cors);
}
