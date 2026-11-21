import { mutation, query } from './_generated/server';
import { v } from 'convex/values';
import type { Doc } from './_generated/dataModel';
import { assertServer } from './lib/serverAuth';
import { getOwnedGroup } from './lib/ownership';

const MAX_LIST = 500;
const REPLY_SNIPPET_CHARS = 2000;

const citation = v.object({
  file: v.string(),
  startLine: v.number(),
  endLine: v.number(),
  verified: v.boolean(),
});

function logOut(l: Doc<'queryLogs'>) {
  return {
    id: l._id,
    groupId: l.groupId,
    userId: l.userId,
    apiKeyId: l.apiKeyId ?? null,
    query: l.query,
    reply: l.replySnippet,
    verified: l.verified,
    verificationScore: l.verificationScore,
    latencyMs: l.latencyMs,
    inputTokens: l.inputTokens,
    outputTokens: l.outputTokens,
    costUSD: l.costUSD,
    citations: l.citations,
    region: l.region ?? null,
    country: l.country ?? null,
    channel: l.channel ?? null,
    deepSearch: l.deepSearch ?? false,
    toolCalls: l.toolCalls ?? [],
    timestamp: l.timestamp,
  };
}

export const log = mutation({
  args: {
    secret: v.string(),
    groupId: v.string(),
    userId: v.string(),
    apiKeyId: v.optional(v.string()),
    query: v.string(),
    reply: v.string(),
    verified: v.boolean(),
    verificationScore: v.number(),
    latencyMs: v.number(),
    inputTokens: v.number(),
    outputTokens: v.number(),
    costUSD: v.number(),
    citations: v.array(citation),
    region: v.optional(v.union(v.literal('NA'), v.literal('EU'), v.literal('APAC'), v.literal('OTH'))),
    country: v.optional(v.string()),
    channel: v.optional(
      v.union(v.literal('web-embed'), v.literal('api-request'), v.literal('sdk-widget'))
    ),
    deepSearch: v.optional(v.boolean()),
    toolCalls: v.optional(
      v.array(v.object({ tool: v.string(), input: v.string(), summary: v.string(), ms: v.number() }))
    ),
  },
  handler: async (ctx, { secret, groupId, apiKeyId, reply, citations, toolCalls, ...rest }) => {
    assertServer(secret);
    const group = ctx.db.normalizeId('groups', groupId);
    if (!group) return null;
    await ctx.db.insert('queryLogs', {
      ...rest,
      groupId: group,
      apiKeyId: apiKeyId ? (ctx.db.normalizeId('apiKeys', apiKeyId) ?? undefined) : undefined,
      replySnippet: reply.slice(0, REPLY_SNIPPET_CHARS),
      citations: citations.slice(0, 50),
      citationsCount: citations.length,
      toolCalls: toolCalls?.slice(0, 20),
      timestamp: Date.now(),
    });
    return null;
  },
});

/** Newest first. Logs belong to the group owner, so a user sees traffic for all their groups. */
export const list = query({
  args: {
    secret: v.string(),
    userId: v.string(),
    groupId: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const limit = Math.max(1, Math.min(args.limit ?? 50, MAX_LIST));
    if (args.groupId) {
      const group = await getOwnedGroup(ctx, args.userId, args.groupId);
      if (!group) return [];
      const logs = await ctx.db
        .query('queryLogs')
        .withIndex('by_group_timestamp', (q) => q.eq('groupId', group._id))
        .order('desc')
        .take(limit);
      return logs.map(logOut);
    }
    const logs = await ctx.db
      .query('queryLogs')
      .withIndex('by_user_timestamp', (q) => q.eq('userId', args.userId))
      .order('desc')
      .take(limit);
    return logs.map(logOut);
  },
});

export const remove = mutation({
  args: { secret: v.string(), userId: v.string(), logId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const id = ctx.db.normalizeId('queryLogs', args.logId);
    const entry = id ? await ctx.db.get(id) : null;
    if (!entry || entry.userId !== args.userId) return false;
    await ctx.db.delete(entry._id);
    return true;
  },
});
