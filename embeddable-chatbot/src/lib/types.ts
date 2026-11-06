export interface Workspace {
  id: string;
  name: string;
  apiKey: string;
  description: string;
  systemPrompt: string;
  documentCount: number;
  totalQueries: number;
  verificationRate: number; // 0 - 100%
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  citations?: Array<{
    file: string;
    startLine: number;
    endLine: number;
    verified: boolean;
  }>;
  verified?: boolean;
  timestamp: string;
  toolInvocations?: Array<{
    tool: string;
    args: any;
    resultSummary: string;
  }>;
}

export interface QueryLog {
  id: string;
  workspaceId: string;
  query: string;
  answerSnippet: string;
  latencyMs: number;
  verified: boolean;
  timestamp: string;
  citationsCount: number;
}

