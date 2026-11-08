import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  UploadCloud,
  Terminal,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Lock,
  Cpu,
  Layers,
  GitBranch,
  Sparkles,
} from 'lucide-react';

interface RubricItem {
  id: string;
  index: string;
  title: string;
  points: string;
  isBonus?: boolean;
  icon: React.ElementType;
  desc: string;
  tool: string;
  gaps: string;
  keyChecks: string[];
}

export default function RubricsPage() {
  const rubrics: RubricItem[] = [
    {
      id: 'auth',
      index: '01',
      title: 'Authentication implementation',
      points: '10 points',
      icon: ShieldCheck,
      desc: 'Evaluates password complexity (regex + salt rounds >= 10), token management (dual JWT with type-claim confusion protection), refresh token rotation, anti-enumeration on auth routes, rate limiting, and secure cookie hygiene (httpOnly, secure, sameSite=strict).',
      tool: 'vfs_grep(jwt|bcrypt|cookie|token) + vfs_cat(auth.service.ts)',
      gaps: 'Penalizes client-side localStorage token storage and cosmetic logouts without server-side invalidation.',
      keyChecks: [
        'Bcrypt hashing (>= 10 rounds)',
        'Dual JWT rotation',
        'Anti-enumeration protection',
        'HttpOnly & SameSite cookies',
      ],
    },
    {
      id: 'routes',
      index: '02',
      title: 'Protected route handling',
      points: '10 points',
      icon: Lock,
      desc: 'Checks middleware enforcement on all privileged endpoints (e.g. POST /book, POST /cancel, GET /my-bookings), extraction and validation of Bearer tokens, context attachment to req.user, and explicit isolation from public routes.',
      tool: 'vfs_grep(requireAuth|authenticate|Bearer) + vfs_cat(routes.ts)',
      gaps: 'Penalizes unprotected legacy routes and absence of role-based access control (RBAC).',
      keyChecks: [
        'Auth middleware enforcement',
        'Bearer token validation',
        'req.user context binding',
        'Public endpoint isolation',
      ],
    },
    {
      id: 'logic',
      index: '03',
      title: 'Booking and domain logic correctness',
      points: '10 points',
      icon: Cpu,
      desc: 'Evaluates atomic concurrency guarantees (PostgreSQL/SQLite conditional UPDATE WHERE isBooked=0 atomic locks), dual duplicate prevention, transactional cancellation with user ownership checks, and data model consistency.',
      tool: 'vfs_grep(transaction|UPDATE|isBooked) + vfs_cat(booking.service.ts)',
      gaps: 'Penalizes global seat reservation conflicts where lack of movieId prevents per-movie seat bookings.',
      keyChecks: [
        'Atomic lock concurrency',
        'Duplicate booking prevention',
        'Transactional cancellations',
        'Per-movie seat mapping',
      ],
    },
    {
      id: 'structure',
      index: '04',
      title: 'Code structure and readability',
      points: '10 points',
      icon: Layers,
      desc: 'Verifies multi-layer modular architecture (routes -> controller -> service -> repository), TypeScript strict mode enforcement, centralized global error handling (ZodError, ApiError, DB constraints), and consistent ApiResponse envelopes.',
      tool: 'vfs_ls(recursive) + vfs_cat(error.middleware.ts, env.ts)',
      gaps: 'Penalizes untyped raw SQL inconsistencies, missing centralized error handlers, and any types.',
      keyChecks: [
        'Layered modular architecture',
        'Strict TypeScript compilation',
        'Centralized error handlers',
        'Consistent response envelopes',
      ],
    },
    {
      id: 'starter',
      index: '05',
      title: 'Integration with starter codebase',
      points: '10 points',
      icon: GitBranch,
      desc: 'Evaluates whether the submission extended the starter codebase while preserving legacy endpoint contracts, or if it executed a breaking total rewrite that breaks existing API clients.',
      tool: 'vfs_grep(/seats|/:id/:name|legacy) + vfs_cat(README.md)',
      gaps: 'Significant point deduction (scored 4/10) if original API contracts were deleted and replaced rather than extended.',
      keyChecks: [
        'Preserves legacy contracts',
        'Extends original schema',
        'Backward compatibility',
        'README spec compliance',
      ],
    },
    {
      id: 'frontend',
      index: '06',
      title: 'Frontend integration (bonus)',
      points: '10 points',
      isBonus: true,
      icon: Sparkles,
      desc: 'Evaluates interactive UI features (cinema seat grid with tier coloring, booking confirmation modals, cancellation refund displays, toast notifications, skeleton loaders, and silent token refresh on 401).',
      tool: 'vfs_cat(public/index.html, public/app.js)',
      gaps: 'Checks for XSS vulnerabilities (innerHTML vs textContent) and token exposure in local storage.',
      keyChecks: [
        'Interactive cinema seat grid',
        'Booking confirmation modals',
        'Silent token refresh on 401',
        'Sanitized DOM updates (no XSS)',
      ],
    },
  ];

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-8">
      {/* Top Navigation & Status */}
      <div className="flex items-center justify-between gap-3 text-xs">
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground font-mono transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          <span>Leaderboard</span>
        </Link>

        <Link
          href="/evaluate"
          className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#1E66F5] hover:bg-[#1E66F5]/90 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <UploadCloud className="size-3.5" />
          <span>Evaluate repos</span>
        </Link>
      </div>

      {/* Page Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] dark:text-blue-400 font-mono text-[11px] font-semibold border border-blue-200/60 dark:border-blue-900/40">
          Deterministic AST & VFS Scoring
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Grand-Final Rubrics
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-muted-foreground max-w-2xl leading-relaxed">
          6 technical tracks scored out of 60 points total (10 points each). Every criterion is evaluated deterministically against in-memory source files with zero LLM hallucination risk.
        </p>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-4 space-y-1 shadow-xs">
          <span className="text-[11px] font-mono text-slate-400">STRUCTURE</span>
          <div className="text-base font-bold text-slate-900 dark:text-foreground">6 Standard Tracks</div>
          <div className="text-[11px] text-slate-500 font-mono">10 points available per track</div>
        </div>
        <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-4 space-y-1 shadow-xs">
          <span className="text-[11px] font-mono text-slate-400">MAX CEILING</span>
          <div className="text-base font-bold text-[#1E66F5]">60 Points Max</div>
          <div className="text-[11px] text-slate-500 font-mono">5 core tracks + 1 bonus track</div>
        </div>
        <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-4 space-y-1 shadow-xs">
          <span className="text-[11px] font-mono text-slate-400">VERIFICATION</span>
          <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">Deterministic AST</div>
          <div className="text-[11px] text-slate-500 font-mono">In-memory Virtual File System</div>
        </div>
      </div>

      {/* Rubric Cards List */}
      <div className="space-y-4">
        {rubrics.map((r) => {
          const Icon = r.icon;
          return (
            <div
              key={r.id}
              className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 sm:p-6 transition-all hover:border-slate-300 dark:hover:border-neutral-700 shadow-xs space-y-4"
            >
              {/* Card Top Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-slate-400 dark:text-neutral-500">
                    {r.index}
                  </span>
                  <div className="size-6 rounded-lg bg-slate-100 dark:bg-neutral-800 flex items-center justify-center text-slate-700 dark:text-slate-300">
                    <Icon className="size-3.5" />
                  </div>
                  <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-foreground">
                    {r.title}
                  </h2>
                  {r.isBonus && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 font-mono text-[10px] font-semibold border border-amber-200/70 dark:border-amber-900/50">
                      Bonus Track
                    </span>
                  )}
                </div>

                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] dark:text-blue-400 font-mono text-xs font-semibold border border-blue-200/60 dark:border-blue-900/40 tabular-nums self-start sm:self-center">
                  {r.points}
                </span>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed [text-wrap:pretty]">
                {r.desc}
              </p>

              {/* Key Checks Tags */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {r.keyChecks.map((check, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-neutral-900 text-slate-600 dark:text-slate-400 text-[11px] font-mono border border-slate-200/70 dark:border-neutral-800"
                  >
                    <CheckCircle2 className="size-2.5 text-emerald-500" />
                    <span>{check}</span>
                  </span>
                ))}
              </div>

              {/* Probe and Deductions Block */}
              <div className="pt-2 border-t border-slate-100 dark:border-border/50 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
                  <div className="inline-flex items-center gap-1.5 text-slate-400 font-mono text-[11px] shrink-0">
                    <Terminal className="size-3 text-[#1E66F5]" />
                    <span>VFS Probe:</span>
                  </div>
                  <code className="px-2 py-1 rounded-md bg-slate-50 dark:bg-neutral-900 text-slate-800 dark:text-slate-200 font-mono text-[11px] border border-slate-200/80 dark:border-neutral-800 overflow-x-auto select-all">
                    {r.tool}
                  </code>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start gap-2 text-xs">
                  <div className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-mono text-[11px] font-semibold shrink-0 pt-0.5">
                    <AlertTriangle className="size-3" />
                    <span>Deduction risk:</span>
                  </div>
                  <span className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                    {r.gaps}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-foreground">
            Ready to evaluate your repository?
          </h3>
          <p className="text-xs text-slate-500 dark:text-muted-foreground">
            Queue your GitHub repo to benchmark code structure, auth, and concurrency against these exact rubrics.
          </p>
        </div>
        <Link
          href="/evaluate"
          className="inline-flex items-center justify-center gap-1.5 h-8 px-4 rounded-lg bg-[#1E66F5] hover:bg-[#1E66F5]/90 text-white text-xs font-semibold shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <span>Evaluate now</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
