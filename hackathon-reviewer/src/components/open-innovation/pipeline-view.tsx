'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, ExternalLink, Loader2, RotateCcw, X } from 'lucide-react';
import { Markdown } from '@/components/open-innovation/markdown';
import type {
  CheckedClaim,
  Citation,
  CodeAnalysis,
  DemoAnalysis,
  Dossier,
  FactCheck,
  JudgeVerdict,
  PipelineStep,
  StepEvent,
  Submission,
} from '@/lib/open-innovation/types';

interface Snapshot {
  submission: Submission;
  steps: PipelineStep[];
  events: StepEvent[];
  judges: { id: string; name: string; weight: number; criteria: string[] }[];
  hackathon: { id: string; name: string } | null;
  scoresHidden: boolean;
}

/* ---------- Live data ---------- */

function useSubmissionStream(id: string) {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let poll: ReturnType<typeof setInterval> | undefined;
    const es = new EventSource(`/api/submissions/${id}/stream`);

    es.addEventListener('snapshot', (e) => {
      if (!cancelled) setSnap(JSON.parse((e as MessageEvent).data));
    });
    es.addEventListener('state', (e) => {
      const d = JSON.parse((e as MessageEvent).data);
      if (!cancelled) setSnap((s) => (s ? { ...s, ...d } : s));
    });
    es.addEventListener('events', (e) => {
      const list = JSON.parse((e as MessageEvent).data) as StepEvent[];
      if (!cancelled) setSnap((s) => (s ? { ...s, events: [...s.events, ...list].slice(-600) } : s));
    });
    es.addEventListener('end', () => es.close());
    es.onerror = () => {
      es.close();
      // Fall back to polling the snapshot if the stream drops
      if (poll || cancelled) return;
      const load = async () => {
        const res = await fetch(`/api/submissions/${id}`);
        const data = await res.json();
        if (cancelled) return;
        if (!data.success) setError(data.error ?? 'Submission not found.');
        else setSnap(data);
        if (data.submission && (data.submission.status === 'judged' || data.submission.status === 'failed')) {
          clearInterval(poll);
        }
      };
      load();
      poll = setInterval(load, 2000);
    };
    return () => {
      cancelled = true;
      es.close();
      if (poll) clearInterval(poll);
    };
  }, [id, reload]);

  return { snap, error, restart: () => setReload((n) => n + 1) };
}

/* ---------- Small parts ---------- */

const STATUS_LABEL: Record<PipelineStep['status'], string> = {
  waiting: 'Waiting',
  running: 'Running',
  done: 'Done',
  failed: 'Failed',
};

function StatusPill({ status }: { status: PipelineStep['status'] }) {
  const tone =
    status === 'done'
      ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
      : status === 'failed'
        ? 'text-destructive bg-destructive/10'
        : status === 'running'
          ? 'text-[#1E66F5] dark:text-blue-400 bg-[#1E66F5]/10'
          : 'text-muted-foreground bg-muted/70';
  return (
    <span className={`inline-flex items-center gap-1 h-5 px-2 rounded-full text-[11px] font-medium ${tone}`}>
      {status === 'running' && <Loader2 className="size-3 animate-spin" aria-hidden />}
      {status === 'done' && <Check className="size-3" aria-hidden />}
      {status === 'failed' && <X className="size-3" aria-hidden />}
      {STATUS_LABEL[status]}
    </span>
  );
}

function ProgressBar({ value, status }: { value: number; status: PipelineStep['status'] }) {
  const v = status === 'done' ? 100 : Math.max(0, Math.min(100, value));
  const color = status === 'failed' ? 'bg-destructive/70' : status === 'done' ? 'bg-emerald-500' : 'bg-[#1E66F5]';
  return (
    <div className="h-1 rounded-full bg-muted overflow-hidden" aria-hidden>
      <div
        className={`h-full w-full origin-left rounded-full ${color} transition-transform duration-500 ease-out-emil`}
        style={{ transform: `scaleX(${v / 100})` }}
      />
    </div>
  );
}

function CitationChip({ c }: { c: Citation }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 h-5 rounded font-mono text-[11px] ${
        c.verified ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-destructive/10 text-destructive line-through'
      }`}
      title={c.verified ? 'These lines exist in the repository' : 'These lines do not exist in the repository'}
    >
      {c.file}:{c.startLine}
      {c.endLine !== c.startLine ? `–${c.endLine}` : ''}
    </span>
  );
}

const VERDICT_TONE: Record<CheckedClaim['verdict'], string> = {
  supported: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10',
  partial: 'text-amber-700 dark:text-amber-400 bg-amber-500/10',
  unsupported: 'text-destructive bg-destructive/10',
  unverified: 'text-muted-foreground bg-muted/70',
};

/* ---------- Step details ---------- */

function CodeDetails({ o }: { o: CodeAnalysis }) {
  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted-foreground leading-relaxed">{o.summary}</p>
      {o.stack.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {o.stack.map((s) => (
            <span key={s} className="px-2 h-6 inline-flex items-center rounded-md bg-muted/70 text-xs text-foreground">
              {s}
            </span>
          ))}
        </div>
      )}
      <ul className="space-y-2">
        {o.features.map((f) => (
          <li key={f.name} className="space-y-1">
            <div className="font-medium text-foreground">{f.name}</div>
            <div className="text-xs text-muted-foreground">{f.detail}</div>
            <div className="flex flex-wrap gap-1">{f.citations.map((c, i) => <CitationChip key={i} c={c} />)}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function youtubeId(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith('youtu.be')) return u.pathname.slice(1);
    return u.searchParams.get('v') ?? u.pathname.split('/')[2] ?? null;
  } catch {
    return null;
  }
}

function DemoDetails({ o }: { o: DemoAnalysis }) {
  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted-foreground leading-relaxed">{o.summary}</p>
      <ol className="space-y-1">
        {o.screens.map((s, i) => (
          <li key={i} className="flex gap-3 text-xs">
            <span className="font-mono text-muted-foreground w-11 shrink-0 tabular-nums">{s.timestamp ?? ''}</span>
            <span className="text-foreground">{s.description}</span>
          </li>
        ))}
      </ol>
      {o.presentationNotes && <p className="text-xs text-muted-foreground">{o.presentationNotes}</p>}
    </div>
  );
}

function FactDetails({ o }: { o: FactCheck }) {
  return (
    <ul className="divide-y divide-border/60 text-sm">
      {o.claims.map((c, i) => (
        <li key={i} className="py-2.5 first:pt-0 space-y-1">
          <div className="flex items-start gap-2">
            <span className={`shrink-0 h-5 px-2 inline-flex items-center rounded-full text-[11px] font-medium capitalize ${VERDICT_TONE[c.verdict]}`}>
              {c.verdict}
            </span>
            <span className="text-foreground">{c.claim}</span>
          </div>
          <div className="pl-1 text-xs text-muted-foreground">
            From the {c.source}
            {c.timestamp ? ` at ${c.timestamp}` : ''}. {c.reason}
            {c.downgraded && <span className="text-amber-700 dark:text-amber-400"> Downgraded: a cited line does not exist.</span>}
          </div>
          {c.citations.length > 0 && <div className="flex flex-wrap gap-1 pl-1">{c.citations.map((x, j) => <CitationChip key={j} c={x} />)}</div>}
        </li>
      ))}
    </ul>
  );
}

function JudgeDetails({ o }: { o: JudgeVerdict }) {
  if (o.error) return <p className="text-sm text-destructive">{o.error}</p>;
  return (
    <div className="space-y-3 text-sm">
      <ul className="space-y-1.5">
        {o.criteria.map((c) => (
          <li key={c.name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3">
            <span className="text-foreground">{c.name}</span>
            <span className="font-mono tabular-nums text-foreground">{c.score} / 10</span>
            <span className="col-span-2 text-xs text-muted-foreground">{c.note}</span>
          </li>
        ))}
      </ul>
      {o.summary && <p className="text-muted-foreground leading-relaxed">{o.summary}</p>}
      {(o.strengths.length > 0 || o.concerns.length > 0) && (
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <div>
            <div className="font-medium text-foreground mb-1">Strengths</div>
            <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">{o.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
          <div>
            <div className="font-medium text-foreground mb-1">Concerns</div>
            <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">{o.concerns.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        </div>
      )}
    </div>
  );
}

function DossierDetails({ o }: { o: Dossier }) {
  const sc = o.scoring;
  return (
    <div className="space-y-5 text-sm">
      <section className="space-y-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground">Project document</h4>
        <p className="text-xs text-muted-foreground">Every fact the debate AIs can draw on for this project. It contains no scores.</p>
        <div className="rounded-lg border border-border/60 bg-background/60 p-3 max-h-[28rem] overflow-y-auto">
          <Markdown text={o.document} />
        </div>
      </section>
      <section className="space-y-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-foreground">How it was judged</h4>
        {!sc ? (
          <p className="text-xs text-muted-foreground">The marking explanation is hidden while this project is in an open arena match.</p>
        ) : (
          <div className="space-y-3">
            <ul className="grid sm:grid-cols-2 gap-1.5 text-xs">
              {sc.judges.map((j) => (
                <li key={j.id} className="flex items-center justify-between gap-3 rounded-lg border border-border/60 px-3 py-1.5">
                  <span className="text-foreground">
                    {j.name} <span className="text-muted-foreground">weight {j.weight}</span>
                  </span>
                  <span className="font-mono tabular-nums text-foreground">{j.score ?? 'no score'}</span>
                </li>
              ))}
            </ul>
            {sc.deductions.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-foreground">Where marks were lost</div>
                <ul className="space-y-1.5 text-xs">
                  {sc.deductions.map((d, n) => (
                    <li key={n} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5">
                      <span className="text-foreground">
                        {d.judge.replace(/ judge$/i, '')}: {d.criterion}
                      </span>
                      <span className="font-mono tabular-nums text-muted-foreground">
                        {d.score} / 10, lost {d.lost}
                      </span>
                      <span className="col-span-2 text-muted-foreground">{d.reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="rounded-lg border border-border/60 bg-background/60 p-3">
              <Markdown text={sc.explanation} />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function details(step: PipelineStep) {
  const o = step.output as Record<string, unknown> | null;
  if (!o || o.hidden) return null;
  if (step.step === 'code') return <CodeDetails o={o as unknown as CodeAnalysis} />;
  if (step.step === 'demo') return <DemoDetails o={o as unknown as DemoAnalysis} />;
  if (step.step === 'factcheck') return <FactDetails o={o as unknown as FactCheck} />;
  if (step.step === 'dossier') return <DossierDetails o={o as unknown as Dossier} />;
  if (step.step.startsWith('judge:')) return <JudgeDetails o={o as unknown as JudgeVerdict} />;
  return null;
}

/* ---------- Step card ---------- */

function StepCard({
  title,
  subtitle,
  step,
  events,
  compact,
}: {
  title: string;
  subtitle: string;
  step?: PipelineStep;
  events: StepEvent[];
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const status = step?.status ?? 'waiting';
  const body = step ? details(step) : null;
  const recent = events.slice(compact ? -2 : -4);
  return (
    <article className="rounded-xl border border-border/70 bg-card/60 shadow-2xs p-4 space-y-3 min-w-0" aria-busy={status === 'running'}>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <StatusPill status={status} />
      </header>
      <ProgressBar value={step?.progress ?? 0} status={status} />
      {(step?.summary || step?.error) && (
        <p className={`text-xs ${step?.error ? 'text-destructive' : 'text-foreground'}`}>{step?.error ?? step?.summary}</p>
      )}
      {recent.length > 0 && status === 'running' && (
        <ul className="space-y-0.5 font-mono text-[11px] text-muted-foreground" aria-live="polite">
          {recent.map((e) => (
            <li key={e.id} className={`truncate ${e.level === 'warn' ? 'text-amber-700 dark:text-amber-400' : e.level === 'error' ? 'text-destructive' : ''}`}>
              {e.message}
            </li>
          ))}
        </ul>
      )}
      {body && (
        <div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="text-xs font-medium text-[#1E66F5] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1E66F5]/50 rounded-sm"
          >
            {open ? 'Hide details' : 'Show details'}
          </button>
          {open && <div className="pt-3 mt-3 border-t border-border/60">{body}</div>}
        </div>
      )}
    </article>
  );
}

function Joint({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center py-1" aria-hidden>
      <span className="w-px h-4 bg-border" />
      <span className="text-[11px] text-muted-foreground px-2">{label}</span>
      <span className="w-px h-4 bg-border" />
    </div>
  );
}

/* ---------- Page ---------- */

export function PipelineView({ id }: { id: string }) {
  const { snap, error, restart } = useSubmissionStream(id);
  const [rerunError, setRerunError] = useState<string | null>(null);
  const [rerunning, setRerunning] = useState(false);
  const [viewer, setViewer] = useState({ isOwner: false, canManage: false, canEdit: false });
  const finishedNow = snap?.submission.status === 'judged' || snap?.submission.status === 'failed';

  // Who is looking decides the actions shown; the server re-checks every action
  useEffect(() => {
    fetch(`/api/submissions/${id}`)
      .then((r) => r.json())
      .then((d) => d.viewer && setViewer(d.viewer))
      .catch(() => {});
  }, [id, finishedNow]);

  const byStep = useMemo(() => {
    const m = new Map<string, StepEvent[]>();
    for (const e of snap?.events ?? []) m.set(e.step, [...(m.get(e.step) ?? []), e]);
    return m;
  }, [snap?.events]);
  const step = (k: string) => snap?.steps.find((s) => s.step === k);

  if (error) {
    return (
      <div className="max-w-4xl mx-auto pt-36 pb-20 text-center space-y-3">
        <p className="text-sm font-medium text-foreground">{error}</p>
        <Link href="/leaderboard" className="text-sm text-[#1E66F5] hover:underline">Back to the leaderboard</Link>
      </div>
    );
  }
  if (!snap) {
    return (
      <div className="max-w-4xl mx-auto pt-36 pb-20 text-center text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin inline mr-2" aria-hidden />
        Loading the pipeline
      </div>
    );
  }

  const s = snap.submission;
  const finished = s.status === 'judged' || s.status === 'failed';

  const rerun = async () => {
    setRerunError(null);
    setRerunning(true);
    try {
      const res = await fetch(`/api/submissions/${id}/rerun`, { method: 'POST' });
      const data = await res.json();
      if (!data.success) setRerunError(data.error ?? 'Could not re-run.');
      else restart();
    } finally {
      setRerunning(false);
    }
  };

  const vid = youtubeId(s.demoUrl);

  return (
    <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-8">
      <Link href={`/hackathons/${s.hackathonId}`} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" aria-hidden />
        <span>{snap.hackathon?.name ?? 'Hackathon'}</span>
      </Link>

      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">{s.teamName}</h1>
          <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">{s.pitch}</p>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a href={s.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
              <span className="font-mono">{s.repoUrl.replace('https://github.com/', '')}</span>
              <ExternalLink className="size-3" aria-hidden />
            </a>
            <a href={s.demoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
              <span>Demo video</span>
              <ExternalLink className="size-3" aria-hidden />
            </a>
          </div>
        </div>
        <div className="sm:text-right shrink-0 space-y-1">
          <div className="text-xs text-muted-foreground">
            {snap.scoresHidden ? 'Score' : s.status === 'judged' ? 'Weighted judge score' : s.status === 'failed' ? 'Pipeline' : 'Pipeline running'}
          </div>
          {snap.scoresHidden ? (
            <div className="text-sm text-foreground max-w-[16rem]">Hidden while this project is in an open arena match.</div>
          ) : s.score != null ? (
            <div className="text-4xl font-extrabold tabular-nums text-foreground">
              {s.score}
              <span className="text-sm font-normal text-muted-foreground"> / 100</span>
            </div>
          ) : (
            <StatusPill status={s.status === 'failed' ? 'failed' : finished ? 'done' : 'running'} />
          )}
        </div>
      </header>

      {vid && (
        <div className="aspect-video w-full max-w-2xl rounded-xl overflow-hidden border border-border/70 bg-muted">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}`}
            title={`${s.teamName} demo video`}
            allow="accelerometer; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      <section aria-labelledby="pipeline-h" className="space-y-1">
        <div className="flex items-center justify-between gap-3 pb-3">
          <h2 id="pipeline-h" className="text-sm font-semibold text-foreground">Agent pipeline</h2>
          {finished && (viewer.canManage || viewer.canEdit) && (
            <div className="flex items-center gap-2">
              {viewer.canEdit && (
                <Link
                  href={`/hackathons/${s.hackathonId}/submit`}
                  className="inline-flex items-center h-8 px-3 rounded-lg border border-border/70 text-xs font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150"
                >
                  Edit and resubmit
                </Link>
              )}
              {viewer.canManage && (
                <button
                  type="button"
                  onClick={rerun}
                  disabled={rerunning}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border/70 text-xs font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150 disabled:opacity-50"
                >
                  <RotateCcw className="size-3.5" aria-hidden />
                  Re-run review
                </button>
              )}
            </div>
          )}
        </div>
        {rerunError && <p role="alert" className="text-xs text-destructive pb-2">{rerunError}</p>}

        <div className="grid md:grid-cols-2 gap-3">
          <StepCard title="Code" subtitle="Clone, pack and analyse the repository" step={step('code')} events={byStep.get('code') ?? []} />
          <StepCard title="Demo" subtitle="Gemini watches the YouTube demo" step={step('demo')} events={byStep.get('demo') ?? []} />
        </div>
        <Joint label="Fact-check waits for code and demo" />
        <StepCard
          title="Fact-check"
          subtitle="Every claim checked against the code, every cited line checked against the clone"
          step={step('factcheck')}
          events={byStep.get('factcheck') ?? []}
        />
        <Joint label="Judges wait for everything and score in parallel, blind to each other" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {snap.judges.map((j) => (
            <StepCard
              key={j.id}
              compact
              title={j.name.replace(/ judge$/i, '')}
              subtitle={`Judge, weight ${j.weight}`}
              step={step(`judge:${j.id}`)}
              events={byStep.get(`judge:${j.id}`) ?? []}
            />
          ))}
        </div>
        <Joint label="Then the project document is written and the marks are explained" />
        <StepCard
          title="Project document"
          subtitle="Every fact about the project for the debate, and how the marks were given"
          step={step('dossier')}
          events={byStep.get('dossier') ?? []}
        />
      </section>

      <section aria-labelledby="log-h" className="space-y-2">
        <h2 id="log-h" className="text-sm font-semibold text-foreground">Full log</h2>
        <div className="max-h-72 overflow-y-auto rounded-xl border border-border/70 bg-card/60 p-3 font-mono text-[11px] space-y-0.5">
          {snap.events.length === 0 && <p className="text-muted-foreground">Nothing yet. The pipeline starts once Inngest picks up the run.</p>}
          {snap.events.map((e) => (
            <div key={e.id} className={`grid grid-cols-[4rem_6.5rem_minmax(0,1fr)] gap-2 ${e.level === 'error' ? 'text-destructive' : e.level === 'warn' ? 'text-amber-700 dark:text-amber-400' : 'text-muted-foreground'}`}>
              <span className="tabular-nums">{new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}</span>
              <span className="truncate">{e.step.replace('judge:', 'judge ')}</span>
              <span className="text-foreground/90 break-words">{e.message}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
