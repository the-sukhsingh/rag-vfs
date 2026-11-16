"use client";

import React, { useState } from "react";
import { ProcessDemo, type StepIndex } from "./process-demo";

const STEPS = [
  {
    title: "Mount in memory",
    body: "The repo loads into a virtual file system in RAM. AST nodes are read straight from it, and nothing touches disk.",
  },
  {
    title: "Score the rubric",
    body: "Groq LPU inference judges all six hackathon criteria at once and returns a point total.",
  },
  {
    title: "Prove every point",
    body: "Each awarded point cites source lines that are checked against the AST, so a claim without code is dropped.",
  },
  {
    title: "Rank on the board",
    body: "Inngest retries failed runs and syncs the result, and the leaderboard updates when the run finishes.",
  },
];

export function ProcessSection() {
  const [active, setActive] = useState<StepIndex>(0);

  return (
    <section id="process" className="py-16 sm:py-24 space-y-10">
      <div className="space-y-3 text-left max-w-2xl">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100">
          How the Hackathon Reviewer Works
        </h2>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed font-normal">
          From raw GitHub repository to verified line citations and leaderboard rank in seconds.
        </p>
      </div>

      <ProcessDemo onStep={setActive} />

      <ol className="pd-steps list-none m-0 p-0 text-neutral-900 dark:text-neutral-100">
        {STEPS.map((s, i) => (
          <li key={s.title} className="pd-step" data-active={active === i || undefined}>
            <span className="text-[11px] font-medium tabular-nums text-neutral-500 dark:text-neutral-400">
              0{i + 1}
            </span>
            <h3 className="mt-1 text-sm font-bold tracking-tight">{s.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400 [text-wrap:pretty]">
              {s.body}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
