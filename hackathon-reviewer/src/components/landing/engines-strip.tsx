import React from "react";

// Marks: GitHub, Inngest and Next.js as before; Gemini and SQLite from
// Simple Icons (CC0-1.0), simple-icons 16.38.0.
const ENGINES = [
  {
    name: "GitHub",
    role: "Cloned, never run",
    tile: "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-white/10",
    icon: "text-slate-900 dark:text-white",
    path: "M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z",
    evenOdd: true,
  },
  {
    name: "Gemini",
    role: "Watches demos, judges",
    tile: "bg-gradient-to-br from-blue-50 to-violet-50/60 dark:from-blue-950/40 dark:to-violet-950/20 border-blue-200/70 dark:border-blue-900/40",
    icon: "text-[#1E66F5] dark:text-blue-300",
    path: "M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81",
  },
  {
    name: "Inngest",
    role: "Agents in parallel",
    tile: "bg-gradient-to-br from-rose-50 to-orange-50/60 dark:from-rose-950/40 dark:to-orange-950/20 border-rose-200/70 dark:border-rose-900/40",
    icon: "text-[#F5385D]",
    path: "M12.003 1.996 1.498 8.061l10.505 6.064 10.499-6.064zm0 6.848-5.32-3.072 5.32-3.071 5.321 3.071zm-9.378 2.923-1.127.65 10.505 6.065 10.499-6.065-1.127-.65-9.372 5.414zm0 3.708-1.127.651 10.505 6.065 10.499-6.065-1.127-.651-9.372 5.414z",
  },
  {
    name: "SQLite",
    role: "Every step on record",
    tile: "bg-gradient-to-br from-sky-50 to-blue-50/60 dark:from-sky-950/40 dark:to-blue-950/20 border-sky-200/70 dark:border-sky-900/40",
    icon: "text-[#003B57] dark:text-sky-300",
    path: "M21.678.521c-1.032-.92-2.28-.55-3.513.544a8.71 8.71 0 0 0-.547.535c-2.109 2.237-4.066 6.38-4.674 9.544.237.48.422 1.093.544 1.561a13.044 13.044 0 0 1 .164.703s-.019-.071-.096-.296l-.05-.146a1.689 1.689 0 0 0-.033-.08c-.138-.32-.518-.995-.686-1.289-.143.423-.27.818-.376 1.176.484.884.778 2.4.778 2.4s-.025-.099-.147-.442c-.107-.303-.644-1.244-.772-1.464-.217.804-.304 1.346-.226 1.478.152.256.296.698.422 1.186.286 1.1.485 2.44.485 2.44l.017.224a22.41 22.41 0 0 0 .056 2.748c.095 1.146.273 2.13.5 2.657l.155-.084c-.334-1.038-.47-2.399-.41-3.967.09-2.398.642-5.29 1.661-8.304 1.723-4.55 4.113-8.201 6.3-9.945-1.993 1.8-4.692 7.63-5.5 9.788-.904 2.416-1.545 4.684-1.931 6.857.666-2.037 2.821-2.912 2.821-2.912s1.057-1.304 2.292-3.166c-.74.169-1.955.458-2.362.629-.6.251-.762.337-.762.337s1.945-1.184 3.613-1.72C21.695 7.9 24.195 2.767 21.678.521m-18.573.543A1.842 1.842 0 0 0 1.27 2.9v16.608a1.84 1.84 0 0 0 1.835 1.834h9.418a22.953 22.953 0 0 1-.052-2.707c-.006-.062-.011-.141-.016-.2a27.01 27.01 0 0 0-.473-2.378c-.121-.47-.275-.898-.369-1.057-.116-.197-.098-.31-.097-.432 0-.12.015-.245.037-.386a9.98 9.98 0 0 1 .234-1.045l.217-.028c-.017-.035-.014-.065-.031-.097l-.041-.381a32.8 32.8 0 0 1 .382-1.194l.2-.019c-.008-.016-.01-.038-.018-.053l-.043-.316c.63-3.28 2.587-7.443 4.8-9.791.066-.069.133-.128.198-.194Z",
  },
];

export function EnginesStrip() {
  return (
    <section className="pt-2 pb-16 sm:pb-24">
      <p className="text-center text-xs sm:text-[13px] font-medium text-slate-500 dark:text-slate-400 tracking-tight mb-7 sm:mb-9">
        What runs every review
      </p>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-6 max-w-sm mx-auto justify-items-start sm:max-w-none sm:flex sm:flex-row sm:items-center sm:justify-center sm:gap-10 md:gap-14">
        {ENGINES.map((e) => (
          <li key={e.name} className="flex items-center gap-3 select-none">
            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] border shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex items-center justify-center shrink-0 ${e.tile}`}>
              <svg className={`w-5 h-5 ${e.icon}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path fillRule={e.evenOdd ? "evenodd" : undefined} clipRule={e.evenOdd ? "evenodd" : undefined} d={e.path} />
              </svg>
            </div>
            <div className="text-left">
              <div className="text-[13px] sm:text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight leading-snug">{e.name}</div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-tight">{e.role}</div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default EnginesStrip;
