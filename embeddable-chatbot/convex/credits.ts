import { mutation, query } from './_generated/server';
import type { MutationCtx } from './_generated/server';
import { ConvexError, v } from 'convex/values';
import { assertServer } from './lib/serverAuth';

const STARTER_BALANCE_USD = 25.0;
const MAX_TOP_UP_USD = 1000;

const round5 = (n: number) => Math.round(n * 100000) / 100000;

async function getOrCreateAccount(ctx: MutationCtx, userId: string) {
  const existing = await ctx.db
    .query('userCredits')
    .withIndex('by_user', (q) => q.eq('userId', userId))
    .unique();
  if (existing) return existing;
  const id = await ctx.db.insert('userCredits', {
    userId,
    balanceUSD: STARTER_BALANCE_USD,
    totalSpentUSD: 0,
    totalQueriesAllTime: 0,
    autoRechargeEnabled: false,
    updatedAt: Date.now(),
  });
  return (await ctx.db.get(id))!;
}

/** Users without an account yet have the starter balance (created on first spend). */
export const getBalance = query({
  args: { secret: v.string(), userId: v.string() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const account = await ctx.db
      .query('userCredits')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .unique();
    return account ? account.balanceUSD : STARTER_BALANCE_USD;
  },
});

/** Atomic check-and-deduct for one query, with a ledger entry. */
export const deduct = mutation({
  args: {
    secret: v.string(),
    userId: v.string(),
    groupId: v.optional(v.string()),
    costUSD: v.number(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    if (!(args.costUSD >= 0)) throw new ConvexError('Invalid cost.');
    const account = await getOrCreateAccount(ctx, args.userId);
    if (account.balanceUSD < args.costUSD) {
      return {
        success: false,
        balanceUSD: account.balanceUSD,
        error: 'Insufficient credit balance. Please top up your account.',
      };
    }

    const balanceUSD = round5(account.balanceUSD - args.costUSD);
    const now = Date.now();
    await ctx.db.patch('userCredits', account._id, {
      balanceUSD,
      totalSpentUSD: round5(account.totalSpentUSD + args.costUSD),
      totalQueriesAllTime: account.totalQueriesAllTime + 1,
      updatedAt: now,
    });
    await ctx.db.insert('creditTransactions', {
      userId: args.userId,
      amountUSD: -args.costUSD,
      resultingBalanceUSD: balanceUSD,
      type: 'usage',
      description: args.description.slice(0, 200),
      groupId: args.groupId ? (ctx.db.normalizeId('groups', args.groupId) ?? undefined) : undefined,
      timestamp: now,
    });
    return { success: true, balanceUSD };
  },
});

export const topUp = mutation({
  args: { secret: v.string(), userId: v.string(), amountUSD: v.number() },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    if (!(args.amountUSD > 0 && args.amountUSD <= MAX_TOP_UP_USD)) {
      throw new ConvexError(`Top-up amount must be between $0 and $${MAX_TOP_UP_USD}.`);
    }
    const account = await getOrCreateAccount(ctx, args.userId);
    const balanceUSD = round5(account.balanceUSD + args.amountUSD);
    const now = Date.now();
    await ctx.db.patch('userCredits', account._id, { balanceUSD, updatedAt: now });
    await ctx.db.insert('creditTransactions', {
      userId: args.userId,
      amountUSD: args.amountUSD,
      resultingBalanceUSD: balanceUSD,
      type: 'deposit',
      description: 'Credit top-up',
      timestamp: now,
    });
    return { balanceUSD };
  },
});
