import { mutation } from './_generated/server';
import { internal } from './_generated/api';
import { v } from 'convex/values';
import { assertServer } from './lib/serverAuth';

/**
 * Demo workspace for demo@docket.ai (userId "default-user"). Idempotent: the
 * app server calls it once per process; it does nothing if the demo group exists.
 * Key hashes are computed by the app server so the raw demo keys stay out of Convex.
 */

const DEMO_USER_ID = 'default-user';
const DEMO_SLUG = 'acme-saas';
const DAY = 86_400_000;

const DEMO_DOCS = [
  {
    name: 'pricing-plans.md',
    content: `# Acme Cloud Pricing Plans
## Starter Tier
* Price: $29 / month
* API Calls: 50,000 / month
* Support: Community Discord & Email (48-hour response)

## Professional Tier
* Price: $99 / month
* API Calls: 500,000 / month
* Support: Priority Slack Channel & Email (4-hour response)
* Uptime SLA: 99.95%

## Enterprise Tier
* Price: $499 / month
* API Calls: Unlimited Dedicated Throughput
* Support: 24/7 Dedicated Account Manager & Phone Line
* Uptime SLA: 99.99% with financial reimbursement guarantee.`,
    ageDays: 5,
  },
  {
    name: 'refund-policy.md',
    content: `# Acme Refund & Cancellation Policy
## 14-Day Money Back Guarantee
All new subscriptions are eligible for a 100% full refund within 14 calendar days of initial sign-up, no questions asked.

## Annual Plan Pro-Rated Refunds
Customers on annual contracts who cancel before the term expires receive a pro-rated refund for all unused whole months remaining.

## Overages & Metered Usage
Metered API call overages beyond plan limits are billed at $0.0002 per call and are non-refundable once consumed.`,
    ageDays: 5,
  },
  {
    name: 'security-and-compliance.md',
    content: `# Security & Compliance Whitepaper
## Data Encryption
All data at rest is encrypted using AES-256-GCM. All data in transit is enforced via TLS 1.3 with HSTS enabled.

## Certifications
Acme Cloud maintains active SOC 2 Type II compliance, ISO 27001 certification, and GDPR compliance audited quarterly.`,
    ageDays: 4,
  },
];

export const ensureDemo = mutation({
  args: {
    secret: v.string(),
    publishableKey: v.object({ hashedSecret: v.string(), displayKey: v.string() }),
    secretKey: v.object({ hashedSecret: v.string(), displayKey: v.string() }),
  },
  handler: async (ctx, args) => {
    assertServer(args.secret);
    const existing = await ctx.db
      .query('groups')
      .withIndex('by_slug', (q) => q.eq('slug', DEMO_SLUG))
      .first();
    if (existing) return { seeded: false };

    const now = Date.now();
    const groupId = await ctx.db.insert('groups', {
      userId: DEMO_USER_ID,
      name: 'Acme Cloud SaaS',
      slug: DEMO_SLUG,
      description: 'Enterprise B2B Cloud Infrastructure and Analytics Provider.',
      botName: 'Acme Verified Assistant',
      welcomeMessage:
        'Hello! I am your verified support bot powered by RAG-VFS Core. Every policy answer I give is cross-checked against our verified documents with zero hallucinations. How can I help you?',
      systemPrompt:
        'You are Acme Cloud customer support. You must cite exact policy line numbers for all terms and pricing.',
      tone: 'friendly',
      rules: [
        'Always cite exact file names and line numbers for pricing and refund terms.',
        'Never offer discounts beyond official tier pricing.',
        'Refer enterprise custom contract inquiries to enterprise@acme.com.',
      ],
      bannedKeywords: ['discount code', 'bypass', 'unlimited free'],
      verificationThreshold: 80,
      fallbackMessage:
        'I searched our verified knowledge base, but no official policy covers that specific inquiry. Please contact support@acme.com.',
      accentColor: '#10b981',
      position: 'bottom-right',
      quickPrompts: ['Refund policy?', 'Pricing tiers?', 'Encryption specs?'],
      allowedOrigins: ['*'],
      createdAt: now - 5 * DAY,
      updatedAt: now - 5 * DAY,
    });

    for (const doc of DEMO_DOCS) {
      const createdAt = now - doc.ageDays * DAY;
      const documentId = await ctx.db.insert('documents', {
        userId: DEMO_USER_ID,
        name: doc.name,
        fileType: 'text/markdown',
        content: doc.content,
        sizeBytes: new TextEncoder().encode(doc.content).length,
        lineCount: doc.content.split('\n').length,
        status: 'pending',
        tags: [],
        createdAt,
        updatedAt: createdAt,
      });
      await ctx.db.insert('groupDocuments', { groupId, documentId, addedAt: createdAt });
      await ctx.scheduler.runAfter(0, internal.embeddings.indexDocument, { documentId });
    }

    const keys = [
      { name: 'Default Webflow Widget', keyType: 'publishable' as const, prefix: 'pk_live_', ...args.publishableKey },
      { name: 'Default Backend REST API', keyType: 'secret' as const, prefix: 'sk_live_', ...args.secretKey },
    ];
    for (const key of keys) {
      await ctx.db.insert('apiKeys', {
        groupId,
        userId: DEMO_USER_ID,
        name: key.name,
        keyType: key.keyType,
        keyPrefix: key.prefix,
        hashedSecret: key.hashedSecret,
        displayKey: key.displayKey,
        isActive: true,
        allowedOrigins: ['*'],
        requestCount: 0,
        createdAt: now - 5 * DAY,
      });
    }

    return { seeded: true };
  },
});
