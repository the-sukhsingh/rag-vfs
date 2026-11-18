import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { Ban, Check, FileCode, FileText, MemoryStick, X, Zap } from 'lucide-react';

// ============================================================================
// The workflow as one stage that changes scene. Left: six steps in the order
// data moves. Right: a terracotta stage; the active step's component rises
// from its foot. The steps advance on their own once the section is in view;
// picking one jumps there and the cycle carries on from it. Poster (server render, reduced
// motion) is step 4, the one that shows the idea: a claim pinned to its lines.
// ============================================================================

const STEP_MS = 4500;
const POSTER_STEP = 3;

const delay = (ms: number) => ({ transitionDelay: `${ms}ms` });
const ease = 'transition-all duration-500 ease-out motion-reduce:transition-none';

function Badge({ children }: { children: string }) {
  return (
    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#d95829] font-sans text-[10px] font-medium leading-none text-white">
      {children}
    </span>
  );
}

function Filler({ w }: { w: string }) {
  return <span className="block h-1.5 rounded-full bg-neutral-900/[0.09]" style={{ width: w }} />;
}

const PANEL =
  'absolute inset-x-0 -bottom-8 top-0 overflow-hidden rounded-t-2xl bg-white font-sans shadow-[0_32px_64px_-24px_rgba(60,20,5,0.55),0_0_0_1px_rgba(28,25,23,0.06)]';

// A site widget, used by the three steps that happen in the visitor's browser.
function Widget({ children }: { children: ReactNode }) {
  return (
    <div className={`${PANEL} mx-auto max-w-[420px]`}>
      <div className="flex h-11 items-center justify-between border-b border-neutral-200 px-4 text-xs font-medium text-neutral-800">
        <span>Ask us anything</span>
        <X className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.75} />
      </div>
      <div className="space-y-3 p-4">{children}</div>
    </div>
  );
}

function Question({ children, on }: { children: string; on: boolean }) {
  return (
    <div className={`flex justify-end ${ease} ${on ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}>
      <p className="rounded-2xl rounded-br-md bg-[#1c1917] px-3.5 py-2 text-[13px] leading-5 text-white">{children}</p>
    </div>
  );
}

/**
 * Phase counter for a scene: 0 while inactive, then 1..n as each time (ms after the scene
 * becomes active) passes. Reduced motion jumps straight to the final phase.
 */
function usePhases(on: boolean, times: number[]) {
  const reduce = useReducedMotion() ?? false;
  const [phase, setPhase] = useState(0);
  const key = times.join(',');

  useEffect(() => {
    if (!on) {
      setPhase(0);
      return;
    }
    if (reduce) {
      setPhase(times.length);
      return;
    }
    const ids = times.map((t, i) => window.setTimeout(() => setPhase(i + 1), t));
    return () => ids.forEach((id) => window.clearTimeout(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands in for `times`
  }, [on, reduce, key]);

  return phase;
}

// ---------------------------------------------------------------------------
// Scenes
// ---------------------------------------------------------------------------
const FILES = [
  { name: 'pricing.md', size: '4 KB', hash: '5c1a…e07b' },
  { name: 'faq.pdf', size: '212 KB', hash: '9d42…31ac' },
  { name: 'schema.json', size: '18 KB', hash: 'e8f0…6b19' },
];

function DropScene({ on }: { on: boolean }) {
  return (
    <div className={PANEL}>
      <div className="flex h-11 items-center justify-between border-b border-neutral-200 px-4 text-xs text-neutral-500">
        <span>Documents</span>
        <span>3 files</span>
      </div>
      {FILES.map((f, i) => (
        <div
          key={f.name}
          className={`flex h-[52px] items-center gap-3 border-b border-neutral-100 px-4 ${ease} ${
            on ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0'
          }`}
          style={delay(150 + i * 160)}
        >
          <FileText className="h-4 w-4 shrink-0 text-neutral-400" strokeWidth={1.75} />
          <span className="min-w-0 flex-1 truncate text-[13px] text-neutral-800">{f.name}</span>
          <span className="text-xs text-neutral-500">{f.size}</span>
        </div>
      ))}
      <div className="flex h-[52px] items-center gap-3 px-4">
        <span className="h-4 w-4 shrink-0 rounded bg-neutral-900/[0.07]" />
        <Filler w="96px" />
      </div>
    </div>
  );
}

function SealScene({ on }: { on: boolean }) {
  return (
    <div className={PANEL}>
      <div className="flex h-11 items-center gap-2 border-b border-neutral-200 px-4 text-xs text-neutral-500">
        <MemoryStick className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.75} />
        <span>In memory</span>
        <span className="ml-auto rounded-full bg-neutral-100 px-2 py-0.5 font-mono text-[11px] text-neutral-600">SHA-256</span>
      </div>
      {FILES.map((f, i) => (
        <div key={f.name} className="flex h-[52px] items-center gap-3 border-b border-neutral-100 px-4">
          <FileText className="h-4 w-4 shrink-0 text-neutral-400" strokeWidth={1.75} />
          <span className="min-w-0 flex-1 truncate text-[13px] text-neutral-800">{f.name}</span>
          <span className="font-mono text-[11px] text-neutral-500">{f.hash}</span>
          <span
            className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#d95829] text-white ${ease} ${
              on ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
            }`}
            style={delay(250 + i * 220)}
          >
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        </div>
      ))}
      <div className="flex h-[52px] items-center gap-3 px-4">
        <span className="h-4 w-4 shrink-0 rounded bg-neutral-900/[0.07]" />
        <Filler w="72px" />
      </div>
    </div>
  );
}

function AskScene({ on }: { on: boolean }) {
  // Question lands, a short search, then the reply: the point is how fast it comes back.
  const phase = usePhases(on, [100, 550, 1350]);
  const searching = phase === 2;
  const replied = phase >= 3;

  return (
    <Widget>
      <div className="space-y-2 pb-1">
        <Filler w="80%" />
        <Filler w="52%" />
      </div>
      <Question on={phase >= 1}>What is the API rate limit?</Question>
      <div className="relative min-h-[64px]">
        <p
          className={`absolute left-0 top-0 flex items-center gap-1.5 text-[13px] leading-6 text-neutral-400 transition-opacity duration-200 motion-reduce:transition-none ${
            searching ? 'opacity-100' : 'opacity-0'
          }`}
        >
          Searching
          <span className="flex gap-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-1 w-1 animate-pulse rounded-full bg-neutral-400"
                style={{ animationDelay: `${i * 160}ms` }}
              />
            ))}
          </span>
        </p>
        <div className={`space-y-1.5 ${ease} ${replied ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}>
          <p className="text-[13px] leading-5 text-neutral-700">Free plans allow 60 requests per minute, paid plans 600.</p>
          <p className="flex items-center gap-1 text-[11px] text-neutral-400">
            <Zap className="h-3 w-3 text-[#d95829]" strokeWidth={2} />
            Answered in 0.8s
          </p>
        </div>
      </div>
    </Widget>
  );
}

const DOC = [
  { n: 10, text: '## Rate limits', cited: false },
  { n: 11, text: '', cited: false },
  { n: 12, text: 'Free plans allow 60 requests', cited: true },
  { n: 13, text: 'per minute. Paid plans allow', cited: true },
  { n: 14, text: '600 requests per minute.', cited: true },
  { n: 15, text: '', cited: false },
  { n: 16, text: 'Limits reset every 60 seconds.', cited: false },
  { n: 17, text: '', cited: false },
  { n: 18, text: '## Errors', cited: false },
];

function PinScene({ on }: { on: boolean }) {
  return (
    <div className={PANEL}>
      <div className="flex h-11 items-center gap-2 border-b border-neutral-200 px-4 text-xs text-neutral-500">
        <FileCode className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.75} />
        <span className="font-mono text-neutral-700">api/limits.md</span>
        <span className="ml-auto">Lines 12–14</span>
      </div>
      <div className="py-2 font-mono text-xs leading-6 text-neutral-500">
        {DOC.map(({ n, text, cited }) => (
          <div key={n} className="relative flex">
            <span
              className={`absolute inset-0 border-l-2 border-[#d95829] bg-[#d95829]/[0.09] ${ease} ${
                cited && on ? 'opacity-100' : 'opacity-0'
              }`}
              style={delay(300 + (n - 12) * 180)}
            />
            <span className="relative w-12 shrink-0 select-none pr-4 text-right tabular-nums text-neutral-400">{n}</span>
            <code className={`relative whitespace-pre ${cited ? 'text-neutral-900' : ''}`}>{text}</code>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReplyScene({ on }: { on: boolean }) {
  return (
    <Widget>
      <div className="space-y-2 pb-1">
        <Filler w="80%" />
        <Filler w="52%" />
      </div>
      <Question on>What is the API rate limit?</Question>
      <div className={`space-y-2.5 ${ease} ${on ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`} style={delay(250)}>
        <p className="text-[13px] leading-5 text-neutral-700">Free plans allow 60 requests per minute, paid plans 600.</p>
        <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-[#d95829]/10 pl-1 pr-2.5 text-[11px] text-[#b94518]">
          <Badge>1</Badge>
          <span className="font-mono">api/limits.md</span>
        </span>
      </div>
    </Widget>
  );
}

function GateScene({ on }: { on: boolean }) {
  return (
    <Widget>
      <div className="space-y-2 pb-1">
        <Filler w="80%" />
        <Filler w="52%" />
      </div>
      <Question on>Can I pay by invoice?</Question>
      <div
        className={`rounded-xl border border-neutral-200 bg-[#faf9f6] p-3 ${ease} ${
          on ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
        }`}
        style={delay(250)}
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d95829]/10 text-[#d95829]">
            <Ban className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div className="space-y-0.5">
            <p className="text-[13px] font-medium leading-5 text-neutral-900">No exact source found</p>
            <p className="text-xs leading-5 text-neutral-500">Nothing was sent to the visitor.</p>
          </div>
        </div>
        <span
          className={`mt-3 block h-[3px] origin-left rounded-full bg-[#d95829] transition-transform duration-700 ease-out motion-reduce:transition-none ${
            on ? 'scale-x-100' : 'scale-x-0'
          }`}
          style={delay(600)}
        />
      </div>
    </Widget>
  );
}

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------
const STEPS = [
  { title: 'Drop in your docs', body: 'Markdown, PDF and JSON go in exactly as they are.', Scene: DropScene },
  { title: 'Seal them in memory', body: 'Each file is mounted in an in-memory partition and sealed with SHA-256.', Scene: SealScene },
  { title: 'Ask from your site', body: 'The embedded widget sends the visitor’s question in.', Scene: AskScene },
  { title: 'Pin it to the lines', body: 'A sandboxed search finds the exact line range that backs the answer.', Scene: PinScene },
  { title: 'Reply with a citation', body: 'The answer goes back to the widget, linked to the lines it came from.', Scene: ReplyScene },
  { title: 'No lines, no answer', body: 'If nothing matches an exact span, the answer stops at the gate.', Scene: GateScene },
];

export function DocketWorkflowSection() {
  const [active, setActive] = useState(POSTER_STEP);
  // Bumped on every pick: restarts the advance timer and the progress bar from the picked step.
  const [cycle, setCycle] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { margin: '-15% 0px -15% 0px', once: true });
  const reduce = useReducedMotion() ?? false;
  const started = useRef(false);

  const playing = inView && !reduce;

  // Start from the first step when the stage first scrolls into view, then advance.
  useEffect(() => {
    if (!playing) return;
    if (!started.current) {
      started.current = true;
      setActive(0);
    }
    const id = window.setInterval(() => setActive((a) => (a + 1) % STEPS.length), STEP_MS);
    return () => window.clearInterval(id);
  }, [playing, cycle]);

  // Picking a step shows it now and keeps the cycle going from there.
  const pick = (i: number) => {
    started.current = true;
    setActive(i);
    setCycle((c) => c + 1);
  };

  return (
    <section id="workflow" className="w-full bg-white px-4 sm:px-8 lg:px-12 py-20 sm:py-24 border-t border-neutral-200/60">
      <div className="max-w-6xl mx-auto space-y-10 sm:space-y-12">
        <div className="space-y-3 max-w-2xl text-left">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-neutral-900 tracking-[-0.02em] leading-[1.12]">
            How Docket verifies every answer down to the line.
          </h2>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed font-sans">
            Your docs are held in memory, searched line by line, and only answered from when an exact source exists.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:gap-12">
          {/* Stage */}
          <div
            ref={stageRef}
            aria-hidden="true"
            className="relative h-[340px] select-none overflow-hidden rounded-[28px] bg-[#d95829] sm:h-[360px] lg:order-2"
          >
            {STEPS.map(({ Scene }, i) => {
              const on = active === i;
              return (
                <div
                  key={i}
                  className={`absolute inset-x-5 bottom-0 top-8 sm:inset-x-10 sm:top-10 ${ease} duration-500 ${
                    on ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
                  }`}
                >
                  <Scene on={on} />
                </div>
              );
            })}
          </div>

          {/* Steps */}
          <ol className="space-y-1 lg:order-1">
            {STEPS.map((s, i) => {
              const on = active === i;
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    onClick={() => pick(i)}
                    aria-current={on ? 'step' : undefined}
                    className="group flex w-full items-start gap-3.5 rounded-2xl px-3 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                  >
                    <span
                      className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-medium transition-colors duration-200 ${
                        on ? 'bg-[#d95829] text-white' : 'bg-neutral-100 text-neutral-500 group-hover:bg-neutral-200'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block font-sans text-[15px] font-medium transition-colors duration-200 ${
                          on ? 'text-neutral-900' : 'text-neutral-500 group-hover:text-neutral-800'
                        }`}
                      >
                        {s.title}
                      </span>
                      <span
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                          on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <span className="overflow-hidden">
                          <span className="block pt-1 font-sans text-sm leading-relaxed text-neutral-600">{s.body}</span>
                          <span className="mt-3 block h-0.5 overflow-hidden rounded-full bg-neutral-200">
                            {on && playing && (
                              <motion.span
                                key={cycle}
                                className="block h-full origin-left bg-[#d95829]"
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: STEP_MS / 1000, ease: 'linear' }}
                              />
                            )}
                          </span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
