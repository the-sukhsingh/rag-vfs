'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Loader2, Megaphone, Rocket } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { Morph } from '@/components/ui/morph';
import { useAuth } from '@/components/auth-context';
import type { User, UserRole } from '@/lib/auth-types';

const input =
  'w-full h-9 px-3 rounded-lg border border-border/70 bg-card/60 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40';

const ROLES: { value: UserRole; title: string; body: string; icon: typeof Rocket }[] = [
  { value: 'participant', title: 'Participant', body: 'Enter hackathons, submit your project, watch the agents review it, vote in the arena.', icon: Rocket },
  { value: 'organizer', title: 'Organizer', body: 'Run hackathons: set the judges, invite co-organizers, run the arena.', icon: Megaphone },
];

function home(user: User) {
  return user.role === 'organizer' ? '/organize' : '/hackathons';
}

function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get('next');
  const { login, signup, demoLogin } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>(search.get('mode') === 'signup' ? 'signup' : 'signin');
  const [role, setRole] = useState<UserRole>(search.get('role') === 'organizer' ? 'organizer' : 'participant');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const done = (u: User) => router.push(next && next.startsWith('/') ? next : home(u));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading('form');
    const r = mode === 'signin' ? await login(email) : await signup({ name, email, role, organization });
    setLoading(null);
    if (r.ok) done(r.user);
    else setError(r.error);
  };

  const demo = async (r: UserRole) => {
    setError(null);
    setLoading(r);
    const res = await demoLogin(r);
    setLoading(null);
    if (res.ok) done(res.user);
    else setError(res.error);
  };

  return (
    <div className="max-w-md w-full mx-auto px-4 pt-32 pb-24 font-sans space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" aria-hidden />
        Home
      </Link>

      <div className="space-y-1">
        <Morph as="h1" className="block text-2xl font-extrabold tracking-tight text-foreground">
          {mode === 'signin' ? 'Sign in' : 'Create your account'}
        </Morph>
        <p className="text-sm text-muted-foreground [text-wrap:pretty]">
          {mode === 'signin' ? 'Welcome back.' : 'An account has one role. Pick the one you need; use another email for the other.'}
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        {mode === 'signup' && (
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-foreground mb-2">I am joining as</legend>
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map(({ value, title, body, icon: Icon }) => (
                <label
                  key={value}
                  className={`relative cursor-pointer rounded-xl border p-3 transition-[border-color,background-color] duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#1E66F5]/40 ${
                    role === value ? 'border-[#1E66F5]/60 bg-[#1E66F5]/5' : 'border-border/70 hover:bg-muted/40'
                  }`}
                >
                  <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="sr-only" />
                  <Icon className={`size-4 mb-2 ${role === value ? 'text-[#1E66F5] dark:text-blue-400' : 'text-muted-foreground'}`} aria-hidden />
                  <span className="block text-sm font-semibold text-foreground">{title}</span>
                  <span className="block text-xs text-muted-foreground mt-0.5 leading-relaxed">{body}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {mode === 'signup' && (
          <div className="space-y-1.5">
            <label htmlFor="name" className="block text-xs font-semibold text-foreground">Name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={input} />
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-xs font-semibold text-foreground">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className={input} />
        </div>

        {mode === 'signup' && role === 'organizer' && (
          <div className="space-y-1.5">
            <label htmlFor="org" className="block text-xs font-semibold text-foreground">
              Organization <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <input id="org" value={organization} onChange={(e) => setOrganization(e.target.value)} autoComplete="organization" className={input} />
          </div>
        )}

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}

        <ColoredButton type="submit" color="blue" size="sm" disabled={!!loading} className="w-full h-9 font-semibold gap-1.5">
          {loading === 'form' && <Loader2 className="size-4 animate-spin" aria-hidden />}
          <Morph>{loading === 'form' ? (mode === 'signin' ? 'Signing in' : 'Creating account') : mode === 'signin' ? 'Sign in' : `Create ${role} account`}</Morph>
        </ColoredButton>
      </form>

      <p className="text-sm text-muted-foreground">
        <Morph>{mode === 'signin' ? 'New here?' : 'Already have an account?'}</Morph>{' '}
        <button
          type="button"
          onClick={() => {
            setMode(mode === 'signin' ? 'signup' : 'signin');
            setError(null);
          }}
          className="font-medium text-[#1E66F5] dark:text-blue-400 hover:underline"
        >
          <Morph>{mode === 'signin' ? 'Create an account' : 'Sign in'}</Morph>
        </button>
      </p>

      <div className="pt-4 border-t border-border/70 space-y-2">
        <p className="text-xs text-muted-foreground">Just looking? Try a demo account.</p>
        <div className="grid grid-cols-2 gap-2">
          {(['participant', 'organizer'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => demo(r)}
              disabled={!!loading}
              className="h-9 rounded-lg border border-border/70 text-sm font-medium text-foreground hover:bg-muted/60 active:scale-[0.97] transition-[background-color,transform] duration-150 disabled:opacity-50 capitalize"
            >
              {loading === r ? <Loader2 className="size-4 animate-spin inline" /> : `Demo ${r}`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
