export interface Citation {
  file: string;
  startLine: number;
  endLine: number;
  verified: boolean;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

/** A message as the widget stores and reports it. */
export interface DocketMessage extends ChatTurn {
  id: string;
  createdAt: number;
  verified?: boolean;
  score?: number;
  citations?: Citation[];
  /** Set on a failed reply; `content` then holds the error text. */
  error?: { code: string; message: string; retryAfterSeconds?: number };
}

/** Branding the dashboard sets for the bot behind a publishable key. */
export interface BotConfig {
  botName: string;
  welcomeMessage: string;
  accentColor: string;
  position: 'bottom-right' | 'bottom-left';
  quickPrompts: string[];
}

export interface ChatResult {
  reply: string;
  verified: boolean;
  score: number;
  citations: Citation[];
  latencyMs: number;
  blockedByGuardrail: boolean;
  remainingBalanceUSD?: number;
}

export type StreamEvent =
  | { type: 'meta'; verified: boolean; score: number; blockedByGuardrail: boolean }
  | { type: 'delta'; text: string }
  | ({ type: 'done' } & ChatResult);

/** A string, or a function the SDK calls (and awaits) whenever it needs a fresh token. */
export type TokenSource = string | null | undefined | (() => string | null | undefined | Promise<string | null | undefined>);
