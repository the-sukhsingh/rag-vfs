/**
 * Server-sent events for chat replies.
 *
 * Replies are verified before a single word is sent: an answer that fails the citation check is
 * replaced by the group's fallback message, so streaming the model's raw tokens would show text
 * that may then be taken back. The verified reply is streamed in small word-aligned chunks
 * instead, paced so the whole reply takes at most STREAM_BUDGET_MS. Long replies get bigger
 * chunks rather than a longer wait.
 *
 * Events, in order:
 *   meta   { verified, score, blockedByGuardrail }
 *   delta  { text }            (many; concatenated they equal `done.reply`)
 *   done   { reply, verified, score, citations, latencyMs, remainingBalanceUSD, blockedByGuardrail }
 */

import type { ChatbotResponse } from './query-pipeline';

const STREAM_BUDGET_MS = 700;
const TICK_MS = 16;
const MIN_CHUNK_CHARS = 6;

/** Splits text into chunks that end on whitespace, about `size` characters each. */
export function chunkText(text: string, size: number): string[] {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    let end = Math.min(text.length, i + size);
    if (end < text.length) {
      const space = text.slice(end).search(/\s/);
      end = space === -1 ? text.length : end + space + 1;
    }
    chunks.push(text.slice(i, end));
    i = end;
  }
  return chunks;
}

function frame(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function streamReply(
  result: ChatbotResponse,
  options: { headers: Record<string, string>; signal?: AbortSignal; paced?: boolean }
): Response {
  const encoder = new TextEncoder();
  const paced = options.paced !== false;
  const ticks = Math.max(1, Math.floor(STREAM_BUDGET_MS / TICK_MS));
  const size = paced ? Math.max(MIN_CHUNK_CHARS, Math.ceil(result.reply.length / ticks)) : result.reply.length || 1;
  const chunks = chunkText(result.reply, size);

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) => controller.enqueue(encoder.encode(frame(event, data)));
      try {
        send('meta', {
          verified: result.verified,
          score: result.score,
          blockedByGuardrail: !!result.blockedByGuardrail,
        });
        for (let i = 0; i < chunks.length; i++) {
          if (options.signal?.aborted) return controller.close();
          send('delta', { text: chunks[i] });
          if (paced && i < chunks.length - 1) await sleep(TICK_MS);
        }
        send('done', {
          reply: result.reply,
          verified: result.verified,
          score: result.score,
          citations: result.citations,
          latencyMs: result.latencyMs,
          remainingBalanceUSD: result.remainingBalanceUSD,
          blockedByGuardrail: !!result.blockedByGuardrail,
        });
        controller.close();
      } catch (err) {
        try {
          send('error', { code: 'STREAM_FAILED', error: err instanceof Error ? err.message : 'Stream failed.' });
          controller.close();
        } catch {
          // The client already went away.
        }
      }
    },
  });

  return new Response(body, {
    status: 200,
    headers: {
      ...options.headers,
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-Accel-Buffering': 'no',
      Connection: 'keep-alive',
    },
  });
}
