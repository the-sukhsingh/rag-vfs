"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Plus, ArrowRight } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Can I build anything?",
    answer:
      "Yes. Every hackathon is open innovation, with no shared problem statement. Five AI judges score product, engineering, business, design and originality. Organizers can change the criteria and weights.",
  },
  {
    question: "Does Quorum run my code?",
    answer:
      "No. Quorum makes a shallow clone with git hooks and LFS turned off, reads the files as text and never executes them. Agents only read files and quote line numbers.",
  },
  {
    question: "What if my demo claims something the code doesn’t do?",
    answer:
      "The fact-check marks that claim unsupported. When an agent cites lines to back a claim, Quorum looks them up in the clone. If the lines don’t exist, the claim is downgraded, and judges give no credit for unsupported claims.",
  },
  {
    question: "Why must my demo video be public on YouTube?",
    answer:
      "Gemini watches the video from its YouTube link, and it can only open public videos. Unlisted and private videos can’t be reviewed.",
  },
  {
    question: "How does the arena pick a winner?",
    answer:
      "Quorum pairs projects with similar judge profiles. Signed-in people get one vote per match, and nobody can vote in a match their own project is in. Judge scores stay hidden until voting closes. The result then blends judges and votes, 70/30 by default.",
  },
  {
    question: "Can I run a hackathon with my team?",
    answer:
      "Yes. Create an organizer account, create the hackathon and add co-organizers by email. They can manage it once they sign in with an organizer account on that email. Each account has one role, so use a separate email to take part as a participant.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const shouldReduceMotion = useReducedMotion();

  const toggleItem = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="py-16 sm:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left Column: Heading & Subtext */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.15] text-slate-900 dark:text-foreground [text-wrap:balance]">
            Questions people ask first
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-[44ch] [text-wrap:pretty]">
            Answers for organizers and participants before they start.
          </p>

          <div className="pt-2">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Still stuck?{" "}
              <a
                href="mailto:judges@kiroween.dev"
                className="font-medium text-[#1E66F5] dark:text-blue-400 hover:underline underline-offset-2 inline-flex items-center gap-1 transition-colors duration-150"
              >
                Email the Quorum team
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </p>
          </div>
        </div>

        {/* Right Column: Clean, Minimal Hairline Accordion */}
        <div className="lg:col-span-7">
          <div className="divide-y divide-slate-200/80 dark:divide-white/10 border-y border-slate-200/80 dark:border-white/10">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;

              return (
                <div key={item.question} className="transition-colors duration-150">
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    className="w-full py-5 sm:py-6 flex items-start justify-between text-left gap-4 cursor-pointer select-none group"
                    aria-expanded={isOpen}
                  >
                    <span
                      className={`font-semibold text-base sm:text-[17px] leading-snug tracking-[-0.01em] [text-wrap:balance] transition-colors duration-150 ${
                        isOpen
                          ? "text-[#1E66F5] dark:text-blue-400"
                          : "text-slate-900 dark:text-slate-100 group-hover:text-slate-950 dark:group-hover:text-white"
                      }`}
                    >
                      {item.question}
                    </span>

                    <motion.div
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-colors duration-150 mt-0.5 ${
                        isOpen
                          ? "border-[#1E66F5] bg-[#1E66F5] text-white"
                          : "border-slate-200/90 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.03] text-slate-400 dark:text-slate-500 group-hover:border-slate-300 dark:group-hover:border-white/20 group-hover:text-slate-700 dark:group-hover:text-slate-200"
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </motion.div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key={`content-${idx}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{
                          height: "auto",
                          opacity: 1,
                          transition: shouldReduceMotion
                            ? { duration: 0.15 }
                            : {
                                height: { duration: 0.28, ease: [0.2, 0, 0, 1] },
                                opacity: { duration: 0.2, delay: 0.04 },
                              },
                        }}
                        exit={{
                          height: shouldReduceMotion ? "auto" : 0,
                          opacity: 0,
                          transition: shouldReduceMotion
                            ? { duration: 0.15 }
                            : {
                                height: { duration: 0.22, ease: [0.2, 0, 0, 1] },
                                opacity: { duration: 0.14 },
                              },
                        }}
                        className="overflow-hidden"
                      >
                        <div className="pb-6 pt-0 pr-8">
                          <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed font-normal max-w-[65ch] [text-wrap:pretty]">
                            {item.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
