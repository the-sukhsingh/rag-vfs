# Review pipeline on Inngest

Every hackathon is open innovation. A participant submits once (GitHub repo, public YouTube demo, pitch) and one Inngest function, `open-innovation-pipeline` in `src/inngest/open-innovation.ts`, reviews it.

## Event

`open-innovation/submission.created` with `{ submissionId }`. Sent when a participant submits or resubmits, and when an organizer re-runs a review.

## Steps

```
code ─┐
      ├─ factcheck ─ judges (one step per persona, in parallel) ─ finalize
demo ─┘
```

| Step | What it does | Code |
| --- | --- | --- |
| `load` | Reads the submission and fixes the judge panel for this run | `src/inngest/open-innovation.ts` |
| `code` | Shallow clone (hooks, templates and LFS off, never executed), line-numbered pack, Gemini analysis, every cited range checked against the clone | `src/lib/open-innovation/agents.ts`, `repo.ts` |
| `demo` | Gemini watches the public YouTube URL and lists screens and checkable claims | `agents.ts` |
| `factcheck` | Claims from the demo, README and pitch checked against the code; claims citing lines that do not exist are downgraded | `agents.ts` |
| `judge-<persona>` | Each persona scores the same evidence on its own criteria, blind to the others. Bad JSON gets one repair, otherwise no score. No code analysis means no score | `agents.ts` |
| `finalize` | Weighted mean of the judges that scored, renormalised | `agents.ts` (`weightedScore`) |

Each agent writes its progress, log lines and output to `pipeline_steps` and `step_events`. The project page streams them from `GET /api/submissions/[id]/stream` (server-sent events). A failed step is recorded on the step, never faked; later steps continue with what they have.

All model calls go to Gemini (`src/lib/open-innovation/llm.ts`), configured by `GEMINI_API_KEY` and `GEMINI_MODEL`.

## Local development

```bash
npm run dev                                                   # http://localhost:3001
npx inngest-cli@latest dev -u http://localhost:3001/api/inngest
```

Without the Inngest dev server, submissions are saved but their review does not start.
