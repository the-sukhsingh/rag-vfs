/**
 * Working out who is calling.
 *
 * The socket address is not visible to a Request handler, and behind a CDN or load balancer it
 * would be the proxy anyway, so the caller's IP comes from a header the proxy sets. A header is
 * only worth trusting when something in front of the app sets or overwrites it; otherwise a
 * caller can send any value they like and slip past every per-IP limit. So:
 *
 *  - CLIENT_IP_HEADER names the one header your proxy sets (for example cf-connecting-ip,
 *    x-vercel-forwarded-for, fly-client-ip, x-real-ip or x-forwarded-for). Set it in production.
 *  - Without it, the headers that common platforms set themselves are tried in turn, then
 *    x-forwarded-for.
 *  - x-forwarded-for is read from the right: each proxy appends the address it saw, so the entry
 *    TRUSTED_PROXY_HOPS from the end (default 1) is the last one a proxy of yours vouches for.
 *    Entries further left are whatever the client claimed.
 *  - CLIENT_IP_HEADER=none turns IP-based limiting off (the per-key limits still apply).
 */

const PLATFORM_HEADERS = ['cf-connecting-ip', 'x-vercel-forwarded-for', 'fly-client-ip', 'x-real-ip'];

function parseIPv4(value: string): string | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(value);
  if (!m) return null;
  const octets = m.slice(1).map(Number);
  return octets.every((o) => o <= 255) ? octets.join('.') : null;
}

/** Eight 16-bit groups, or null when `value` is not an IPv6 address. */
function parseIPv6(value: string): number[] | null {
  // The URL parser is a strict, built-in IPv6 validator.
  try {
    const host = new URL(`http://[${value}]`).hostname; // normalized, e.g. "[2001:db8::1]"
    const inner = host.slice(1, -1);
    const [headRaw, tailRaw] = inner.split('::');
    const head = headRaw ? headRaw.split(':') : [];
    const tail = tailRaw !== undefined ? (tailRaw ? tailRaw.split(':') : []) : [];
    const missing = 8 - head.length - tail.length;
    const groups = tailRaw === undefined ? head : [...head, ...Array(missing).fill('0'), ...tail];
    if (groups.length !== 8) return null;
    return groups.map((g) => parseInt(g, 16));
  } catch {
    return null;
  }
}

/**
 * A validated, canonical form of one address, or null if it is not an IP at all (a hostname,
 * "unknown", an over-long string). IPv4 is kept whole. IPv6 is reduced to its /64 network:
 * every address in a /64 belongs to one subscriber, so keying on the full address would let a
 * single host rotate through 2^64 identities.
 */
export function normalizeIp(input: string): string | null {
  let value = input.trim();
  if (!value || value.length > 64) return null;

  // "[::1]:8080" and "1.2.3.4:8080" carry a port.
  const bracket = /^\[([^\]]+)\](?::\d+)?$/.exec(value);
  if (bracket) value = bracket[1];
  else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(value)) value = value.slice(0, value.lastIndexOf(':'));

  const v4 = parseIPv4(value);
  if (v4) return v4;

  const groups = parseIPv6(value);
  if (!groups) return null;

  // ::ffff:a.b.c.d is an IPv4 client seen through a dual-stack socket.
  if (groups.slice(0, 5).every((g) => g === 0) && groups[5] === 0xffff) {
    return [groups[6] >> 8, groups[6] & 255, groups[7] >> 8, groups[7] & 255].join('.');
  }
  return groups
    .slice(0, 4)
    .map((g) => g.toString(16))
    .join(':') + '::/64';
}

/** The entry `hops` from the right of an x-forwarded-for list. */
function fromForwardedFor(raw: string, hops: number): string | null {
  const parts = raw
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;
  const index = parts.length - Math.max(1, hops);
  return normalizeIp(parts[Math.max(0, index)]);
}

export interface ClientIpOptions {
  /** CLIENT_IP_HEADER */
  header?: string;
  /** TRUSTED_PROXY_HOPS */
  hops?: number;
}

export function getClientIp(headers: Headers, options: ClientIpOptions = {}): string | null {
  const configured = options.header?.trim().toLowerCase();
  if (configured === 'none') return null;
  const hops = options.hops && options.hops > 0 ? options.hops : 1;

  const names = configured ? [configured] : [...PLATFORM_HEADERS, 'x-forwarded-for'];
  for (const name of names) {
    const raw = headers.get(name);
    if (!raw) continue;
    const ip = name === 'x-forwarded-for' ? fromForwardedFor(raw, hops) : normalizeIp(raw);
    if (ip) return ip;
  }
  return null;
}

/**
 * Salted hash of an address. Raw IPs are personal data: they are never stored or sent to the
 * database, only this, which still lets two requests from one address be matched.
 */
export async function hashIp(ip: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}|${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest).slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
}
