import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const log = mutation({
  args: {
    groupId: v.id('groups'),
    userId: v.string(),
    apiKeyId: v.optional(v.id('apiKeys')),
    query: v.string(),
    replySnippet: v.string(),
    verified: v.boolean(),
    verificationScore: v.number(),
    latencyMs: v.number(),
    inputTokens: v.number(),
    outputTokens: v.number(),
    costUSD: v.float64(),
    citationsCount: v.number(),
    citations: v.array(
      v.object({
        file: v.string(),
        startLine: v.number(),
        endLine: v.number(),
        verified: v.boolean(),
      })
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert('queryLogs', {
      ...args,
      timestamp: Date.now(),
    });
  },
});

export const getGroupTelemetry = query({
  args: { groupId: v.id('groups') },
  handler: async (ctx, args) => {
    const logs = await ctx.db
      .query('queryLogs')
      .withIndex('by_group_timestamp', (q) => q.eq('groupId', args.groupId))
      .order('desc')
      .take(100);

    const totalQueries = logs.length;
    if (totalQueries === 0) {
      return {
        totalQueries: 0,
        verificationRate: 100,
        avgLatencyMs: 0,
        totalCostUSD: 0,
      };
    }

    const verifiedCount = logs.filter((l) => l.verified).length;
    const totalLatency = logs.reduce((acc, l) => acc + l.latencyMs, 0);
    const totalCost = logs.reduce((acc, l) => acc + l.costUSD, 0);

    return {
      totalQueries,
      verificationRate: Math.round((verifiedCount / totalQueries) * 100),
      avgLatencyMs: Math.round(totalLatency / totalQueries),
      totalCostUSD: Math.round(totalCost * 100000) / 100000,
    };
  },
});

export const listRecent = query({
  args: {
    groupId: v.optional(v.id('groups')),
    userId: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const max = args.limit || 50;
    if (args.groupId) {
      return await ctx.db
        .query('queryLogs')
        .withIndex('by_group_timestamp', (q) => q.eq('groupId', args.groupId!))
        .order('desc')
        .take(max);
    }
    if (args.userId) {
      return await ctx.db
        .query('queryLogs')
        .withIndex('by_user_timestamp', (q) => q.eq('userId', args.userId!))
        .order('desc')
        .take(max);
    }
    return [];
  },
});

