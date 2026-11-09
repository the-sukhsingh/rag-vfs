/**
 * Groq AI Cloud Evaluator Engine
 * Ultra-low-latency code analysis powered by Groq Llama 3.3 70B & Llama 3.1 8B
 */

import { VirtualFileSystem } from '@core/rag-vfs-engine';
import { RubricCriterion } from './types';
import { GROQ_MODELS } from './settings-types';

export { GROQ_MODELS };

export async function testGroqConnection(
  apiKey: string,
  model = 'llama-3.3-70b-versatile'
): Promise<{ success: boolean; latencyMs: number; message: string; error?: string }> {
  const start = Date.now();
  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: 'You are a code judge. Reply with "OK".' },
          { role: 'user', content: 'Ping' },
        ],
        max_tokens: 10,
        temperature: 0,
      }),
    });

    const latencyMs = Date.now() - start;

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const msg = errData?.error?.message || `HTTP ${res.status}: ${res.statusText}`;
      return { success: false, latencyMs, message: 'Connection failed', error: msg };
    }

    return { success: true, latencyMs, message: `Connected to Groq (${model}) in ${latencyMs}ms` };
  } catch (err: any) {
    return {
      success: false,
      latencyMs: Date.now() - start,
      message: 'Network error connecting to Groq',
      error: err.message,
    };
  }
}

export interface GroqEvaluationParams {
  apiKey: string;
  model?: string;
  vfs: VirtualFileSystem;
  meta: {
    owner: string;
    repo: string;
    repoUrl: string;
    projectName?: string;
  };
  codeContext: Array<{ file: string; content: string }>;
  fileTree: string[];
}

export interface GroqEvaluationOutput {
  executiveSummary: string;
  rubrics: RubricCriterion[];
}

export async function evaluateCodebaseWithGroq(
  params: GroqEvaluationParams
): Promise<GroqEvaluationOutput> {
  const { apiKey, model = 'llama-3.3-70b-versatile', meta, codeContext, fileTree, vfs } = params;

  const prompt = `You are a Lead Technical Judge in a top-tier hackathon evaluating the repository "${meta.owner}/${meta.repo}".
Repository URL: ${meta.repoUrl}

PROJECT FILE STRUCTURE (sample):
${fileTree.slice(0, 50).join('\n')}

SOURCE CODE CONTEXT INSPECTED:
${codeContext
  .map(
    (c) =>
      `--- FILE: ${c.file} ---
${c.content.slice(0, 2500)}`
  )
  .join('\n\n')}

RUBRICS TO EVALUATE (Score each out of 10 points):
1. "auth": Authentication Implementation (0-10 pts) — Password hashing (bcrypt/argon2), JWT token handling, refresh rotation, secure cookies (httpOnly/sameSite), anti-enumeration.
2. "routes": Protected Route Handling (0-10 pts) — Endpoint guards, Bearer validation middleware, public vs protected route separation, user context isolation.
3. "logic": Core Domain & Business Logic (0-10 pts) — Concurrency control, database transactions/locks, state machine consistency, duplicate prevention.
4. "structure": Code Structure & Modularity (0-10 pts) — Architecture pattern (routes/controllers/services/repos), TypeScript strict mode, centralized error handling.
5. "starter": Specification & Repository Hygiene (0-10 pts) — README clarity, test suite coverage (assertions), linting, git cleanliness.
6. "frontend": Frontend & Client Integration (0-10 pts) — Interactive UI/SPA, state binding, UX polish, error states (or API documentation/client if headless).

Respond with ONLY valid JSON adhering strictly to this schema:
{
  "executiveSummary": "Concise 2-3 sentence technical judge verdict summarizing key strengths and gaps.",
  "rubrics": [
    {
      "id": "auth",
      "name": "Authentication Implementation",
      "maxPoints": 10,
      "awardedPoints": 8,
      "description": "Password complexity, token management, refresh rotation, anti-enumeration, and secure cookie hygiene.",
      "findings": "Detailed technical findings referencing observed code patterns.",
      "citations": [
        {
          "file": "path/to/file.ts",
          "startLine": 10,
          "endLine": 25,
          "snippet": "exact snippet from the file",
          "verified": true
        }
      ]
    }
  ]
}

Ensure all 6 rubrics (auth, routes, logic, structure, starter, frontend) are evaluated. Citations must reference actual files and reasonable line numbers from the provided context.`;

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey.trim()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content: 'You are an objective senior code judge. Return ONLY a single raw JSON object without markdown formatting, code fences, or backticks.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.1,
      response_format: { type: 'json_object' },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Groq API responded with HTTP ${res.status}`);
  }

  const data = await res.json();
  const rawText = data.choices?.[0]?.message?.content || '{}';
  const cleanJson = rawText.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();

  const parsed = JSON.parse(cleanJson);
  const allVfsFiles = vfs.getAllFiles();

  // Validate and post-process citations against VFS
  const processedRubrics: RubricCriterion[] = (parsed.rubrics || []).map((r: any) => {
    const verifiedCitations = (r.citations || []).map((c: any) => {
      const filePath = (c.file || '').replace(/^\//, '');
      const vfsFile = allVfsFiles.find(
        (f) => f.path === `/${filePath}` || f.path === filePath || f.path.endsWith(filePath)
      );
      return {
        file: filePath,
        startLine: Number(c.startLine) || 1,
        endLine: Number(c.endLine) || Math.min(Number(c.startLine) + 10 || 10, vfsFile?.lineCount || 30),
        snippet: c.snippet || (vfsFile ? vfsFile.content.slice(0, 200) : ''),
        verified: Boolean(vfsFile),
      };
    });

    return {
      id: r.id,
      name: r.name,
      maxPoints: 10,
      awardedPoints: Math.min(10, Math.max(0, Number(r.awardedPoints) || 5)),
      description: r.description || '',
      findings: r.findings || '',
      citations: verifiedCitations,
    };
  });

  return {
    executiveSummary: parsed.executiveSummary || `Technical evaluation of ${meta.owner}/${meta.repo} completed.`,
    rubrics: processedRubrics,
  };
}
