import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const getAccount = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    let account = await ctx.db
      .query('userCredits')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .first();

    if (!account) {
      // Default initial balance: $25.00 starter credits
      return {
        userId: args.userId,
        balanceUSD: 25.0,
        totalSpentUSD: 0.0,
        totalQueriesAllTime: 0,
        autoRechargeEnabled: false,
        updatedAt: Date.now(),
      };
    }

    return account;
  },
});

export const ensureAccount = mutation({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('userCredits')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .first();

    if (existing) return existing;

    const now = Date.now();
    const accountId = await ctx.db.insert('userCredits', {
      userId: args.userId,
      balanceUSD: 25.0, // $25.00 promotional welcome credits
      totalSpentUSD: 0.0,
      totalQueriesAllTime: 0,
      autoRechargeEnabled: false,
      updatedAt: now,
    });

    // Record welcome bonus transaction
    await ctx.db.insert('creditTransactions', {
      userId: args.userId,
      amountUSD: 25.0,
      resultingBalanceUSD: 25.0,
      type: 'bonus',
      description: 'Welcome promotional starter credits ($25.00)',
      timestamp: now,
    });

    return await ctx.db.get(accountId);
  },
});

export const topUp = mutation({
  args: {
    userId: v.string(),
    amountUSD: v.float64(),
    description: v.optional(v.string()),
    referenceId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.amountUSD <= 0) {
      throw new Error('Top-up amount must be greater than $0.00');
    }

    let account = await ctx.db
      .query('userCredits')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .first();

    const now = Date.now();
    let newBalance = args.amountUSD;

    if (account) {
      newBalance = Math.round((account.balanceUSD + args.amountUSD) * 100000) / 100000;
      await ctx.db.patch(account._id, {
        balanceUSD: newBalance,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert('userCredits', {
        userId: args.userId,
        balanceUSD: newBalance,
        totalSpentUSD: 0,
        totalQueriesAllTime: 0,
        autoRechargeEnabled: false,
        updatedAt: now,
      });
    }

    await ctx.db.insert('creditTransactions', {
      userId: args.userId,
      amountUSD: args.amountUSD,
      resultingBalanceUSD: newBalance,
      type: 'deposit',
      description: args.description || `Credit top-up (+\$${args.amountUSD.toFixed(2)})`,
      referenceId: args.referenceId,
      timestamp: now,
    });

    return { success: true, balanceUSD: newBalance };
  },
});

export const deductUsage = mutation({
  args: {
    userId: v.string(),
    groupId: v.id('groups'),
    costUSD: v.float64(),
    querySnippet: v.string(),
    referenceId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let account = await ctx.db
      .query('userCredits')
      .withIndex('by_user', (q) => q.eq('userId', args.userId))
      .first();

    const now = Date.now();

    if (!account) {
      // Auto-initialize account with welcome credits
      const accountId = await ctx.db.insert('userCredits', {
        userId: args.userId,
        balanceUSD: 25.0,
        totalSpentUSD: 0,
        totalQueriesAllTime: 0,
        autoRechargeEnabled: false,
        updatedAt: now,
      });
      account = (await ctx.db.get(accountId))!;
    }

    if (account.balanceUSD < args.costUSD) {
      return {
        success: false,
        error: 'Insufficient credit balance',
        balanceUSD: account.balanceUSD,
      };
    }

    const newBalance = Math.round((account.balanceUSD - args.costUSD) * 100000) / 100000;
    const newTotalSpent = Math.round((account.totalSpentUSD + args.costUSD) * 100000) / 100000;

    await ctx.db.patch(account._id, {
      balanceUSD: newBalance,
      totalSpentUSD: newTotalSpent,
      totalQueriesAllTime: account.totalQueriesAllTime + 1,
      updatedAt: now,
    });

    await ctx.db.insert('creditTransactions', {
      userId: args.userId,
      groupId: args.groupId,
      amountUSD: -args.costUSD,
      resultingBalanceUSD: newBalance,
      type: 'usage',
      description: `Query: "${args.querySnippet.slice(0, 50)}"`,
      referenceId: args.referenceId,
      timestamp: now,
    });

    return {
      success: true,
      balanceUSD: newBalance,
    };
  },
});

export const listTransactions = query({
  args: {
    userId: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('creditTransactions')
      .withIndex('by_user_timestamp', (q) => q.eq('userId', args.userId))
      .order('desc')
      .take(args.limit || 50);
  },
});

