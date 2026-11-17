import { Inngest } from 'inngest';

export interface SubmissionCreatedEvent {
  name: 'open-innovation/submission.created';
  data: { submissionId: string };
}

export interface MatchCreatedEvent {
  name: 'open-innovation/match.created';
  data: { matchId: string };
}

export type ReviewerEvents = {
  'open-innovation/submission.created': SubmissionCreatedEvent;
  'open-innovation/match.created': MatchCreatedEvent;
};

// In development, isDev is enabled automatically or via INNGEST_DEV=1
export const inngest = new Inngest({
  id: 'kiroween-hackathon-reviewer',
  name: 'Kiroween Reviewer Engine',
  isDev: process.env.NODE_ENV !== 'production' || process.env.INNGEST_DEV === '1',
});
