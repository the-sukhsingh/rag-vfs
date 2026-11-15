import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Ban, Check, FileCode, FileText, MemoryStick, X } from 'lucide-react';

// ============================================================================
// Four feature tiles as one bento: dark hero, light, light, dark, so
// neighbours contrast across and down. Copy sits at the top of each tile; the
// picture below is one component of the product, pinned to the tile and
// bleeding off its foot. Each tile does one small thing as it scrolls in.
// ============================================================================

// Fires once when the tile is 35% visible. Without IntersectionObserver or with
// reduced motion the finished frame shows immediately.
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, on] as const;
}

const delay = (ms: number) => ({ transitionDelay: `${ms}ms` });
const ease = 'transition-all duration-700 ease-out motion-reduce:transition-none';

function Badge({ children }: { children: string }) {
  return (
    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#d95829] font-sans text-[10px] font-medium leading-none text-white">
      {children}
    </span>
  );
}

function Filler({ w, dark = false }: { w: string; dark?: boolean }) {
  return (
    <span
      className={`block h-1.5 rounded-full ${dark ? 'bg-white/15' : 'bg-neutral-900/[0.09]'}`}
      style={{ width: w }}
    />
  );
}

// ---------------------------------------------------------------------------
// 1. Every claim has a line number (hero, dark)
// ---------------------------------------------------------------------------
const REFUND_CODE = [
  { n: 116, code: 'function refundDays(plan) {', cited: false },
  { n: 117, code: '  if (plan === "pro") {', cited: true },
  { n: 118, code: '    return 30;', cited: true },
  { n: 119, code: '  }', cited: true },
  { n: 120, code: '  return 14;', cited: false },
  { n: 121, code: '}', cited: false },
  { n: 122, code: '', cited: false },
  { n: 123, code: 'export const REFUND_FEE = 0;', cited: false },
  { n: 124, code: '', cited: false },
  { n: 125, code: 'export default refundDays;', cited: false },
];

function LinesArt({ on }: { on: boolean }) {
  return (
    <>
      <div className="absolute inset-x-6 -bottom-10 top-10 overflow-hidden rounded-t-2xl border border-white/10 bg-[#26211f] sm:inset-x-8">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3 font-sans text-xs text-white/55">
          <FileCode className="h-3.5 w-3.5 text-white/40" strokeWidth={1.75} />
          <span className="font-mono text-white/75">billing/refunds.ts</span>
          <span className="ml-auto">Lines 117–119</span>
        </div>
        <div className="py-2 font-mono text-xs leading-6 text-white/45">
          {REFUND_CODE.map(({ n, code, cited }) => (
            <div key={n} className="relative flex">
              <span
                className={`absolute inset-0 border-l-2 border-[#d95829] bg-[#d95829]/25 ${ease} ${
                  cited && on ? 'opacity-100' : 'opacity-0'
                }`}
                style={delay(500 + (n - 117) * 150)}
              />
              <span className="relative w-12 shrink-0 select-none pr-4 text-right tabular-nums text-white/25">{n}</span>
              <code className={`relative whitespace-pre ${cited ? 'text-white' : ''}`}>{code}</code>
            </div>
          ))}
        </div>
      </div>

      {/* The claim, straddling the top edge of the source it cites */}
      <div
        className={`absolute right-4 top-0 w-[250px] rounded-2xl bg-white p-3.5 font-sans shadow-[0_16px_32px_-12px_rgba(0,0,0,0.6)] sm:right-8 ${ease} ${
          on ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
        }`}
        style={delay(250)}
      >
        <p className="text-[13px] leading-[1.45] text-neutral-900">
          Pro plans can be refunded within 30 days.
          <span className="ml-1.5 inline-flex translate-y-[-1px] align-middle">
            <Badge>1</Badge>
          </span>
        </p>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// 2. Documents held in memory (light)
// ---------------------------------------------------------------------------
const FILES = [
  { name: 'handbook.pdf', hash: 'a3f9…c21e' },
  { name: 'api-reference.md', hash: '7be0…94d1' },
  { name: 'changelog.md', hash: 'd412…08fa' },
];

function MemoryArt({ on }: { on: boolean }) {
  return (
    <div
      className={`absolute inset-x-6 -bottom-8 top-4 overflow-hidden rounded-t-2xl border border-neutral-200 bg-white font-sans shadow-[0_18px_36px_-18px_rgba(120,50,20,0.4)] sm:inset-x-8 ${ease} ${
        on ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      }`}
    >
      <div className="flex h-11 items-center gap-2 border-b border-neutral-200 px-4 text-xs text-neutral-500">
        <MemoryStick className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.75} />
        <span>In memory</span>
        <span className="ml-auto rounded-full bg-neutral-100 px-2 py-0.5 font-mono text-[11px] text-neutral-600">
          SHA-256
        </span>
      </div>

      {FILES.map(({ name, hash }, i) => (
        <div key={name} className="flex h-[52px] items-center gap-3 border-b border-neutral-100 px-4">
          <FileText className="h-4 w-4 shrink-0 text-neutral-400" strokeWidth={1.75} />
          <span className="min-w-0 flex-1 truncate text-[13px] text-neutral-800">{name}</span>
          <span className="font-mono text-[11px] text-neutral-500">{hash}</span>
          <span
            className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#d95829] text-white ${ease} ${
              on ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
            }`}
            style={delay(400 + i * 180)}
          >
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        </div>
      ))}

      {/* Rows the crop takes */}
      <div className="flex h-[52px] items-center gap-3 px-4">
        <span className="h-4 w-4 shrink-0 rounded bg-neutral-900/[0.07]" />
        <Filler w="96px" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. One script tag to embed (light)
// ---------------------------------------------------------------------------
function EmbedArt({ on }: { on: boolean }) {
  return (
    <>
      <div className="absolute inset-x-6 top-2 rounded-2xl bg-[#1c1917] px-4 pb-6 pt-4 font-mono text-xs leading-[22px] text-white/60 shadow-[0_14px_28px_-14px_rgba(28,25,23,0.6)] sm:inset-x-8">
        <div className="whitespace-pre">
          {'<script async'}
        </div>
        <div className="whitespace-pre">
          {'  '}
          <span className="text-[#ff9a70]">src</span>
          {'='}
          <span className="text-white">"https://docket.app/embed.js"</span>
        </div>
        <div className="whitespace-pre">
          {'  '}
          <span className="text-[#ff9a70]">data-docket</span>
          {'='}
          <span className="text-white">"acme"</span>
          {'></script>'}
        </div>
      </div>

      {/* The widget the tag produces, riding the snippet's lower edge */}
      <div
        className={`absolute -bottom-6 right-6 top-[96px] w-[224px] overflow-hidden rounded-t-2xl border border-neutral-200 bg-white font-sans shadow-[0_18px_36px_-14px_rgba(120,50,20,0.45)] sm:right-8 ${ease} ${
          on ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
        }`}
        style={delay(250)}
      >
        <div className="flex h-10 items-center justify-between border-b border-neutral-200 px-3.5 text-xs font-medium text-neutral-800">
          <span>Ask us anything</span>
          <X className="h-3.5 w-3.5 text-neutral-400" strokeWidth={1.75} />
        </div>
        <div className="space-y-2.5 p-3.5">
          <div className="space-y-2 pb-1">
            <Filler w="82%" />
            <Filler w="54%" />
          </div>
          <div className="flex justify-end">
            <p className="rounded-2xl rounded-br-md bg-[#1c1917] px-3 py-1.5 text-xs leading-5 text-white">
              Do you support SSO?
            </p>
          </div>
          <p className="text-xs leading-5 text-neutral-700">Yes. SAML SSO is on every plan.</p>
          <span
            className={`inline-flex h-6 items-center gap-1.5 rounded-full bg-[#d95829]/10 pl-1 pr-2.5 text-[11px] text-[#b94518] ${ease} ${
              on ? 'opacity-100' : 'opacity-0'
            }`}
            style={delay(800)}
          >
            <Badge>1</Badge>
            <span className="font-mono">security/sso.md</span>
          </span>
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// 4. Stops when it can't prove it (dark)
// ---------------------------------------------------------------------------
const SEARCHED = ['security-policy.md', 'vendor-faq.md', 'onboarding.pdf'];

function StopArt({ on }: { on: boolean }) {
  return (
    <>
      <div className="absolute right-6 top-0 sm:right-8">
        <p className="rounded-2xl rounded-br-md bg-white/10 px-3.5 py-2 font-sans text-[13px] leading-5 text-white">
          When does our SOC 2 report renew?
        </p>
      </div>

      <div
        className={`absolute inset-x-6 -bottom-8 top-[60px] overflow-hidden rounded-t-2xl border border-white/10 bg-[#26211f] font-sans sm:inset-x-8 ${ease} ${
          on ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
      >
        <div className="flex items-start gap-3 px-4 pb-4 pt-4">
          <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#d95829]/20 text-[#ff9a70]">
            <Ban className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-medium leading-5 text-white">No exact source found</p>
            <p className="text-[13px] leading-5 text-white/60">
              Checked 48 files. Nothing matches this question, so Docket won’t guess.
            </p>
          </div>
        </div>

        <div className="border-t border-white/10">
          {SEARCHED.map((name, i) => (
            <div key={name} className="flex h-10 items-center gap-3 border-b border-white/[0.06] px-4 text-[13px]">
              <FileText className="h-4 w-4 shrink-0 text-white/35" strokeWidth={1.75} />
              <span className="min-w-0 flex-1 truncate text-white/70">{name}</span>
              <span
                className={`text-xs text-white/40 ${ease} ${on ? 'opacity-100' : 'opacity-0'}`}
                style={delay(500 + i * 200)}
              >
                No match
              </span>
            </div>
          ))}
          <div className="flex h-10 items-center gap-3 px-4">
            <span className="h-4 w-4 shrink-0 rounded bg-white/10" />
            <Filler w="88px" dark />
          </div>
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Tiles
// ---------------------------------------------------------------------------
type Tile = {
  Art: (props: { on: boolean }) => ReactNode;
  title: string;
  body: string;
  dark: boolean;
  span: string;
  order?: string;
};

const TILES: Tile[] = [
  {
    Art: LinesArt,
    title: 'Every claim has a line number',
    body: 'Answers are pinned to an exact line range in your docs, so anyone can open the source and check.',
    dark: true,
    span: 'lg:col-span-7',
  },
  {
    Art: MemoryArt,
    title: 'Documents held in memory',
    body: 'Each file is mounted in a virtual partition in RAM and sealed with SHA-256, so what you cite is what you uploaded.',
    dark: false,
    span: 'lg:col-span-5',
  },
  {
    Art: EmbedArt,
    title: 'One script tag to embed',
    body: 'Add the widget to any site. Visitors get answers with citations they can open in place.',
    dark: false,
    span: 'lg:col-span-5',
    order: 'max-lg:order-4',
  },
  {
    Art: StopArt,
    title: 'Stops when it can’t prove it',
    body: 'If nothing matches an exact source span, Docket declines to answer instead of guessing.',
    dark: true,
    span: 'lg:col-span-7',
    order: 'max-lg:order-3',
  },
];

function FeatureTile({ tile, index }: { tile: Tile; index: number }) {
  const { Art, title, body, dark, span, order = '' } = tile;
  const [ref, on] = useInView<HTMLElement>();

  return (
    <article
      ref={ref}
      className={`relative flex min-h-[480px] flex-col overflow-hidden rounded-[28px] ${span} ${order} ${
        dark ? 'bg-[#1c1917] text-white' : 'border border-neutral-200/70 bg-[#f4f2ee] text-neutral-900'
      }`}
    >
      {/* One hue: terracotta rising from the foot, behind the picture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%]"
        style={{
          backgroundImage: `linear-gradient(to top, rgba(217,88,41,${dark ? 0.42 : 0.24}) 0%, rgba(217,88,41,${
            dark ? 0.16 : 0.1
          }) 40%, rgba(217,88,41,0) 100%)`,
        }}
      />

      <div className="relative max-w-[26rem] space-y-3 px-7 pt-7 sm:px-8 sm:pt-8">
        <h3 className="font-serif text-[26px] font-normal leading-[1.15] tracking-[-0.015em] text-balance sm:text-[28px]">
          {title}
        </h3>
        <p className={`font-sans text-[15px] leading-[1.55] text-pretty ${dark ? 'text-neutral-300' : 'text-neutral-600'}`}>
          {body}
        </p>
      </div>

      <div aria-hidden="true" className="relative mt-8 min-h-[270px] flex-1 select-none" style={delay(index * 100)}>
        <Art on={on} />
      </div>
    </article>
  );
}

export function KodorFeatureSection() {
  return (
    <section
      id="features"
      className="w-full border-t border-neutral-200/40 bg-[#fbfaf8] px-4 py-16 sm:px-8 sm:py-20 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
          {TILES.map((tile, i) => (
            <FeatureTile key={tile.title} tile={tile} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
