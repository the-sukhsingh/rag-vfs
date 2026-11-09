/**
 * Shared Settings Types & Defaults
 * Safe for both Client and Server Components
 */

export interface RubricWeightConfig {
  id: string;
  name: string;
  maxPoints: number;
  description: string;
}

export interface AppSettings {
  githubToken: string;
  groqApiKey: string;
  groqModel: string;
  concurrencyRateLimit: number;
  maxFilesToMount: number;
  verificationStrictness: 'strict' | 'standard' | 'lenient';
  webhookUrl: string;
  notifyOnCompletion: boolean;
  rubricWeights: RubricWeightConfig[];
  updatedAt: string;
}

export const DEFAULT_RUBRIC_WEIGHTS: RubricWeightConfig[] = [
  { id: 'auth', name: 'Authentication Implementation', maxPoints: 10, description: 'Dual JWT, refresh rotation, secure cookies' },
  { id: 'routes', name: 'Protected Route Handling', maxPoints: 10, description: 'Route guards, Bearer validation, user context' },
  { id: 'logic', name: 'Booking / Domain Logic', maxPoints: 10, description: 'Atomic locks, duplicate seat prevention, transactions' },
  { id: 'structure', name: 'Code Structure & Readability', maxPoints: 10, description: 'TypeScript strict mode, multi-layer architecture' },
  { id: 'starter', name: 'Integration with Starter', maxPoints: 10, description: 'Preserving legacy endpoint contracts without breaking rewrite' },
  { id: 'frontend', name: 'Frontend Integration (Bonus)', maxPoints: 10, description: 'Cinema seat grid SPA, silent refresh, error toasts' },
];

export const GROQ_MODELS = [
  { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B Versatile (Recommended · Deepest Code Analysis)' },
  { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant (Blazing Fast · ~800 tokens/sec)' },
  { id: 'llama3-70b-8192', name: 'Llama 3 70B (8k Context)' },
  { id: 'llama3-8b-8192', name: 'Llama 3 8B (8k Context)' },
  { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B (32k Context Window)' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  githubToken: '',
  groqApiKey: '',
  groqModel: 'llama-3.3-70b-versatile',
  concurrencyRateLimit: 1,
  maxFilesToMount: 60,
  verificationStrictness: 'strict',
  webhookUrl: '',
  notifyOnCompletion: false,
  rubricWeights: DEFAULT_RUBRIC_WEIGHTS,
  updatedAt: new Date().toISOString(),
};

