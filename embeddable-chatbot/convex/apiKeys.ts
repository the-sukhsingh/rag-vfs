import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const listByGroup = query({
  args: { groupId: v.id('groups') },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('apiKeys')
      .withIndex('by_group', (q) => q.eq('groupId', args.groupId))
      .order('desc')
      .collect();
  },
});

export const createKey = mutation({
  args: {
    groupId: v.id('groups'),
    userId: v.string(),
    name: v.string(),
    keyType: v.union(v.literal('publishable'), v.literal('secret')),
    hashedSecret: v.string(),
    displayKey: v.string(),
    overrideSystemPrompt: v.optional(v.string()),
    additionalRules: v.optional(v.array(v.string())),
    allowedOrigins: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const keyPrefix = args.keyType === 'publishable' ? 'pk_live_' : 'sk_live_';
    const now = Date.now();

    const keyId = await ctx.db.insert('apiKeys', {
      groupId: args.groupId,
      userId: args.userId,
      name: args.name,
      keyType: args.keyType,
      keyPrefix,
      hashedSecret: args.hashedSecret,
      displayKey: args.displayKey,
      isActive: true,
      overrideSystemPrompt: args.overrideSystemPrompt,
      additionalRules: args.additionalRules,
      allowedOrigins: args.allowedOrigins,
      createdAt: now,
    });

    return { keyId, displayKey: args.displayKey };
  },
});

export const revokeKey = mutation({
  args: { keyId: v.id('apiKeys') },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.keyId, {
      isActive: false,
    });
    return { success: true };
  },
});

export const validateKey = query({
  args: { hashedSecret: v.string() },
  handler: async (ctx, args) => {
    const key = await ctx.db
      .query('apiKeys')
      .withIndex('by_hashed_secret', (q) => q.eq('hashedSecret', args.hashedSecret))
      .first();

    if (!key || !key.isActive) {
      return { valid: false, error: 'Invalid or inactive API key' };
    }

    const group = await ctx.db.get(key.groupId);
    if (!group) {
      return { valid: false, error: 'Associated knowledge group not found' };
    }

    return {
      valid: true,
      keyId: key._id,
      groupId: key.groupId,
      userId: key.userId,
      keyType: key.keyType,
      overrideSystemPrompt: key.overrideSystemPrompt,
      additionalRules: key.additionalRules,
      allowedOrigins: key.allowedOrigins || group.allowedOrigins,
      group,
    };
  },
});

export const markKeyUsed = mutation({
  args: { keyId: v.id('apiKeys') },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.keyId, {
      lastUsedAt: Date.now(),
    });
  },
});

