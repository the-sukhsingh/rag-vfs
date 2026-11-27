import { mutation, query } from './_generated/server';
import { ConvexError, v } from 'convex/values';
import { assertServer } from './lib/serverAuth';
import { apiKeyOut, getGroupById, getOwnedGroup, groupOut } from './lib/ownership';
import { getAccountBalanceUSD } from './lib/tier';

const LIST_LIMIT = 200;

/** All of a user's keys, or only those for one of their groups. */
export const list = query({
  args: { secret: v.string(), userId: v.string(), groupId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    if (args.groupId) {
      const group = await getOwnedGroup(ctx, args.userId, args.groupId);
      if (!group) return [];
      const keys = await ctx.db
        .query('apiKeys')
        .withIndex('by_group', (q) => q.eq('groupId', group._id))
        .order('desc')
        .take(LIST_LIMIT);
      return keys.map(apiKeyOut);
    }
    const keys = await ctx.db
      .query('apiKeys')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .order('desc')
      .take(LIST_LIMIT);
    return keys.map(apiKeyOut);
  },
});

/** The app server generates the key and sends only its SHA-256; the raw key is never stored. */
export const create = mutation({
  args: {
    secret: v.string(),
    userId: v.string(),
    groupId: v.string(),
    name: v.string(),
    keyType: v.union(v.literal('publishable'), v.literal('secret')),
    keyPrefix: v.string(),
    hashedSecret: v.string(),
    displayKey: v.string(),
    allowedOrigins: v.optional(v.array(v.string())),
  },
  handler: async (ctx, { secret, userId, groupId, ...fields }) => {
    assertServer(secret);
    const balanceUSD = await getAccountBalanceUSD(ctx, userId);
    if (balanceUSD <= 0) {
      throw new ConvexError(
        'API keys require a positive credit balance. Add credits in Billing to generate API keys.'
      );
    }
    const group = await getOwnedGroup(ctx, userId, groupId);
    if (!group) throw new ConvexError('Group not found.');
    const id = await ctx.db.insert('apiKeys', {
      ...fields,
      name: fields.name.trim() || 'API Key',
      groupId: group._id,
      userId,
      isActive: true,
      requestCount: 0,
      createdAt: Date.now(),
    });
    return apiKeyOut((await ctx.db.get(id))!);
  },
});

export const remove = mutation({
  args: { secret: v.string(), userId: v.string(), keyId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const keyId = ctx.db.normalizeId('apiKeys', args.keyId);
    const key = keyId ? await ctx.db.get(keyId) : null;
    if (!key || key.userId !== args.userId) return false;
    await ctx.db.delete(key._id);
    return true;
  },
});

/** Looks up an active key by hash, with its group. */
export const resolve = query({
  args: {
    secret: v.string(),
    hashedSecret: v.string(),
    /** Also try the raw token as a group slug or ID when no key matches, in the same round trip. */
    slugOrId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const key = await ctx.db
      .query('apiKeys')
      .withIndex('by_hashed_secret', (q) => q.eq('hashedSecret', args.hashedSecret))
      .first();
    if (!key) {
      if (!args.slugOrId) return null;
      const bySlug = await ctx.db
        .query('groups')
        .withIndex('by_slug', (q) => q.eq('slug', args.slugOrId!))
        .first();
      const group = bySlug ?? (await getGroupById(ctx, args.slugOrId));
      return group ? { key: null, group: groupOut(group) } : null;
    }
    const group = await getGroupById(ctx, key.groupId);
    return { key: apiKeyOut(key), group: group ? groupOut(group) : null };
  },
});

export const markUsed = mutation({
  args: { secret: v.string(), keyId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const keyId = ctx.db.normalizeId('apiKeys', args.keyId);
    const key = keyId ? await ctx.db.get(keyId) : null;
    if (!key) return null;
    await ctx.db.patch('apiKeys', key._id, {
      lastUsedAt: Date.now(),
      requestCount: (key.requestCount ?? 0) + 1,
    });
    return null;
  },
});

/**
 * Hashes of a group's active secret keys. A host signs end-user identity tokens with
 * SHA-256(secret key) as the HMAC key, and the app server verifies them against these.
 * Server-only; never returned to a browser.
 */
export const identityKeys = query({
  args: { secret: v.string(), groupId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const groupId = ctx.db.normalizeId('groups', args.groupId);
    if (!groupId) return [];
    const keys = await ctx.db
      .query('apiKeys')
      .withIndex('by_group', (q) => q.eq('groupId', groupId))
      .take(LIST_LIMIT);
    return keys.filter((k) => k.keyType === 'secret' && k.isActive).map((k) => k.hashedSecret);
  },
});
