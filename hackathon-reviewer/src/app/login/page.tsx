'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Eye, EyeOff, Loader2, Megaphone, Rocket } from 'lucide-react';
import { ColoredButton } from '@/components/ui/colored-button';
import { Morph } from '@/components/ui/morph';
import { useAuth } from '@/components/auth-context';
import type { User, UserRole } from '@/lib/auth-types';

const input =
  'w-full h-9 px-3 rounded-lg border border-border/70 bg-card/60 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E66F5]/40';

const ROLES: { value: UserRole; title: string; body: string; icon: typeof Rocket }[] = [
  { value: 'participant', title: 'Participant', body: 'Enter hackathons, submit your project, see the review once organizers run judging, vote in the arena.', icon: Rocket },
  { value: 'organizer', title: 'Organizer', body: 'Run hackathons: set the judges, invite co-organizers, run judging, then the arena or a shortlist.', icon: Megaphone },
];

function home(user: User) {
  return user.role === 'organizer' ? '/organize' : '/hackathons';
}

function GoogleIcon() {
  return (
    <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get('next');
  const oauthError = search.get('error');
  const urlRole = search.get('role');
  const completeGoogleParam = search.get('completeGoogle') === '1';
  const { login, signup, completeGoogleSignup, demoLogin, googleEnabled, demoEnabled } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>(search.get('mode') === 'signup' ? 'signup' : 'signin');
  const [role, setRole] = useState<UserRole>(urlRole === 'organizer' ? 'organizer' : 'participant');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(oauthError);
  const [pendingGoogle, setPendingGoogle] = useState<{ email: string; name: string; next: string } | null>(null);

  useEffect(() => {
    if (!completeGoogleParam) return;
    fetch('/api/auth/google/complete')
      .then((r) => r.json())
      .then((d) => {
        if (d.pending) setPendingGoogle(d.pending);
        else setError('Google sign-in session expired. Please click Continue with Google again.');
      })
      .catch(() => setError('Could not load Google sign-in details.'));
  }, [completeGoogleParam]);

  const done = (u: User) => router.push(next && next.startsWith('/') ? next : home(u));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading('form');
    const r =
      mode === 'signin'
        ? await login(email, password)
        : await signup({ name, email, password, role, organization });
    setLoading(null);
    if (r.ok) done(r.user);
    else setError(r.error);
  };

  const finishGoogleRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading('google-complete');
    const r = await completeGoogleSignup({ role, organization });
    setLoading(null);
    if (r.ok) {
      const target = pendingGoogle?.next && pendingGoogle.next.startsWith('/') ? pendingGoogle.next : home(r.user);
      router.push(next && next.startsWith('/') ? next : target);
    } else {
      setError(r.error);
    }
  };

  const demo = async (r: UserRole) => {
    setError(null);
    setLoading(r);
    const res = await demoLogin(r);
    setLoading(null);
    if (res.ok) done(res.user);
    else setError(res.error);
  };

  const startGoogle = () => {
    setError(null);
    if (!googleEnabled) {
      setError('Google Sign-In requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the server.');
      return;
    }
    setLoading('google');
    const qs = new URLSearchParams();
    if (mode === 'signup') {
      qs.set('role', role);
    } else if (urlRole === 'organizer' || urlRole === 'participant') {
      qs.set('role', urlRole);
    }
    if (next && next.startsWith('/')) qs.set('next', next);
    const query = qs.toString();
    window.location.href = query ? `/api/auth/google?${query}` : '/api/auth/google';
  };

  if (pendingGoogle) {
    return (
      <div className="max-w-md w-full mx-auto px-4 pt-32 pb-24 font-sans space-y-6">
        <Link href="/login" onClick={() => setPendingGoogle(null)} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" aria-hidden />
          Back to sign in
        </Link>

        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Choose your role</h1>
          <p className="text-sm text-muted-foreground [text-wrap:pretty]">
            Signing up with Google as <span className="font-medium text-foreground">{pendingGoogle.email}</span>. Pick how you want to use Quorum.
          </p>
        </div>

        <form onSubmit={finishGoogleRole} className="space-y-4">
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

          {role === 'organizer' && (
            <div className="space-y-1.5">
              <label htmlFor="google-org" className="block text-xs font-semibold text-foreground">
                Organization <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <input id="google-org" value={organization} onChange={(e) => setOrganization(e.target.value)} autoComplete="organization" className={input} />
            </div>
          )}

          {error && (
            <div role="alert" className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              {error}
            </div>
          )}

          <ColoredButton type="submit" color="blue" size="sm" disabled={!!loading} className="w-full h-9 font-semibold gap-1.5">
            {loading === 'google-complete' && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Continue as {role}
          </ColoredButton>
        </form>
      </div>
    );
  }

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

        <button
          type="button"
          onClick={startGoogle}
          disabled={!!loading}
          className="w-full h-9 px-3 rounded-lg border border-border/70 bg-card/60 text-sm font-medium text-foreground hover:bg-muted/60 active:scale-[0.99] transition-[background-color,transform] duration-150 disabled:opacity-50 inline-flex items-center justify-center gap-2"
        >
          {loading === 'google' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <GoogleIcon />}
          <span>
            {mode === 'signup'
              ? `Continue with Google as ${role}`
              : urlRole === 'organizer'
                ? 'Continue with Google as organizer'
                : 'Continue with Google'}
          </span>
        </button>

        <div className="relative flex items-center py-0.5">
          <div className="flex-grow border-t border-border/70" />
          <span className="mx-3 text-[11px] uppercase tracking-wider text-muted-foreground">or</span>
          <div className="flex-grow border-t border-border/70" />
        </div>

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

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-xs font-semibold text-foreground">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              minLength={8}
              placeholder={mode === 'signin' ? 'Enter your password' : 'At least 8 characters'}
              className={`${input} pr-9`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
            </button>
          </div>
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
        <p className="text-sm font-medium text-foreground">Continue with a demo account</p>
        <p className="text-xs text-muted-foreground">No sign-up. Opens an account with sample hackathons, projects and scores, so you can look around.</p>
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
