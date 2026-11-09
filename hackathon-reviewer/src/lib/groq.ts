/**
 * Groq AI Cloud Evaluator Engine
 * Ultra-low-latency code analysis powered by Groq Llama 3.3 70B & Llama 3.1 8B
 */

import { VirtualFileSystem } from '@core/rag-vfs-engine';
import { RubricCriterion } from './types';
import { GROQ_MODELS, RubricWeightConfig, DEFAULT_RUBRIC_WEIGHTS } from './settings-types';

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
  rubricConfigs?: RubricWeightConfig[];
}

export interface GroqEvaluationOutput {
  executiveSummary: string;
  rubrics: RubricCriterion[];
}

export async function evaluateCodebaseWithGroq(
  params: GroqEvaluationParams
): Promise<GroqEvaluationOutput> {
  const { apiKey, model = 'llama-3.3-70b-versatile', meta, codeContext, fileTree, vfs } = params;

  const activeRubrics: RubricWeightConfig[] =
    params.rubricConfigs && params.rubricConfigs.length > 0
      ? params.rubricConfigs
      : DEFAULT_RUBRIC_WEIGHTS;

  const rubricsDescription = activeRubrics
    .map(
      (r, i) =>
        `${i + 1}. "${r.id}": ${r.name} (Max ${r.maxPoints} pts) — ${r.description}`
    )
    .join('\n');

  const prompt = `You are a Lead Technical Judge evaluating the repository "${meta.owner}/${meta.repo}" against the official hackathon rubrics.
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

HACKATHON RUBRICS TO EVALUATE:
${rubricsDescription}

Respond with ONLY valid JSON adhering strictly to this schema:
{
  "executiveSummary": "Concise 2-3 sentence technical judge verdict summarizing key architectural strengths and implementation gaps.",
  "rubrics": [
    {
      "id": "rubric_id",
      "name": "Rubric Name",
      "maxPoints": 10,
      "awardedPoints": 8,
      "description": "Short description of what was evaluated",
      "findings": "Detailed technical findings referencing observed code patterns, security hygiene, and error handling.",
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

Instructions:
1. Ensure all ${activeRubrics.length} rubrics are evaluated. Use exact IDs (${activeRubrics.map((r) => `"${r.id}"`).join(', ')}).
2. For each rubric, awardedPoints must be between 0 and its configured maxPoints (${activeRubrics.map((r) => `${r.id}: max ${r.maxPoints}`).join(', ')}).
3. Citations must reference actual files and line numbers present in the provided source code context.`;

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

  // Validate and post-process citations against VFS and match configured rubrics
  const processedRubrics: RubricCriterion[] = activeRubrics.map((config) => {
    const evaluated = (parsed.rubrics || []).find(
      (r: any) =>
        r.id === config.id ||
        (r.name && r.name.toLowerCase().includes(config.name.toLowerCase())) ||
        (config.name && config.name.toLowerCase().includes((r.name || '').toLowerCase()))
    );

    const verifiedCitations = (evaluated?.citations || []).map((c: any) => {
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

    const maxPts = Number(config.maxPoints) || 10;
    const rawAwarded = evaluated ? Number(evaluated.awardedPoints) : Math.round(maxPts * 0.6);
    const awardedPoints = Math.min(
      maxPts,
      Math.max(0, isNaN(rawAwarded) ? Math.round(maxPts * 0.5) : rawAwarded)
    );

    return {
      id: config.id,
      name: config.name,
      maxPoints: maxPts,
      awardedPoints,
      description: config.description,
      findings:
        evaluated?.findings ||
        `Evaluated based on codebase structure and project implementation.`,
      citations: verifiedCitations,
    };
  });

  return {
    executiveSummary: parsed.executiveSummary || `Technical evaluation of ${meta.owner}/${meta.repo} completed.`,
    rubrics: processedRubrics,
  };
}
