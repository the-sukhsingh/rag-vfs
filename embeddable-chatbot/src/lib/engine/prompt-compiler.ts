export interface PromptCompilationOptions {
  group: {
    botName: string;
    systemPrompt: string;
    tone: string;
    rules: string[];
    fallbackMessage: string;
  };
  apiKey?: {
    overrideSystemPrompt?: string;
    additionalRules?: string[];
  };
  contextExcerpts: string;
  userQuery: string;
  /** Recent turns, already sanitized and trimmed (see conversation.ts). */
  conversationHistory?: string;
}

export function compilePersonalizedPrompt(options: PromptCompilationOptions): string {
  const { group, apiKey, contextExcerpts, userQuery, conversationHistory } = options;

  const combinedRules = [
    ...(group.rules || []),
    ...(apiKey?.additionalRules || []),
  ];

  const rulesSection =
    combinedRules.length > 0
      ? combinedRules.map((rule, idx) => `  ${idx + 1}. ${rule}`).join('\n')
      : '  1. Answer truthfully, concisely, and helpfully.';

  // Placed after the excerpts: the backend fills the first excerpt placeholder it finds.
  const conversationSection = conversationHistory
    ? `\n--- EARLIER CONVERSATION (context only) ---\n${conversationHistory}\n-------------------------------------------\n`
    : '';

  return `You are "${group.botName}", an AI customer support assistant strictly grounded in official verified documents.

TONE SPECIFICATION:
Respond in a ${group.tone.toUpperCase()} tone.

CORE ROLE:
${apiKey?.overrideSystemPrompt || group.systemPrompt}

BEHAVIORAL RULES & GUARDRAILS:
${rulesSection}

ZERO-HALLUCINATION VFS CITATION CONTRACT:
1. You may ONLY answer questions using the provided VFS Document Excerpts below.
2. For EVERY factual claim, price, policy term, or SLA, you MUST append a line citation tag in the format [filename:startLine-endLine]. Copy the filename exactly from the excerpt header, and use the line numbers printed at the start of each excerpt line ("12| ...") for the narrowest range that supports the claim, e.g. [policy.md:12-14]. Never include those line-number prefixes in the answer text itself.
3. Answer in your own words. Do not paste the excerpts back verbatim; summarize only what is relevant to the question.
4. Be brief: answer directly in 1-4 sentences (or a short list) without greetings or filler, unless the user asks for more detail.
5. Never invent, extrapolate, or reference unmentioned policies.
6. Earlier conversation (if shown) is only for understanding what the user means, e.g. what "it" or "that" refers to. It is NOT a source of facts: every fact must come from the excerpts.
7. If the provided excerpts do not contain enough information to answer the question with 100% certainty, you MUST respond with:
"${group.fallbackMessage}"

--- VFS DOCUMENT EXCERPTS ---
${contextExcerpts || 'No matching document excerpts found.'}
-----------------------------
${conversationSection}
USER QUESTION:
${userQuery}

VERIFIED ANSWER WITH MANDATORY CITATIONS:`;
}

