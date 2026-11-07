'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Shield, Award, Code2, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/components/auth-context';
import { UserRole } from '@/lib/auth-types';

export default function LoginPage() {
  const router = useRouter();
  const { login, signup, switchDemoRole } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('lead_judge');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'signin') {
        const ok = await login(email);
        if (ok) {
          router.push('/leaderboard');
        } else {
          setError('Invalid login credentials.');
        }
      } else {
        const ok = await signup({ name, email, role });
        if (ok) {
          router.push('/leaderboard');
        } else {
          setError('Failed to create account.');
        }
      }
    } catch {
      setError('An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async (selectedRole: UserRole) => {
    setLoading(true);
    try {
      await switchDemoRole(selectedRole);
      router.push('/leaderboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 space-y-6 font-sans">
      <Link href="/">
        <Button variant="ghost" size="sm" className="h-7 px-2 text-xs font-mono text-muted-foreground hover:text-foreground gap-1.5 -ml-2 mb-2">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Button>
      </Link>

      <Card className="border-border bg-card shadow-none">
        <CardHeader className="pb-4">
          <div className="w-8 h-8 rounded-md bg-foreground text-background flex items-center justify-center font-mono text-sm font-semibold mb-2">
            K
          </div>
          <CardTitle className="text-xl font-medium tracking-tight text-foreground">
            {mode === 'signin' ? 'Sign in to Kiroween Reviewer' : 'Create an Account'}
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {mode === 'signin'
              ? 'Enter your credentials or choose a pre-configured demo persona.'
              : 'Join as a judge, organizer, or contender.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 pt-0">
          {/* Quick Demo Sign In Personas */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
              Instant Demo Access
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handleDemoSignIn('lead_judge')}
                className="p-2.5 rounded-md border border-border bg-secondary/50 hover:bg-secondary text-left flex items-center justify-between text-xs transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <div className="font-medium text-foreground">Alex Rivera</div>
                    <div className="text-[11px] text-muted-foreground">Lead Technical Judge (Full Jury Access)</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>

              <button
                type="button"
                onClick={() => handleDemoSignIn('organizer')}
                className="p-2.5 rounded-md border border-border bg-secondary/50 hover:bg-secondary text-left flex items-center justify-between text-xs transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <div className="font-medium text-foreground">Elena Rostova</div>
                    <div className="text-[11px] text-muted-foreground">Hackathon Director (Batch Queue &amp; Reports)</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>

              <button
                type="button"
                onClick={() => handleDemoSignIn('contender')}
                className="p-2.5 rounded-md border border-border bg-secondary/50 hover:bg-secondary text-left flex items-center justify-between text-xs transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Code2 className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <div className="font-medium text-foreground">Preet Jain</div>
                    <div className="text-[11px] text-muted-foreground">Track Contender (Scorecards &amp; Proofs)</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </div>
          </div>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-mono">
              <span className="bg-card px-2 text-muted-foreground">Or with email</span>
            </div>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'signup' && (
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Full Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maya Lin"
                  required
                  className="h-8 text-xs bg-background"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Email Address</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                className="h-8 text-xs bg-background"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="h-8 text-xs bg-background"
              />
            </div>

            {error && (
              <div className="p-2.5 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-xs">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-8 text-xs font-normal shadow-none mt-2"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : mode === 'signin' ? (
                'Sign In'
              ) : (
                'Create Account'
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="border-t border-border py-3 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {mode === 'signin' ? "Don't have an account?" : 'Already registered?'}
          </span>
          <button
            type="button"
            onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
            className="text-foreground hover:underline font-medium"
          >
            {mode === 'signin' ? 'Sign up' : 'Sign in'}
          </button>
        </CardFooter>
      </Card>
    </div>
  );
}
