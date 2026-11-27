import type { MutationCtx, QueryCtx } from '../_generated/server';

/**
 * A user is on the free/new-user tier until they have topped up credits
 * (or have spent/positive balance).
 */
export async function isFreeTierUser(ctx: QueryCtx | MutationCtx, userId: string): Promise<boolean> {
  const account = await ctx.db
    .query('userCredits')
    .withIndex('by_user', (q) => q.eq('userId', userId))
    .unique();
  if (!account) return true;
  if (account.balanceUSD > 0 || account.totalSpentUSD > 0) return false;
  const deposit = await ctx.db
    .query('creditTransactions')
    .withIndex('by_user_timestamp', (q) => q.eq('userId', userId))
    .filter((q) => q.eq(q.field('type'), 'deposit'))
    .first();
  return !deposit;
}

export async function getAccountBalanceUSD(ctx: QueryCtx | MutationCtx, userId: string): Promise<number> {
  const account = await ctx.db
    .query('userCredits')
    .withIndex('by_user', (q) => q.eq('userId', userId))
    .unique();
  return account ? account.balanceUSD : 0;
}
