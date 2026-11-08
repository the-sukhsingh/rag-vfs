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
  HelpCircle,
  ArrowRight,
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
    <section className="py-14 sm:py-16 space-y-10 max-w-3xl mx-auto">
      {/* Sleek, Centered Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-3 text-center"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/20 bg-blue-500/10 text-xs font-mono font-medium text-[#1E66F5] dark:text-blue-400">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Frequently Asked Questions</span>
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Everything you need to know
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
          Deep-dive specifications on our in-memory VFS sandboxing, deterministic AST parsing, and cryptographic audit proofs.
        </p>
      </motion.div>

      {/* Sleek Accordion Cards Stack */}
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
              transition={{
                duration: 0.35,
                delay: idx * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`rounded-2xl sm:rounded-[22px] border transition-all duration-300 overflow-hidden ${
                isOpen
                  ? "bg-white dark:bg-card border-[#1E66F5]/40 dark:border-[#1E66F5]/40 shadow-[0_4px_24px_-6px_rgba(30,102,245,0.12)] dark:shadow-[0_4px_24px_-6px_rgba(30,102,245,0.22),inset_0_1px_0_0_rgba(255,255,255,0.06)]"
                  : "bg-white/80 dark:bg-card/70 border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 hover:bg-white dark:hover:bg-card shadow-2xs"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleItem(idx)}
                className="w-full p-5 sm:p-6 flex items-center justify-between text-left gap-4 cursor-pointer select-none group"
                aria-expanded={isOpen}
              >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  {/* Modern index pill */}
                  <span
                    className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg font-mono text-xs font-bold shrink-0 transition-all duration-200 ${
                      isOpen
                        ? "bg-[#1E66F5] text-white shadow-[0_0_12px_rgba(30,102,245,0.4)]"
                        : "bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-white/[0.06] group-hover:border-slate-300 dark:group-hover:border-white/15 group-hover:text-slate-700 dark:group-hover:text-slate-300"
                    }`}
                  >
                    {item.num}
                  </span>

                  <h3
                    className={`font-semibold text-sm sm:text-[15.5px] leading-snug tracking-tight transition-colors duration-200 ${
                      isOpen
                        ? "text-[#1E66F5] dark:text-blue-400"
                        : "text-slate-900 dark:text-slate-100 group-hover:text-slate-950 dark:group-hover:text-white"
                    }`}
                  >
                    {item.question}
                  </h3>
                </div>

                {/* Sleek circular indicator with rotating chevron */}
                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 border transition-all duration-200 ${
                    isOpen
                      ? "border-blue-200/80 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] dark:text-blue-400 shadow-2xs"
                      : "border-slate-200/70 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.03] text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-200 group-hover:border-slate-300 dark:group-hover:border-white/20"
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
                        opacity: { duration: 0.24, delay: 0.05 },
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
                    {/* Fine divider */}
                    <div className="mx-5 sm:mx-6 border-t border-slate-100 dark:border-white/[0.07]" />

                    <div className="px-5 sm:px-6 pt-4 pb-5 sm:pb-6 space-y-4">
                      <p className="text-xs sm:text-[13.5px] text-slate-600 dark:text-slate-300/90 leading-relaxed pl-1 sm:pl-10">
                        {item.answer}
                      </p>

                      <div className="pt-3 border-t border-slate-100/80 dark:border-white/[0.05] flex flex-wrap items-center justify-between gap-2 pl-1 sm:pl-10 text-[11px] font-mono">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50/70 dark:bg-blue-950/40 text-[#1E66F5] dark:text-blue-400 font-medium border border-blue-200/50 dark:border-blue-900/40">
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.badge}</span>
                        </span>

                        <span className="inline-flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/80 dark:bg-emerald-400/80" />
                          <span>{item.tag}</span>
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

      {/* Sleek bottom support strip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="rounded-2xl border border-dashed border-slate-200/90 dark:border-white/10 p-5 sm:p-6 text-center space-y-2 bg-slate-50/40 dark:bg-card/40"
      >
        <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-200">
          Have questions about custom rubric AST queries or multi-track hackathons?
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Inspect the{" "}
          <span className="font-mono text-[#1E66F5] dark:text-blue-400 font-medium">
            AST Syntax Query Specification
          </span>{" "}
          or configure live weights in your Settings studio.
        </p>
      </motion.div>
    </section>
  );
}

export default FaqSection;
