'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Hackathon, DEFAULT_HACKATHONS } from '@/lib/hackathon-types';

interface HackathonContextValue {
  hackathons: Hackathon[];
  activeHackathonId: string;
  activeHackathon: Hackathon;
  setActiveHackathonId: (id: string) => void;
  createHackathon: (name: string, description?: string, mode?: 'single-problem' | 'open-innovation') => Promise<Hackathon>;
  refreshHackathons: () => Promise<void>;
  isLoading: boolean;
}

const HackathonContext = createContext<HackathonContextValue | undefined>(undefined);

function getInitialHackathonId(): string {
  if (typeof document !== 'undefined') {
    // Check cookie
    const match = document.cookie.match(/(?:^|;\s*)selected_hackathon_id=([^;]+)/);
    if (match && match[1]) {
      return decodeURIComponent(match[1]);
    }
    // Fallback to localStorage
    const local = localStorage.getItem('selected_hackathon_id');
    if (local) return local;
  }
  return DEFAULT_HACKATHONS[0].id;
}

export function HackathonProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [hackathons, setHackathons] = useState<Hackathon[]>(DEFAULT_HACKATHONS);
  const [activeHackathonId, setActiveHackathonIdState] = useState<string>(getInitialHackathonId);
  const [isLoading, setIsLoading] = useState(false);

  const refreshHackathons = useCallback(async () => {
    try {
      const res = await fetch('/api/hackathons');
      const data = await res.json();
      if (data.success && Array.isArray(data.hackathons)) {
        setHackathons(data.hackathons);
      }
    } catch (err) {
      console.warn('[HackathonContext] Failed to fetch hackathons:', err);
    }
  }, []);

  useEffect(() => {
    refreshHackathons();
  }, [refreshHackathons]);

  const setActiveHackathonId = useCallback(
    (id: string) => {
      setActiveHackathonIdState(id);
      if (typeof document !== 'undefined') {
        document.cookie = `selected_hackathon_id=${encodeURIComponent(
          id
        )}; path=/; max-age=31536000; SameSite=Lax`;
        localStorage.setItem('selected_hackathon_id', id);
      }
      // Notify components and trigger server refresh
      window.dispatchEvent(new CustomEvent('hackathon-changed', { detail: { id } }));
      router.refresh();
    },
    [router]
  );

  const handleCreateHackathon = useCallback(
    async (name: string, description?: string, mode?: 'single-problem' | 'open-innovation'): Promise<Hackathon> => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/hackathons', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, description, mode }),
        });
        const data = await res.json();
        if (!data.success || !data.hackathon) {
          throw new Error(data.error || 'Failed to create hackathon');
        }

        const newH = data.hackathon as Hackathon;
        setHackathons((prev) => [...prev, newH]);
        setActiveHackathonId(newH.id);
        return newH;
      } finally {
        setIsLoading(false);
      }
    },
    [setActiveHackathonId]
  );

  const activeHackathon =
    hackathons.find((h) => h.id === activeHackathonId || h.slug === activeHackathonId) ||
    hackathons[0] ||
    DEFAULT_HACKATHONS[0];

  return (
    <HackathonContext.Provider
      value={{
        hackathons,
        activeHackathonId,
        activeHackathon,
        setActiveHackathonId,
        createHackathon: handleCreateHackathon,
        refreshHackathons,
        isLoading,
      }}
    >
      {children}
    </HackathonContext.Provider>
  );
}

export function useHackathon() {
  const context = useContext(HackathonContext);
  if (!context) {
    throw new Error('useHackathon must be used within a HackathonProvider');
  }
  return context;
}
