import { inngest } from './client';
import { getHackathonById, refundHackathonRun } from '@/lib/hackathons';
import { removeClone } from '@/lib/open-innovation/repo';
import { normaliseConfig, type CodeAnalysis, type DemoAnalysis, type FactCheck, type JudgeVerdict, type LiveAnalysis } from '@/lib/open-innovation/types';
import { getStepOutput, getSteps, getSubmission, logEvent, reporter, setSubmission } from '@/lib/open-innovation/store';
import { summarizeSubmissionUsage } from '@/lib/open-innovation/usage';
import {
  runCodeAgent,
  runDemoAgent,
  runDossierAgent,
  runFactCheckAgent,
  runJudgeAgent,
  runLiveAgent,
  weightedScore,
} from '@/lib/open-innovation/agents';

/**
 * Open-innovation pipeline for one submission.
 *
 *   code ─┐
 *   demo ─┼─ factcheck ─┐
 *   live ─┘             ├─ judges (in parallel) ─ dossier (fact file + marking explanation) ─ finalize
 *   (code, demo, live) ─┘
 *
 * `live` visits the live link once, if there is one; its claims are fact-checked like the demo's.
 *
 * Steps that don't depend on each other run in parallel. Each agent writes its
 * own progress, log and output to the database, which the project page
 * streams. Agents never throw for model or repo failures: they record the
 * failure on their step and the pipeline carries on with what it has.
 */
export const openInnovationPipeline = inngest.createFunction(
  {
    id: 'open-innovation-pipeline',
    name: 'Open innovation: judge a submission',
    triggers: [{ event: 'open-innovation/submission.created' }],
    concurrency: [
      { limit: Math.max(1, Number(process.env.OI_CONCURRENCY) || 2) },
      { key: 'event.data.submissionId', limit: 1 },
    ],
    retries: 1,
  },
  async ({ event, step }: { event: { data: { submissionId: string } }; step: any }) => {
    const { submissionId } = event.data;
    try {
      return await runPipeline(submissionId, step);
    } catch (err) {
      // A crash outside the agents (database, queue) must not leave the project "reviewing" forever or cost a credit
      const reason = (err as Error)?.message || String(err);
      await step.run('mark-failed', () => failSubmission(submissionId, `The review stopped unexpectedly: ${reason}`));
      return { submissionId, failed: true, reason };
    }
  },
);

/**
 * Mark a submission failed, tell the log why, hand the review credit back (a review that
 * produced no score is not billed) and drop the clone. Safe to call twice.
 */
async function failSubmission(submissionId: string, reason: string) {
  const sub = await getSubmission(submissionId);
  if (!sub) return;
  if (sub.status === 'queued' || sub.status === 'running') {
    await setSubmission(submissionId, { status: 'failed' });
    await logEvent(submissionId, 'code', reason, 'error');
    await refundHackathonRun(sub.hackathonId);
  }
  await removeClone(submissionId).catch(() => {});
}

async function runPipeline(submissionId: string, step: any) {

    // The judge panel is fixed when the run starts, so later config edits
    // never change a run halfway through.
    const ctx = await step.run('load', async () => {
      const sub = await getSubmission(submissionId);
      if (!sub) throw new Error(`Submission ${submissionId} not found`);
      const hackathon = await getHackathonById(sub.hackathonId);
      const config = normaliseConfig(hackathon?.config ?? null);
      await setSubmission(submissionId, { status: 'running' });
      return {
        sub,
        judges: config.judges,
        factCheckLimits: hackathon
          ? { maxClaims: hackathon.quota.maxFactCheckClaims, maxPass2: hackathon.quota.maxFactCheckPass2 }
          : undefined,
      };
    });
    const { sub, judges, factCheckLimits } = ctx as {
      sub: NonNullable<Awaited<ReturnType<typeof getSubmission>>>;
      judges: ReturnType<typeof normaliseConfig>['judges'];
      factCheckLimits?: { maxClaims: number; maxPass2: number };
    };

    const [codeOk, demoOk] = (await Promise.all([
      step.run('code', async () => !!(await runCodeAgent(sub, reporter(submissionId, 'code')))),
      step.run('demo', async () => !!(await runDemoAgent(sub, reporter(submissionId, 'demo')))),
      step.run('live', async () => !!(await runLiveAgent(sub, reporter(submissionId, 'live')))),
    ])) as [boolean, boolean, boolean];

    await step.run('factcheck', async () => {
      const demo = demoOk ? await getStepOutput<DemoAnalysis>(submissionId, 'demo') : null;
      const live = await getStepOutput<LiveAnalysis>(submissionId, 'live');
      return !!(await runFactCheckAgent(sub, reporter(submissionId, 'factcheck'), demo, codeOk, live, factCheckLimits));
    });

    const scores = (await Promise.all(
      judges.map((persona) =>
        step.run(`judge-${persona.id}`, async () => {
          const evidence = {
            team: sub.teamName,
            pitch: sub.pitch,
            repoUrl: sub.repoUrl,
            code: await getStepOutput<CodeAnalysis>(submissionId, 'code'),
            demo: await getStepOutput<DemoAnalysis>(submissionId, 'demo'),
            factCheck: await getStepOutput<FactCheck>(submissionId, 'factcheck'),
            live: sub.liveUrl ? await getStepOutput<LiveAnalysis>(submissionId, 'live') : undefined,
          };
          const verdict = await runJudgeAgent(persona, evidence, reporter(submissionId, `judge:${persona.id}`));
          return { persona: persona.id, score: verdict.score };
        }),
      ),
    )) as Pick<JudgeVerdict, 'persona' | 'score'>[];

    // The fact file and marking explanation. A failure here is recorded on
    // its step and never blocks the score.
    await step.run('dossier', async () => {
      const evidence = {
        team: sub.teamName,
        pitch: sub.pitch,
        repoUrl: sub.repoUrl,
        code: await getStepOutput<CodeAnalysis>(submissionId, 'code'),
        demo: await getStepOutput<DemoAnalysis>(submissionId, 'demo'),
        factCheck: await getStepOutput<FactCheck>(submissionId, 'factcheck'),
            live: sub.liveUrl ? await getStepOutput<LiveAnalysis>(submissionId, 'live') : undefined,
      };
      const verdicts = (
        await Promise.all(judges.map((j) => getStepOutput<JudgeVerdict>(submissionId, `judge:${j.id}`)))
      ).filter((v): v is JudgeVerdict => !!v);
      return !!(await runDossierAgent(sub, evidence, judges, verdicts, reporter(submissionId, 'dossier')));
    });

    return step.run('finalize', async () => {
      const verdicts = scores.map((s) => ({ ...s, criteria: [], summary: '', strengths: [], concerns: [] }));
      const score = weightedScore(judges, verdicts);
      const judgeScores = Object.fromEntries(scores.map((s) => [s.persona, s.score]));
      const allSteps = await getSteps(submissionId);
      const aiUsage = summarizeSubmissionUsage(allSteps);
      await setSubmission(submissionId, { status: score == null ? 'failed' : 'judged', score, judgeScores, aiUsage });
      // No score means the review produced nothing to bill for
      if (score == null) await refundHackathonRun(sub.hackathonId);
      await removeClone(submissionId).catch(() => {});
      return { submissionId, score, judgeScores, aiUsage };
    });
}
