import { VerificationHarness } from '@core/rag-vfs-engine';
import { IKnowledgeStoreAdapter, GroupRecord } from '../storage/adapter';
import { getOrCreateGroupVfsSession } from './vfs-session';
import { runPreExecutionGuardrails } from '../auth/guardrail-checker';
import { compilePersonalizedPrompt } from './prompt-compiler';
import { calculateQueryCostUSD } from '../billing/calculator';
import type { TrafficRegion, QueryChannel } from '../telemetry/request-meta';

export interface ChatbotResponse {
  reply: string;
  verified: boolean;
  score: number;
  citations: Array<{ file: string; startLine: number; endLine: number; verified: boolean }>;
  latencyMs: number;
  costUSD: number;
  remainingBalanceUSD: number;
  blockedByGuardrail?: boolean;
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
  channel?: QueryChannel;
}): Promise<ChatbotResponse> {
  const startTime = Date.now();
  const { adapter, groupId, userQuery, userId = 'default-user', apiKeyId } = options;

  // 1. Fetch Group Metadata & Documents
  const [group, groupDocs, balanceUSD] = await Promise.all([
    adapter.getGroup(groupId),
    adapter.getGroupDocuments(groupId),
    adapter.getUserBalanceUSD(userId),
  ]);

  if (!group) {
    throw new Error(`Knowledge group not found: ${groupId}`);
  }

  // 2. Credit Gate Check ($USD Balance)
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

  // 3. Pre-Execution Guardrails (< 5ms)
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
      remainingBalanceUSD: balanceUSD,
      blockedByGuardrail: true,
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

  // 4. Ephemeral In-Memory VFS Session
  const session = getOrCreateGroupVfsSession(groupId, groupDocs);

  // 5. Macro Vector Search
  const topChunks = await adapter.searchChunksByGroup({
    groupId,
    query: userQuery,
    topK: 5,
  });

  // 6. Micro VFS Line Extraction (vfs.cat / vfs.grep) + grounded generation
  let contextBlocks = '';
  let candidateAnswer = '';

  if (topChunks.length > 0) {
    contextBlocks = topChunks
      .map((chunk) => {
        const cat = session.catLines(chunk.fileName, chunk.startLine, chunk.endLine);
        return `[${chunk.fileName}:${chunk.startLine}-${chunk.endLine}]:\n${cat.text}`;
      })
      .join('\n\n');

    try {
      const prompt = compilePersonalizedPrompt({
        group,
        apiKey: {
          overrideSystemPrompt: options.overrideSystemPrompt,
          additionalRules: options.additionalRules,
        },
        contextExcerpts: contextBlocks,
        userQuery,
      });
      const generated = await adapter.generateAnswer(prompt);
      if (generated) candidateAnswer = generated;
    } catch (err) {
      console.error('[chat] answer generation failed, using excerpt fallback:', err);
    }

    if (!candidateAnswer) {
      const chunk = topChunks[0];
      const catResult = session.catLines(chunk.fileName, chunk.startLine, chunk.endLine);
      candidateAnswer = `Based on our official documentation in [${chunk.fileName}:${chunk.startLine}-${chunk.endLine}]:\n\n${catResult.text}\n\nAll terms are enforced deterministically.`;
    }
  } else {
    // Fallback: fast regex grep across mounted VFS files
    const firstWord = userQuery.split(/\s+/)[0] || 'terms';
    const matches = session.grepPattern(firstWord).slice(0, 2);

    if (matches.length > 0) {
      const match = matches[0];
      const cleanPath = match.file.replace(/^\//, '');
      candidateAnswer = `Per our verified policy in [${cleanPath}:${match.line}-${match.line + 2}]:\n${match.content}`;
    } else {
      candidateAnswer = group.fallbackMessage;
    }
  }
  // 7. Deterministic Anti-Hallucination Verification Harness
  const verification = VerificationHarness.verifyAndBadgeOutput(candidateAnswer, session.vfs);

  const citations = verification.citations.map((c) => ({
    file: c.citation.filePath.replace(/^\//, ''),
    startLine: c.correctedLines?.start ?? c.originalLines.start,
    endLine: c.correctedLines?.end ?? c.originalLines.end,
    verified: c.state === 'verified' || c.state === 'auto_corrected',
  }));

  const isVerified = verification.score >= (group.verificationThreshold || 80);
  const finalReply = isVerified ? verification.badgedText : group.fallbackMessage;

  // 8. Cost Metering & Credit Deduction
  const inputTokens = Math.round((userQuery.length + contextBlocks.length) / 4);
  const outputTokens = Math.round(finalReply.length / 4);
  const costUSD = calculateQueryCostUSD({
    inputTokens,
    outputTokens,
    vectorSearches: 1,
  });

  const deductResult = await adapter.deductQueryCredits({
    userId,
    groupId,
    costUSD,
    querySnippet: userQuery,
  });

  const latencyMs = Date.now() - startTime;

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
      channel: options.channel,
    })
    .catch(() => {});

  return {
    reply: finalReply,
    verified: isVerified,
    score: verification.score,
    citations,
    latencyMs,
    costUSD,
    remainingBalanceUSD: deductResult.balanceUSD,
  };
}


