"use client";

import React from "react";
import { RubricExplorer } from "@/components/rubric-explorer";
import { Terminal } from "lucide-react";

export function ProofExplorerSection() {
  return (
    <section id="proof-explorer" className="py-16 sm:py-24 space-y-8">
      {/* Section Header */}
      <div className="space-y-3 max-w-2xl text-left">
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
