"use client";

import React, { useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProofDemo } from "./proof-demo";
import { PROOFS } from "./proof-data";

export function ProofExplorerSection() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const proof = PROOFS[active];

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + PROOFS.length) % PROOFS.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="proof-explorer" className="pf-section py-16 sm:py-24 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3 max-w-2xl text-left">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 [text-wrap:balance]">
            Every claim is checked against the code
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed [text-wrap:pretty]">
            If a cited line does not exist in the repo, the claim is downgraded. Pick one to see it checked.
          </p>
        </div>
        <Link
          href="/hackathons"
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E66F5]/50 rounded-sm"
        >
          <span>See live reviews</span>
          <ArrowRight className="size-3.5 text-neutral-400 transition-transform duration-150 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="space-y-4">
        <div role="tablist" aria-label="Claims from demo videos" className="pf-tabs">
          {PROOFS.map((p, i) => (
            <button
              key={p.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${p.id}`}
              aria-selected={i === active}
              aria-controls={`${id}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`pf-tab ${
                i === active
                  ? "text-neutral-900 dark:text-neutral-100"
                  : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${proof.id}`}>
          <ProofDemo proof={proof} />
        </div>
      </div>
    </section>
  );
}

export default ProofExplorerSection;
