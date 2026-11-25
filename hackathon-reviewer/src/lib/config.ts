/**
 * Platform configuration. Everything comes from the environment: the
 * platform provides the keys, organizers and participants never see them.
 */

export function geminiConfig() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
  return { apiKey, model };
}

export function pipelineGuardrails() {
  const maxFactCheckClaims = Math.max(1, Math.min(40, Number(process.env.OI_MAX_FACTCHECK_CLAIMS) || 18));
  const maxFactCheckPass2 = Math.max(0, Math.min(25, Number(process.env.OI_MAX_FACTCHECK_PASS2) || 8));
  const quotaDisabled = process.env.OI_DISABLE_QUOTA === '1' || process.env.OI_DISABLE_QUOTA === 'true';
  return { maxFactCheckClaims, maxFactCheckPass2, quotaDisabled };
}

export function githubToken(): string | undefined {
  const t = (process.env.GITHUB_TOKEN || '').trim();
  return t.length > 10 && !t.includes('your_github_token_here') ? t : undefined;
}
