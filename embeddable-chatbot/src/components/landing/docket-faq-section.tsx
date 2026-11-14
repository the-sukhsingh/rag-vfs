import React, { useState } from 'react';

interface FaqItem {
  id: string;
  num: string;
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    id: 'hallucination',
    num: '01',
    question: 'How does Docket prevent hallucinations?',
    answer:
      'Docket compiles documentation into an immutable, in-memory virtual file partition. Every generated assertion must cite an audited line span (e.g. lines 42–68). If a statement cannot be proved directly from the virtual file tree, the engine rejects the response instead of guessing.',
  },
  {
    id: 'memory',
    num: '02',
    question: 'Does mounting documentation in RAM consume high server memory?',
    answer:
      'No. Docket uses a zero-copy virtual partition format. Ten thousand documentation pages compress into roughly 38MB of memory. Searches execute as microsecond grep operations over memory-mapped pointers, keeping response latency under 110ms.',
  },
  {
    id: 'updates',
    num: '03',
    question: 'What happens when documentation updates?',
    answer:
      'Updates are atomic and zero-downtime. When a commit lands on your documentation repository, a webhook triggers Docket to re-index the virtual partition and compute line offsets in under two seconds. In-flight chats transition seamlessly.',
  },
  {
    id: 'privacy',
    num: '04',
    question: 'Is customer data used to train AI models?',
    answer:
      'Never. Docket operates under strict zero-retention policies. Documentation partitions reside in tenant-isolated memory spaces, and zero customer conversations or source documents are ever stored or forwarded for model training.',
  },
  {
    id: 'integration',
    num: '05',
    question: 'How does the embeddable chatbot integrate into our product?',
    answer:
      'Integration requires a single script tag or our lightweight React component. The client widget weighs under 18kB gzip, respects your existing CSS themes, and communicates over secure, encrypted WebSockets.',
  },
];

export function DocketFaqSection() {
  const [openIds, setOpenIds] = useState<string[]>(['hallucination']);

  const toggle = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="faq"
      className="w-full bg-[#fbfaf8] px-4 sm:px-8 lg:px-12 py-20 sm:py-28 border-t border-neutral-200/60"
    >
      <div className="max-w-6xl mx-auto">
        {/* Hallmark Composition: Pinned Head on Columns 1-4 beside Hairline Rows on 5-12 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          
          {/* Left Head Block */}
          <div className="lg:col-span-4 space-y-3 text-left lg:sticky lg:top-12">
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-neutral-900 tracking-[-0.02em] leading-[1.12]">
              Frequently asked questions.
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 font-sans leading-relaxed pt-1">
              Common questions about Docket's in-memory virtual filesystem and line verification.
            </p>
          </div>

          {/* Right Hairline Rows (Zero Disturbance, Clean & To The Point) */}
          <div className="lg:col-span-8 divide-y divide-neutral-200/70 border-t border-b border-neutral-200/70 text-left">
            {FAQS.map((faq) => {
              const isOpen = openIds.includes(faq.id);

              return (
                <div key={faq.id} className="py-6 sm:py-7">
                  <button
                    type="button"
                    onClick={() => toggle(faq.id)}
                    className="w-full flex items-start justify-between gap-4 text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#d95829]"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="font-mono text-xs text-[#d95829] font-medium shrink-0">
                        {faq.num}
                      </span>
                      <h3 className="font-serif text-lg sm:text-xl font-medium text-neutral-900 tracking-tight leading-snug group-hover:text-[#d95829] transition-colors">
                        {faq.question}
                      </h3>
                    </div>

                    <span className="text-sm font-mono text-neutral-400 group-hover:text-neutral-900 transition-colors shrink-0 pt-0.5">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="pt-3 pl-8 sm:pl-9 pr-4 text-xs sm:text-sm text-neutral-600 font-sans leading-relaxed">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}
