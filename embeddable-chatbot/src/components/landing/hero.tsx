import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Check,
  Copy,
  Terminal,
  FileCode,
  ShieldCheck,
  Cpu,
  Layers,
  Sparkles,
} from 'lucide-react';

interface SamplePrompt {
  id: string;
  query: string;
  file: string;
  lines: string;
  latency: string;
  codeSnippet: string;
  citedAnswer: string;
}

const SAMPLE_PROMPTS: SamplePrompt[] = [
  {
    id: 'refunds',
    query: 'What is the refund policy for annual enterprise plans?',
    file: '/vfs/billing/terms-of-service.md',
    lines: 'lines 84-96',
    latency: '82ms',
    codeSnippet: '84: ### Annual Enterprise Cancellations\n85: Subscriptions cancelled within 30 days of\n86: billing are refunded at a 100% prorated rate.\n87: Enterprise SLA guarantees apply without penalty.',
    citedAnswer: 'Annual enterprise subscriptions are eligible for a 100% prorated refund within 30 days of renewal with zero SLA penalty.',
  },
  {
    id: 'webhooks',
    query: 'What is the webhook retry policy and signature header?',
    file: '/vfs/api/webhooks-spec.json',
    lines: 'lines 142-155',
    latency: '94ms',
    codeSnippet: '142: "retry_schedule": [10, 60, 300, 1800],\n143: "max_attempts": 4,\n144: "signature_header": "X-RAGVFS-Signature-256",\n145: "timeout_ms": 3500',
    citedAnswer: 'Webhooks retry 4 times over [10s, 60s, 5m, 30m] with HMAC SHA-256 signatures passed in X-RAGVFS-Signature-256.',
  },
  {
    id: 'domains',
    query: 'Can I restrict the embeddable widget to specific domains?',
    file: '/vfs/security/domain-cors.md',
    lines: 'lines 31-40',
    latency: '78ms',
    codeSnippet: '31: ## Origin Domain Whitelisting\n32: Workspace tokens automatically reject\n33: requests whose HTTP Origin header is not\n34: explicitly registered in your bot settings.',
    citedAnswer: 'Yes. Unlisted HTTP Origins receive an instant 403 response before the LLM pipeline is invoked, protecting your token pool.',
  },
];

export function HeroSection() {
  const [copied, setCopied] = useState(false);
  const [activePromptIdx, setActivePromptIdx] = useState(0);

  const activePrompt = SAMPLE_PROMPTS[activePromptIdx];
  const snippet = `<script src="https://rag-vfs.internal/widget.js" data-workspace-id="acme-saas"></script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="pt-6 sm:pt-10 pb-12 sm:pb-16 max-w-6xl mx-auto px-4 sm:px-6">
      {/* ==================================================================== */}
      {/* 1. THE MASSIVE CANVAS CARD (LAYOUT DIRECTLY FROM OPNEST & LINKLETTER) */}
      {/* ==================================================================== */}
      <div className="relative rounded-3xl sm:rounded-[36px] border border-neutral-200/80 bg-gradient-to-b from-neutral-50/70 via-white to-neutral-50/50 p-6 sm:p-10 lg:p-14 shadow-xs overflow-hidden">
        {/* Subtle ambient corner glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-neutral-100/80 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-neutral-200/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* ----------------------------------------------------------------- */}
          {/* LEFT COLUMN: EDITORIAL HEADLINE, TERRACOTTA UNDERLINE & CTAS      */}
          {/* ----------------------------------------------------------------- */}
          <div className="lg:col-span-7 space-y-6">
            {/* Top pill badge with pulsing live status */}
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-neutral-200/70 px-3.5 py-1 text-xs font-medium text-neutral-800 shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="font-mono text-[11px] text-neutral-600">
                In-Memory POSIX VFS · Zero Hallucinations
              </span>
            </div>

            {/* Master Headline with Hand-Drawn Organic Terracotta Underline */}
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-neutral-900 leading-[1.12]">
                Your customer questions deserve{' '}
                <span className="relative inline-block whitespace-nowrap">
                  <span className="relative z-10 text-neutral-900">verifiable answers.</span>
                  {/* Organic hand-drawn terracotta underline SVG inspired by Image 1 (LinkLetter) */}
                  <svg
                    className="absolute -bottom-1.5 left-0 w-full h-3 text-[#d96b43]/85 overflow-visible"
                    viewBox="0 0 250 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M2.5 9.5C62.5 3.5 178.5 2 247.5 7.5C188.5 4.5 73.5 6.5 18.5 12"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </h1>
            </div>

            {/* Subtitle with calm editorial lead */}
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-xl">
              Documents are mounted into an in-memory virtual file system on the spot. Every response runs sandboxed inspection tools to cite exact file line ranges before generating a single word.
            </p>

            {/* Action Buttons & Microcopy (LinkLetter & Opnest Style) */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/knowledge"
                  className="h-10 inline-flex items-center gap-2 rounded-full bg-neutral-900 px-5 text-xs font-medium text-white hover:bg-neutral-800 transition-colors shadow-xs cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Open Knowledge Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <Link
                  to="/docs"
                  className="h-10 inline-flex items-center rounded-full bg-neutral-100 hover:bg-neutral-200/80 px-4 text-xs font-medium text-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Read Architecture Specs
                </Link>
              </div>

              {/* Microcopy below CTA */}
              <p className="text-[11px] text-neutral-400 font-mono flex items-center gap-2 flex-wrap">
                <span>First 10,000 queries free</span>
                <span className="text-neutral-300">•</span>
                <span>No credit card required</span>
                <span className="text-neutral-300">•</span>
                <span>Sub-110ms cache latency</span>
              </p>
            </div>

            {/* Minimalist 1-Line Embed Snippet */}
            <div className="pt-2">
              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white border border-neutral-200/80 text-xs font-mono shadow-2xs">
                <div className="flex items-center gap-2 overflow-x-auto pr-2 select-all">
                  <span className="text-neutral-400 select-none">$</span>
                  <span className="text-neutral-800 truncate text-[11px]">{snippet}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="h-7 inline-flex items-center gap-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200/80 text-neutral-800 px-3 text-[11px] font-medium transition-colors shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-neutral-500" />
                      <span>Copy Embed</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* ----------------------------------------------------------------- */}
          {/* RIGHT COLUMN: TACTILE VFS VERIFICATION NODE & FLOATING TAGS       */}
          {/* (COMBINES OPNEST KEYBOARD OBJECT & LINKLETTER RISING MOCKUP)      */}
          {/* ----------------------------------------------------------------- */}
          <div className="lg:col-span-5 relative">
            {/* FLOATING COLLABORATIVE / VERIFICATION TAGS (LIKE OPNEST IMAGE 2) */}
            <div className="absolute -top-3 left-4 z-20 rounded-full bg-emerald-500 text-white px-2.5 py-0.5 text-[10px] font-mono font-medium shadow-sm flex items-center gap-1 select-none pointer-events-none">
              <ShieldCheck className="h-3 w-3" />
              <span>& deterministic-verified</span>
            </div>

            <div className="absolute -bottom-3 right-6 z-20 rounded-full bg-neutral-900 text-white px-2.5 py-0.5 text-[10px] font-mono text-[10px] shadow-sm flex items-center gap-1 select-none pointer-events-none">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              <span>latency · {activePrompt.latency}</span>
            </div>

            <div className="absolute top-1/2 -right-3 -translate-y-1/2 z-20 hidden sm:flex rounded-full bg-white border border-neutral-200/80 px-2.5 py-0.5 text-[10px] font-mono text-neutral-600 shadow-xs items-center gap-1 select-none pointer-events-none">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
              <span>SHA-256 verified</span>
            </div>

            {/* TACTILE VFS HARDWARE CARD */}
            <div className="rounded-3xl border border-neutral-200/90 bg-white p-5 space-y-4 shadow-sm relative z-10">
              {/* Card Window Header */}
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
                  <div className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
                  <div className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
                  <span className="ml-2 font-mono text-[11px] text-neutral-400">
                    rag-vfs://sandbox-proc-88
                  </span>
                </div>
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-mono text-emerald-700 font-medium">
                  active session
                </span>
              </div>

              {/* Interactive Prompt Picker Pills */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 block">
                  Simulate Customer Prompt:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PROMPTS.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePromptIdx(idx)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                        activePromptIdx === idx
                          ? 'bg-neutral-900 text-white shadow-2xs'
                          : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60'
                      }`}
                    >
                      {p.id === 'refunds'
                        ? 'Refund Terms'
                        : p.id === 'webhooks'
                        ? 'Webhooks'
                        : 'Domain Whitelisting'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Query Display */}
              <div className="p-2.5 rounded-xl bg-neutral-50/80 border border-neutral-100 text-xs text-neutral-900">
                <span className="font-mono text-[10px] text-neutral-400 block mb-0.5">User prompt</span>
                <p className="font-medium">"{activePrompt.query}"</p>
              </div>

              {/* VFS Sandboxed Line Inspection View */}
              <div className="rounded-xl bg-neutral-950 p-3 text-[11px] font-mono text-neutral-300 space-y-2">
                <div className="flex items-center justify-between text-[10px] text-neutral-400 border-b border-neutral-800 pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <FileCode className="h-3 w-3 text-sky-400" />
                    <span className="text-neutral-300">{activePrompt.file}</span>
                  </div>
                  <span className="text-emerald-400 font-semibold">{activePrompt.lines}</span>
                </div>
                <pre className="text-neutral-300 whitespace-pre-wrap leading-relaxed overflow-x-auto text-[10.5px]">
                  {activePrompt.codeSnippet}
                </pre>
              </div>

              {/* Certified Output Answer with Citation Badge */}
              <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-200/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-semibold text-emerald-800 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 text-emerald-600" />
                    100% Deterministic Verified Response
                  </span>
                  <span className="text-[10px] font-mono text-emerald-700 bg-white border border-emerald-200 px-1.5 py-0.5 rounded-md">
                    verified {activePrompt.lines}
                  </span>
                </div>
                <p className="text-xs text-emerald-950 leading-relaxed font-sans">
                  {activePrompt.citedAnswer}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
