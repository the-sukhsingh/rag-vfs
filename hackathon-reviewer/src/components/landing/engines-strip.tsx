import React from "react";

export function EnginesStrip() {
  return (
    <section className="pt-2 pb-16 sm:pb-24">
      {/* Centered 2-line Header */}
      <div className="text-center space-y-0.5 mb-7 sm:mb-9">
        <p className="text-xs sm:text-[13px] font-medium text-slate-500 dark:text-slate-400 tracking-tight">
          Some of the engines &amp; stacks
        </p>
        <p className="text-xs sm:text-[13px] font-medium text-slate-500 dark:text-slate-400 tracking-tight">
          we run in production
        </p>
      </div>

      {/* 4 App-Icon Squircle Badges */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-6 max-w-xs mx-auto justify-items-start sm:max-w-none sm:flex sm:flex-row sm:items-center sm:justify-center sm:gap-10 md:gap-14 lg:gap-16">
        {/* GitHub */}
        <div className="flex items-center gap-3 select-none">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-slate-900 dark:text-white" viewBox="0 0 24 24" fill="currentColor">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </div>
          <div className="text-left">
            <div className="text-[13px] sm:text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight leading-snug">
              GitHub
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 font-normal leading-tight">
              AST &amp; repo indexing
            </div>
          </div>
        </div>

        {/* Inngest */}
        <div className="flex items-center gap-3 select-none">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-gradient-to-br from-rose-50 to-orange-50/60 dark:from-rose-950/40 dark:to-orange-950/20 border border-rose-200/70 dark:border-rose-900/40 shadow-[0_1px_2px_rgba(244,63,94,0.06)] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-[#F5385D]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.003 1.996 1.498 8.061l10.505 6.064 10.499-6.064zm0 6.848-5.32-3.072 5.32-3.071 5.321 3.071zm-9.378 2.923-1.127.65 10.505 6.065 10.499-6.065-1.127-.65-9.372 5.414zm0 3.708-1.127.651 10.505 6.065 10.499-6.065-1.127-.651-9.372 5.414z" />
            </svg>
          </div>
          <div className="text-left">
            <div className="text-[13px] sm:text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight leading-snug">
              Inngest
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 font-normal leading-tight">
              Durable workflows
            </div>
          </div>
        </div>

        {/* Next.js */}
        <div className="flex items-center gap-3 select-none">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-black text-white border border-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.12)] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245z" />
            </svg>
          </div>
          <div className="text-left">
            <div className="text-[13px] sm:text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight leading-snug">
              Next.js
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 font-normal leading-tight">
              Edge runtime &amp; SSR
            </div>
          </div>
        </div>

        {/* SQLite */}
        <div className="flex items-center gap-3 select-none">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-gradient-to-br from-sky-50 to-blue-50/60 dark:from-sky-950/40 dark:to-blue-950/20 border border-sky-200/70 dark:border-sky-900/40 shadow-[0_1px_2px_rgba(14,165,233,0.06)] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-[#003B57] dark:text-sky-300" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21.678.521c-1.032-.92-2.28-.55-3.513.544a8.71 8.71 0 0 0-.547.535c-2.109 2.237-4.066 6.38-4.674 9.544.237.48.422 1.093.544 1.561a13.044 13.044 0 0 1 .164.703s-.019-.071-.096-.296l-.05-.146a1.689 1.689 0 0 0-.61-.79c-1.492-1.042-3.83-1.056-5.467-.033-1.637 1.024-2.28 2.87-1.503 4.316.777 1.446 2.766 2.149 4.646 1.639 1.88-.509 3.09-2.094 2.83-3.708a3.738 3.738 0 0 0-.087-.412c.594-2.825 2.308-6.55 4.127-8.527.13-.142.264-.28.403-.414.733-.708 1.493-1.14 1.76-1.112.268.028.329.53.158 1.23-.23.94-.783 2.327-1.488 3.826-.704 1.499-1.56 3.123-2.392 4.671-1.663 3.096-3.326 5.864-4.226 6.945-.45.54-.707.72-.888.75-.181.03-.438-.09-.888-.63-1-.1.2-2.197-2.73-3.593-4.743-1.396-2.013-2.991-4.407-4.786-7.182C4.122 7.07 1.93 3.655 1.157 2.441.77 1.834.508 1.423.364 1.2a.965.965 0 0 0-.324-.343C-.014.825-.015.753.03.7c.07-.083.253-.065.514.053.26.117.625.334 1.066.656 1.763 1.288 4.404 3.738 7.375 6.709 2.97 2.97 6.136 6.386 8.522 9.28.597.724 1.144 1.395 1.621 1.99.239.297.453.565.637.798.092.117.172.22.238.307.034.043.061.08.083.109l.034.045c.489.658 1.054 1.096 1.637 1.196.583.1 1.18-.138 1.776-.853 1.192-1.43 2.955-4.35 4.717-7.632.882-1.642 1.79-3.368 2.535-4.96.746-1.593 1.334-3.068 1.58-4.073.245-1.004.14-1.623-.293-2.01z" />
            </svg>
          </div>
          <div className="text-left">
            <div className="text-[13px] sm:text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight leading-snug">
              SQLite
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 font-normal leading-tight">
              Deterministic records
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EnginesStrip;

