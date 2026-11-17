/**
 * Visiting a submitted live link, safely.
 *
 * The URL comes from a participant, so the server fetching it must not become
 * a way into the network it runs on (SSRF). Every hop of the visit is checked:
 *
 *   - only http and https, no credentials in the URL, only the usual web ports
 *   - the host must resolve to public addresses only; the connection is pinned
 *     to the address that was checked, so DNS cannot change between the check
 *     and the connect (rebinding)
 *   - redirects are followed by hand, up to five, and each target is checked again
 *   - a hard time limit and size limit; the body is read as text, never run
 */

import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import zlib from 'node:zlib';

const MAX_REDIRECTS = 5;
const TIMEOUT_MS = 12_000;
const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_PORTS = new Set(['', '80', '443', '8080', '8443']);

/** Addresses the server must never be sent to */
const blocked = new net.BlockList();
for (const [addr, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10], // carrier-grade NAT
  ['127.0.0.0', 8],
  ['169.254.0.0', 16], // link-local, including cloud metadata (169.254.169.254)
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4], // multicast
  ['240.0.0.0', 4], // reserved and broadcast
] as const)
  blocked.addSubnet(addr, prefix, 'ipv4');
for (const [addr, prefix] of [
  ['::', 128],
  ['::1', 128],
  ['100::', 64],
  ['2001:db8::', 32],
  ['fc00::', 7], // unique local
  ['fe80::', 10], // link-local
  ['ff00::', 8], // multicast
] as const)
  blocked.addSubnet(addr, prefix, 'ipv6');

/** The eight 16-bit groups of an IPv6 address, or null when it is not one */
function ipv6Groups(address: string): number[] | null {
  if (net.isIP(address) !== 6) return null;
  let a = address.toLowerCase().split('%')[0];
  // A dotted IPv4 tail becomes two groups
  const tail = /(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(a);
  if (tail) {
    const [, p, q, r, s] = tail.map(Number);
    a = a.slice(0, tail.index) + `${((p << 8) | q).toString(16)}:${((r << 8) | s).toString(16)}`;
  }
  const [head, rest] = a.split('::');
  const h = head ? head.split(':') : [];
  const t = rest !== undefined && rest ? rest.split(':') : [];
  const fill = rest !== undefined ? Array(8 - h.length - t.length).fill('0') : [];
  const groups = [...h, ...fill, ...t].map((g) => parseInt(g, 16));
  return groups.length === 8 && groups.every((g) => g >= 0 && g <= 0xffff) ? groups : null;
}

/**
 * The IPv4 address an IPv6 address stands for, when it is a wrapper around one:
 * IPv4-mapped (::ffff:a.b.c.d) or NAT64 (64:ff9b::a.b.c.d). NAT64 is how many
 * IPv6-only networks reach ordinary IPv4 sites, so it is judged by the IPv4
 * address inside rather than blocked as a whole.
 */
function embeddedIpv4(address: string): string | null {
  const g = ipv6Groups(address);
  if (!g) return null;
  const mapped = g[0] === 0 && g[1] === 0 && g[2] === 0 && g[3] === 0 && g[4] === 0 && g[5] === 0xffff;
  const nat64 = g[0] === 0x64 && g[1] === 0xff9b && g[2] === 0 && g[3] === 0 && g[4] === 0 && g[5] === 0;
  if (!mapped && !nat64) return null;
  return [g[6] >> 8, g[6] & 0xff, g[7] >> 8, g[7] & 0xff].join('.');
}

export function isBlockedAddress(address: string): boolean {
  const inner = embeddedIpv4(address);
  if (inner) return blocked.check(inner, 'ipv4');
  const family = net.isIP(address);
  if (family === 4) return blocked.check(address, 'ipv4');
  if (family === 6) return blocked.check(address, 'ipv6');
  return true;
}

/** Shape checks that need no network: run on submit, and again before every hop of a visit. */
export function checkLiveUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
  let u: URL;
  try {
    u = new URL(withScheme);
  } catch {
    return { ok: false, error: 'Enter a full web address, like https://your-project.app' };
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return { ok: false, error: 'The live link must start with http:// or https://' };
  if (u.username || u.password) return { ok: false, error: 'Remove the username or password from the link.' };
  if (!ALLOWED_PORTS.has(u.port)) return { ok: false, error: 'Use a link on a standard web port.' };
  const host = u.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (!host || host === 'localhost' || /\.(localhost|local|internal|lan|home|corp)$/.test(host) || (!host.includes('.') && !net.isIP(host))) {
    return { ok: false, error: 'The live link must be a public website, not a local or internal address.' };
  }
  if (net.isIP(host) && isBlockedAddress(host)) {
    return { ok: false, error: 'The live link must be a public website, not a local or internal address.' };
  }
  u.hash = '';
  return { ok: true, url: u.toString() };
}

/** DNS lookup that refuses names resolving to any blocked address, and hands back only checked ones */
const safeLookup: net.LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { all: true, verbatim: true }, (err, addresses) => {
    if (err) return (callback as (e: Error | null, a: string, f?: number) => void)(err, '', 4);
    if (!addresses.length || addresses.some((a) => isBlockedAddress(a.address))) {
      const e = Object.assign(new Error('The live link resolves to a private or internal address.'), { code: 'EBLOCKED' });
      return (callback as (e: Error | null, a: string, f?: number) => void)(e, '', 4);
    }
    if ((options as dns.LookupOptions).all) return (callback as unknown as (e: null, a: dns.LookupAddress[]) => void)(null, addresses);
    return (callback as (e: null, a: string, f: number) => void)(null, addresses[0].address, addresses[0].family);
  });
};

export interface FetchedPage {
  finalUrl: string;
  status: number;
  contentType: string;
  body: string;
}

function requestOnce(url: string, deadline: number): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }> {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const lib = u.protocol === 'https:' ? https : http;
    const left = deadline - Date.now();
    if (left <= 0) return reject(new Error('The live site took too long to respond.'));
    const req = lib.request(
      u,
      {
        method: 'GET',
        lookup: safeLookup,
        timeout: left,
        headers: {
          'user-agent': 'KiroweenReviewer/1.0 (hackathon judging; reads the page once)',
          accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5',
          'accept-encoding': 'gzip, deflate, br',
          'accept-language': 'en',
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        // Redirects carry no body worth reading
        if (status >= 300 && status < 400) {
          res.resume();
          return resolve({ status, headers: res.headers, body: '' });
        }
        const enc = String(res.headers['content-encoding'] ?? '').toLowerCase();
        const stream =
          enc === 'gzip' ? res.pipe(zlib.createGunzip()) : enc === 'deflate' ? res.pipe(zlib.createInflate()) : enc === 'br' ? res.pipe(zlib.createBrotliDecompress()) : res;
        const chunks: Buffer[] = [];
        let size = 0;
        stream.on('data', (c: Buffer) => {
          size += c.length;
          if (size > MAX_BYTES) {
            // Keep what fits: the start of a page says what it is
            chunks.push(c.subarray(0, Math.max(0, c.length - (size - MAX_BYTES))));
            req.destroy();
            stream.destroy();
            return resolve({ status, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') });
          }
          chunks.push(c);
        });
        stream.on('end', () => resolve({ status, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
        stream.on('error', reject);
      },
    );
    req.on('timeout', () => req.destroy(new Error('The live site took too long to respond.')));
    req.on('error', reject);
    req.end();
  });
}

/** Fetch a live link, re-checking every redirect hop. Throws with a plain message when the site cannot be read. */
export async function fetchLivePage(url: string): Promise<FetchedPage> {
  const deadline = Date.now() + TIMEOUT_MS;
  let current = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const checked = checkLiveUrl(current);
    if (!checked.ok) throw new Error(checked.error);
    const res = await requestOnce(checked.url, deadline);
    if (res.status >= 300 && res.status < 400 && res.headers.location) {
      current = new URL(res.headers.location, checked.url).toString();
      continue;
    }
    return { finalUrl: checked.url, status: res.status, contentType: String(res.headers['content-type'] ?? ''), body: res.body };
  }
  throw new Error('The live link redirects too many times.');
}

function decode(s: string) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

/** The readable parts of a page: title, description, headings and visible text */
export function readPage(html: string) {
  const meta = (name: string) =>
    new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*content=["']([^"']*)["']`, 'i').exec(html)?.[1] ??
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:name|property)=["']${name}["']`, 'i').exec(html)?.[1] ??
    null;
  const title = decode((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? meta('og:title') ?? '').trim()) || null;
  const description = decode(meta('description') ?? meta('og:description') ?? '').trim() || null;
  const stripped = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template|iframe|canvas)[\s\S]*?<\/\1>/gi, ' ');
  const headings = [...stripped.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)]
    .map((m) => decode(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, 30);
  const text = decode(stripped.replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr|\/section)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' '))
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return { title, description, headings, text: text.slice(0, 16_000), thin: text.length < 300 };
}
