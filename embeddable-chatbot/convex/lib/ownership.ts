import type { QueryCtx } from '../_generated/server';
import type { Doc, Id } from '../_generated/dataModel';

/**
 * IDs arrive from the app server as plain strings (they round-trip through
 * URLs and JSON). normalizeId rejects malformed or wrong-table IDs, so a bad
 * ID reads as "not found" instead of throwing a validator error.
 */
export async function getGroupById(ctx: QueryCtx, id: string): Promise<Doc<'groups'> | null> {
  const groupId = ctx.db.normalizeId('groups', id);
  return groupId ? await ctx.db.get(groupId) : null;
}

export async function getOwnedGroup(
  ctx: QueryCtx,
  userId: string,
  id: string
): Promise<Doc<'groups'> | null> {
  const group = await getGroupById(ctx, id);
  return group && group.userId === userId ? group : null;
}

export async function getOwnedDocument(
  ctx: QueryCtx,
  userId: string,
  id: string
): Promise<Doc<'documents'> | null> {
  const documentId = ctx.db.normalizeId('documents', id);
  if (!documentId) return null;
  const doc = await ctx.db.get(documentId);
  return doc && doc.userId === userId ? doc : null;
}

export async function groupIdsForDocument(
  ctx: QueryCtx,
  documentId: Id<'documents'>
): Promise<Id<'groups'>[]> {
  const links = await ctx.db
    .query('groupDocuments')
    .withIndex('by_document', (q) => q.eq('documentId', documentId))
    .take(100);
  return links.map((l) => l.groupId);
}

export function documentOut(d: Doc<'documents'>, groupIds: Id<'groups'>[] = []) {
  return {
    id: d._id,
    userId: d.userId,
    name: d.name,
    fileType: d.fileType,
    content: d.content,
    sizeBytes: d.sizeBytes,
    lineCount: d.lineCount,
    status: d.status,
    tags: d.tags ?? [],
    chunkCount: d.chunkCount ?? 0,
    errorMessage: d.errorMessage ?? null,
    groupIds,
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
  };
}

export function groupOut(g: Doc<'groups'>) {
  return {
    id: g._id,
    userId: g.userId,
    name: g.name,
    slug: g.slug,
    description: g.description ?? '',
    botName: g.botName,
    welcomeMessage: g.welcomeMessage,
    systemPrompt: g.systemPrompt,
    tone: g.tone,
    rules: g.rules,
    bannedKeywords: g.bannedKeywords,
    verificationThreshold: g.verificationThreshold,
    fallbackMessage: g.fallbackMessage,
    deepSearch: g.deepSearch ?? false,
    accentColor: g.accentColor,
    position: g.position,
    quickPrompts: g.quickPrompts,
    allowedOrigins: g.allowedOrigins,
    createdAt: g.createdAt,
    updatedAt: g.updatedAt,
  };
}

export function apiKeyOut(k: Doc<'apiKeys'>) {
  return {
    id: k._id,
    groupId: k.groupId,
    userId: k.userId,
    name: k.name,
    keyType: k.keyType,
    keyPrefix: k.keyPrefix,
    displayKey: k.displayKey,
    isActive: k.isActive,
    allowedOrigins: k.allowedOrigins ?? null,
    overrideSystemPrompt: k.overrideSystemPrompt ?? null,
    additionalRules: k.additionalRules ?? null,
    lastUsedAt: k.lastUsedAt ?? null,
    requestCount: k.requestCount ?? 0,
    createdAt: k.createdAt,
  };
}
