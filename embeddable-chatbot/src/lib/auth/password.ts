/**
 * Universal Password Hashing & Session Token Generator
 * Powered by Web Crypto API for zero external runtime dependencies.
 */

export function generateRandomHex(length: number = 32): string {
  const bytes = new Uint8Array(length / 2);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPassword(
  password: string,
  providedSalt?: string
): Promise<{ hash: string; salt: string }> {
  const salt = providedSalt || generateRandomHex(16);
  const encoder = new TextEncoder();
  const data = encoder.encode(`${password}:${salt}:docket_salt_2026`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

  return { hash, salt };
}

export async function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string
): Promise<boolean> {
  const { hash } = await hashPassword(password, salt);
  return hash === expectedHash;
}

export function generateSessionToken(): string {
  return `dkt_sess_${generateRandomHex(32)}`;
}
