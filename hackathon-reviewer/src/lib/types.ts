export interface RubricCriterion {
  id: string;
  name: string;
  maxPoints: number;
  awardedPoints: number;
  description: string;
  findings: string;
  citations: Array<{
    file: string;
    startLine: number;
    endLine: number;
    snippet: string;
    verified: boolean;
  }>;
}

export interface ToolCallLog {
  id?: string;
  stepNumber?: number;
  timestamp: string;
  phase?: string;
  tool: string;
  params: Record<string, any>;
  resultSummary: string;
  rawOutput?: string;
  durationMs?: number;
  thought?: string;
  status: 'success' | 'warn' | 'error' | 'failure';
}

export interface AgentThoughtStep {
  stepNumber: number;
  phase: string;
  timestamp: string;
  thought: string;
  actionTaken: string;
  filesInspected: string[];
  toolCalls: string[];
  observation: string;
  verdictContribution?: string;
}

export interface InspectedFileEntry {
  path: string;
  lines: number;
  sizeBytes: number;
  readCount: number;
  toolsUsed: string[];
  firstAccessed: string;
  lastAccessed: string;
  status: 'clean' | 'has_citations' | 'flagged';
  excerptSnippet?: string;
}

export interface ProjectEvaluation {
  id: string;
  name: string;
  repoUrl: string;
  author: string;
  description: string;
  totalScore: number; // 0 - 100
  verificationRate: number; // 0 - 100%
  status: 'verified' | 'flagged' | 'evaluating';
  rank?: number;
  evaluatedAt: string;
  rubrics: RubricCriterion[];
  toolCalls: ToolCallLog[];
  executiveSummary?: string;
  hackathonId?: string;
  thinkingTrace?: AgentThoughtStep[];
  filesManifest?: InspectedFileEntry[];
}
