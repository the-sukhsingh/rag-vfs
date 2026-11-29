'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User, UserRole } from '@/lib/auth-types';

type Result = { ok: true; user: User } | { ok: false; error: string };

interface AuthContextType {
  /** Null when nobody is signed in */
  user: User | null;
  isLoading: boolean;
  googleEnabled: boolean;
  demoEnabled: boolean;
  /** True when people must confirm their email before joining, submitting or voting */
  verificationRequired: boolean;
  login: (email: string, password: string) => Promise<Result>;
  signup: (data: { name: string; email: string; password: string; role: UserRole; organization?: string }) => Promise<Result>;
  completeGoogleSignup: (data: { role: UserRole; organization?: string }) => Promise<Result>;
  demoLogin: (role: UserRole) => Promise<Result>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  googleEnabled: false,
  demoEnabled: false,
  verificationRequired: false,
  login: async () => ({ ok: false, error: 'Not ready' }),
  signup: async () => ({ ok: false, error: 'Not ready' }),
  completeGoogleSignup: async () => ({ ok: false, error: 'Not ready' }),
  demoLogin: async () => ({ ok: false, error: 'Not ready' }),
  logout: async () => {},
});

async function post(action: string, body?: unknown): Promise<Result> {
  try {
    const res = await fetch(`/api/auth/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    });
    const data = await res.json();
    return data.success && data.user ? { ok: true, user: data.user } : { ok: false, error: data.error ?? 'Something went wrong.' };
  } catch {
    return { ok: false, error: 'Could not reach the server.' };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [demoEnabled, setDemoEnabled] = useState(false);
  const [verificationRequired, setVerificationRequired] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user ?? null);
        setGoogleEnabled(Boolean(d.googleEnabled));
        setDemoEnabled(Boolean(d.demoEnabled));
        setVerificationRequired(Boolean(d.verificationRequired));
      })
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  const wrap = useCallback(
    (p: Promise<Result>) =>
      p.then((r) => {
        if (r.ok) setUser(r.user);
        return r;
      }),
    [],
  );

  const value: AuthContextType = {
    user,
    isLoading,
    googleEnabled,
    demoEnabled,
    verificationRequired,
    login: (email, password) => wrap(post('login', { email, password })),
    signup: (data) => wrap(post('signup', data)),
    completeGoogleSignup: (data) => wrap(post('google/complete', data)),
    demoLogin: (role) => wrap(post('demo', { role })),
    logout: async () => {
      await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
