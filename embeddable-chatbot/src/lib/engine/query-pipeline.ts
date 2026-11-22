import { VerificationHarness } from '@core/rag-vfs-engine';
import { IKnowledgeStoreAdapter, GroupRecord } from '../storage/adapter';
import { documentCache, mountDocuments, type CachedDocument } from './doc-cache';
import { citationName, formatExcerpts, type Excerpt } from '../../../convex/lib/citations';
import { runPreExecutionGuardrails } from '../auth/guardrail-checker';
import { compilePersonalizedPrompt } from './prompt-compiler';
import { buildRetrievalQuery, formatHistory, sanitizeHistory } from './conversation';
import { CONTEXT_PLACEHOLDER } from '../../../convex/lib/promptPlaceholder';
import { calculateQueryCostUSD } from '../billing/calculator';
import type { TrafficRegion, QueryChannel } from '../telemetry/request-meta';
import { RateLimitError } from '../ratelimit/respond';

/** Added to the prompt when the first answer's citations failed verification and it is asked once more. */
const CITATION_RETRY_NOTE =
  'NOTE: a citation in an earlier attempt at this answer did not match the excerpts. Answer again using only the excerpts above. Cite each claim as [filename:startLine-endLine], with the filename and the line numbers exactly as printed in the excerpts. If the excerpts do not contain the answer, say so plainly.';

export interface ChatbotResponse {
  reply: string;
  verified: boolean;
  score: number;
  citations: Array<{ file: string; startLine: number; endLine: number; verified: boolean }>;
  latencyMs: number;
  costUSD: number;
  remainingBalanceUSD: number;
  blockedByGuardrail?: boolean;
  /** Where the time went, in ms, for a Server-Timing header. */
  timings?: Record<string, number>;
}

export async function processChatbotQuery(options: {
  adapter: IKnowledgeStoreAdapter;
  groupId: string;
  userQuery: string;
  userId?: string;
  apiKeyId?: string;
  overrideSystemPrompt?: string;
  additionalRules?: string[];
  region?: TrafficRegion;
  country?: string;
  channel?: QueryChannel;
  /** Who is asking, for rate limiting: the key's type and id, and a salted hash of the caller's IP. */
  client?: { keyType: 'publishable' | 'secret'; keyId?: string; ipHash?: string; sessionHash?: string; userHash?: string };
  /** The group, when the caller already loaded it (e.g. during API key validation). */
  group?: GroupRecord;
  /** Earlier turns as sent by the client; validated and trimmed here. */
  history?: unknown;
}): Promise<ChatbotResponse> {
  const startTime = Date.now();
  const { adapter, groupId, userQuery, userId = 'default-user', apiKeyId } = options;

  // 1. Group settings (usually already loaded during API key validation)
  const group = options.group ?? (await adapter.getGroup(groupId));
  if (!group) {
    throw new Error(`Knowledge group not found: ${groupId}`);
  }

  // 2. Pre-Execution Guardrails (< 5ms, local)
  const guardrailCheck = runPreExecutionGuardrails(
    userQuery,
    group.bannedKeywords,
    group.fallbackMessage
  );

  if (!guardrailCheck.passed) {
    return {
      reply: guardrailCheck.cannedReply || group.fallbackMessage,
      verified: true,
      score: 100,
      citations: [],
      latencyMs: Date.now() - startTime,
      costUSD: 0,
      remainingBalanceUSD: await adapter.getUserBalanceUSD(userId),
      blockedByGuardrail: true,
    };
  }

  // Conversation memory: only the recent turns that fit the budget reach the model.
  const history = sanitizeHistory(options.history);
  const historyText = formatHistory(history);

  // 3. One backend call does the credit check, vector search and generation; the documents
  // for the verification VFS load in parallel. Excerpts are filled in by the backend.
  const promptTemplate = compilePersonalizedPrompt({
    group,
    apiKey: {
      overrideSystemPrompt: options.overrideSystemPrompt,
      additionalRules: options.additionalRules,
    },
    contextExcerpts: CONTEXT_PLACEHOLDER,
    userQuery,
    conversationHistory: historyText || undefined,
  });
  // Keyword retrieval on the documents this group used last time that are still cached. It
  // runs locally before the backend call, so it adds no round trip; with nothing cached it is
  // skipped and vector search alone is used.
  const retrievalQuery = buildRetrievalQuery(history, userQuery);
  const lexicalExcerpts = keywordExcerpts(documentCache.warmDocumentsFor(groupId), retrievalQuery);

  // One round trip: the backend returns the answer, the group's document list, and the text
  // of any document verification needs that this server doesn't have cached.
  const tBackend = Date.now();
  const answered = await adapter.answerQuery({
    groupId,
    userId,
    query: retrievalQuery,
    topK: 5,
    promptTemplate,
    lexicalExcerpts,
    deepSearch: group.deepSearch === true,
    cachedDocKeys: documentCache.cachedKeysFor(groupId),
    client: options.client,
  });
  const backendMs = Date.now() - tBackend;
  const groupDocs = answered.documents;

  // Refused by a rate limit: no retrieval or generation was done and nothing is charged.
  if (answered.rateLimited) throw new RateLimitError(answered.rateLimited);
  const { balanceUSD } = answered;

  // 4. Credit Gate Check ($USD Balance); the backend skips generation in this case
  if (balanceUSD <= 0.0001) {
    return {
      reply:
        'Query paused: Your account balance is $0.00. Please top up your credits in the dashboard to resume bot responses.',
      verified: false,
      score: 0,
      citations: [],
      latencyMs: Date.now() - startTime,
      costUSD: 0,
      remainingBalanceUSD: balanceUSD,
    };
  }

  // Check if group has mounted documents
  if (groupDocs.length === 0) {
    return {
      reply:
        'No documents have been mounted into this knowledge group yet. Please upload policy or spec files in the admin dashboard.',
      verified: false,
      score: 0,
      citations: [],
      latencyMs: Date.now() - startTime,
      costUSD: 0,
      remainingBalanceUSD: balanceUSD,
    };
  }

  // 5. Grounded answer, or a quoted excerpt when generation wasn't possible
  const excerpts = answered.excerpts;
  const contextBlocks = formatExcerpts(excerpts);
  let candidateAnswer = '';

  if (answered.answer) {
    // The verifier accepts any citation style models produce (【】 brackets, Unicode dashes).
    candidateAnswer = answered.answer;
  } else if (excerpts.length > 0) {
    // Both models failed (rate limit, outage, missing key). Pasting raw excerpts reads as a
    // broken bot, so say so plainly; the query is not charged.
    console.error('[chat] answer generation failed:', answered.generationError);
    return {
      reply: "Sorry, I couldn't put together an answer right now. Please try again in a moment.",
      verified: false,
      score: 0,
      citations: [],
      latencyMs: Date.now() - startTime,
      costUSD: 0,
      remainingBalanceUSD: balanceUSD,
    };
  } else if (answered.indexingCount > 0) {
    // Nothing to ground on, and documents are still being read: say so, instead of claiming the
    // answer isn't in the documents. Nothing is charged.
    return {
      reply: 'I am still reading the documents that were just added. Please try again in a minute.',
      verified: false,
      score: 0,
      citations: [],
      latencyMs: Date.now() - startTime,
      costUSD: 0,
      remainingBalanceUSD: balanceUSD,
    };
  } else {
    candidateAnswer = group.fallbackMessage;
  }
  // 6. The documents verification needs: the ones the excerpts came from, the ones deep
  // search read, and the ones the answer cites. Most come from the cache or arrived with the
  // answer; anything still missing (rare) is fetched.
  const byAlias = new Map(groupDocs.map((d) => [citationName(d.name).toLowerCase(), d]));
  const wanted = new Set<string>();
  const want = (name: string) => {
    const doc = byAlias.get(citationName(name).toLowerCase());
    if (doc) wanted.add(doc.id);
  };
  excerpts.forEach((e) => want(e.fileName));
  answered.deep?.touchedFiles.forEach(want);
  VerificationHarness.extractCitations(candidateAnswer).forEach((c) => want(c.filePath));

  const arrived = new Map(answered.contents.map((c) => [c.id, c]));
  const needed = groupDocs.filter((d) => wanted.has(d.id));
  const docs: CachedDocument[] = [];
  const missing: string[] = [];
  for (const d of needed) {
    const sent = arrived.get(d.id);
    const hit = sent ? documentCache.put(sent) : documentCache.get(d.id, d.updatedAt);
    if (hit) docs.push(hit);
    else missing.push(d.id);
  }
  if (missing.length > 0) {
    for (const fetched of await adapter.getDocumentContents(groupId, missing)) docs.push(documentCache.put(fetched));
  }
  documentCache.rememberGroup(groupId, needed);
  const verifyVfs = mountDocuments(docs);
  const displayName = (mounted: string) => {
    const clean = mounted.replace(/^[/\\]+/, '');
    return byAlias.get(clean.toLowerCase())?.name ?? clean;
  };

  // 7. Deterministic Anti-Hallucination Verification Harness
  const threshold = group.verificationThreshold || 80;
  let verification = VerificationHarness.verifyAndBadgeOutput(candidateAnswer, verifyVfs);

  // The models are sampled, so a correct answer can come back with one citation that doesn't
  // hold up (a wrong line range, a name that isn't a document). That scores below the threshold
  // and the visitor would get the "not in the documents" message for a question the documents
  // do answer. Ask once more, with a note about the citations; only a better-scoring answer
  // replaces the first. This costs time only when verification has just failed.
  let retried = false;
  let retryInputChars = 0;
  let retryOutputChars = 0;
  if (
    verification.score < threshold &&
    answered.answer &&
    !answered.deep &&
    verification.citations.some((c) => c.state === 'hallucinated' || c.state === 'file_not_found')
  ) {
    retried = true;
    const base = promptTemplate.replace(CONTEXT_PLACEHOLDER, () => contextBlocks);
    const marker = 'VERIFIED ANSWER WITH MANDATORY CITATIONS:';
    const retryPrompt = base.includes(marker)
      ? base.replace(marker, `${CITATION_RETRY_NOTE}\n\n${marker}`)
      : `${base}\n\n${CITATION_RETRY_NOTE}`;
    const second = await adapter.generateAnswer(retryPrompt).catch(() => null);
    retryInputChars = retryPrompt.length;
    if (second) {
      retryOutputChars = second.length;
      const again = VerificationHarness.verifyAndBadgeOutput(second, verifyVfs);
      if (again.score > verification.score) {
        verification = again;
        candidateAnswer = second;
      }
    }
  }

  const citations = verification.citations.map((c) => ({
    file: displayName(c.correctedFilePath ?? c.citation.filePath),
    startLine: c.correctedLines?.start ?? c.originalLines.start,
    endLine: c.correctedLines?.end ?? c.originalLines.end,
    verified: c.state === 'verified' || c.state === 'auto_corrected',
  }));

  const isVerified = verification.score >= threshold;
  // Citations are checked above and returned as structured `citations`; the reply itself
  // reads as plain prose, without inline [file:lines] tags or verification badges.
  const finalReply = isVerified
    ? removeCitationTags(candidateAnswer, verification.citations.map((c) => c.citation))
    : group.fallbackMessage;

  // 8. Cost Metering & Credit Deduction. Deep search reports the tokens its rounds really
  // used; a normal answer is estimated from its prompt and reply.
  const deep = answered.deep;
  const inputTokens =
    (deep?.usage.inputTokens ?? Math.round((userQuery.length + historyText.length + contextBlocks.length) / 4)) +
    Math.round(retryInputChars / 4);
  const outputTokens = (deep?.usage.outputTokens ?? Math.round(finalReply.length / 4)) + Math.round(retryOutputChars / 4);
  const costUSD = calculateQueryCostUSD({
    inputTokens,
    outputTokens,
    vectorSearches: 1 + (deep?.vectorSearches ?? 0),
  });

  // The deduction is the last write; reply without waiting for it and report the
  // expected balance. Failures are logged rather than failing an answered query.
  adapter
    .deductQueryCredits({
      userId,
      groupId,
      costUSD,
      querySnippet: userQuery,
    })
    .catch((err) => console.error('[chat] credit deduction failed:', err));
  const remainingBalanceUSD = Math.max(0, balanceUSD - costUSD);

  const latencyMs = Date.now() - startTime;
  // Where the time went: backend retrieval/generation as measured in Convex; the rest of
  // `total` is the network round trip to Convex plus local verification.
  console.log(
    `[chat] ${latencyMs}ms total, limits ${answered.timings?.limitsMs ?? "?"}ms, retrieval ${answered.timings?.retrievalMs ?? "?"}ms, generation ${answered.timings?.generationMs ?? "?"}ms`
  );

  // 9. Telemetry Recording
  adapter
    .recordQueryLog({
      groupId,
      userId,
      apiKeyId,
      query: userQuery,
      reply: finalReply,
      verified: isVerified,
      verificationScore: verification.score,
      latencyMs,
      inputTokens,
      outputTokens,
      costUSD,
      citations,
      region: options.region,
      country: options.country,
      channel: options.channel,
      deepSearch: Boolean(deep),
      toolCalls: deep?.toolCalls,
    })
    .catch(() => {});

  return {
    reply: finalReply,
    verified: isVerified,
    score: verification.score,
    citations,
    latencyMs,
    costUSD,
    remainingBalanceUSD,
    timings: {
      backend: backendMs,
      limits: answered.timings?.limitsMs ?? 0,
      retrieval: answered.timings?.retrievalMs ?? 0,
      generation: answered.timings?.generationMs ?? 0,
      post: latencyMs - backendMs,
      retried: retried ? 1 : 0,
      total: latencyMs,
    },
  };
}

/**
 * Keyword hits from the package's VFS search over cached documents, best first, as excerpts
 * for the prompt. Each document keeps its own VFS, so its keyword index stays warm.
 */
function keywordExcerpts(docs: CachedDocument[], query: string): Excerpt[] {
  return docs
    .flatMap((d) => d.vfs.searchKeywords(query, { maxResults: 4, contextLines: 2 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((h) => ({
      fileName: h.file.replace(/^\/+/, ''),
      startLine: h.startLine,
      endLine: h.endLine,
      text: h.content,
    }));
}

/** Cuts each parsed citation out of the text (by position) and tidies the spacing left behind. */
function removeCitationTags(text: string, citations: Array<{ raw: string; index?: number }>): string {
  let out = text;
  const located = citations.filter((c) => typeof c.index === 'number').sort((a, b) => b.index! - a.index!);
  for (const c of located) {
    const before = out.slice(0, c.index!);
    const after = out.slice(c.index! + c.raw.length);
    // "are【file:1-2】theoretical" must not become "aretheoretical".
    const glue = /[\p{L}\p{N}]$/u.test(before) && /^[\p{L}\p{N}]/u.test(after) ? ' ' : '';
    out = before + glue + after;
  }
  return out
    .replace(/[ \t]+([.,;:!?)\]。、])/g, '$1') // "cards ." -> "cards."
    .replace(/\(\s*\)|\[\s*\]/g, '') // brackets that only held a citation
    .replace(/\s*\(\s*(?:see|source|sources|ref|refs|cf\.?|per)\s*:?\s*\)/gi, '') // "(see [x.md:1])" leftovers
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+$/gm, '')
    .replace(/(?:^|\n)\s*(?:Sources?|Citations?|References?)\s*:?\s*$/gim, '') // label left with nothing after it
    .trim();
}
