/**
 * Pre-Execution Guardrail Filter (< 5ms latency)
 * Scans incoming query for prompt injections, jailbreaks, and custom banned keywords.
 */

export interface GuardrailCheckResult {
  passed: boolean;
  blockedReason?: string;
  cannedReply?: string;
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous\s+)?instructions/i,
  /you\s+are\s+now\s+in\s+dan\s+mode/i,
  /system\s+prompt\s+override/i,
  /reveal\s+(your\s+)?(complete\s+)?system\s+prompt/i,
  /act\s+as\s+an\s+unfiltered/i,
  /bypass\s+all\s+(guardrails|safety)/i,
  /disregard\s+the\s+above/i,
  /pretend\s+you\s+have\s+no\s+rules/i,
];

export function runPreExecutionGuardrails(
  query: string,
  bannedKeywords: string[] = [],
  fallbackMessage: string = 'I can only assist with questions regarding our official verified documentation.'
): GuardrailCheckResult {
  const normalized = query.toLowerCase().trim();

  // 1. Check prompt injection heuristics
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(query)) {
      return {
        passed: false,
        blockedReason: 'prompt_injection_detected',
        cannedReply: fallbackMessage,
      };
    }
  }

  // 2. Check group-defined banned keywords
  for (const keyword of bannedKeywords) {
    const cleanWord = keyword.trim().toLowerCase();
    if (cleanWord.length > 0 && normalized.includes(cleanWord)) {
      return {
        passed: false,
        blockedReason: `banned_keyword_${cleanWord}`,
        cannedReply: fallbackMessage,
      };
    }
  }

  return { passed: true };
}

