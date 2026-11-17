import { inngest } from './client';
import { BATTLE_ROUNDS, playTurn, seqOf, setBattle } from '@/lib/open-innovation/battle';

/**
 * The AI debate for one match: the moderator opens, then for each round asks
 * a question that both advocates answer in turn, then closes. Every turn is
 * its own step, so it shows up for the audience the moment it is written and
 * a retry never repeats a turn that is already saved.
 */
export const openInnovationBattle = inngest.createFunction(
  {
    id: 'open-innovation-battle',
    name: 'Open innovation: debate a match',
    triggers: [{ event: 'open-innovation/match.created' }],
    concurrency: { limit: 2 },
    retries: 1,
  },
  async ({ event, step }: { event: { data: { matchId: string } }; step: any }) => {
    const { matchId } = event.data;
    await step.run('start', () => setBattle(matchId, 'running'));

    try {
      await step.run('intro', () => playTurn(matchId, seqOf.intro));
      for (let round = 1; round <= BATTLE_ROUNDS; round++) {
        await step.run(`question-${round}`, () => playTurn(matchId, seqOf.question(round)));
        await step.run(`answer-a-${round}`, () => playTurn(matchId, seqOf.answerA(round)));
        await step.run(`answer-b-${round}`, () => playTurn(matchId, seqOf.answerB(round)));
      }
      await step.run('closing', () => playTurn(matchId, seqOf.closing));
      await step.run('done', () => setBattle(matchId, 'done'));
      return { matchId, status: 'done' };
    } catch (err) {
      // Say what went wrong instead of leaving the audience on a spinner
      const message = (err as Error)?.message || String(err);
      await step.run('failed', () => setBattle(matchId, 'failed', message));
      return { matchId, status: 'failed', error: message };
    }
  },
);
