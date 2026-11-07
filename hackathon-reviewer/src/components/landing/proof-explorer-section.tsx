"use client";

import React from "react";
import { RubricExplorer } from "@/components/rubric-explorer";
import { Terminal } from "lucide-react";

export function ProofExplorerSection() {
  return (
    <section id="proof-explorer" className="py-16 sm:py-24 space-y-8">
      {/* Section Header */}
      <div className="space-y-3 max-w-2xl text-left">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-neutral-100 dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/70 text-[11px] font-mono text-neutral-600 dark:text-neutral-300">
          <Terminal className="w-3.5 h-3.5 text-[#1E66F5]" />
          <span>SYNTAX CITATION ENGINE</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100">
          Live AST Proof Explorer
        </h2>

        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed font-normal">
          Inspect real syntax trees, in-memory traversal queries, and line citation rules across all six grand-final disciplines with zero hallucinations.
        </p>
      </div>

      {/* Explorer Component */}
      <RubricExplorer />
    </section>
  );
}

export default ProofExplorerSection;
