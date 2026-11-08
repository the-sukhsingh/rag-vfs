'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Trophy,
  ChevronsUpDown,
  Check,
  Plus,
  Search,
  Sparkles,
  Calendar,
  X,
  Loader2,
} from 'lucide-react';
import { useHackathon } from '@/contexts/hackathon-context';

export function HackathonSwitcher() {
  const {
    hackathons,
    activeHackathon,
    activeHackathonId,
    setActiveHackathonId,
    createHackathon,
    isLoading,
  } = useHackathon();

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setIsCreating(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Focus search input on open
  useEffect(() => {
    if (isOpen && !isCreating) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen, isCreating]);

  const filteredHackathons = hackathons.filter(
    (h) =>
      h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (id: string) => {
    setActiveHackathonId(id);
    setIsOpen(false);
    setIsCreating(false);
    setSearchQuery('');
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setCreateError(null);
    try {
      await createHackathon(newName, newDesc);
      setNewName('');
      setNewDesc('');
      setIsCreating(false);
      setIsOpen(false);
    } catch (err: any) {
      setCreateError(err.message || 'Failed to create hackathon');
    }
  };

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      {/* Trigger Button (GCP Project Selector Style) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="h-8 px-2.5 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-slate-50/80 dark:bg-neutral-900/80 hover:bg-slate-100 dark:hover:bg-neutral-800 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer max-w-[170px] sm:max-w-[220px]"
        aria-expanded={isOpen}
        aria-haspopup="true"
        title={`Active Hackathon: ${activeHackathon.name}`}
      >
        <div className="size-4 rounded-md bg-[#1E66F5]/10 text-[#1E66F5] flex items-center justify-center shrink-0">
          <Trophy className="size-2.5 text-[#1E66F5]" />
        </div>
        <span className="truncate text-slate-900 dark:text-foreground">
          {activeHackathon.name}
        </span>
        <ChevronsUpDown className="size-3 text-slate-400 dark:text-neutral-500 shrink-0 ml-auto" />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-950 backdrop-blur-md shadow-2xl p-3 space-y-2.5 z-50 animate-in fade-in zoom-in-95 duration-100">
          {/* Header */}
          <div className="flex items-center justify-between pb-1 px-1 border-b border-slate-100 dark:border-neutral-900">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-foreground">
                Select Hackathon
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Organizer Multi-Event Switcher
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-neutral-900 transition-colors"
            >
              <X className="size-3.5" />
            </button>
          </div>

          {!isCreating ? (
            <>
              {/* Search Bar */}
              <div className="relative">
                <Search className="size-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search hackathons..."
                  className="w-full h-8 pl-8 pr-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900 text-xs text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                />
              </div>

              {/* Hackathons List */}
              <div className="max-h-56 overflow-y-auto space-y-1 pr-0.5">
                {filteredHackathons.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No hackathons match &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  filteredHackathons.map((h) => {
                    const isSelected =
                      h.id === activeHackathonId || h.slug === activeHackathonId;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => handleSelect(h.id)}
                        className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-900/40 text-slate-900 dark:text-foreground'
                            : 'hover:bg-slate-100/80 dark:hover:bg-neutral-900 border border-transparent text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`size-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                              isSelected
                                ? 'bg-[#1E66F5] text-white'
                                : 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {h.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate leading-tight">
                              {h.name}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                              <span>
                                {h.contendersCount !== undefined
                                  ? `${h.contendersCount} contender${
                                      h.contendersCount === 1 ? '' : 's'
                                    }`
                                  : '60 pts max'}
                              </span>
                              <span>·</span>
                              <span
                                className={
                                  h.status === 'active'
                                    ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                    : 'text-slate-400'
                                }
                              >
                                {h.status.charAt(0).toUpperCase() + h.status.slice(1)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {isSelected && (
                          <Check className="size-4 text-[#1E66F5] shrink-0" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Bottom Quick Action: + New Hackathon */}
              <div className="pt-1.5 border-t border-slate-100 dark:border-neutral-900">
                <button
                  type="button"
                  onClick={() => setIsCreating(true)}
                  className="w-full h-8 rounded-lg border border-dashed border-slate-200 dark:border-neutral-800 hover:border-slate-300 dark:hover:border-neutral-700 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  <span>Create new hackathon</span>
                </button>
              </div>
            </>
          ) : (
            /* Inline Hackathon Creation Form */
            <form onSubmit={handleCreateSubmit} className="space-y-3 pt-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-foreground">
                Create New Hackathon
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. AI Agents Winter Hackathon"
                  required
                  autoFocus
                  className="w-full h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900 text-xs text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                />

                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Short description or track focus"
                  className="w-full h-8 px-3 rounded-lg border border-slate-200/90 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900 text-xs text-slate-900 dark:text-foreground placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1E66F5]"
                />
              </div>

              {createError && (
                <div className="text-[11px] text-rose-500 font-mono">
                  {createError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="h-8 px-3 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isLoading || !newName.trim()}
                  className="inline-flex items-center justify-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#1E66F5] hover:bg-[#1E66F5]/90 disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                >
                  {isLoading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Plus className="size-3.5" />
                  )}
                  <span>Create &amp; Select</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

