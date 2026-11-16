import type { HackathonMode, OpenInnovationConfig } from './open-innovation/types';

export interface Hackathon {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: 'active' | 'upcoming' | 'completed';
  startDate: string;
  totalPoints: number;
  contendersCount?: number;
  /** Defaults to 'single-problem' */
  mode?: HackathonMode;
  /** Present for open-innovation hackathons */
  config?: OpenInnovationConfig;
}

export const DEFAULT_HACKATHONS: Hackathon[] = [
  {
    id: 'kiroween-grand-final',
    name: 'Kiroween Grand Final 2026',
    slug: 'kiroween-grand-final',
    description: 'Annual benchmark hackathon evaluating AST proofs, concurrency locks, and VFS hygiene.',
    status: 'active',
    startDate: '2026-10-15',
    totalPoints: 60,
  },
  {
    id: 'ai-agents-challenge',
    name: 'Autonomous AI Agents Sprint',
    slug: 'ai-agents-challenge',
    description: 'Multi-agent reasoning workflows, LLM tool execution review, and deterministic trace verification.',
    status: 'active',
    startDate: '2026-11-01',
    totalPoints: 60,
  },
  {
    id: 'web3-high-throughput',
    name: 'Web3 & Distributed Systems',
    slug: 'web3-high-throughput',
    description: 'Smart contract verification, optimistic concurrency locks, and sub-second distributed state sync.',
    status: 'upcoming',
    startDate: '2026-11-20',
    totalPoints: 60,
  },
];

