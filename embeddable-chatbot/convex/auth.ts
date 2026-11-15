import { action, internalMutation, internalQuery } from './_generated/server';
import { internal } from './_generated/api';
import { ConvexError, v } from 'convex/values';
import type { Id } from './_generated/dataModel';

/**
 * Email + password auth backed by the `users` and `sessions` tables.
 *
 * - Passwords are hashed with PBKDF2-SHA256 inside Convex actions; hashes and
 *   salts are only ever read by internal functions.
 * - Session tokens are random 256-bit values. Only their SHA-256 digest is
 *   stored (in `sessions.token`), so a leaked table can't be replayed.
 * - Sessions last 30 days and are extended while the user keeps visiting.
 */

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_RENEW_BELOW_MS = 15 * 24 * 60 * 60 * 1000;
const PBKDF2_ITERATIONS = 100_000;
const MIN_PASSWORD_LENGTH = 6;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publicUser = v.object({
  id: v.id('users'),
  name: v.string(),
  email: v.string(),
  role: v.union(v.literal('admin'), v.literal('member')),
});

type PublicUser = {
  id: Id<'users'>;
  name: string;
  email: string;
  role: 'admin' | 'member';
};

// ---------------------------------------------------------------------------
// Crypto helpers (Web Crypto, available in the default Convex runtime)
// ---------------------------------------------------------------------------

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function randomHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return toHex(new Uint8Array(digest));
}

async function pbkdf2Hex(password: string, saltHex: string, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations },
    key,
    256
  );
  return toHex(new Uint8Array(bits));
}

/** Stored as `pbkdf2$<iterations>$<hex>` so the work factor can change later. */
async function hashPassword(password: string, saltHex: string): Promise<string> {
  return `pbkdf2$${PBKDF2_ITERATIONS}$${await pbkdf2Hex(password, saltHex, PBKDF2_ITERATIONS)}`;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function verifyPassword(password: string, saltHex: string, stored: string): Promise<boolean> {
  const [scheme, iter, hash] = stored.split('$');
  if (scheme !== 'pbkdf2' || !iter || !hash) return false;
  const candidate = await pbkdf2Hex(password, saltHex, Number(iter));
  return timingSafeEqual(candidate, hash);
}

function newSessionToken(): string {
  return `dkt_sess_${randomHex(32)}`;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// ---------------------------------------------------------------------------
// Internal data access
// ---------------------------------------------------------------------------

export const createAccount = internalMutation({
  args: {
    name: v.string(),
    email: v.string(),
    passwordHash: v.string(),
    salt: v.string(),
    tokenHash: v.string(),
  },
  returns: v.id('users'),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('users')
      .withIndex('by_email', (q) => q.eq('email', args.email))
      .unique();
    if (existing) {
      throw new ConvexError('An account with this email address already exists.');
    }

    const now = Date.now();
    const userId = await ctx.db.insert('users', {
      name: args.name,
      email: args.email,
      passwordHash: args.passwordHash,
      salt: args.salt,
      role: 'admin',
      createdAt: now,
      updatedAt: now,
    });

    // Promotional starter credits ($25.00)
    await ctx.db.insert('userCredits', {
      userId,
      balanceUSD: 25.0,
      totalSpentUSD: 0.0,
      totalQueriesAllTime: 0,
      autoRechargeEnabled: false,
      updatedAt: now,
    });
    await ctx.db.insert('creditTransactions', {
      userId,
      amountUSD: 25.0,
      resultingBalanceUSD: 25.0,
      type: 'bonus',
      description: 'Welcome credits',
      timestamp: now,
    });

    await ctx.db.insert('sessions', {
      userId,
      token: args.tokenHash,
      expiresAt: now + SESSION_TTL_MS,
      createdAt: now,
    });

    return userId;
  },
});

export const getCredentials = internalQuery({
  args: { email: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      user: publicUser,
      passwordHash: v.string(),
      salt: v.string(),
    })
  ),
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query('users')
      .withIndex('by_email', (q) => q.eq('email', args.email))
      .unique();
    if (!user) return null;
    return {
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      passwordHash: user.passwordHash,
      salt: user.salt,
    };
  },
});

export const createSession = internalMutation({
  args: { userId: v.id('users'), tokenHash: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const now = Date.now();
    await ctx.db.insert('sessions', {
      userId: args.userId,
      token: args.tokenHash,
      expiresAt: now + SESSION_TTL_MS,
      createdAt: now,
    });
    return null;
  },
});

export const getSession = internalQuery({
  // `now` is passed in because queries must not read the clock.
  args: { tokenHash: v.string(), now: v.number() },
  returns: v.union(
    v.null(),
    v.object({ sessionId: v.id('sessions'), expiresAt: v.number(), user: publicUser })
  ),
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query('sessions')
      .withIndex('by_token', (q) => q.eq('token', args.tokenHash))
      .unique();
    if (!session || session.expiresAt < args.now) return null;

    const user = await ctx.db.get(session.userId);
    if (!user) return null;

    return {
      sessionId: session._id,
      expiresAt: session.expiresAt,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    };
  },
});

export const extendSession = internalMutation({
  args: { sessionId: v.id('sessions') },
  returns: v.null(),
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.sessionId);
    if (session) await ctx.db.patch(args.sessionId, { expiresAt: Date.now() + SESSION_TTL_MS });
    return null;
  },
});

export const deleteSession = internalMutation({
  args: { tokenHash: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query('sessions')
      .withIndex('by_token', (q) => q.eq('token', args.tokenHash))
      .unique();
    if (session) await ctx.db.delete(session._id);
    return null;
  },
});

// ---------------------------------------------------------------------------
// Public API (called by the app server via ConvexHttpClient)
// ---------------------------------------------------------------------------

export const signUp = action({
  args: { name: v.string(), email: v.string(), password: v.string() },
  returns: v.object({ user: publicUser, token: v.string() }),
  handler: async (ctx, args): Promise<{ user: PublicUser; token: string }> => {
    const email = normalizeEmail(args.email);
    if (!EMAIL_RE.test(email)) throw new ConvexError('A valid email address is required.');
    if (args.password.length < MIN_PASSWORD_LENGTH) {
      throw new ConvexError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
    }
    const name = args.name.trim() || email.split('@')[0];

    const salt = randomHex(16);
    const passwordHash = await hashPassword(args.password, salt);
    const token = newSessionToken();

    const userId: Id<'users'> = await ctx.runMutation(internal.auth.createAccount, {
      name,
      email,
      passwordHash,
      salt,
      tokenHash: await sha256Hex(token),
    });

    return { user: { id: userId, name, email, role: 'admin' }, token };
  },
});

export const signIn = action({
  args: { email: v.string(), password: v.string() },
  returns: v.object({ user: publicUser, token: v.string() }),
  handler: async (ctx, args): Promise<{ user: PublicUser; token: string }> => {
    const email = normalizeEmail(args.email);
    const creds: { user: PublicUser; passwordHash: string; salt: string } | null =
      await ctx.runQuery(internal.auth.getCredentials, { email });

    if (!creds) {
      // Spend the same time as a real check so response timing doesn't reveal which emails exist.
      await pbkdf2Hex(args.password, randomHex(16), PBKDF2_ITERATIONS);
      throw new ConvexError('Invalid email or password.');
    }
    if (!(await verifyPassword(args.password, creds.salt, creds.passwordHash))) {
      throw new ConvexError('Invalid email or password.');
    }

    const token = newSessionToken();
    await ctx.runMutation(internal.auth.createSession, {
      userId: creds.user.id,
      tokenHash: await sha256Hex(token),
    });
    return { user: creds.user, token };
  },
});

export const validateSession = action({
  args: { token: v.string() },
  returns: v.union(v.null(), publicUser),
  handler: async (ctx, args): Promise<PublicUser | null> => {
    const now = Date.now();
    const session: { sessionId: Id<'sessions'>; expiresAt: number; user: PublicUser } | null =
      await ctx.runQuery(internal.auth.getSession, { tokenHash: await sha256Hex(args.token), now });
    if (!session) return null;

    // Sliding expiry: active users stay signed in.
    if (session.expiresAt - now < SESSION_RENEW_BELOW_MS) {
      await ctx.runMutation(internal.auth.extendSession, { sessionId: session.sessionId });
    }
    return session.user;
  },
});

export const signOut = action({
  args: { token: v.string() },
  returns: v.null(),
  handler: async (ctx, args): Promise<null> => {
    await ctx.runMutation(internal.auth.deleteSession, { tokenHash: await sha256Hex(args.token) });
    return null;
  },
});
