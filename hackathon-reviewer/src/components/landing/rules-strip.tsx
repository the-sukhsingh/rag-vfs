const RULES = [
  {
    figure: "5",
    label: "Judges, blind to each other",
    note: "Product, engineering, investor, design and innovation score the same evidence.",
  },
  {
    figure: "0",
    label: "Lines of your code run",
    note: "The repository is cloned and read as text, never executed.",
  },
  {
    figure: "70/30",
    label: "Judges to public votes",
    note: "The default blend that decides an arena match.",
  },
  {
    figure: "1",
    label: "Vote per match",
    note: "Signed-in people only, and never in a match their own project is in.",
  },
];

/** The rules of the game as numbers, in the slot under the hero. Every figure is stated elsewhere on the page. */
export function RulesStrip() {
  return (
    <section aria-label="How judging is kept fair" className="pt-2 pb-16 sm:pb-24">
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-neutral-200/90 dark:bg-neutral-800">
        {RULES.map((r) => (
          <li key={r.label} className="bg-white dark:bg-card p-5 sm:p-6 text-left">
            <p className="font-mono text-3xl font-medium tabular-nums tracking-[-0.02em] leading-none text-neutral-900 dark:text-neutral-100">
              {r.figure}
            </p>
            <p className="mt-4 text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">{r.label}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400 [text-wrap:pretty]">{r.note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default RulesStrip;
