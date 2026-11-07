"use client";

import React from "react";
import { RubricExplorer } from "@/components/rubric-explorer";

export function ProofExplorerSection() {
  return (
    <section className="py-16 sm:py-20 space-y-6">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Live AST Proof Explorer
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Click through the six evaluation disciplines to inspect real syntax trees and line citation rules.
        </p>
      </div>

      <RubricExplorer />
    </section>
  );
}

export default ProofExplorerSection;

