"use client";

import React from "react";
import {
  FolderGit2,
  Sliders,
  FileSearch,
  Workflow,
  Sparkles,
} from "lucide-react";
import {
  VfsIngestCard,
  RubricDeckCard,
  ProofLoupeCard,
  DurablePipelineCard,
} from "./process-cards";

export function ProcessSection() {
  return (
    <section id="process" className="py-16 sm:py-24 space-y-10">
      {/* Section Header */}
      <div className="space-y-3 text-left max-w-2xl">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[#1E66F5]/10 text-[#1E66F5] border border-blue-200/50 dark:border-blue-900/50">
          <Sparkles className="size-3 text-[#1E66F5]" />
          <span>Autonomous Evaluation Pipeline</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100">
          How the Hackathon Reviewer Works
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed font-normal">
          From raw GitHub repository to verified line citations and instant leaderboard rank in seconds.
        </p>
      </div>

      {/* 2x2 Quadrant Grid Framed on Structured Container */}
      <div className="relative rounded-3xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#0c0d12] overflow-hidden shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* ================================================================== */}
          {/* Card 1: In-Memory VFS Traversal                                    */}
          {/* Slanted lines direction: 45deg                                     */}
          {/* ================================================================== */}
          <div className="relative p-6 sm:p-8 md:p-10 border-b md:border-r border-neutral-200/80 dark:border-neutral-800/80 flex flex-col justify-between space-y-6 overflow-hidden">
            {/* Header & Editorial Description */}
            <div className="space-y-2.5 z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="size-8 rounded-xl bg-[#1E66F5]/10 text-[#1E66F5] border border-blue-500/20 flex items-center justify-center shrink-0">
                    <FolderGit2 className="size-4" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                    In-Memory VFS Traversal
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400 font-semibold px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800/80 border border-neutral-200/60 dark:border-neutral-700/60">
                  0ms Disk I/O
                </span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 [text-wrap:pretty]">
                Mounts GitHub repositories into an ephemeral virtual file system in RAM, extracting AST syntax nodes and business logic signatures without touching physical disk.
              </p>
            </div>

            {/* Framed Visual Graphic Stage */}
            <div className="relative w-full h-[220px] sm:h-[240px] rounded-2xl border border-neutral-200/70 dark:border-neutral-800/70 bg-neutral-50/50 dark:bg-neutral-950/40 overflow-hidden flex items-center justify-center">
              {/* Slanted Lines Pattern (45deg) with Radial Falloff */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.20] dark:opacity-[0.12] text-blue-500/60"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(45deg, currentColor 0, currentColor 1px, transparent 1px, transparent 10px)",
                  maskImage: "radial-gradient(ellipse at center, black 65%, transparent 100%)",
                  WebkitMaskImage: "radial-gradient(ellipse at center, black 65%, transparent 100%)",
                }}
              />
              <div className="relative z-10 w-full h-full flex items-center justify-center p-2">
                <VfsIngestCard />
              </div>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Card 2: Groq LPU™ Rubric Scoring                                   */}
          {/* Slanted lines direction: -45deg                                    */}
          {/* ================================================================== */}
          <div className="relative p-6 sm:p-8 md:p-10 border-b border-neutral-200/80 dark:border-neutral-800/80 flex flex-col justify-between space-y-6 overflow-hidden">
            {/* Header & Editorial Description */}
            <div className="space-y-2.5 z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="size-8 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center shrink-0">
                    <Sliders className="size-4" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                    Groq LPU™ Rubric Scoring
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-amber-600 dark:text-amber-400 font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
                  &lt; 8ms Latency
                </span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 [text-wrap:pretty]">
                Judges submissions against the 6 hackathon criteria with ultra-low latency LPU inference, generating objective point distributions simultaneously.
              </p>
            </div>

            {/* Framed Visual Graphic Stage */}
            <div className="relative w-full h-[220px] sm:h-[240px] rounded-2xl border border-neutral-200/70 dark:border-neutral-800/70 bg-neutral-50/50 dark:bg-neutral-950/40 overflow-hidden flex items-center justify-center">
              {/* Slanted Lines Pattern (-45deg) with Radial Falloff */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.20] dark:opacity-[0.12] text-amber-500/60"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(-45deg, currentColor 0, currentColor 1px, transparent 1px, transparent 10px)",
                  maskImage: "radial-gradient(ellipse at center, black 65%, transparent 100%)",
                  WebkitMaskImage: "radial-gradient(ellipse at center, black 65%, transparent 100%)",
                }}
              />
              <div className="relative z-10 w-full h-full flex items-center justify-center p-2">
                <RubricDeckCard />
              </div>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Card 3: Deterministic Line Proofs                                  */}
          {/* Slanted lines direction: 60deg                                     */}
          {/* ================================================================== */}
          <div className="relative p-6 sm:p-8 md:p-10 border-b md:border-b-0 md:border-r border-neutral-200/80 dark:border-neutral-800/80 flex flex-col justify-between space-y-6 overflow-hidden">
            {/* Header & Editorial Description */}
            <div className="space-y-2.5 z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="size-8 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center shrink-0">
                    <FileSearch className="size-4" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                    Deterministic Line Proofs
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-rose-600 dark:text-rose-400 font-semibold px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/20">
                  AST Verified
                </span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 [text-wrap:pretty]">
                Extracts AST-verified source line citations for every awarded point, providing tamper-proof code proofs with zero hallucinations.
              </p>
            </div>

            {/* Framed Visual Graphic Stage */}
            <div className="relative w-full h-[220px] sm:h-[240px] rounded-2xl border border-neutral-200/70 dark:border-neutral-800/70 bg-neutral-50/50 dark:bg-neutral-950/40 overflow-hidden flex items-center justify-center">
              {/* Slanted Lines Pattern (60deg) with Radial Falloff */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.20] dark:opacity-[0.12] text-rose-500/60"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(60deg, currentColor 0, currentColor 1px, transparent 1px, transparent 10px)",
                  maskImage: "radial-gradient(ellipse at center, black 65%, transparent 100%)",
                  WebkitMaskImage: "radial-gradient(ellipse at center, black 65%, transparent 100%)",
                }}
              />
              <div className="relative z-10 w-full h-full flex items-center justify-center p-2">
                <ProofLoupeCard />
              </div>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Card 4: Durable Pipeline & Live Sync                               */}
          {/* Slanted lines direction: -60deg                                    */}
          {/* ================================================================== */}
          <div className="relative p-6 sm:p-8 md:p-10 flex flex-col justify-between space-y-6 overflow-hidden">
            {/* Header & Editorial Description */}
            <div className="space-y-2.5 z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="size-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <Workflow className="size-4" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                    Durable Pipeline &amp; Live Sync
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  Live Sync DAG
                </span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 [text-wrap:pretty]">
                Orchestrates asynchronous review runs with Inngest durable serverless functions, auto-retrying failures, dispatching webhooks, and syncing the leaderboard.
              </p>
            </div>

            {/* Framed Visual Graphic Stage */}
            <div className="relative w-full h-[220px] sm:h-[240px] rounded-2xl border border-neutral-200/70 dark:border-neutral-800/70 bg-neutral-50/50 dark:bg-neutral-950/40 overflow-hidden flex items-center justify-center">
              {/* Slanted Lines Pattern (-60deg) with Radial Falloff */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.20] dark:opacity-[0.12] text-emerald-500/60"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(-60deg, currentColor 0, currentColor 1px, transparent 1px, transparent 10px)",
                  maskImage: "radial-gradient(ellipse at center, black 65%, transparent 100%)",
                  WebkitMaskImage: "radial-gradient(ellipse at center, black 65%, transparent 100%)",
                }}
              />
              <div className="relative z-10 w-full h-full flex items-center justify-center p-2">
                <DurablePipelineCard />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
