'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { ArrowLeft, Check, ChevronDown, Copy, ExternalLink, Loader2, Pencil, RotateCcw, X } from 'lucide-react';
import { Markdown } from '@/components/open-innovation/markdown';
import { Morph } from '@/components/ui/morph';
import { JudgingBreakdown } from '@/components/open-innovation/judging-breakdown';
import type {
  CheckedClaim,
  Citation,
  CodeAnalysis,
  DemoAnalysis,
  Dossier,
  FactCheck,
  JudgeVerdict,
  LiveAnalysis,
  PipelineStep,
  StepAiUsage,
  StepEvent,
  Submission,
  SubmissionAiUsage,
} from '@/lib/open-innovation/types';

interface Snapshot {
  submission: Submission;
  steps: PipelineStep[];
  events: StepEvent[];
  judges: { id: string; name: string; weight: number; criteria: string[] }[];
  hackathon: { id: string; name: string } | null;
  scoresHidden: boolean;
}

const EASE = '[transition-timing-function:cubic-bezier(0.23,1,0.32,1)]';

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

function CitationChip({ c }: { c: Citation }) {
  return (
    <span
      className={`inline-flex items-center px-1.5 h-5 rounded-md font-mono text-[11px] ${
        c.verified ? 'bg-muted text-foreground/80' : 'bg-destructive/10 text-destructive line-through'
      }`}
      title={c.verified ? 'These lines exist in the repository' : 'These lines do not exist in the repository'}
    >
      {c.file}:{c.startLine}
      {c.endLine !== c.startLine ? `–${c.endLine}` : ''}
    </span>
  );
}

const VERDICT: Record<CheckedClaim['verdict'], { label: string; tone: string }> = {
  supported: { label: 'Supported', tone: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10' },
  partial: { label: 'Partly', tone: 'text-amber-700 dark:text-amber-400 bg-amber-500/10' },
  unsupported: { label: 'Not in the code', tone: 'text-destructive bg-destructive/10' },
  unverified: { label: 'Unverified', tone: 'text-muted-foreground bg-muted' },
};

const SOURCE: Record<CheckedClaim['source'], string> = { demo: 'demo', readme: 'README', pitch: 'pitch', live: 'live site' };

function youtubeId(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith('youtu.be')) return u.pathname.slice(1);
    return u.searchParams.get('v') ?? u.pathname.split('/')[2] ?? null;
  } catch {
    return null;
  }
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">{children}</div>;
}

/** A step that failed or has not produced anything yet, said plainly */
function StepNotice({ step, what }: { step?: PipelineStep; what: string }) {
  if (step?.status === 'failed') {
    return (
      <Empty>
        <span className="block font-medium text-foreground">The {what} did not finish</span>
        {step.error && <span className="block mt-1 text-xs">{step.error}</span>}
      </Empty>
    );
  }
  return <Empty>{step?.status === 'running' ? `The ${what} is in progress.` : `The ${what} has not started yet.`}</Empty>;
}

/* ---------- Evidence ---------- */

function CodeEvidence({ o }: { o: CodeAnalysis }) {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground leading-relaxed">{o.summary}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {o.stack.map((s) => (
            <span key={s} className="px-2 h-6 inline-flex items-center rounded-md bg-muted text-xs text-foreground">
              {s}
            </span>
          ))}
          <span className="ml-auto text-xs text-muted-foreground tabular-nums">
            {o.stats.files} files · {o.stats.lines.toLocaleString('en-US')} lines · {o.citationsValid} of {o.citationsChecked} citations exist
          </span>
        </div>
      </div>
      <ul className="rounded-xl border border-border/70 bg-card divide-y divide-border/60">
        {o.features.map((f) => (
          <li key={f.name} className="px-4 py-3 space-y-1.5">
            <div className="text-sm font-medium text-foreground">{f.name}</div>
            <p className="text-xs text-muted-foreground leading-relaxed">{f.detail}</p>
            {f.citations.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {f.citations.map((c, i) => (
                  <CitationChip key={i} c={c} />
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DemoEvidence({ url, title, step }: { url: string; title: string; step?: PipelineStep }) {
  const vid = youtubeId(url);
  const o = step?.status === 'done' ? (step.output as DemoAnalysis) : null;
  return (
    <div className="space-y-5">
      {vid && (
        <div className="aspect-video w-full rounded-xl overflow-hidden bg-muted outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}`}
            title={`${title} demo video`}
            allow="accelerometer; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
      {o ? (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">{o.summary}</p>
          {o.screens.length > 0 && (
            <ol className="rounded-xl border border-border/70 bg-card divide-y divide-border/60">
              {o.screens.map((s, i) => (
                <li key={i} className="flex gap-4 px-4 py-2.5 text-sm">
                  <span className="w-11 shrink-0 tabular-nums text-muted-foreground">{s.timestamp ?? '–'}</span>
                  <span className="text-foreground">{s.description}</span>
                </li>
              ))}
            </ol>
          )}
          {o.presentationNotes && <p className="text-xs text-muted-foreground">{o.presentationNotes}</p>}
        </div>
      ) : (
        <StepNotice step={step} what="demo analysis" />
      )}
    </div>
  );
}

function LiveEvidence({ o }: { o: LiveAnalysis }) {
  const host = (() => {
    try {
      return new URL(o.finalUrl ?? o.url).host;
    } catch {
      return o.url;
    }
  })();
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span
          className={`h-5 px-1.5 inline-flex items-center gap-1.5 rounded-md text-[11px] font-medium ${
            o.reachable ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10' : 'text-destructive bg-destructive/10'
          }`}
        >
          <span className={`size-1.5 rounded-full ${o.reachable ? 'bg-emerald-500' : 'bg-destructive'}`} aria-hidden />
          {o.reachable ? 'Up' : 'Did not load'}
        </span>
        <a href={o.finalUrl ?? o.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-sm text-foreground hover:text-[#1E66F5] dark:hover:text-blue-400 transition-[color] duration-150">
          {host}
          <ExternalLink className="size-3 text-muted-foreground" aria-hidden />
        </a>
        {o.title && <span className="text-sm text-muted-foreground truncate">“{o.title}”</span>}
        {o.httpStatus != null && <span className="ml-auto text-xs text-muted-foreground tabular-nums">HTTP {o.httpStatus}</span>}
      </div>

      {!o.reachable ? (
        <Empty>
          <span className="block font-medium text-foreground">The live link could not be read when the agents visited</span>
          {o.problem && <span className="block mt-1 text-xs">{o.problem}</span>}
          <span className="block mt-1 text-xs">The judges were told the link did not work.</span>
        </Empty>
      ) : (
        <>
          <p className="text-sm text-muted-foreground leading-relaxed">{o.summary}</p>
          {o.thinContent && (
            <p className="text-xs text-amber-700 dark:text-amber-400">
              The page had little readable text, likely because it is drawn by scripts in the browser. The agents could only read what the server sent.
            </p>
          )}
          {o.features.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-medium text-foreground">What a visitor can see or do</h3>
              <ul className="rounded-xl border border-border/70 bg-card divide-y divide-border/60">
                {o.features.map((f) => (
                  <li key={f} className="px-4 py-2.5 text-sm text-foreground">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {o.claims.length > 0 && <p className="text-xs text-muted-foreground">The site makes {o.claims.length} claims about what the product does. They are checked against the code under Claims.</p>}
          {o.notes && <p className="text-xs text-muted-foreground">{o.notes}</p>}
        </>
      )}
    </div>
  );
}

function ClaimsEvidence({ o }: { o: FactCheck }) {
  if (o.claims.length === 0) return <Empty>No checkable claims were found in the demo, README or pitch.</Empty>;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground tabular-nums">{o.supported}</span> of {o.total} claims are backed by the code. Every cited line was checked against the repository.
      </p>
      <ul className="rounded-xl border border-border/70 bg-card divide-y divide-border/60">
        {o.claims.map((c, i) => (
          <li key={i} className="px-4 py-3 space-y-1.5">
            <div className="flex items-start justify-between gap-3">
              <span className="text-sm text-foreground">{c.claim}</span>
              <span className={`shrink-0 h-5 px-1.5 inline-flex items-center rounded-md text-[11px] font-medium ${VERDICT[c.verdict].tone}`}>{VERDICT[c.verdict].label}</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              From the {SOURCE[c.source] ?? c.source}
              {c.timestamp ? ` at ${c.timestamp}` : ''}. {c.reason}
              {c.downgraded && <span className="text-amber-700 dark:text-amber-400"> Downgraded because a cited line does not exist.</span>}
            </p>
            {c.citations.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {c.citations.map((x, j) => (
                  <CitationChip key={j} c={x} />
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function formatCost(cost: number | null | undefined) {
  if (cost == null) return 'n/a';
  if (cost === 0) return '$0.00';
  if (cost < 0.01) return `$${cost.toFixed(5)}`;
  return `$${cost.toFixed(4)}`;
}

function AiUsageSection({ usage, judges }: { usage: SubmissionAiUsage; judges: { id: string; name: string }[] }) {
  const [openStep, setOpenStep] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const labelFor = (stepKey: string) => {
    if (stepKey === 'code') return 'Code analysis';
    if (stepKey === 'demo') return 'Demo video';
    if (stepKey === 'live') return 'Live site';
    if (stepKey === 'factcheck') return 'Fact-check';
    if (stepKey === 'dossier') return 'Dossier & explanation';
    if (stepKey.startsWith('judge:')) {
      const id = stepKey.slice('judge:'.length);
      return judges.find((j) => j.id === id)?.name ?? stepKey;
    }
    return stepKey;
  };

  const orderedKeys = ['code', 'demo', 'live', 'factcheck', ...judges.map((j) => `judge:${j.id}`), 'dossier'];
  const entries = [
    ...orderedKeys.filter((k) => usage.steps[k]).map((k) => [k, usage.steps[k]] as [string, StepAiUsage]),
    ...Object.entries(usage.steps).filter(([k]) => !orderedKeys.includes(k)),
  ];

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(usage, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <section aria-labelledby="ai-usage-h" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 id="ai-usage-h" className="text-lg font-bold tracking-tight text-foreground">
            AI token usage &amp; cost
          </h2>
          <p className="text-sm text-muted-foreground">
            Per-stage token counts and estimated Gemini pricing ({usage.models.join(', ') || 'unknown model'}).
          </p>
        </div>
        <button type="button" onClick={copyJson} className={secondary}>
          {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          {copied ? 'Copied JSON' : 'Copy usage JSON'}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Input tokens', value: usage.inputTokens.toLocaleString('en-US') },
          {
            label: 'Output tokens',
            value: usage.outputTokens.toLocaleString('en-US'),
            sub: usage.thoughtTokens > 0 ? `+${usage.thoughtTokens.toLocaleString('en-US')} thought` : undefined,
          },
          { label: 'All tokens', value: usage.allTokens.toLocaleString('en-US') },
          {
            label: 'AI calls',
            value: String(usage.calls),
            sub: usage.repairedCalls > 0 ? `${usage.repairedCalls} repaired` : undefined,
          },
          { label: 'Estimated cost', value: formatCost(usage.costUsd) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border/70 bg-card px-3.5 py-3">
            <div className="text-xs text-muted-foreground">{stat.label}</div>
            <div className="mt-1 text-lg font-bold tracking-tight text-foreground tabular-nums">{stat.value}</div>
            {stat.sub && <div className="text-[11px] text-muted-foreground tabular-nums">{stat.sub}</div>}
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border/70 bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border/70 text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-medium">Stage</th>
                <th className="px-3 py-2.5 font-medium">Model</th>
                <th className="px-3 py-2.5 font-medium text-right">Calls</th>
                <th className="px-3 py-2.5 font-medium text-right">Input</th>
                <th className="px-3 py-2.5 font-medium text-right">Output</th>
                <th className="px-3 py-2.5 font-medium text-right">All tokens</th>
                <th className="px-4 py-2.5 font-medium text-right">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {entries.map(([key, st]) => {
                const expanded = openStep === key;
                const hasBreakdown = (st.breakdown?.length ?? 0) > 1 || (st.breakdown?.[0]?.inputByModality?.length ?? 0) > 0;
                return (
                  <FragmentRow
                    key={key}
                    label={labelFor(key)}
                    st={st}
                    expanded={expanded}
                    hasBreakdown={hasBreakdown}
                    onToggle={() => setOpenStep(expanded ? null : key)}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function FragmentRow({
  label,
  st,
  expanded,
  hasBreakdown,
  onToggle,
}: {
  label: string;
  st: StepAiUsage;
  expanded: boolean;
  hasBreakdown: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr className="hover:bg-muted/40 transition-colors">
        <td className="px-4 py-2.5 font-medium text-foreground">
          {hasBreakdown ? (
            <button type="button" onClick={onToggle} className="inline-flex items-center gap-1.5 text-left hover:text-[#1E66F5]">
              <ChevronDown className={`size-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden />
              {label}
            </button>
          ) : (
            label
          )}
        </td>
        <td className="px-3 py-2.5 font-mono text-[11px] text-muted-foreground">{st.model ?? '–'}</td>
        <td className="px-3 py-2.5 text-right tabular-nums text-muted-foreground">{st.calls}</td>
        <td className="px-3 py-2.5 text-right tabular-nums text-foreground">{st.inputTokens.toLocaleString('en-US')}</td>
        <td className="px-3 py-2.5 text-right tabular-nums text-foreground">
          {st.outputTokens.toLocaleString('en-US')}
          {st.thoughtTokens > 0 && <span className="block text-[10px] text-muted-foreground">+{st.thoughtTokens.toLocaleString('en-US')} thought</span>}
        </td>
        <td className="px-3 py-2.5 text-right tabular-nums font-medium text-foreground">{st.allTokens.toLocaleString('en-US')}</td>
        <td className="px-4 py-2.5 text-right tabular-nums font-medium text-foreground">{formatCost(st.costUsd)}</td>
      </tr>
      {expanded &&
        st.breakdown.map((call, idx) => (
          <tr key={`${call.label}-${idx}`} className="bg-muted/25 text-[11px] text-muted-foreground">
            <td className="pl-9 pr-4 py-2 font-mono">{call.label}</td>
            <td className="px-3 py-2 font-mono">
              {call.model}
              {call.inputByModality && call.inputByModality.length > 0 && (
                <span className="block text-[10px]">
                  {call.inputByModality.map((m) => `${m.modality}: ${m.tokens.toLocaleString('en-US')}`).join(', ')}
                </span>
              )}
            </td>
            <td className="px-3 py-2 text-right tabular-nums">{call.durationMs ? `${(call.durationMs / 1000).toFixed(1)}s` : '1'}</td>
            <td className="px-3 py-2 text-right tabular-nums">{call.inputTokens.toLocaleString('en-US')}</td>
            <td className="px-3 py-2 text-right tabular-nums">
              {call.outputTokens.toLocaleString('en-US')}
              {call.thoughtTokens > 0 ? ` (+${call.thoughtTokens.toLocaleString('en-US')})` : ''}
            </td>
            <td className="px-3 py-2 text-right tabular-nums">{call.allTokens.toLocaleString('en-US')}</td>
            <td className="px-4 py-2 text-right tabular-nums">{formatCost(call.costUsd)}</td>
          </tr>
        ))}
    </>
  );
}

/* ---------- Review progress (only while the review runs) ---------- */

type Stage = { id: string; title: string; status: PipelineStep['status']; line: string | null };

function Progress({ stages }: { stages: Stage[] }) {
  return (
    <section aria-label="Review progress" className="rounded-xl border border-border/70 bg-card">
      <ol className="divide-y divide-border/60">
        {stages.map((s) => (
          <li key={s.id} className="flex items-start gap-3 px-4 py-3" aria-current={s.status === 'running' ? 'step' : undefined}>
            <span
              className={`mt-0.5 size-5 shrink-0 grid place-items-center rounded-full ${
                s.status === 'done'
                  ? 'bg-[#1E66F5] text-white'
                  : s.status === 'failed'
                    ? 'bg-destructive/10 text-destructive'
                    : s.status === 'running'
                      ? 'text-[#1E66F5] dark:text-blue-400'
                      : 'border border-border text-transparent'
              }`}
              aria-hidden
            >
              {s.status === 'done' ? <Check className="size-3" /> : s.status === 'failed' ? <X className="size-3" /> : s.status === 'running' ? <Loader2 className="size-4 animate-spin" /> : null}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-sm ${s.status === 'waiting' ? 'text-muted-foreground' : 'text-foreground font-medium'}`}>{s.title}</p>
              {s.line && (
                <p className={`text-xs truncate ${s.status === 'failed' ? 'text-destructive' : 'text-muted-foreground'}`}>
                  <Morph>{s.line}</Morph>
                </p>
              )}
            </div>
            <span className="sr-only">{s.status}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- Page ---------- */

const secondary =
  'inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-border/70 bg-card text-sm font-medium text-foreground hover:bg-muted/60 enabled:active:scale-[0.96] transition-[background-color,transform] duration-150 disabled:opacity-50';

// The underline sits inside the list (bottom-0) so the scrolling tab row never overflows vertically
const TAB =
  'relative shrink-0 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-foreground transition-[color] duration-150 focus-visible:outline-none focus-visible:text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent data-[state=active]:after:bg-[#1E66F5]';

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

  const lastLine = useMemo(() => {
    const m = new Map<string, StepEvent>();
    for (const e of snap?.events ?? []) m.set(e.step.startsWith('judge:') ? 'judges' : e.step, e);
    return m;
  }, [snap?.events]);

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 pt-36 pb-20 text-center space-y-3">
        <p className="text-sm font-medium text-foreground">{error}</p>
        <Link href="/" className="text-sm text-[#1E66F5] dark:text-blue-400 hover:underline">
          Go home
        </Link>
      </div>
    );
  }
  if (!snap) {
    return (
      <div className="max-w-3xl mx-auto px-4 pt-36 pb-20 text-center text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin inline mr-2" aria-hidden />
        Loading the project
      </div>
    );
  }

  const s = snap.submission;
  const finished = s.status === 'judged' || s.status === 'failed';
  const step = (k: string) => snap.steps.find((x) => x.step === k);
  const judgeSteps = snap.judges.map((j) => step(`judge:${j.id}`));
  const anyJudged = judgeSteps.some((x) => x?.status === 'done' || x?.status === 'failed');
  const dossierStep = step('dossier');
  const dossier = dossierStep?.status === 'done' ? (dossierStep.output as Partial<Dossier>) : null;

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

  // One line per stage; the judges are a single stage
  const judgeStatus: PipelineStep['status'] = judgeSteps.every((x) => x?.status === 'done')
    ? 'done'
    : judgeSteps.some((x) => x?.status === 'running' || x?.status === 'done')
      ? judgeSteps.every((x) => x?.status === 'done' || x?.status === 'failed')
        ? 'failed'
        : 'running'
      : judgeSteps.every((x) => x?.status === 'failed')
        ? 'failed'
        : 'waiting';
  const line = (k: string, st?: PipelineStep) => (st?.status === 'failed' ? st.error : st?.status === 'done' ? st.summary : st?.status === 'running' ? (lastLine.get(k)?.message ?? null) : null);
  const judgesDone = judgeSteps.filter((x) => x?.status === 'done').length;
  const stages: Stage[] = [
    { id: 'code', title: 'Reading the code', status: step('code')?.status ?? 'waiting', line: line('code', step('code')) },
    { id: 'demo', title: 'Watching the demo', status: step('demo')?.status ?? 'waiting', line: line('demo', step('demo')) },
    ...(s.liveUrl ? [{ id: 'live', title: 'Visiting the live site', status: step('live')?.status ?? 'waiting', line: line('live', step('live')) } as Stage] : []),
    { id: 'factcheck', title: 'Checking every claim against the code', status: step('factcheck')?.status ?? 'waiting', line: line('factcheck', step('factcheck')) },
    {
      id: 'judges',
      title: `Scoring by ${snap.judges.length} AI judges`,
      status: judgeStatus,
      line: judgeStatus === 'waiting' ? null : `${judgesDone} of ${snap.judges.length} judges done`,
    },
    ...(dossierStep ? [{ id: 'dossier', title: 'Writing the project document', status: dossierStep.status, line: line('dossier', dossierStep) }] : []),
  ];

  const verdicts = snap.judges.map((j, k) => {
    const st = judgeSteps[k];
    const o = st?.output as (JudgeVerdict & { hidden?: boolean }) | null;
    const verdict: JudgeVerdict | null = o && !o.hidden ? o : st?.status === 'failed' ? { persona: j.id, score: null, criteria: [], summary: '', strengths: [], concerns: [], error: st.error ?? 'This judge did not finish.' } : null;
    return { id: j.id, name: j.name, weight: j.weight, verdict };
  });

  const code = step('code');
  const facts = step('factcheck');

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-12">
      <div className="space-y-6">
        <Link href={`/hackathons/${s.hackathonId}`} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-[color] duration-150">
          <ArrowLeft className="size-3.5" aria-hidden />
          {snap.hackathon?.name ?? 'Hackathon'}
        </Link>

        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2.5 min-w-0 max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground [text-wrap:balance]">{s.teamName}</h1>
            <p className="text-base text-muted-foreground leading-relaxed [text-wrap:pretty]">{s.pitch}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm">
              <a href={s.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-[color] duration-150">
                {s.repoUrl.replace('https://github.com/', '')}
                <ExternalLink className="size-3" aria-hidden />
              </a>
              <a href={s.demoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-[color] duration-150">
                Demo video
                <ExternalLink className="size-3" aria-hidden />
              </a>
              {s.liveUrl && (
                <a href={s.liveUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-[color] duration-150">
                  Live site
                  <ExternalLink className="size-3" aria-hidden />
                </a>
              )}
            </div>
          </div>

          <div className="shrink-0 sm:text-right">
            {snap.scoresHidden ? (
              <>
                <div className="text-xs text-muted-foreground">Score</div>
                <div className="text-sm text-foreground max-w-[14rem]">Hidden while the project is in the arena</div>
              </>
            ) : s.score != null ? (
              <>
                <div className="text-xs text-muted-foreground">Score</div>
                <div className="tabular-nums">
                  <span className="text-5xl font-extrabold tracking-tight text-foreground">{s.score}</span>
                  <span className="text-base text-muted-foreground"> /100</span>
                </div>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-muted text-sm text-muted-foreground">
                {finished ? (
                  'No score'
                ) : (
                  <>
                    <Loader2 className="size-3.5 animate-spin" aria-hidden />
                    Under review
                  </>
                )}
              </span>
            )}
          </div>
        </header>

        {finished && (viewer.canEdit || viewer.canManage) && (
          <div className="flex flex-wrap items-center gap-2">
            {viewer.canEdit && (
              <Link href={`/hackathons/${s.hackathonId}/submit`} className={secondary}>
                <Pencil className="size-3.5" aria-hidden />
                Edit and resubmit
              </Link>
            )}
            {viewer.canManage && (
              <button type="button" onClick={rerun} disabled={rerunning} className={secondary}>
                {rerunning ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <RotateCcw className="size-3.5" aria-hidden />}
                Re-run review
              </button>
            )}
            {rerunError && (
              <p role="alert" className="text-xs text-destructive">
                {rerunError}
              </p>
            )}
          </div>
        )}
      </div>

      {!finished && (
        <section aria-labelledby="progress-h" className="space-y-4">
          <div className="space-y-1">
            <h2 id="progress-h" className="text-lg font-bold tracking-tight text-foreground">
              Review in progress
            </h2>
            <p className="text-sm text-muted-foreground">Agents read the code, watch the demo and check each claim before the judges score. This page updates live.</p>
          </div>
          <Progress stages={stages} />
        </section>
      )}

      {finished && s.status === 'failed' && !anyJudged && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 space-y-1">
          <p className="text-sm font-medium text-foreground">The review could not finish</p>
          <p className="text-xs text-muted-foreground">
            {stages.find((x) => x.status === 'failed')?.line ?? 'A step failed.'} {viewer.canManage ? 'Re-run the review once the problem is fixed.' : 'The organizers can re-run it.'}
          </p>
        </div>
      )}

      {(anyJudged || snap.scoresHidden) && (
        <section aria-labelledby="judged-h" className="space-y-4">
          <div className="space-y-1">
            <h2 id="judged-h" className="text-lg font-bold tracking-tight text-foreground">
              How it was judged
            </h2>
            <p className="text-sm text-muted-foreground">
              {snap.judges.length} AI judges scored the same evidence, each on its own criteria and without seeing the others. Open a judge to see its reasoning.
            </p>
          </div>
          {snap.scoresHidden ? (
            <Empty>The judges’ scores and reasoning are hidden while this project is still in the arena, so voters judge the projects themselves.</Empty>
          ) : (
            <JudgingBreakdown judges={verdicts} score={s.score} explanation={dossier?.scoring?.explanation ?? null} />
          )}
        </section>
      )}

      <section aria-labelledby="evidence-h" className="space-y-4">
        <div className="space-y-1">
          <h2 id="evidence-h" className="text-lg font-bold tracking-tight text-foreground">
            The evidence
          </h2>
          <p className="text-sm text-muted-foreground">What the agents found. The judges scored from this and nothing else.</p>
        </div>
        <TabsPrimitive.Root defaultValue="code">
          <TabsPrimitive.List
            aria-label="Evidence"
            className="flex gap-6 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shadow-[inset_0_-1px_0_theme(colors.border)]"
          >
            <TabsPrimitive.Trigger value="code" className={TAB}>
              Code
            </TabsPrimitive.Trigger>
            <TabsPrimitive.Trigger value="demo" className={TAB}>
              Demo
            </TabsPrimitive.Trigger>
            {s.liveUrl && (
              <TabsPrimitive.Trigger value="live" className={TAB}>
                Live site
              </TabsPrimitive.Trigger>
            )}
            <TabsPrimitive.Trigger value="claims" className={TAB}>
              Claims
              {facts?.status === 'done' && (facts.output as FactCheck).total > 0 && (
                <span className="ml-1.5 text-xs font-normal text-muted-foreground tabular-nums">
                  {(facts.output as FactCheck).supported}/{(facts.output as FactCheck).total}
                </span>
              )}
            </TabsPrimitive.Trigger>
            {dossier?.document && (
              <TabsPrimitive.Trigger value="document" className={TAB}>
                Project document
              </TabsPrimitive.Trigger>
            )}
          </TabsPrimitive.List>

          <TabsPrimitive.Content value="code" className={`pt-5 focus-visible:outline-none animate-in fade-in-0 duration-150 ${EASE}`}>
            {code?.status === 'done' ? <CodeEvidence o={code.output as CodeAnalysis} /> : <StepNotice step={code} what="code analysis" />}
          </TabsPrimitive.Content>
          <TabsPrimitive.Content value="demo" className={`pt-5 focus-visible:outline-none animate-in fade-in-0 duration-150 ${EASE}`}>
            <DemoEvidence url={s.demoUrl} title={s.teamName} step={step('demo')} />
          </TabsPrimitive.Content>
          {s.liveUrl && (
            <TabsPrimitive.Content value="live" className={`pt-5 focus-visible:outline-none animate-in fade-in-0 duration-150 ${EASE}`}>
              {step('live')?.status === 'done' && step('live')?.output ? <LiveEvidence o={step('live')!.output as LiveAnalysis} /> : <StepNotice step={step('live')} what="live-site review" />}
            </TabsPrimitive.Content>
          )}
          <TabsPrimitive.Content value="claims" className={`pt-5 focus-visible:outline-none animate-in fade-in-0 duration-150 ${EASE}`}>
            {facts?.status === 'done' ? <ClaimsEvidence o={facts.output as FactCheck} /> : <StepNotice step={facts} what="fact-check" />}
          </TabsPrimitive.Content>
          {dossier?.document && (
            <TabsPrimitive.Content value="document" className={`pt-5 focus-visible:outline-none animate-in fade-in-0 duration-150 ${EASE}`}>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Every fact about the project, written for the arena comparison. It contains no scores.</p>
                <div className="rounded-xl border border-border/70 bg-card p-5">
                  <Markdown text={dossier.document} />
                </div>
              </div>
            </TabsPrimitive.Content>
          )}
        </TabsPrimitive.Root>
      </section>

      {s.aiUsage && s.aiUsage.calls > 0 && <AiUsageSection usage={s.aiUsage} judges={snap.judges} />}
    </div>
  );
}
