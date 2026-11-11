/**
 * Cryptographic API Key Generator & SHA-256 Hasher
 * Supports universal Web Crypto API across Node, Edge, and browser runtimes.
 */

export async function hashSecretKey(secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(secret);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateRandomHex(length: number = 32): string {
  const bytes = new Uint8Array(length / 2);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function generateApiKey(type: 'publishable' | 'secret'): Promise<{
  rawKey: string;
  keyPrefix: string;
  displayKey: string;
  hashedSecret: string;
}> {
  const prefix = type === 'publishable' ? 'pk_live_' : 'sk_live_';
  const randomPart = generateRandomHex(32);
  const rawKey = `${prefix}${randomPart}`;
  const displayKey = `${prefix}...${randomPart.slice(-4)}`;
  const hashedSecret = await hashSecretKey(rawKey);

  return {
    rawKey,
    keyPrefix: prefix,
    displayKey,
    hashedSecret,
  };
}

