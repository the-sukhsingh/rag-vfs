import { Inngest } from 'inngest';

// Typed Inngest Event Schemas
export interface RepoSubmittedEvent {
  name: 'evaluation/repo.submitted';
  data: {
    repoUrl: string;
    owner?: string;
    repo?: string;
    githubToken?: string;
    queueId?: string;
    requestedBy?: string;
  };
}

export interface BatchSubmittedEvent {
  name: 'evaluation/batch.submitted';
  data: {
    urls?: string[];
    repoUrls?: string[];
    githubToken?: string;
    requestedBy?: string;
    submittedBy?: string;
    batchId?: string;
  };
}

export interface WebhookDispatchEvent {
  name: 'evaluation/webhook.dispatch';
  data: {
    evaluationId: string;
    repoName: string;
    repoUrl: string;
    author: string;
    totalScore: number;
    status: string;
    verificationRate: number;
    webhookUrl: string;
  };
}

export interface OpenInnovationSubmittedEvent {
  name: 'open-innovation/submission.created';
  data: { submissionId: string };
}

export type ReviewerEvents = {
  'open-innovation/submission.created': OpenInnovationSubmittedEvent;
  'evaluation/repo.submitted': RepoSubmittedEvent;
  'evaluation/batch.submitted': BatchSubmittedEvent;
  'evaluation/webhook.dispatch': WebhookDispatchEvent;
};

// Initialize Inngest Client
// In development, isDev is enabled automatically or via INNGEST_DEV=1
export const inngest = new Inngest({
  id: 'kiroween-hackathon-reviewer',
  name: 'Kiroween Reviewer Engine',
  isDev: process.env.NODE_ENV !== 'production' || process.env.INNGEST_DEV === '1',
});
