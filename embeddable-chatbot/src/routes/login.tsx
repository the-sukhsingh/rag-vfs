import { createFileRoute, useNavigate, Link } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth/auth-context';
import { toast } from 'sonner';
import { Eye, EyeOff, ArrowLeft, Loader2, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { user, login, signup, isAuthenticated, isLoading: authLoading } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If already logged in, redirect to studio
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate({ to: '/knowledge' });
    }
  }, [authLoading, isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email || !password) {
      setErrorMessage('Please provide both email and password.');
      return;
    }

    if (mode === 'signup' && password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'signin') {
        const res = await login(email, password);
        if (res.success) {
          toast.success('Signed in successfully', {
            description: `Welcome back to Docket.`,
          });
          navigate({ to: '/knowledge' });
        } else {
          setErrorMessage(res.error || 'Invalid credentials. Please verify and try again.');
        }
      } else {
        const res = await signup(email, password, name || undefined);
        if (res.success) {
          toast.success('Account created successfully', {
            description: 'Your workspace has been seeded with $25.00 free credits.',
          });
          navigate({ to: '/knowledge' });
        } else {
          setErrorMessage(res.error || 'Failed to create account. Please try another email.');
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemo = () => {
    setMode('signin');
    setEmail('demo@docket.ai');
    setPassword('docket2026');
    setErrorMessage(null);
    toast.info('Demo credentials populated', {
      description: 'demo@docket.ai / docket2026',
    });
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-neutral-900 flex flex-col justify-between selection:bg-[#d95a2b] selection:text-white">
      {/* Top minimal bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>

        <div className="flex items-center gap-2 text-xs text-neutral-500 font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-[#d95a2b]" />
          <span>In-Memory POSIX Sandbox</span>
        </div>
      </header>

      {/* Main card container */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          {/* Brand header */}
          <div className="text-center mb-8">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-neutral-900 hover:opacity-80 transition-opacity mb-4"
            >
              <svg
                className="h-6 w-6 text-neutral-900 fill-current"
                viewBox="0 0 24 24"
              >
                <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
              </svg>
              <span className="font-serif font-medium text-2xl tracking-tight text-neutral-900">
                Docket
              </span>
            </Link>
            <h1 className="text-xl font-serif font-normal text-neutral-800">
              {mode === 'signin' ? 'Sign in to your workspace' : 'Create your Docket account'}
            </h1>
            <p className="text-xs text-neutral-500 mt-1 max-w-xs mx-auto">
              Deterministic verification and line-level audits for autonomous customer support.
            </p>
          </div>

          {/* Card */}
          <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]">
            {/* Mode Switcher */}
            <div className="flex rounded-xl bg-neutral-100 p-1 mb-6 text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMessage(null);
                }}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  mode === 'signin'
                    ? 'bg-white text-neutral-900 shadow-xs font-semibold'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMessage(null);
                }}
                className={`flex-1 py-1.5 rounded-lg transition-all ${
                  mode === 'signup'
                    ? 'bg-white text-neutral-900 shadow-xs font-semibold'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200/70 text-xs text-red-700 leading-relaxed">
                {errorMessage}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Vance"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#d95a2b]/20 focus:border-[#d95a2b] transition-all bg-neutral-50/50"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@acmecorp.com"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#d95a2b]/20 focus:border-[#d95a2b] transition-all bg-neutral-50/50"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-neutral-700">
                    Password
                  </label>
                  {mode === 'signin' && (
                    <span className="text-[11px] text-neutral-400 hover:text-neutral-600 cursor-pointer">
                      Forgot?
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'At least 6 characters' : '••••••••'}
                    className="w-full px-3.5 py-2 pr-10 text-xs rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#d95a2b]/20 focus:border-[#d95a2b] transition-all bg-neutral-50/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 active:scale-[0.99] text-white text-xs font-medium tracking-tight transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2 shadow-xs cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{mode === 'signin' ? 'Authenticating...' : 'Creating workspace...'}</span>
                  </>
                ) : (
                  <span>{mode === 'signin' ? 'Sign In to Workspace' : 'Get Started Free'}</span>
                )}
              </button>
            </form>

            {/* Demo Credentials Helper Pill */}
            <div className="mt-6 pt-5 border-t border-neutral-100">
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-400 text-[11px]">Evaluation account:</span>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200/80 text-[11px] font-mono text-neutral-700 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-[#d95a2b]" />
                  <span>Use demo@docket.ai</span>
                </button>
              </div>
            </div>
          </div>

          {/* Subtle footer notice */}
          <div className="text-center mt-6 text-[11px] text-neutral-400">
            Protected by Web Crypto SHA-256 and salted verification.
          </div>
        </div>
      </main>

      {/* Bottom bar */}
      <footer className="w-full max-w-6xl mx-auto px-6 py-4 flex items-center justify-between text-[11px] text-neutral-400">
        <div>Docket · RAG-VFS Verifiable Knowledge</div>
        <div>SOC2 Type II Compliant Audit Trail</div>
      </footer>
    </div>
  );
}
