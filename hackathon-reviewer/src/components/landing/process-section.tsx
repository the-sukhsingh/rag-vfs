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
          {/* Quadrant 1: In-Memory VFS Traversal                                */}
          {/* Slanted lines direction: 45deg (bottom-left to top-right)           */}
          {/* ================================================================== */}
          <div className="relative p-6 sm:p-10 border-b md:border-r border-dashed border-neutral-300 dark:border-neutral-800 flex flex-col justify-between space-y-8 overflow-hidden">
            {/* Slanted Lines Background Pattern (45deg) */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.28] dark:opacity-[0.16] text-blue-500/70 dark:text-blue-400/50"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(45deg, currentColor 0, currentColor 1px, transparent 1px, transparent 18px)",
              }}
            />

            {/* Illustration */}
            <div className="relative z-10 flex-1 flex items-center justify-center py-2">
              <VfsIngestCard />
            </div>

            {/* Description with Background Fade for Crisp Visibility */}
            <div className="relative z-10 -mx-6 sm:-mx-10 -mb-6 sm:-mb-10 p-6 sm:p-8 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-[#0c0d12] dark:via-[#0c0d12]/95 dark:to-transparent pt-12 space-y-2">
              <div className="flex items-center gap-2">
                <div className="size-7 rounded-lg bg-[#1E66F5]/10 text-[#1E66F5] flex items-center justify-center shrink-0">
                  <FolderGit2 className="size-3.5" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100">
                  In-Memory VFS Traversal
                </h3>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                Mounts GitHub repositories into an ephemeral virtual file system in RAM, extracting AST syntax nodes and business logic signatures without touching disk.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 2: Groq LPU™ Rubric Scoring                               */}
          {/* Slanted lines direction: -45deg (top-left to bottom-right)         */}
          {/* ================================================================== */}
          <div className="relative p-6 sm:p-10 border-b border-dashed border-neutral-300 dark:border-neutral-800 flex flex-col justify-between space-y-8 overflow-hidden">
            {/* Slanted Lines Background Pattern (-45deg) */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.28] dark:opacity-[0.16] text-amber-500/70 dark:text-amber-400/50"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(-45deg, currentColor 0, currentColor 1px, transparent 1px, transparent 18px)",
              }}
            />

            {/* Illustration */}
            <div className="relative z-10 flex-1 flex items-center justify-center py-2">
              <RubricDeckCard />
            </div>

            {/* Description with Background Fade for Crisp Visibility */}
            <div className="relative z-10 -mx-6 sm:-mx-10 -mb-6 sm:-mb-10 p-6 sm:p-8 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-[#0c0d12] dark:via-[#0c0d12]/95 dark:to-transparent pt-12 space-y-2">
              <div className="flex items-center gap-2">
                <div className="size-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                  <Sliders className="size-3.5" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100">
                  Groq LPU™ Rubric Scoring
                </h3>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                Judges submissions against the 6 hackathon criteria with ultra-low latency LPU inference, generating objective point distributions in under 200ms.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 3: Deterministic Line Proofs                              */}
          {/* Slanted lines direction: 60deg (steep forward slant)               */}
          {/* ================================================================== */}
          <div className="relative p-6 sm:p-10 md:border-r border-dashed border-neutral-300 dark:border-neutral-800 flex flex-col justify-between space-y-8 overflow-hidden">
            {/* Slanted Lines Background Pattern (60deg) */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.28] dark:opacity-[0.16] text-rose-500/70 dark:text-rose-400/50"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(60deg, currentColor 0, currentColor 1px, transparent 1px, transparent 18px)",
              }}
            />

            {/* Illustration */}
            <div className="relative z-10 flex-1 flex items-center justify-center py-2">
              <ProofLoupeCard />
            </div>

            {/* Description with Background Fade for Crisp Visibility */}
            <div className="relative z-10 -mx-6 sm:-mx-10 -mb-6 sm:-mb-10 p-6 sm:p-8 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-[#0c0d12] dark:via-[#0c0d12]/95 dark:to-transparent pt-12 space-y-2">
              <div className="flex items-center gap-2">
                <div className="size-7 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
                  <FileSearch className="size-3.5" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100">
                  Deterministic Line Proofs
                </h3>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                Extracts AST-verified source line citations for every awarded point, providing tamper-proof code proofs with zero hallucinations.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 4: Durable Pipeline & Live Sync                           */}
          {/* Slanted lines direction: -60deg (steep backward slant)              */}
          {/* ================================================================== */}
          <div className="relative p-6 sm:p-10 flex flex-col justify-between space-y-8 overflow-hidden">
            {/* Slanted Lines Background Pattern (-60deg) */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.28] dark:opacity-[0.16] text-emerald-500/70 dark:text-emerald-400/50"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(-60deg, currentColor 0, currentColor 1px, transparent 1px, transparent 18px)",
              }}
            />

            {/* Illustration */}
            <div className="relative z-10 flex-1 flex items-center justify-center py-2">
              <DurablePipelineCard />
            </div>

            {/* Description with Background Fade for Crisp Visibility */}
            <div className="relative z-10 -mx-6 sm:-mx-10 -mb-6 sm:-mb-10 p-6 sm:p-8 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-[#0c0d12] dark:via-[#0c0d12]/95 dark:to-transparent pt-12 space-y-2">
              <div className="flex items-center gap-2">
                <div className="size-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Workflow className="size-3.5" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100">
                  Durable Pipeline &amp; Live Sync
                </h3>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                Orchestrates asynchronous review runs with Inngest durable serverless functions, auto-retrying failures, dispatching webhooks, and updating the leaderboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
