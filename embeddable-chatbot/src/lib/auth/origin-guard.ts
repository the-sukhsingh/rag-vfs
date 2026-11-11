/**
 * Origin Guard for Publishable Embed Keys
 * Validates HTTP Origin / Referer against group allowed origins whitelist.
 */

export function isOriginAllowed(
  allowedOrigins: string[] | undefined,
  incomingOrigin?: string | null
): boolean {
  // If no allowed origins specified or empty, allow for development/testing
  if (!allowedOrigins || allowedOrigins.length === 0) {
    return true;
  }

  // If origins are restricted, incomingOrigin is mandatory
  if (!incomingOrigin) {
    return false;
  }

  try {
    const originUrl = new URL(incomingOrigin);
    const hostWithPort = originUrl.host.toLowerCase(); // e.g. "app.company.com" or "localhost:3000"
    const hostname = originUrl.hostname.toLowerCase(); // e.g. "app.company.com" or "localhost"

    for (const pattern of allowedOrigins) {
      const clean = pattern
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/\/.*$/, '');

      // Wildcard allow-all
      if (clean === '*') return true;

      // Exact match (with or without port)
      if (clean === hostWithPort || clean === hostname) return true;

      // Wildcard subdomain (e.g. *.company.com)
      if (clean.startsWith('*.')) {
        const rootDomain = clean.slice(2);
        if (hostname.endsWith(rootDomain)) return true;
      }
    }

    return false;
  } catch {
    return false;
  }
}

