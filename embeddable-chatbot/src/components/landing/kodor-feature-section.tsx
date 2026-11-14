import React from 'react';

// ============================================================================
// Four feature cards. Glass icons are drawn here (no icon library); each card
// carries a small product-shaped illustration built from glass panels.
// ============================================================================

// ---------------------------------------------------------------------------
// Icons: one 24px grid, 1.5 stroke, round caps, drawn here. Each glyph is a
// single crisp outline plus one solid terracotta element. The tile is the only
// glass: a frosted square with a hairline edge.
// ---------------------------------------------------------------------------
interface GlyphProps {
  dark: boolean;
}

function GlassTile({ dark, children }: { dark: boolean; children: React.ReactNode }) {
  return (
    <div
      className={`inline-flex h-12 w-12 items-center justify-center rounded-[14px] backdrop-blur-md ${
        dark
          ? 'bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14),inset_0_1px_0_rgba(255,255,255,0.22)]'
          : 'bg-white/75 text-neutral-900 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.9),0_0_0_1px_rgba(28,25,23,0.06),0_8px_16px_-10px_rgba(120,50,20,0.3)]'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {children}
      </svg>
    </div>
  );
}

// Memory: a chip, two pins a side, a solid core.
function MemoryIcon({ dark }: GlyphProps) {
  return (
    <GlassTile dark={dark}>
      <rect x="6" y="6" width="12" height="12" rx="3" />
      <rect x="10" y="10" width="4" height="4" rx="1" fill="currentColor" stroke="none" className={dark ? 'text-[#ff9a70]' : 'text-[#d95829]'} />
      <path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
    </GlassTile>
  );
}

// Lines: a page with one band picked out.
function LinesIcon({ dark }: GlyphProps) {
  return (
    <GlassTile dark={dark}>
      <rect x="5" y="3" width="14" height="18" rx="3" />
      <path d="M8.5 7.5h4M8.5 17h3" />
      <rect x="8" y="10.5" width="8" height="3" rx="1.5" fill="currentColor" stroke="none" className={dark ? 'text-[#ff9a70]' : 'text-[#d95829]'} />
    </GlassTile>
  );
}

// Embed: code brackets with a solid slash.
function EmbedIcon({ dark }: GlyphProps) {
  return (
    <GlassTile dark={dark}>
      <path d="M8.5 8 4.5 12l4 4M15.5 8l4 4-4 4" />
      <path d="m13.5 6.5-3 11" stroke="currentColor" strokeWidth="2" className={dark ? 'text-[#ff9a70]' : 'text-[#d95829]'} />
    </GlassTile>
  );
}

// Stop: a shield held shut by a bar.
function StopIcon({ dark }: GlyphProps) {
  return (
    <GlassTile dark={dark}>
      <path d="M12 3 19 6v5.5c0 4.4-2.9 7.4-7 9.5-4.1-2.1-7-5.1-7-9.5V6l7-3Z" />
      <rect x="8" y="11" width="8" height="2.2" rx="1.1" fill="currentColor" stroke="none" className={dark ? 'text-[#ff9a70]' : 'text-[#d95829]'} />
    </GlassTile>
  );
}
// ---------------------------------------------------------------------------
// Illustrations: small, product-shaped scenes made of glass panels.
// ---------------------------------------------------------------------------
function glass(dark: boolean) {
  return dark
    ? 'bg-white/[0.07] border border-white/15 shadow-[0_12px_28px_-14px_rgba(0,0,0,0.7)] backdrop-blur-md'
    : 'bg-white/60 border border-white/90 shadow-[0_12px_28px_-14px_rgba(120,50,20,0.35)] backdrop-blur-md';
}

function Bar({ w, dark, strong = false, accent = false }: { w: string; dark: boolean; strong?: boolean; accent?: boolean }) {
  const tone = accent
    ? 'bg-[#d95829]'
    : dark
    ? strong
      ? 'bg-white/55'
      : 'bg-white/20'
    : strong
    ? 'bg-neutral-800/70'
    : 'bg-neutral-900/20';
  return <span className={`block h-1.5 rounded-full ${tone}`} style={{ width: w }} />;
}

// 1. Sealed documents: three sheets stacked, the front one carries a seal.
function MemoryArt() {
  return (
    <div className="relative h-[170px] w-[210px]" aria-hidden="true">
      <div className={`absolute left-6 right-6 top-0 h-[110px] rounded-2xl ${glass(false)} opacity-60`} />
      <div className={`absolute left-3 right-3 top-4 h-[110px] rounded-2xl ${glass(false)} opacity-80`} />
      <div className={`absolute inset-x-0 top-8 h-[120px] rounded-2xl p-4 ${glass(false)}`}>
        <div className="flex items-start justify-between">
          <div className="space-y-2 pt-1">
            <Bar w="84px" dark={false} strong />
            <Bar w="62px" dark={false} />
            <Bar w="74px" dark={false} />
          </div>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-b from-[#ee7a4d] to-[#c64f27] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_8px_-2px_rgba(198,79,39,0.6)]">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m4 8.5 2.8 2.8L12 5.5" />
            </svg>
          </span>
        </div>
        <div className="mt-5 space-y-2">
          <Bar w="100%" dark={false} />
          <Bar w="70%" dark={false} />
        </div>
      </div>
    </div>
  );
}

// 2. Line citation: a source panel with a highlighted range.
function LinesArt() {
  const rows = [
    { n: 41, w: '72%', hit: false },
    { n: 42, w: '58%', hit: true },
    { n: 43, w: '66%', hit: true },
    { n: 44, w: '40%', hit: true },
    { n: 45, w: '52%', hit: false },
  ];
  return (
    <div className="relative w-[216px]" aria-hidden="true">
      <div className={`overflow-hidden rounded-2xl ${glass(true)}`}>
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs text-white/60">
          <span className="font-mono">auth/session.ts</span>
          <span>Lines 42–44</span>
        </div>
        <div className="py-2">
          {rows.map((r) => (
            <div
              key={r.n}
              className={`flex h-6 items-center gap-3 border-l-2 pl-3 pr-4 ${
                r.hit ? 'border-[#d95829] bg-[#d95829]/25' : 'border-transparent'
              }`}
            >
              <span className={`w-5 text-right font-mono text-xs tabular-nums ${r.hit ? 'text-white/90' : 'text-white/35'}`}>
                {r.n}
              </span>
              <Bar w={r.w} dark strong={r.hit} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// 3. Embedded widget: a question and a cited answer.
function EmbedArt() {
  return (
    <div className="w-[216px] space-y-2.5" aria-hidden="true">
      <div className="flex justify-end">
        <div className="rounded-2xl rounded-br-md bg-[#1c1917] px-3.5 py-2.5 shadow-[0_8px_16px_-8px_rgba(28,25,23,0.6)]">
          <div className="space-y-1.5">
            <Bar w="92px" dark strong />
            <Bar w="56px" dark />
          </div>
        </div>
      </div>
      <div className={`rounded-2xl rounded-bl-md p-3.5 ${glass(false)}`}>
        <div className="space-y-2">
          <Bar w="100%" dark={false} strong />
          <Bar w="82%" dark={false} />
          <Bar w="64%" dark={false} />
        </div>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#d95829]/12 px-2.5 py-1 text-xs font-medium text-[#b94518] shadow-[inset_0_0_0_1px_rgba(217,88,41,0.2)]">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#d95829] text-[11px] font-medium text-white">1</span>
          <span className="font-mono">auth/session.ts</span>
        </div>
      </div>
    </div>
  );
}

// 4. A question with no source: the answer is held at a gate.
function StopArt() {
  return (
    <div className="w-[216px] space-y-2.5" aria-hidden="true">
      <div className="flex justify-end">
        <div className="rounded-2xl rounded-br-md bg-white/15 px-3.5 py-2.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]">
          <div className="space-y-1.5">
            <Bar w="86px" dark strong />
            <Bar w="48px" dark />
          </div>
        </div>
      </div>
      <div className={`relative overflow-hidden rounded-2xl rounded-bl-md p-3.5 ${glass(true)}`}>
        <div className="space-y-2 opacity-40">
          <Bar w="100%" dark />
          <Bar w="76%" dark />
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="h-[3px] flex-1 rounded-full bg-[#d95829]" />
          <span className="text-xs font-medium text-white/80">No exact source</span>
          <span className="h-[3px] w-4 rounded-full bg-[#d95829]" />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Cards
// ---------------------------------------------------------------------------
type Card = {
  Icon: React.ComponentType<GlyphProps>;
  Art: React.ComponentType;
  title: string;
  body: string;
  dark: boolean;
  /** Which edge the terracotta wash rises from. */
  wash: 'bottom' | 'top';
};

const CARDS: Card[] = [
  {
    Icon: MemoryIcon,
    Art: MemoryArt,
    title: 'Documents held in memory',
    body: 'Each file is mounted in a virtual partition in RAM and sealed with SHA-256, so what you cite is what you uploaded.',
    dark: false,
    wash: 'bottom',
  },
  {
    Icon: LinesIcon,
    Art: LinesArt,
    title: 'Every claim has a line number',
    body: 'Answers are pinned to an exact line range in your docs, so anyone can open the source and check.',
    dark: true,
    wash: 'top',
  },
  {
    Icon: EmbedIcon,
    Art: EmbedArt,
    title: 'One script tag to embed',
    body: 'Add the widget to any site. Visitors get answers with citations they can open in place.',
    dark: false,
    wash: 'bottom',
  },
  {
    Icon: StopIcon,
    Art: StopArt,
    title: 'Stops when it can’t prove it',
    body: 'If nothing matches an exact source span, Docket declines to answer instead of guessing.',
    dark: true,
    wash: 'top',
  },
];

// One hue only: terracotta fading into the card's own surface.
function washStyle({ dark, wash }: Pick<Card, 'dark' | 'wash'>): React.CSSProperties {
  const strength = dark ? 0.5 : 0.26;
  const direction = wash === 'bottom' ? 'to top' : 'to bottom';
  return {
    backgroundImage: `linear-gradient(${direction}, rgba(217, 88, 41, ${strength}) 0%, rgba(217, 88, 41, ${
      strength * 0.45
    }) 32%, rgba(217, 88, 41, 0) 66%)`,
  };
}

export function KodorFeatureSection() {
  return (
    <section
      id="features"
      className="w-full bg-[#fbfaf8] px-4 sm:px-8 lg:px-12 py-16 sm:py-20 border-t border-neutral-200/40"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {CARDS.map(({ Icon, Art, title, body, dark, wash }) => (
            <article
              key={title}
              className={`relative flex h-[560px] flex-col overflow-hidden rounded-[28px] p-7 ${
                dark
                  ? 'bg-[#1c1917] text-white'
                  : 'bg-[#f4f2ee] text-neutral-900 border border-neutral-200/70'
              }`}
            >
              {/* Colour wash, two-thirds of the card tall */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 h-[66%] ${wash === 'bottom' ? 'bottom-0' : 'top-0'}`}
                style={washStyle({ dark, wash })}
              />

              <div className="relative">
                <Icon dark={dark} />
              </div>

              <div className="relative flex flex-1 items-center justify-center py-4">
                <Art />
              </div>

              <div className="relative min-h-[184px] space-y-3">
                <h3 className="font-serif text-2xl font-normal leading-[1.2] tracking-[-0.015em] text-balance">{title}</h3>
                <p className={`font-sans text-[15px] leading-[1.55] text-pretty ${dark ? 'text-neutral-300' : 'text-neutral-600'}`}>
                  {body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
