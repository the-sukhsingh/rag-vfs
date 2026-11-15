import { useEffect, useLayoutEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { FileCode, FileText } from 'lucide-react';

// ============================================================================
// Hero story: one question, one answer, and the lines it came from.
// Beats: the question lands, "Thinking", the answer streams in, its source
// slides in over the window's right rail, the cited lines light up.
// It plays once. The poster (reduced motion, first paint on the server) is the
// finished frame, so the still tells the whole story.
// ============================================================================

type Word = { w: string; mono?: boolean; tail?: string };

const ANSWER: Word[] = [
  { w: 'The' },
  { w: 'token' },
  { w: 'is' },
  { w: 'verified' },
  { w: 'and' },
  { w: 'checked' },
  { w: 'for' },
  { w: 'expiry' },
  { w: 'in' },
  { w: 'validateSession', mono: true, tail: ',' },
  { w: 'before' },
  { w: 'any' },
  { w: 'tenant' },
  { w: 'data' },
  { w: 'is' },
  { w: 'loaded.' },
];

const SOURCE = [
  { n: 41, code: 'function validateSession(t) {', cited: false, extra: true },
  { n: 42, code: '  const c = await verify(t);', cited: true },
  { n: 43, code: '  if (c.exp < now()) {', cited: true },
  { n: 44, code: '    throw new Expired();', cited: true },
  { n: 45, code: '  }', cited: true },
  { n: 46, code: '  return loadTenant(c.tid);', cited: false, extra: true },
  { n: 47, code: '}', cited: false, extra: true },
];

type Story = {
  question: boolean;
  thinking: boolean;
  words: number;
  source: boolean;
  lines: number;
};

const POSTER: Story = {
  question: true,
  thinking: false,
  words: ANSWER.length,
  source: true,
  lines: 4,
};

const START: Story = {
  question: false,
  thinking: false,
  words: 0,
  source: false,
  lines: 0,
};

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function useStory(): Story {
  const [story, setStory] = useState<Story>(POSTER);

  useIsoLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timers: number[] = [];
    const at = (ms: number, patch: Partial<Story>) => {
      timers.push(window.setTimeout(() => setStory((prev) => ({ ...prev, ...patch })), ms));
    };

    setStory(START);

    let t = 700;
    at(t, { question: true });
    t += 850;
    at(t, { thinking: true });
    t += 1100;
    at(t, { thinking: false });
    ANSWER.forEach((_, i) => at(t + i * 55, { words: i + 1 }));
    t += ANSWER.length * 55 + 450;
    at(t, { source: true });
    t += 700;
    for (let i = 1; i <= 4; i++) at(t + (i - 1) * 170, { lines: i });

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  return story;
}

function Badge({ children }: { children: string }) {
  return (
    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#d95829] font-sans text-[10px] font-medium leading-none text-white">
      {children}
    </span>
  );
}

function Filler({ w, className = '' }: { w: string; className?: string }) {
  return <span className={`block h-1.5 rounded-full bg-neutral-900/[0.09] ${className}`} style={{ width: w }} />;
}

export function LinkletterHero() {
  const s = useStory();

  return (
    <section id="mockup" className="w-full bg-white pt-6 sm:pt-8 md:pt-10 pb-0 overflow-hidden text-center relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col items-center">
        {/* Headline */}
        <div className="space-y-3 sm:space-y-3.5 max-w-2xl mx-auto">
          <h1 className="font-serif text-[38px] sm:text-[48px] lg:text-[56px] font-normal text-neutral-900 tracking-[-0.025em] leading-[1.09]">
            For the support you've <br />
            <span className="relative inline-block whitespace-nowrap">
              <span>been meaning to trust.</span>

              <svg
                className="absolute -bottom-1.5 sm:-bottom-2 left-0 w-full h-3 sm:h-3.5 text-[#d95829] pointer-events-none overflow-visible"
                viewBox="0 0 320 14"
                fill="currentColor"
                preserveAspectRatio="none"
              >
                <path d="M 2 7.5 C 45 3.2, 125 2.2, 210 3.8 C 260 4.8, 298 6.6, 318 8.6 C 320 8.9, 319 10.2, 316 10.6 C 285 12.5, 195 12.8, 110 11.2 C 55 10.1, 15 9.5, 2 8.8 C 0.8 8.6, 0.8 7.9, 2 7.5 Z" />
              </svg>
            </span>
          </h1>

          <p className="text-[13px] sm:text-[14px] text-neutral-600 max-w-md mx-auto leading-relaxed font-sans pt-0.5">
            Docket turns your documentation into an audited virtual file system — ready to verify every answer down to the line.
          </p>
        </div>

        {/* CTA */}
        <div className="pt-3 sm:pt-4 space-y-1.5 flex flex-col items-center">
          <Link
            to="/knowledge"
            className="h-9 inline-flex items-center gap-2 rounded-full bg-[#1c1917] hover:bg-[#2c2825] px-5 text-xs font-medium text-white transition-all shadow-xs cursor-pointer active:scale-[0.98]"
          >
            <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
            </svg>
            <span>Build your first Docket</span>
          </Link>

          <p className="text-[11px] text-neutral-500 font-sans block">
            First Docket on us — no credit card, 2 minutes.
          </p>
        </div>

        {/* ================================================================ */}
        {/* Stage: a terracotta field. The answer window is inset and runs   */}
        {/* off the bottom; the cited source straddles its right rail.       */}
        {/* ================================================================ */}
        <div
          aria-hidden="true"
          className="relative mt-10 h-[500px] w-full max-w-3xl select-none overflow-hidden rounded-t-[28px] bg-[#d95829] sm:mt-12 md:h-[400px] md:rounded-t-full md:overflow-visible"
        >
          {/* Window + its satellite share one box so the satellite lands on the rail's edge */}
          <div className="absolute inset-x-5 bottom-0 top-6 md:inset-x-auto md:left-[7%] md:top-11 md:w-[68%]">
            <div className="absolute inset-x-0 -bottom-10 top-0 flex flex-col overflow-hidden rounded-t-2xl bg-white text-left shadow-[0_32px_64px_-24px_rgba(60,20,5,0.55),0_0_0_1px_rgba(28,25,23,0.06)]">
              {/* Title bar */}
              <div className="relative flex h-[38px] shrink-0 items-center border-b border-neutral-200/80 bg-[#faf9f6] px-4">
                <span className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300/80" />
                </span>
                <span className="absolute inset-x-0 text-center font-sans text-xs text-neutral-500">Ask the docs</span>
              </div>

              <div className="flex min-h-0 flex-1">
                {/* Thread */}
                <div className="min-w-0 flex-1 px-5 pt-5 font-sans">
                  {/* Earlier turn: placeholder, the eye lands on the last exchange */}
                  <div className="flex flex-col items-end gap-2">
                    <span className="block h-6 w-28 rounded-full bg-neutral-900/[0.07]" />
                  </div>
                  <div className="mt-3 space-y-2">
                    <Filler w="86%" />
                    <Filler w="58%" />
                  </div>
                  <div className="hidden md:block">
                    <div className="mt-5 flex justify-end">
                      <span className="block h-6 w-36 rounded-full bg-neutral-900/[0.07]" />
                    </div>
                    <div className="mt-3 space-y-2">
                      <Filler w="78%" />
                      <Filler w="64%" />
                      <Filler w="40%" />
                    </div>
                  </div>

                  {/* Question */}
                  <div
                    className={`mt-5 flex justify-end transition-all duration-500 ease-out motion-reduce:transition-none ${
                      s.question ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                    }`}
                  >
                    <p className="rounded-2xl rounded-br-md bg-[#1c1917] px-3.5 py-2 text-[13px] leading-5 text-white">
                      Where is the session token validated?
                    </p>
                  </div>

                  {/* Answer: every word is laid out from the start, so nothing reflows as it streams */}
                  <div className="relative mt-4">
                    <p
                      className={`absolute left-0 top-0 flex items-center gap-1.5 text-[13px] leading-6 text-neutral-400 transition-opacity duration-300 motion-reduce:transition-none ${
                        s.thinking ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      Thinking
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

                    <p className="text-[13px] leading-6 text-neutral-700">
                      {ANSWER.map((word, i) => (
                        <span key={i}>
                          <span
                            className={`transition-opacity duration-200 motion-reduce:transition-none ${
                              i < s.words ? 'opacity-100' : 'opacity-0'
                            }`}
                          >
                            {word.mono ? (
                              <span className="font-mono text-[12px] text-neutral-900">{word.w}</span>
                            ) : (
                              word.w
                            )}
                            {word.tail}
                          </span>{' '}
                        </span>
                      ))}
                      <span
                        className={`ml-0.5 inline-flex translate-y-[-1px] align-middle transition-opacity duration-300 motion-reduce:transition-none ${
                          s.source ? 'opacity-100' : 'opacity-0'
                        }`}
                      >
                        <Badge>1</Badge>
                      </span>
                    </p>
                  </div>
                </div>

                {/* Right rail: the docs list. The source card covers it. */}
                <div className="hidden w-[130px] shrink-0 space-y-3.5 border-l border-neutral-200/80 bg-[#faf9f6] px-3 pt-5 md:block">
                  {['70%', '54%', '78%', '48%', '64%', '58%'].map((w, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-neutral-300" strokeWidth={1.75} />
                      <Filler w={w} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Source: straddles the window's right edge, its left edge on the rail's line */}
            <div
              className={`absolute inset-x-3 bottom-0 z-10 overflow-hidden rounded-t-xl border border-b-0 border-neutral-200 bg-white text-left shadow-[0_18px_36px_-14px_rgba(60,20,5,0.5)] transition-all duration-700 ease-out motion-reduce:transition-none md:inset-x-auto md:-right-[130px] md:bottom-auto md:top-[104px] md:w-[260px] md:rounded-xl md:border-b ${
                s.source ? 'translate-y-0 opacity-100 md:translate-x-0' : 'translate-y-4 opacity-0 md:translate-x-4 md:translate-y-0'
              }`}
            >
              <div className="flex items-center justify-between gap-3 border-b border-neutral-200 bg-[#faf9f6] px-3 py-2.5 font-sans text-[11px] text-neutral-500">
                <span className="flex min-w-0 items-center gap-2">
                  <Badge>1</Badge>
                  <FileCode className="h-3.5 w-3.5 shrink-0 text-neutral-400" strokeWidth={1.75} />
                  <span className="truncate font-mono text-neutral-700">auth/session.ts</span>
                </span>
                <span className="shrink-0">Lines 42–45</span>
              </div>

              <div className="py-1.5 font-mono text-[11px] leading-6 text-neutral-500">
                {SOURCE.map(({ n, code, cited, extra }) => (
                  <div
                    key={n}
                    className={`relative flex ${extra ? 'hidden md:flex' : ''}`}
                  >
                    {/* Citation wash fades in line by line */}
                    <span
                      className={`absolute inset-0 border-l-2 border-[#d95829] bg-[#d95829]/[0.09] transition-opacity duration-500 motion-reduce:transition-none ${
                        cited && s.lines > n - 42 ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <span className="relative w-10 shrink-0 select-none pr-3 text-right tabular-nums text-neutral-400">
                      {n}
                    </span>
                    <code
                      className={`relative whitespace-pre transition-colors duration-500 motion-reduce:transition-none ${
                        cited && s.lines > n - 42 ? 'text-neutral-900' : ''
                      }`}
                    >
                      {code}
                    </code>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
