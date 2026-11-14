import React, { useState } from 'react';
import {
  FileText,
  Shield,
  Zap,
  Layers,
  CheckCircle2,
  Lock,
  Globe2,
  Cpu,
  ArrowUpRight,
} from 'lucide-react';

export function KodorCardsSection() {
  const [activeEdgeNode, setActiveEdgeNode] = useState<'iad' | 'lhr' | 'sin'>('iad');

  return (
    <section id="architecture" className="py-12 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-mono text-neutral-600">
            <span>Architecture Pillars</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-neutral-900">
            Engineered for absolute accuracy.
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-xl leading-relaxed">
            Four core architectural innovations designed to eliminate hallucinations, enforce line-level auditability, and ensure sub-110ms response times.
          </p>
        </div>

        <span className="font-mono text-xs text-neutral-400 shrink-0">
          POSIX VFS · SPEC-2026.4
        </span>
      </div>

      {/* ==================================================================== */}
      {/* THE 4 TALL EDITORIAL CARDS (DIRECTLY FROM IMAGE 3 - KODOR)            */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* CARD 1: In-Memory POSIX VFS (Light Minimal Card) */}
        <div className="rounded-3xl border border-neutral-200/80 bg-neutral-50/60 p-6 flex flex-col justify-between h-[420px] transition-colors duration-150 shadow-xs group">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                01 · Architecture
              </span>
              <FileText className="h-4 w-4 text-neutral-700" />
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-neutral-900 leading-snug">
              In-Memory POSIX VFS
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Markdown, PDFs, and schemas are mounted into ephemeral virtual file systems directly inside memory.
            </p>
          </div>

          {/* Center Tactile Graphic: Virtual File System Memory Address Slice */}
          <div className="my-auto py-3">
            <div className="rounded-2xl bg-white border border-neutral-200/70 p-3.5 space-y-2.5 shadow-2xs">
              <div className="flex items-center justify-between font-mono text-[10px] text-neutral-400">
                <span>0x7FFE9B20</span>
                <span className="text-emerald-600 font-medium">mounted (12ms)</span>
              </div>
              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex items-center justify-between text-neutral-800">
                  <span className="truncate">/vfs/billing.md</span>
                  <span className="text-neutral-400 text-[10px]">64.2 KB</span>
                </div>
                <div className="flex items-center justify-between text-neutral-800">
                  <span className="truncate">/vfs/policies.json</span>
                  <span className="text-neutral-400 text-[10px]">118.4 KB</span>
                </div>
                <div className="flex items-center justify-between text-neutral-800">
                  <span className="truncate">/vfs/api-cors.md</span>
                  <span className="text-neutral-400 text-[10px]">22.1 KB</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Caption & Badge */}
          <div className="pt-3 border-t border-neutral-200/60 flex items-center justify-between text-[11px] font-mono text-neutral-500">
            <span>RAM Cache</span>
            <span className="text-neutral-900 font-medium">100% Deterministic</span>
          </div>
        </div>

        {/* CARD 2: Deterministic Sandboxed Verification (Deep Charcoal Card like Image 3 Card 2) */}
        <div className="rounded-3xl border border-neutral-800 bg-neutral-950 p-6 flex flex-col justify-between h-[420px] text-white shadow-md group">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                02 · Verification
              </span>
              <Shield className="h-4 w-4 text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-white leading-snug">
              Sandboxed Line Inspection
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Every factual assertion triggers isolated inspection tools to cross-verify exact line ranges on disk.
            </p>
          </div>

          {/* Center Tactile Graphic: Sandboxed Terminal Execution */}
          <div className="my-auto py-3">
            <div className="rounded-2xl bg-neutral-900/90 border border-neutral-800 p-3 space-y-2 text-[10px] font-mono text-neutral-300">
              <div className="flex items-center gap-1.5 text-neutral-400 border-b border-neutral-800 pb-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>sandbox_grep --line-number</span>
              </div>
              <div className="space-y-1 text-emerald-400">
                <div>[match] Line 42: "SLA refund"</div>
                <div>[match] Line 43: "30-day window"</div>
                <div className="text-neutral-400">[verified] SHA-256 0x9f2a</div>
              </div>
            </div>
          </div>

          {/* Bottom Caption */}
          <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-[11px] font-mono text-neutral-400">
            <span className="text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> Zero Hallucinations
            </span>
            <span className="text-neutral-300">Verified</span>
          </div>
        </div>

        {/* CARD 3: Sub-110ms Edge Routing (Light Minimal Interactive Node Card) */}
        <div className="rounded-3xl border border-neutral-200/80 bg-neutral-50/60 p-6 flex flex-col justify-between h-[420px] transition-colors duration-150 shadow-xs group">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                03 · Latency
              </span>
              <Zap className="h-4 w-4 text-amber-500" />
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-neutral-900 leading-snug">
              Sub-110ms Edge Latency
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Pre-warmed VFS sessions eliminate database cold starts and network roundtrips completely.
            </p>
          </div>

          {/* Center Graphic: Interactive Global Edge Nodes */}
          <div className="my-auto py-3">
            <div className="rounded-2xl bg-white border border-neutral-200/70 p-3 space-y-2.5 shadow-2xs">
              <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
                <span>Global Edge POPs</span>
                <span className="text-amber-600 font-medium">84ms median</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center font-mono">
                <button
                  type="button"
                  onClick={() => setActiveEdgeNode('iad')}
                  className={`p-1.5 rounded-xl border text-[10px] transition-colors cursor-pointer ${
                    activeEdgeNode === 'iad'
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  <div className="font-semibold">IAD</div>
                  <div className="text-[9px] opacity-75">38ms</div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveEdgeNode('lhr')}
                  className={`p-1.5 rounded-xl border text-[10px] transition-colors cursor-pointer ${
                    activeEdgeNode === 'lhr'
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  <div className="font-semibold">LHR</div>
                  <div className="text-[9px] opacity-75">44ms</div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveEdgeNode('sin')}
                  className={`p-1.5 rounded-xl border text-[10px] transition-colors cursor-pointer ${
                    activeEdgeNode === 'sin'
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  <div className="font-semibold">SIN</div>
                  <div className="text-[9px] opacity-75">68ms</div>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Caption */}
          <div className="pt-3 border-t border-neutral-200/60 flex items-center justify-between text-[11px] font-mono text-neutral-500">
            <span>Global POPs</span>
            <span className="text-neutral-900 font-medium">Zero Cold Starts</span>
          </div>
        </div>

        {/* CARD 4: Scoped Bot Groups & Governance (Deep Card like Image 3 Card 4) */}
        <div className="rounded-3xl border border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-6 flex flex-col justify-between h-[420px] text-white shadow-md group">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                04 · Governance
              </span>
              <Layers className="h-4 w-4 text-sky-400" />
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-white leading-snug">
              Multi-Bot Domain Scoping
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Isolate knowledge partitions between sales, support, and internal operations with CORS domain locks.
            </p>
          </div>

          {/* Center Graphic: Bot Topology Spheres & Micro-Credit Meter */}
          <div className="my-auto py-3">
            <div className="rounded-2xl bg-neutral-800/60 border border-neutral-700/60 p-3 space-y-2 text-[10px] font-mono text-neutral-300">
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Domain Lock</span>
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <Lock className="h-2.5 w-2.5" /> app.acme.com
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-neutral-700/40">
                <span className="text-neutral-400">Token Meter</span>
                <span className="text-sky-400 font-semibold">$0.0004 / call</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-neutral-700/60 overflow-hidden">
                <div className="h-full bg-sky-400 rounded-full" style={{ width: '64%' }} />
              </div>
            </div>
          </div>

          {/* Bottom Caption */}
          <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-[11px] font-mono text-neutral-400">
            <span>Governance</span>
            <span className="text-sky-300">Auditable Logs</span>
          </div>
        </div>
      </div>
    </section>
  );
}
