/**
 * Platform configuration. Everything comes from the environment: the
 * platform provides the keys, organizers and participants never see them.
 */

export function geminiConfig() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const model = (process.env.GEMINI_MODEL || 'gemini-4-hydrogen').trim();
  return { apiKey, model };
}

export function githubToken(): string | undefined {
  const t = (process.env.GITHUB_TOKEN || '').trim();
  return t.length > 10 && !t.includes('your_github_token_here') ? t : undefined;
}
