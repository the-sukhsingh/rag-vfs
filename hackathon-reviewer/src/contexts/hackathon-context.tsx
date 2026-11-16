'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Hackathon } from '@/lib/hackathon-types';

export type HackathonListItem = Hackathon & { canManage?: boolean };

interface HackathonContextValue {
  hackathons: HackathonListItem[];
  /** The hackathon the leaderboard and arena show. Null until loaded or if none exist. */
  activeHackathon: HackathonListItem | null;
  setActiveHackathonId: (id: string) => void;
  refreshHackathons: () => Promise<void>;
  isLoading: boolean;
}

const HackathonContext = createContext<HackathonContextValue | undefined>(undefined);

function readSelected(): string | null {
  if (typeof document === 'undefined') return null;
  const m = document.cookie.match(/(?:^|;\s*)selected_hackathon_id=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : localStorage.getItem('selected_hackathon_id');
}

export function HackathonProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [hackathons, setHackathons] = useState<HackathonListItem[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshHackathons = useCallback(async () => {
    try {
      const res = await fetch('/api/hackathons');
      const data = await res.json();
      if (data.success && Array.isArray(data.hackathons)) setHackathons(data.hackathons);
    } catch {
      // Keep whatever we had
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setSelected(readSelected());
    refreshHackathons();
  }, [refreshHackathons]);

  const setActiveHackathonId = useCallback(
    (id: string) => {
      setSelected(id);
      document.cookie = `selected_hackathon_id=${encodeURIComponent(id)}; path=/; max-age=31536000; SameSite=Lax`;
      localStorage.setItem('selected_hackathon_id', id);
      window.dispatchEvent(new CustomEvent('hackathon-changed', { detail: { id } }));
      router.refresh();
    },
    [router],
  );

  const activeHackathon =
    hackathons.find((h) => h.id === selected || h.slug === selected) ??
    hackathons.find((h) => h.status === 'active') ??
    hackathons[0] ??
    null;

  return (
    <HackathonContext.Provider value={{ hackathons, activeHackathon, setActiveHackathonId, refreshHackathons, isLoading }}>
      {children}
    </HackathonContext.Provider>
  );
}

export function useHackathon() {
  const context = useContext(HackathonContext);
  if (!context) throw new Error('useHackathon must be used within a HackathonProvider');
  return context;
}
