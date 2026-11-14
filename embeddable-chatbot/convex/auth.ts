import { mutation, query } from './_generated/server';
import { v } from 'convex/values';

export const signUp = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    passwordHash: v.string(),
    salt: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('users')
      .withIndex('by_email', (q) => q.eq('email', args.email.toLowerCase().trim()))
      .first();

    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const now = Date.now();
    const userId = await ctx.db.insert('users', {
      name: args.name.trim(),
      email: args.email.toLowerCase().trim(),
      passwordHash: args.passwordHash,
      salt: args.salt,
      role: 'admin',
      createdAt: now,
      updatedAt: now,
    });

    // Initialize promotional starter credits ($25.00)
    await ctx.db.insert('userCredits', {
      userId: userId.toString(),
      balanceUSD: 25.0,
      totalSpentUSD: 0.0,
      totalQueriesAllTime: 0,
      autoRechargeEnabled: false,
      updatedAt: now,
    });

    // Create session token (expires in 30 days)
    const token = `dkt_sess_${Math.random().toString(36).substring(2)}${Date.now()}`;
    await ctx.db.insert('sessions', {
      userId,
      token,
      expiresAt: now + 30 * 86400 * 1000,
      createdAt: now,
    });

    return {
      userId,
      token,
      name: args.name.trim(),
      email: args.email.toLowerCase().trim(),
      role: 'admin',
    };
  },
});

export const signIn = mutation({
  args: {
    email: v.string(),
    passwordHash: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query('users')
      .withIndex('by_email', (q) => q.eq('email', args.email.toLowerCase().trim()))
      .first();

    if (!user) {
      throw new Error('Invalid email or password.');
    }

    if (user.passwordHash !== args.passwordHash) {
      throw new Error('Invalid email or password.');
    }

    const now = Date.now();
    const token = `dkt_sess_${Math.random().toString(36).substring(2)}${Date.now()}`;
    await ctx.db.insert('sessions', {
      userId: user._id,
      token,
      expiresAt: now + 30 * 86400 * 1000,
      createdAt: now,
    });

    return {
      userId: user._id,
      token,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  },
});

export const getUserByToken = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query('sessions')
      .withIndex('by_token', (q) => q.eq('token', args.token))
      .first();

    if (!session || session.expiresAt < Date.now()) {
      return null;
    }

    const user = await ctx.db.get(session.userId);
    if (!user) return null;

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  },
});

export const signOut = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query('sessions')
      .withIndex('by_token', (q) => q.eq('token', args.token))
      .first();

    if (session) {
      await ctx.db.delete(session._id);
    }

    return { success: true };
  },
});
