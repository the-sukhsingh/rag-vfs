import { inngest } from './client';
import { generateCard, setCard } from '@/lib/open-innovation/comparison';

/**
 * The comparison card for one match: a single model call, saved as soon as it is
 * written so the audience sees it without waiting for a refresh.
 */
export const openInnovationComparison = inngest.createFunction(
  {
    id: 'open-innovation-comparison',
    name: 'Open innovation: compare a match',
    triggers: [{ event: 'open-innovation/match.started' }],
    concurrency: { limit: Math.max(1, Number(process.env.OI_CONCURRENCY) || 2) },
    retries: 1,
  },
  async ({ event, step }: { event: { data: { matchId: string } }; step: any }) => {
    const { matchId } = event.data;
    try {
      await step.run('write-card', () => generateCard(matchId));
      await step.run('done', () => setCard(matchId, 'done'));
      return { matchId, status: 'done' };
    } catch (err) {
      // Say what went wrong instead of leaving the audience on a spinner
      const message = (err as Error)?.message || String(err);
      await step.run('failed', () => setCard(matchId, 'failed', message));
      return { matchId, status: 'failed', error: message };
    }
  },
);
