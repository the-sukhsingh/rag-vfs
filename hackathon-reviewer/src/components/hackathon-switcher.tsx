'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronsUpDown, Plus, Search } from 'lucide-react';
import { useHackathon } from '@/contexts/hackathon-context';
import { useAuth } from '@/components/auth-context';

const STATUS_LABEL = { active: 'Open for submissions', upcoming: 'Upcoming', completed: 'Finished' } as const;

/** Picks which hackathon the leaderboard and arena show. */
export function HackathonSwitcher() {
  const { hackathons, activeHackathon, setActiveHackathonId, isLoading } = useHackathon();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    search.current?.focus();
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const list = hackathons.filter((h) => `${h.name} ${h.description}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div ref={ref} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="h-8 px-2.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-slate-50/80 dark:bg-neutral-900/80 hover:bg-slate-100 dark:hover:bg-neutral-800 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition-[background-color,transform] duration-150 ease-out-emil active:scale-[0.97] max-w-[170px] sm:max-w-[220px]"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="truncate text-slate-900 dark:text-foreground">
          {activeHackathon?.name ?? (isLoading ? 'Loading…' : 'No hackathons yet')}
        </span>
        <ChevronsUpDown className="size-3 text-slate-400 dark:text-neutral-500 shrink-0 ml-auto" aria-hidden />
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-80 rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-xl p-2 space-y-2 z-50 origin-top-left animate-in fade-in-0 zoom-in-95 duration-150">
          <div className="relative">
            <Search className="size-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden />
            <input
              ref={search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hackathons"
              aria-label="Search hackathons"
              className="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900 text-xs text-foreground placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40"
            />
          </div>
          <div role="listbox" aria-label="Hackathons" className="max-h-64 overflow-y-auto space-y-0.5">
            {list.length === 0 && <p className="py-6 text-center text-xs text-muted-foreground">No hackathons found.</p>}
            {list.map((h) => {
              const selected = h.id === activeHackathon?.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveHackathonId(h.id);
                    setOpen(false);
                    setQuery('');
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 transition-colors ${
                    selected ? 'bg-slate-100 dark:bg-neutral-900' : 'hover:bg-slate-50 dark:hover:bg-neutral-900/60'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-xs font-medium text-foreground truncate">{h.name}</span>
                    <span className="block text-[11px] text-muted-foreground">
                      {STATUS_LABEL[h.status]}, {h.submissionsCount ?? 0} {h.submissionsCount === 1 ? 'project' : 'projects'}
                    </span>
                  </span>
                  {selected && <Check className="size-4 text-[#1E66F5] shrink-0" aria-hidden />}
                </button>
              );
            })}
          </div>
          {user?.role === 'organizer' && (
            <Link
              href="/organize#new"
              onClick={() => setOpen(false)}
              className="h-8 rounded-lg border border-dashed border-slate-200 dark:border-neutral-800 text-xs font-medium text-muted-foreground hover:text-foreground flex items-center justify-center gap-1.5"
            >
              <Plus className="size-3.5" aria-hidden />
              New hackathon
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
