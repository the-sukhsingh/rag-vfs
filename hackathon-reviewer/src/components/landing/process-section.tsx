"use client";

import React from "react";
import {
  VfsIngestCard,
  RubricDeckCard,
  ProofLoupeCard,
  DurablePipelineCard,
} from "./process-cards";
import {
  DuoVfsFolderIcon,
  DuoGroqLpuIcon,
  DuoLineProofsIcon,
  DuoDurablePipelineIcon,
} from "./process-icons";

export function ProcessSection() {
  return (
    <section id="process" className="py-16 sm:py-24 space-y-10">
      {/* Section Header */}
      <div className="space-y-3 text-left max-w-2xl">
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
          <div className="relative p-6 sm:p-8 md:p-10 border-b md:border-r border-neutral-200/80 dark:border-neutral-800/80 flex flex-col justify-between space-y-6 overflow-hidden group">
            {/* Header & Editorial Description */}
            <div className="space-y-3 z-10">
              <div className="flex items-center gap-3">
                {/* Glassy Duotone Icon Container */}
                <div className="relative size-10 rounded-xl bg-gradient-to-b from-blue-500/20 via-blue-500/10 to-transparent dark:from-blue-500/30 dark:via-blue-500/15 dark:to-transparent backdrop-blur-md border border-blue-400/40 dark:border-blue-400/25 shadow-[0_2px_8px_-1px_rgba(30,102,245,0.15),inset_0_1px_1px_rgba(255,255,255,0.7)] dark:shadow-[0_2px_8px_-1px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.2)] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.04]">
                  <DuoVfsFolderIcon />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                  In-Memory VFS Traversal
                </h3>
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
          <div className="relative p-6 sm:p-8 md:p-10 border-b border-neutral-200/80 dark:border-neutral-800/80 flex flex-col justify-between space-y-6 overflow-hidden group">
            {/* Header & Editorial Description */}
            <div className="space-y-3 z-10">
              <div className="flex items-center gap-3">
                {/* Glassy Duotone Icon Container */}
                <div className="relative size-10 rounded-xl bg-gradient-to-b from-amber-500/20 via-amber-500/10 to-transparent dark:from-amber-500/30 dark:via-amber-500/15 dark:to-transparent backdrop-blur-md border border-amber-400/40 dark:border-amber-400/25 shadow-[0_2px_8px_-1px_rgba(245,158,11,0.15),inset_0_1px_1px_rgba(255,255,255,0.7)] dark:shadow-[0_2px_8px_-1px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.2)] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.04]">
                  <DuoGroqLpuIcon />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                  Groq LPU™ Rubric Scoring
                </h3>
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
          <div className="relative p-6 sm:p-8 md:p-10 border-b md:border-b-0 md:border-r border-neutral-200/80 dark:border-neutral-800/80 flex flex-col justify-between space-y-6 overflow-hidden group">
            {/* Header & Editorial Description */}
            <div className="space-y-3 z-10">
              <div className="flex items-center gap-3">
                {/* Glassy Duotone Icon Container */}
                <div className="relative size-10 rounded-xl bg-gradient-to-b from-rose-500/20 via-rose-500/10 to-transparent dark:from-rose-500/30 dark:via-rose-500/15 dark:to-transparent backdrop-blur-md border border-rose-400/40 dark:border-rose-400/25 shadow-[0_2px_8px_-1px_rgba(229,72,77,0.15),inset_0_1px_1px_rgba(255,255,255,0.7)] dark:shadow-[0_2px_8px_-1px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.2)] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.04]">
                  <DuoLineProofsIcon />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                  Deterministic Line Proofs
                </h3>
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
          <div className="relative p-6 sm:p-8 md:p-10 flex flex-col justify-between space-y-6 overflow-hidden group">
            {/* Header & Editorial Description */}
            <div className="space-y-3 z-10">
              <div className="flex items-center gap-3">
                {/* Glassy Duotone Icon Container */}
                <div className="relative size-10 rounded-xl bg-gradient-to-b from-emerald-500/20 via-emerald-500/10 to-transparent dark:from-emerald-500/30 dark:via-emerald-500/15 dark:to-transparent backdrop-blur-md border border-emerald-400/40 dark:border-emerald-400/25 shadow-[0_2px_8px_-1px_rgba(16,185,129,0.15),inset_0_1px_1px_rgba(255,255,255,0.7)] dark:shadow-[0_2px_8px_-1px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.2)] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.04]">
                  <DuoDurablePipelineIcon />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 tracking-tight">
                  Durable Pipeline &amp; Live Sync
                </h3>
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
