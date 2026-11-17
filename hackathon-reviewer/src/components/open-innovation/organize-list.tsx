'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';
import type { Hackathon } from '@/lib/hackathon-types';
import { CopyLink } from './copy-link';
import { CreateHackathonForm } from './create-hackathon-form';
import { StatusBadge } from './hackathon-card';

/** The organizer's hackathons: a compact list with the participant link one click away. */
export function OrganizeList({ hackathons, name }: { hackathons: Hackathon[]; name: string }) {
  const [creating, setCreating] = useState(false);

  // The old "New hackathon" link points at #new
  useEffect(() => {
    if (window.location.hash === '#new') setCreating(true);
  }, []);

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">Hackathons</h1>
          <p className="text-sm text-muted-foreground">Signed in as {name}.</p>
        </div>
        {!creating && (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1E66F5] hover:bg-[#1556E8] text-white text-sm font-semibold active:scale-[0.97] transition-[background-color,transform] duration-150"
          >
            <Plus className="size-4" aria-hidden />
            New hackathon
          </button>
        )}
      </header>

      {creating && <CreateHackathonForm onCancel={() => setCreating(false)} />}

      {hackathons.length === 0 ? (
        !creating && (
          <div className="rounded-xl border border-dashed border-border p-10 text-center space-y-1">
            <p className="text-sm font-medium text-foreground">You are not organizing a hackathon yet</p>
            <p className="text-sm text-muted-foreground">Create one, or ask an organizer to add your email.</p>
          </div>
        )
      ) : (
        <ul className="rounded-xl border border-border/70 bg-card divide-y divide-border/60 overflow-hidden">
          {hackathons.map((h) => {
            const n = h.submissionsCount ?? 0;
            return (
              <li key={h.id} className="group flex flex-wrap items-center gap-x-4 gap-y-3 px-4 sm:px-5 py-4 hover:bg-muted/20 transition-colors">
                <div className="min-w-0 flex-1 basis-64 space-y-1">
                  <div className="flex items-center gap-2.5">
                    <Link href={`/organize/${h.id}`} className="text-sm font-semibold text-foreground hover:text-[#1E66F5] truncate transition-colors">
                      {h.name}
                    </Link>
                    <StatusBadge status={h.status} />
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {n} {n === 1 ? 'project' : 'projects'}
                    {h.description ? ` · ${h.description}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <CopyLink path={`/hackathons/${h.id}`} label="Copy link" className="!h-8 !px-3 !text-xs" />
                  <Link
                    href={`/organize/${h.id}`}
                    className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full border border-border/70 bg-card text-xs font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150"
                  >
                    Manage
                    <ArrowRight className="size-3.5 text-muted-foreground group-hover:translate-x-0.5 transition-transform" aria-hidden />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
