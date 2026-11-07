"use client";

import React from "react";
import {
  VfsIngestCard,
  RubricDeckCard,
  ProofLoupeCard,
  DurablePipelineCard,
} from "./process-cards";

export function ProcessSection() {
  return (
    <section className="py-16 sm:py-24 space-y-12">
      {/* Section Header */}
      <div className="space-y-2.5 text-left max-w-2xl">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          A process tuned for deterministic proof
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed font-normal">
          Mount, evaluate, prove, and publish. Nothing is accepted without an AST line verification.
        </p>
      </div>

      {/* 2x2 Precision Quadrant Grid with Bespoke Non-Generic Background */}
      <div className="relative rounded-3xl border border-neutral-200/80 dark:border-white/[0.07] bg-[#FAFBFD] dark:bg-[#0B0C11] overflow-hidden shadow-2xs">
        {/* Layer 1: Atmospheric Ambient Vignette Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(30,102,245,0.07),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(30,102,245,0.12),transparent_70%)] pointer-events-none" />

        {/* Layer 2: Bespoke Staggered Coordinate Matrix Pattern (Fades softly toward borders) */}
        <div
          className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-25"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
            backgroundSize: "28px 28px",
            maskImage:
              "radial-gradient(ellipse 70% 65% at 50% 50%, #000 20%, transparent 95%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 65% at 50% 50%, #000 20%, transparent 95%)",
          }}
        />

        {/* Layer 3: Precision Architectural Corner Alignment Reticles */}
        <div className="absolute top-3 left-3 w-3 h-3 border-t border-l border-neutral-400/50 dark:border-white/20 pointer-events-none select-none" />
        <div className="absolute top-3 right-3 w-3 h-3 border-t border-r border-neutral-400/50 dark:border-white/20 pointer-events-none select-none" />
        <div className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-neutral-400/50 dark:border-white/20 pointer-events-none select-none" />
        <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-neutral-400/50 dark:border-white/20 pointer-events-none select-none" />

        {/* Center Intersection Reticle */}
        <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 items-center justify-center font-mono text-[10px] text-neutral-400 dark:text-neutral-600 pointer-events-none select-none z-20">
          +
        </div>

        {/* 2x2 Grid of Minimal Quadrants */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2">
          {/* ================================================================== */}
          {/* Quadrant 1: VFS Traversal                                          */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 border-b md:border-r border-neutral-200/60 dark:border-white/[0.05] flex flex-col justify-between space-y-6">
            <div className="flex-1 flex items-center justify-center py-2">
              <VfsIngestCard />
            </div>

            <div className="flex items-start gap-3.5 pt-1">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#1E66F5] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                1
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  VFS Traversal
                </strong>{" "}
                mounts repository AST into memory buffers in under 210ms with zero hallucination.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 2: Rubric Evaluation                                      */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 border-b border-neutral-200/60 dark:border-white/[0.05] flex flex-col justify-between space-y-6">
            <div className="flex-1 flex items-center justify-center py-2">
              <RubricDeckCard />
            </div>

            <div className="flex items-start gap-3.5 pt-1">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F59E0B] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                2
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  Rubric Evaluation
                </strong>{" "}
                scores code across 6 strict Grand-Final disciplines with deterministic criteria.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 3: Line Proofs                                            */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 md:border-r border-neutral-200/60 dark:border-white/[0.05] flex flex-col justify-between space-y-6">
            <div className="flex-1 flex items-center justify-center py-2">
              <ProofLoupeCard />
            </div>

            <div className="flex items-start gap-3.5 pt-1">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F43F5E] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                3
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  Line Proofs
                </strong>{" "}
                citation loupe locks onto exact AST line spans for every awarded point.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 4: Durable Orchestration                                  */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="flex-1 flex items-center justify-center py-2">
              <DurablePipelineCard />
            </div>

            <div className="flex items-start gap-3.5 pt-1">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F97316] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                4
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  Durable Orchestration
                </strong>{" "}
                with Inngest workflows, mutex locks, and immutable leaderboard records.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
