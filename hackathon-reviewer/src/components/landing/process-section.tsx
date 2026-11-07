"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FolderGit2,
  ShieldCheck,
  Layers,
  FileCode2,
  CheckCircle2,
  ArrowRight,
  Terminal,
  Cpu,
  Clock,
  Sparkles,
  ExternalLink,
} from "lucide-react";

export function ProcessSection() {
  return (
    <section className="py-16 sm:py-20 space-y-10">
      {/* Section Header */}
      <div className="space-y-2 text-left">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          A process tuned for momentum
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
          Mount, traverse, extract, and prove. Nothing gets lost in the handoff.
        </p>
      </div>

      {/* 2x2 Grid of High-Fidelity UI Artifact Preview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
        {/* ================================================================== */}
        {/* Card 1: In-Memory VFS Traversal (Royal Blue Accent)                 */}
        {/* ================================================================== */}
        <div className="group flex flex-col space-y-4">
          {/* Top UI Preview Window Container */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-card/60 p-4 sm:p-5 overflow-hidden transition-all duration-200 group-hover:border-slate-300 dark:group-hover:border-white/20 shadow-2xs">
            {/* Window Chrome Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60 dark:border-white/10 text-[11px] font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-2 text-slate-500 dark:text-slate-400 text-[10px] hidden sm:inline">
                  vfs://ram/stellar-tickets
                </span>
              </div>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[10px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                &lt; 210ms Index
              </span>
            </div>

            {/* Mock VFS File System Explorer */}
            <div className="bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200/70 dark:border-white/10 p-3 sm:p-4 font-mono text-xs space-y-2.5 shadow-2xs">
              <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-100 dark:border-white/5 pb-2">
                <span>AST Node Inspection</span>
                <span className="text-[#1E66F5] dark:text-blue-400 font-semibold">42 files in RAM</span>
              </div>

              {/* Tree Rows */}
              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between py-1 px-2 rounded-md bg-blue-50/60 dark:bg-blue-950/40 text-slate-800 dark:text-slate-200">
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-[#1E66F5]">📄</span>
                    <span className="font-semibold truncate">src/auth/auth.service.ts</span>
                  </div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 shrink-0 font-medium">
                    Lines 54-82 · AST Matched
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 px-2 rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5">
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-amber-500">📄</span>
                    <span className="truncate">src/booking/booking.service.ts</span>
                  </div>
                  <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                    Mutex Lock Detected
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 px-2 rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5">
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-slate-400">📄</span>
                    <span className="truncate">src/common/config/env.ts</span>
                  </div>
                  <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                    Zod Schema Verified
                  </span>
                </div>
              </div>

              {/* Verified Code Proof Callout */}
              <div className="mt-2 p-2 rounded-lg bg-slate-900 text-slate-100 dark:bg-black/80 text-[10px] leading-relaxed border border-slate-800">
                <span className="text-emerald-400 font-bold">✓ AST Citation:</span>{" "}
                <span className="text-slate-300">
                  Dual-token refresh rotation with atomic database lock verified in memory.
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Label & Description Area */}
          <div className="space-y-1.5 text-left">
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-md bg-[#1E66F5] text-white flex items-center justify-center text-[10px] font-bold shrink-0 shadow-xs">
                <FolderGit2 className="w-3 h-3" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                In-Memory VFS Traversal
              </h3>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Repositories are cloned directly into memory-backed nodes with zero host disk I/O. AST line coordinates and dependencies are indexed in under 210ms.
            </p>
          </div>
        </div>

        {/* ================================================================== */}
        {/* Card 2: Deterministic 60-pt Rubrics (Amber Accent)                 */}
        {/* ================================================================== */}
        <div className="group flex flex-col space-y-4">
          {/* Top UI Preview Window Container */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-card/60 p-4 sm:p-5 overflow-hidden transition-all duration-200 group-hover:border-slate-300 dark:group-hover:border-white/20 shadow-2xs">
            {/* Window Chrome Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60 dark:border-white/10 text-[11px] font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-2 text-slate-500 dark:text-slate-400 text-[10px] hidden sm:inline">
                  rubrics://60-point-standard
                </span>
              </div>
              <span className="text-amber-600 dark:text-amber-400 font-semibold text-[10px]">
                58 / 60 pts · 96.6%
              </span>
            </div>

            {/* Mock Rubrics Calibration Breakdown */}
            <div className="bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200/70 dark:border-white/10 p-3 sm:p-4 font-mono text-xs space-y-3 shadow-2xs">
              {/* Discipline 1: Auth & Session */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">1. Authentication &amp; Sessions</span>
                  <span className="text-amber-600 dark:text-amber-400 font-bold">10 / 10 pts</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: "100%" }} />
                </div>
              </div>

              {/* Discipline 2: Route Protection */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">2. Route Guards &amp; RBAC</span>
                  <span className="text-amber-600 dark:text-amber-400 font-bold">10 / 10 pts</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: "100%" }} />
                </div>
              </div>

              {/* Discipline 3: Concurrency & Locks */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">3. Concurrency Transactions</span>
                  <span className="text-amber-600 dark:text-amber-400 font-bold">10 / 10 pts</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: "100%" }} />
                </div>
              </div>

              {/* Discipline 4: Starter Extensions */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">4. Starter Extensions</span>
                  <span className="text-slate-700 dark:text-slate-300 font-bold">8 / 10 pts</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: "80%" }} />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Label & Description Area */}
          <div className="space-y-1.5 text-left">
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-md bg-amber-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0 shadow-xs">
                <ShieldCheck className="w-3 h-3" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Deterministic 60-pt Rubrics
              </h3>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Auth, concurrency, route guards, modular architecture, and state verified with mathematical proofs. Complete consistency with zero LLM subjectivity.
            </p>
          </div>
        </div>

        {/* ================================================================== */}
        {/* Card 3: Durable Inngest Orchestration (Rose Accent)               */}
        {/* ================================================================== */}
        <div className="group flex flex-col space-y-4">
          {/* Top UI Preview Window Container */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-card/60 p-4 sm:p-5 overflow-hidden transition-all duration-200 group-hover:border-slate-300 dark:group-hover:border-white/20 shadow-2xs">
            {/* Window Chrome Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60 dark:border-white/10 text-[11px] font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-2 text-slate-500 dark:text-slate-400 text-[10px] hidden sm:inline">
                  inngest://workflows/judge-repo
                </span>
              </div>
              <span className="text-rose-600 dark:text-rose-400 font-semibold text-[10px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                Durable Step Execution
              </span>
            </div>

            {/* Mock Inngest Workflow Step Pipeline */}
            <div className="bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200/70 dark:border-white/10 p-3 sm:p-4 font-mono text-xs space-y-2.5 shadow-2xs">
              <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-100 dark:border-white/5 pb-2">
                <span>Execution Timeline</span>
                <span className="text-rose-600 dark:text-rose-400 font-semibold">182ms Total Run</span>
              </div>

              {/* Step Sequence */}
              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between p-1.5 rounded-md bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="font-medium truncate">step.run(&quot;vfs-mount-ram&quot;)</span>
                  </div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">18ms</span>
                </div>

                <div className="flex items-center justify-between p-1.5 rounded-md bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="font-medium truncate">step.run(&quot;ast-syntax-extract&quot;)</span>
                  </div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">42ms</span>
                </div>

                <div className="flex items-center justify-between p-1.5 rounded-md bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="font-medium truncate">step.run(&quot;score-60pt-rubrics&quot;)</span>
                  </div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">110ms</span>
                </div>

                <div className="flex items-center justify-between p-1.5 rounded-md bg-rose-50/60 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span className="font-medium truncate">step.run(&quot;seal-cryptographic-hash&quot;)</span>
                  </div>
                  <span className="text-[10px] text-rose-600 dark:text-rose-400 font-mono">12ms</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Label & Description Area */}
          <div className="space-y-1.5 text-left">
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-md bg-rose-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0 shadow-xs">
                <Layers className="w-3 h-3" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Durable Inngest Orchestration
              </h3>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Serverless step functions guarantee sequential queue rate-limiting, exponential retry backoff on transient network faults, and zero dropped evaluations.
            </p>
          </div>
        </div>

        {/* ================================================================== */}
        {/* Card 4: Cryptographic Proof Logs (Emerald Accent)                  */}
        {/* ================================================================== */}
        <div className="group flex flex-col space-y-4">
          {/* Top UI Preview Window Container */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-card/60 p-4 sm:p-5 overflow-hidden transition-all duration-200 group-hover:border-slate-300 dark:group-hover:border-white/20 shadow-2xs">
            {/* Window Chrome Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60 dark:border-white/10 text-[11px] font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-2 text-slate-500 dark:text-slate-400 text-[10px] hidden sm:inline">
                  audit://sha256-proof-verifier
                </span>
              </div>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[10px]">
                100% Citation Proof
              </span>
            </div>

            {/* Mock Cryptographic Terminal Proof */}
            <div className="bg-slate-950 text-slate-100 rounded-xl border border-slate-800 p-3 sm:p-4 font-mono text-xs space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-slate-800 pb-2">
                <span className="text-emerald-400">$ kiroween audit --proofs</span>
                <span className="text-slate-400">SHA-256 Valid</span>
              </div>

              <div className="space-y-1 text-[10.5px] leading-relaxed">
                <div>
                  <span className="text-slate-400">commit:</span>{" "}
                  <span className="text-sky-300">7f8c4b12ae93...82d0</span>
                </div>
                <div>
                  <span className="text-slate-400">citation:</span>{" "}
                  <span className="text-emerald-300">src/auth/auth.service.ts:54-82</span>
                </div>
                <div>
                  <span className="text-slate-400">proof:</span>{" "}
                  <span className="text-amber-300">HMAC-SHA256 signature match</span>
                </div>
                <div>
                  <span className="text-slate-400">verdict:</span>{" "}
                  <span className="text-emerald-400 font-bold">10/10 Awarded · Zero Drift</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500">
                <span>Deterministic Proof Sealed</span>
                <span className="text-emerald-400 font-semibold">Dispute-Free</span>
              </div>
            </div>
          </div>

          {/* Bottom Label & Description Area */}
          <div className="space-y-1.5 text-left">
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-md bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0 shadow-xs">
                <FileCode2 className="w-3 h-3" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Cryptographic Proof Logs
              </h3>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Points are rejected unless accompanied by exact source file and line range proofs. Every score is linked to a SHA-256 commit hash for dispute-free judging.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProcessSection;
