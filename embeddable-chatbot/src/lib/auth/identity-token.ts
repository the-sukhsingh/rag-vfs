/**
 * End-user identity tokens.
 *
 * A host site that knows who its visitor is signs a short-lived HS256 JWT on its server and hands
 * it to the SDK. Docket verifies it and uses the `sub` claim to rate-limit and attribute that
 * person across tabs and devices. Without a token the visitor is anonymous and only the
 * session and IP limits apply.
 *
 * The HMAC key is the lowercase hex SHA-256 of one of the group's secret keys (sk_...), taken
 * as a UTF-8 string. Docket stores exactly that hash, so no extra secret has to be provisioned,
 * and the raw secret key never leaves the host's server.
 */

const MAX_LIFETIME_S = 24 * 60 * 60;
const CLOCK_SKEW_S = 60;
const MAX_TOKEN_CHARS = 2_048;
const MAX_SUB_CHARS = 256;

export interface VerifiedIdentity {
  /** The host's own id for the user. */
  userId: string;
  name?: string;
  expiresAt: number;
}

function b64urlToBytes(s: string): Uint8Array<ArrayBuffer> | null {
  if (!/^[A-Za-z0-9_-]*$/.test(s)) return null;
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function parseJson(bytes: Uint8Array | null): Record<string, unknown> | null {
  if (!bytes) return null;
  try {
    const v = JSON.parse(new TextDecoder().decode(bytes));
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * Returns the verified identity, or null when the token is malformed, expired, too long-lived,
 * or not signed by any of `hashedSecrets`. Never throws on bad input.
 */
export async function verifyIdentityToken(
  token: string,
  hashedSecrets: string[],
  nowMs: number = Date.now()
): Promise<VerifiedIdentity | null> {
  if (!token || token.length > MAX_TOKEN_CHARS || hashedSecrets.length === 0) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [h, p, s] = parts;

  try {
    const header = parseJson(b64urlToBytes(h));
    if (!header || header.alg !== 'HS256') return null; // also rejects alg:none

    const signature = b64urlToBytes(s);
    if (!signature) return null;
    const signed = new TextEncoder().encode(`${h}.${p}`);

    let valid = false;
    for (const secret of hashedSecrets) {
      const key = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['verify']
      );
      // subtle.verify compares in constant time.
      if (await crypto.subtle.verify('HMAC', key, signature, signed)) {
        valid = true;
        break;
      }
    }
    if (!valid) return null;

    const claims = parseJson(b64urlToBytes(p));
    if (!claims) return null;
    const { sub, exp, iat, name } = claims;
    if (typeof sub !== 'string' || !sub || sub.length > MAX_SUB_CHARS) return null;
    if (typeof exp !== 'number' || !Number.isFinite(exp)) return null;

    const nowS = nowMs / 1000;
    if (exp < nowS - CLOCK_SKEW_S) return null;
    const issued = typeof iat === 'number' && Number.isFinite(iat) ? iat : null;
    if (issued !== null && issued > nowS + CLOCK_SKEW_S) return null;
    if (exp - (issued ?? nowS) > MAX_LIFETIME_S + CLOCK_SKEW_S) return null;

    return {
      userId: sub,
      name: typeof name === 'string' ? name.slice(0, 120) : undefined,
      expiresAt: exp * 1000,
    };
  } catch {
    return null;
  }
}
