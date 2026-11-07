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
    <section id="process" className="py-16 sm:py-24 space-y-10">
      {/* Section Header */}
      <div className="space-y-2 text-left max-w-2xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100">
          A process tuned for momentum
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed font-normal">
          Mount, evaluate, prove, and stay in sync. Nothing gets lost in the handoff.
        </p>
      </div>

      {/* 2x2 Quadrant Grid Framed on Subtle Stippled Canvas */}
      <div className="relative rounded-3xl border border-neutral-200/90 dark:border-neutral-800 bg-[radial-gradient(#d4d4d8_1.25px,transparent_1.25px)] dark:bg-[radial-gradient(#27272a_1.25px,transparent_1.25px)] [background-size:16px_16px] bg-white dark:bg-[#0c0d12] overflow-hidden shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* ================================================================== */}
          {/* Quadrant 1: VFS Traversal (Design Studio Form)                     */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 border-b md:border-r border-dashed border-neutral-300 dark:border-neutral-800 flex flex-col justify-between space-y-8">
            <div className="flex-1 flex items-center justify-center">
              <VfsIngestCard />
            </div>

            <div className="flex items-start gap-3.5 pt-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#1E66F5] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                1
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  VFS Traversal
                </strong>{" "}
                with top notch attention to detail for every AST node.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 2: Rubric Evaluation (Smartphone Device Form)             */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 border-b border-dashed border-neutral-300 dark:border-neutral-800 flex flex-col justify-between space-y-8">
            <div className="flex-1 flex items-center justify-center">
              <RubricDeckCard />
            </div>

            <div className="flex items-start gap-3.5 pt-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F59E0B] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                2
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  Rubric Evaluation
                </strong>{" "}
                with the latest stack and 60-point rules, performance optimized and scalable.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 3: Line Proofs (Tactile Motion Slider Form)               */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 md:border-r border-dashed border-neutral-300 dark:border-neutral-800 flex flex-col justify-between space-y-8">
            <div className="flex-1 flex items-center justify-center">
              <ProofLoupeCard />
            </div>

            <div className="flex items-start gap-3.5 pt-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F43F5E] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                3
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  Line Proofs
                </strong>{" "}
                that feel intentional and verify every awarded point without hallucination.
              </p>
            </div>
          </div>

          {/* ================================================================== */}
          {/* Quadrant 4: Durable Orchestration (Team Chat Window Form)          */}
          {/* ================================================================== */}
          <div className="p-6 sm:p-10 flex flex-col justify-between space-y-8">
            <div className="flex-1 flex items-center justify-center">
              <DurablePipelineCard />
            </div>

            <div className="flex items-start gap-3.5 pt-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F97316] text-white font-bold text-xs sm:text-sm flex items-center justify-center shrink-0">
                4
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
                <strong className="font-bold text-neutral-900 dark:text-neutral-100">
                  Durable Orchestration
                </strong>{" "}
                with clear and concise Inngest workflows, regular leaderboard updates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
