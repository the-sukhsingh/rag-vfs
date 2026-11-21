import type { ActionCtx } from '../_generated/server';
import type { Id } from '../_generated/dataModel';
import { internal } from '../_generated/api';
import { chatWithTools, type ToolChatMessage, type ToolSpec } from './chatModel';
import {
  buildMatcher,
  capOutput,
  chunkFileName,
  formatBytes,
  resolvePath,
  searchTerms,
  type TreeChunk,
  type TreeDoc,
} from './deepVfs';

/**
 * Deep search: before answering, the model may explore the group's documents through a
 * virtual file system (see ./deepVfs.ts) with ls, cat, head, wc, grep and search. The
 * commands are code over the group's chunks in Convex; nothing reaches an OS shell, and
 * nothing outside the group can be named. The final answer still goes through the app
 * server's citation check like any other answer.
 */

/** Tool rounds before the model must answer. */
const MAX_ROUNDS = 4;
/** Total time for the whole exploration, including the final answer. */
const BUDGET_MS = 6_000;
/** Below this, there is no time for another tool round; ask for the answer. */
const ANSWER_RESERVE_MS = 1_800;
const MAX_CALLS_PER_ROUND = 4;
const MAX_TOOL_OUTPUT = 4_000;
const MAX_CAT_LINES = 120;
const DEFAULT_CAT_LINES = 60;
const MAX_LINE_CHARS = 300;
const MAX_GREP_RESULTS = 20;
const MAX_LS_ENTRIES = 200;

export interface ToolCallRecord {
  tool: string;
  input: string;
  summary: string;
  ms: number;
}

export interface DeepSearchResult {
  answer: string;
  toolCalls: ToolCallRecord[];
  usage: { inputTokens: number; outputTokens: number };
  /** Citation-safe names of the documents the commands read or matched. */
  touchedFiles: string[];
  /** How many `search` commands ran (each is a vector search, billed like one). */
  vectorSearches: number;
}

type VectorHit = { fileName: string; startLine: number; endLine: number; text: string; score: number };

const str = { type: 'string' } as const;
const int = { type: 'integer' } as const;

export const DEEP_TOOLS: ToolSpec[] = [
  {
    type: 'function',
    function: {
      name: 'ls',
      description:
        'List a folder. "/" lists the documents as folders with their line counts and sizes. "/<doc>" lists that document\'s chunk files, named chunk-NN_L<start>-<end>.txt by the lines they hold.',
      parameters: {
        type: 'object',
        properties: { path: { ...str, description: 'Folder path, default "/".' }, recursive: { type: 'boolean' } },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'cat',
      description:
        'Read numbered lines. Path is a document ("/refunds.md") or one of its chunk files. Give startLine and endLine for a document; at most 120 lines per call.',
      parameters: {
        type: 'object',
        properties: { path: str, startLine: int, endLine: int },
        required: ['path'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'head',
      description: 'Read the first lines of a document or chunk file.',
      parameters: { type: 'object', properties: { path: str, lines: int }, required: ['path'] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'wc',
      description: 'Line count, size and chunk count of a document, or totals for "/".',
      parameters: { type: 'object', properties: { path: str }, required: ['path'] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'grep',
      description:
        'Find lines containing a word or phrase, across all documents or under one path. Separate alternatives with | (\"SAML|SCIM\"). Case-insensitive by default. Set regex true to use a regular expression.',
      parameters: {
        type: 'object',
        properties: {
          pattern: str,
          path: { ...str, description: 'Limit to one document, default all.' },
          regex: { type: 'boolean' },
          ignoreCase: { type: 'boolean' },
        },
        required: ['pattern'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search',
      description: 'Find passages by meaning (vector search). Use when you do not know the exact words.',
      parameters: { type: 'object', properties: { query: str, topK: int }, required: ['query'] },
    },
  },
];

const GUIDE = `You can explore the knowledge base before answering. It is a read-only file system:
/                                   one folder per document, e.g. /refunds.md
/refunds.md/chunk-02_L21-45.txt     a chunk of that document, holding lines 21 to 45
Tools: ls (what exists), search (by meaning), grep (exact words), cat or head (read lines), wc (sizes).
The excerpts already in the prompt may be enough; only call tools when they are not. You have at most ${MAX_ROUNDS} rounds of tool calls.
When you answer, cite every claim as [<document>:<start>-<end>], using the document name (for example refunds.md, never the chunk file name) and line numbers you actually read.`;

function parseArgs(raw: string): Record<string, unknown> {
  try {
    const v = JSON.parse(raw || '{}');
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

const num = (v: unknown, fallback: number) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
};

const clip = (s: string) => (s.length > MAX_LINE_CHARS ? `${s.slice(0, MAX_LINE_CHARS)}...` : s);

/** A command as a person would type it, for the query log: grep "SAML|SCIM" /refunds.md */
function describeInput(tool: string, a: Record<string, unknown>): string {
  const path = typeof a.path === 'string' && a.path.trim() ? `/${a.path.trim().replace(/^\/+/, '')}` : '';
  const quote = (v: unknown) => `"${String(v ?? '').slice(0, 120)}"`;
  let out: string;
  switch (tool) {
    case 'cat':
      out = `${path}${a.startLine !== undefined ? ` ${a.startLine}-${a.endLine ?? ''}` : ''}`;
      break;
    case 'head':
      out = `${path}${a.lines !== undefined ? ` -n ${a.lines}` : ''}`;
      break;
    case 'grep':
      out = `${a.regex === true ? '-E ' : ''}${quote(a.pattern)}${path ? ` ${path}` : ''}`;
      break;
    case 'search':
      out = quote(a.query);
      break;
    case 'ls':
      out = `${a.recursive === true ? '-R ' : ''}${path || '/'}`;
      break;
    default:
      out = path || JSON.stringify(a);
  }
  return out.slice(0, 300);
}

/** Runs the exploration and returns the model's final, cited answer. */
export async function runDeepSearch(
  ctx: ActionCtx,
  args: { groupId: string; prompt: string; vectorSearch: (query: string, topK: number) => Promise<VectorHit[]> }
): Promise<DeepSearchResult> {
  const deadline = Date.now() + BUDGET_MS;
  const docs: TreeDoc[] = await ctx.runQuery(internal.deepVfs.groupTree, { groupId: args.groupId });
  const chunkCache = new Map<string, TreeChunk[]>();
  const touched = new Set<string>();
  const toolCalls: ToolCallRecord[] = [];
  const usage = { inputTokens: 0, outputTokens: 0 };
  let vectorSearches = 0;

  const chunksOf = async (doc: TreeDoc): Promise<TreeChunk[]> => {
    let list = chunkCache.get(doc.id);
    if (!list) {
      list = await ctx.runQuery(internal.deepVfs.chunkList, { documentId: doc.id as Id<'documents'> });
      chunkCache.set(doc.id, list);
    }
    return list;
  };

  const readRange = async (doc: TreeDoc, start: number, end: number) => {
    const s = Math.max(1, start);
    const e = Math.min(doc.lineCount || end, end, s + MAX_CAT_LINES - 1);
    if (e < s) return `cat: ${doc.path} has ${doc.lineCount} lines; line ${s} is past the end.`;
    const lines: Array<{ line: number; text: string }> = await ctx.runQuery(internal.deepVfs.readLines, {
      documentId: doc.id as Id<'documents'>,
      start: s,
      end: e,
    });
    touched.add(doc.path);
    const body = lines.map((l) => `${l.line}| ${clip(l.text)}`).join('\n');
    return `[${doc.path}:${s}-${e}] (${doc.lineCount} lines in total)\n${body}`;
  };

  const tools: Record<string, (a: Record<string, unknown>) => Promise<{ text: string; summary: string }>> = {
    async ls(a) {
      const target = resolvePath(a.path ?? '/', docs);
      if (target.kind === 'root') {
        const rows: string[] = [];
        for (const d of docs) {
          rows.push(`d  ${d.path}/  ${d.lineCount} lines  ${formatBytes(d.sizeBytes)}  ${d.chunkCount} chunks${d.status === 'indexed' ? '' : `  (${d.status})`}`);
          if (a.recursive === true && rows.length < MAX_LS_ENTRIES) {
            const chunks = await chunksOf(d);
            for (const c of chunks) rows.push(`-    ${chunkFileName(c, chunks.length)}`);
          }
          if (rows.length >= MAX_LS_ENTRIES) break;
        }
        return { text: `/  (${docs.length} documents)\n${rows.join('\n')}`, summary: `${docs.length} documents` };
      }
      if (target.kind === 'doc' || target.kind === 'chunk') {
        const chunks = await chunksOf(target.doc);
        const rows = chunks.slice(0, MAX_LS_ENTRIES).map((c) => `-  ${chunkFileName(c, chunks.length)}  lines ${c.startLine}-${c.endLine}`);
        return {
          text: `/${target.doc.path}/  (${target.doc.lineCount} lines, ${chunks.length} chunks)\n${rows.join('\n')}`,
          summary: `${chunks.length} chunks in ${target.doc.path}`,
        };
      }
      return { text: `ls: ${target.path}: no such folder. Run ls / to see the documents.`, summary: 'not found' };
    },

    async cat(a) {
      const target = resolvePath(a.path, docs);
      if (target.kind === 'doc') {
        const start = num(a.startLine, 1);
        const end = num(a.endLine, start + DEFAULT_CAT_LINES - 1);
        return { text: await readRange(target.doc, start, end), summary: `${target.doc.path}:${start}-${end}` };
      }
      if (target.kind === 'chunk') {
        const start = Math.max(target.startLine, num(a.startLine, target.startLine));
        const end = Math.min(target.endLine, num(a.endLine, target.endLine));
        return { text: await readRange(target.doc, start, end), summary: `${target.doc.path}:${start}-${end}` };
      }
      if (target.kind === 'root') return { text: 'cat: / is a folder. Use ls /.', summary: 'folder' };
      return { text: `cat: ${target.path}: no such file. Run ls / to see the documents.`, summary: 'not found' };
    },

    async head(a) {
      const target = resolvePath(a.path, docs);
      const n = Math.max(1, Math.min(num(a.lines, 20), MAX_CAT_LINES));
      if (target.kind === 'doc') return { text: await readRange(target.doc, 1, n), summary: `${target.doc.path}:1-${n}` };
      if (target.kind === 'chunk') {
        const end = Math.min(target.endLine, target.startLine + n - 1);
        return { text: await readRange(target.doc, target.startLine, end), summary: `${target.doc.path}:${target.startLine}-${end}` };
      }
      return { text: `head: ${String(a.path ?? '')}: no such file.`, summary: 'not found' };
    },

    async wc(a) {
      const target = resolvePath(a.path ?? '/', docs);
      if (target.kind === 'root') {
        const lines = docs.reduce((s, d) => s + d.lineCount, 0);
        const bytes = docs.reduce((s, d) => s + d.sizeBytes, 0);
        return { text: `${docs.length} documents, ${lines} lines, ${formatBytes(bytes)}`, summary: `${docs.length} documents` };
      }
      if (target.kind === 'doc' || target.kind === 'chunk') {
        const d = target.doc;
        return { text: `${d.path}: ${d.lineCount} lines, ${formatBytes(d.sizeBytes)}, ${d.chunkCount} chunks`, summary: d.path };
      }
      return { text: `wc: ${target.path}: no such file.`, summary: 'not found' };
    },

    async grep(a) {
      const pattern = typeof a.pattern === 'string' ? a.pattern : '';
      const isRegex = a.regex === true;
      const matcher = buildMatcher(pattern, isRegex, a.ignoreCase !== false);
      if (typeof matcher === 'string') return { text: matcher, summary: 'invalid pattern' };

      const scope = a.path === undefined ? { kind: 'root' as const } : resolvePath(a.path, docs);
      if (scope.kind === 'missing') return { text: `grep: ${scope.path}: no such file.`, summary: 'not found' };
      const inScope = scope.kind === 'root' ? docs : [scope.doc];
      const ids = inScope.map((d) => d.id as Id<'documents'>);
      const byId = new Map(inScope.map((d) => [d.id, d]));

      // The full-text index narrows the chunks; exact matching then runs line by line.
      const terms = searchTerms(pattern, isRegex);
      let chunks: Array<{ documentId: string; chunkIndex: number; startLine: number; endLine: number; text: string }> = terms.length
        ? await ctx.runQuery(internal.deepVfs.searchText, { documentIds: ids, text: terms.join(' '), perDocument: 6 })
        : [];
      if (chunks.length === 0) chunks = await ctx.runQuery(internal.deepVfs.scanChunks, { documentIds: ids });

      const seen = new Set<string>();
      const hits: string[] = [];
      const files = new Set<string>();
      for (const c of chunks) {
        const doc = byId.get(c.documentId);
        if (!doc) continue;
        const lines = c.text.split('\n');
        for (let i = 0; i < lines.length && hits.length < MAX_GREP_RESULTS; i++) {
          const n = c.startLine + i;
          const key = `${doc.id}:${n}`;
          if (seen.has(key) || !matcher.test(lines[i])) continue;
          seen.add(key);
          files.add(doc.path);
          hits.push(`${doc.path}:${n}  ${clip(lines[i].trim())}`);
        }
      }
      files.forEach((f) => touched.add(f));
      const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
      const head = hits.length
        ? `${plural(hits.length, 'matching line')} in ${plural(files.size, 'document')}`
        : `no lines match "${pattern}"`;
      return { text: [head, ...hits].join('\n'), summary: head };
    },

    async search(a) {
      const query = typeof a.query === 'string' ? a.query.slice(0, 300) : '';
      if (!query) return { text: 'search: query is required.', summary: 'no query' };
      vectorSearches++;
      const hits = await args.vectorSearch(query, Math.max(1, Math.min(num(a.topK, 5), 8)));
      hits.forEach((h) => touched.add(h.fileName));
      const text = hits.length
        ? hits
            .map((h) => {
              const body = h.text
                .split('\n')
                .map((t, i) => `${h.startLine + i}| ${clip(t)}`)
                .join('\n');
              return `[${h.fileName}:${h.startLine}-${h.endLine}] score ${h.score}\n${body}`;
            })
            .join('\n\n')
        : 'no passages found';
      return { text, summary: `${hits.length} passages` };
    },
  };

  const messages: ToolChatMessage[] = [
    { role: 'system', content: GUIDE },
    { role: 'user', content: args.prompt },
  ];

  for (let round = 0; ; round++) {
    const mustAnswer = round >= MAX_ROUNDS || deadline - Date.now() < ANSWER_RESERVE_MS;
    const reply = await chatWithTools(messages, DEEP_TOOLS, { allowTools: !mustAnswer, deadline });
    usage.inputTokens += reply.usage.inputTokens;
    usage.outputTokens += reply.usage.outputTokens;

    if (reply.toolCalls.length === 0 || mustAnswer) {
      if (!reply.content) throw new Error('Deep search ended without an answer.');
      return { answer: reply.content, toolCalls, usage, touchedFiles: [...touched], vectorSearches };
    }

    const calls = reply.toolCalls.slice(0, MAX_CALLS_PER_ROUND);
    messages.push({ role: 'assistant', content: reply.content, tool_calls: calls });
    for (const call of calls) {
      const started = Date.now();
      const name = call.function?.name ?? '';
      const input = parseArgs(call.function?.arguments ?? '');
      const run = tools[name];
      let out: { text: string; summary: string };
      try {
        out = run ? await run(input) : { text: `Unknown command "${name}".`, summary: 'unknown command' };
      } catch (err) {
        out = { text: `${name}: failed (${err instanceof Error ? err.message : 'error'}).`, summary: 'failed' };
      }
      toolCalls.push({ tool: name, input: describeInput(name, input), summary: out.summary, ms: Date.now() - started });
      messages.push({ role: 'tool', tool_call_id: call.id, content: capOutput(out.text, MAX_TOOL_OUTPUT) });
    }
  }
}
