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
  timestamp: string;
  tool: 'vfs_ls' | 'vfs_grep' | 'vfs_cat' | 'rag_search' | 'verification_harness';
  params: Record<string, any>;
  resultSummary: string;
  status: 'success' | 'warn' | 'error' | 'failure';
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
}

