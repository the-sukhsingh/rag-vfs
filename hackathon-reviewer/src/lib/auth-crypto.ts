import crypto from 'node:crypto';

const SCRYPT_PREFIX = 'scrypt';
export const GOOGLE_OAUTH_COOKIE = 'quorum_google_oauth';
export const GOOGLE_PENDING_COOKIE = 'quorum_google_pending';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${SCRYPT_PREFIX}$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== SCRYPT_PREFIX) return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function sessionSecret(): string {
  const explicit = (process.env.AUTH_SECRET || '').trim();
  if (explicit) return explicit;
  const dbUrl = (process.env.DATABASE_URL || '').trim();
  // Without AUTH_SECRET the secret is derived from the database URL, which is private in production.
  // A fixed built-in fallback would let anyone forge a session, so it is allowed in development only.
  if (!dbUrl && process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET is not set. Set it to a long random string to sign sessions.');
  }
  return crypto.createHash('sha256').update(`quorum-session:${dbUrl || 'quorum-dev-session-secret'}`).digest('hex');
}

function hmacSign(payload: string): string {
  return crypto.createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
}

const SESSION_SECONDS = 60 * 60 * 24 * 30;

/** `userId.expiry.signature`. The expiry is signed, so a stolen cookie stops working on its own. */
export function signSessionToken(userId: string, maxAgeSeconds = SESSION_SECONDS): string {
  const exp = Math.floor(Date.now() / 1000) + maxAgeSeconds;
  const body = `${userId}.${exp}`;
  return `${body}.${hmacSign(body)}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [userId, expRaw, sig] = parts;
  if (!userId || !expRaw || !sig) return null;
  const expected = hmacSign(`${userId}.${expRaw}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  if (!(Number(expRaw) > Math.floor(Date.now() / 1000))) return null;
  return userId;
}

/** A signed, expiring token for one purpose (email verification), not usable as a session. */
export function signPurposeToken(purpose: string, subject: string, ttlSeconds: number): string {
  const body = `${purpose}.${subject}.${Math.floor(Date.now() / 1000) + ttlSeconds}`;
  return `${Buffer.from(body).toString('base64url')}.${hmacSign(`purpose:${body}`)}`;
}

export function verifyPurposeToken(purpose: string, token: string | undefined | null): string | null {
  if (!token) return null;
  const idx = token.lastIndexOf('.');
  if (idx <= 0) return null;
  let body: string;
  try {
    body = Buffer.from(token.slice(0, idx), 'base64url').toString('utf8');
  } catch {
    return null;
  }
  const a = Buffer.from(token.slice(idx + 1));
  const b = Buffer.from(hmacSign(`purpose:${body}`));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const [p, subject, exp] = body.split('.');
  if (p !== purpose || !subject || !(Number(exp) > Math.floor(Date.now() / 1000))) return null;
  return subject;
}
export function signOAuthState(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `${encoded}.${hmacSign(`oauth:${encoded}`)}`;
}

export function verifyOAuthState<T>(token: string | undefined): T | null {
  if (!token) return null;
  const idx = token.lastIndexOf('.');
  if (idx <= 0) return null;
  const encoded = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = hmacSign(`oauth:${encoded}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

export function sessionCookieOptions(maxAge = 60 * 60 * 24 * 30) {
  return {
    httpOnly: true,
    path: '/',
    maxAge,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
  };
}
