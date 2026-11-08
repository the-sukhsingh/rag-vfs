"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronDown,
  Layers,
  FileCode2,
  Cpu,
  Sliders,
  ShieldCheck,
  Code2,
} from "lucide-react";

interface FaqItem {
  num: string;
  tag: string;
  question: string;
  answer: string;
  badge: string;
  icon: React.ElementType;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    num: "01",
    tag: "RAM VFS Engine",
    question: "How does VFS prevent disk contamination and rogue execution?",
    answer:
      "Repositories are extracted entirely into memory-backed Virtual File System nodes without touching host disk storage. System calls, file unlinks, or background processes cannot contaminate the runtime. Once AST extraction finishes, garbage collection instantly frees the RAM buffer.",
    badge: "0 Disk I/O Writes",
    icon: Layers,
  },
  {
    num: "02",
    tag: "Deterministic AST",
    question: "Why are scoring verdicts mathematically guaranteed against LLM hallucinations?",
    answer:
      "Scores are never generated via unconstrained generative prompts. Every rubric requirement executes affirmative syntax queries directly against the parsed AST. Points are only credited when an exact node match and verifiable source file line range (e.g. L88–L97) are recorded in the proof.",
    badge: "Line Citation AST Proofs",
    icon: FileCode2,
  },
  {
    num: "03",
    tag: "Durable Orchestration",
    question: "How does the pipeline handle 100+ concurrent submissions before the deadline?",
    answer:
      "Built on durable Inngest workflows with strictly calibrated concurrency pools. When hundreds of contenders submit simultaneously in the final minutes, events are buffered without dropped webhooks, timeout errors, or server memory exhaustion.",
    badge: "80+ Worker Concurrency",
    icon: Cpu,
  },
  {
    num: "04",
    tag: "Custom Schema",
    question: "Can hackathon organizers customize scoring rubrics and point weights?",
    answer:
      "Yes. Organizers can configure custom rubric YAML or JSON schemas in the Settings studio—modifying AST query patterns, regex constraints, point weights across disciplines, and strict pass/fail gates for sponsored prize tracks.",
    badge: "YAML & JSON Live Calibration",
    icon: Sliders,
  },
  {
    num: "05",
    tag: "Audit Integrity",
    question: "How are judging disputes, appeals, and transparency resolved?",
    answer:
      "Every evaluation produces a tamper-proof JSON proof containing SHA-256 repo digests, evaluation timestamps, syntax citation targets, and raw execution logs. Contestants receive total transparency on exactly why points were awarded or deducted.",
    badge: "SHA-256 Cryptographic Audit",
    icon: ShieldCheck,
  },
  {
    num: "06",
    tag: "Polyglot Coverage",
    question: "Which languages, frameworks, and architecture patterns are supported?",
    answer:
      "Kiroween parses TypeScript/JavaScript, Python, Go, Rust, and Solidity out of the box. It verifies full-stack architectures including Next.js, FastAPI, Prisma, Dockerfiles, and database migration idempotency.",
    badge: "TS · Py · Go · Rust · Web3",
    icon: Code2,
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleItem = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="py-12 space-y-8 max-w-3xl mx-auto">
      {/* Centered, Compact Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-2 text-center"
      >
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Frequently asked questions
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
          Everything you need to know about deterministic AST judging, in-memory isolation, and submission SLAs.
        </p>
      </motion.div>

      {/* Compact Interactive Accordion Stack */}
      <div className="space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          const isOpen = openIndex === idx;

          return (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ duration: 0.35, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
              className={`rounded-2xl sm:rounded-[22px] border bg-white dark:bg-card transition-colors duration-200 overflow-hidden shadow-xs ${
                isOpen
                  ? "border-[#1E66F5]/40 dark:border-[#1E66F5]/40 ring-1 ring-[#1E66F5]/20 dark:ring-[#1E66F5]/20"
                  : "border-slate-200/90 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleItem(idx)}
                className="w-full p-5 sm:p-6 flex items-center justify-between text-left gap-4 cursor-pointer select-none group"
                aria-expanded={isOpen}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md font-mono text-[11px] font-bold shrink-0 transition-colors duration-200 ${
                      isOpen
                        ? "bg-[#1E66F5] text-white"
                        : "bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] border border-blue-200/60 dark:border-blue-900/40"
                    }`}
                  >
                    {item.num}
                  </span>
                  <h3
                    className={`font-bold text-sm sm:text-base leading-snug tracking-tight transition-colors duration-200 ${
                      isOpen
                        ? "text-[#1E66F5]"
                        : "text-slate-900 dark:text-slate-100 group-hover:text-[#1E66F5]"
                    }`}
                  >
                    {item.question}
                  </h3>
                </div>

                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors duration-200 ${
                    isOpen
                      ? "bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5]"
                      : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200"
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </motion.div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key={`content-${item.num}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{
                      height: "auto",
                      opacity: 1,
                      transition: {
                        height: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
                        opacity: { duration: 0.24, delay: 0.06 },
                      },
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                      transition: {
                        height: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
                        opacity: { duration: 0.16 },
                      },
                    }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0 space-y-4">
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed pl-9">
                        {item.answer}
                      </p>

                      <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 pl-9">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
                          <span>{item.badge}</span>
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                          {item.tag}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

export default FaqSection;



