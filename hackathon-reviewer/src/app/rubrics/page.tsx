import Link from 'next/link';
import { ArrowLeft, UploadCloud } from 'lucide-react';

export default function RubricsPage() {
  const rubrics = [
    {
      title: '1. Authentication implementation',
      points: '10 pts',
      tool: 'vfs_grep(jwt|bcrypt|cookie|token) + vfs_cat(auth.service.ts)',
      desc: 'Evaluates password complexity (regex + salt rounds), token management (dual JWT with type-claim confusion protection), refresh token rotation, anti-enumeration on auth routes, rate limiting, and secure cookie hygiene (httpOnly, secure, sameSite=strict).',
      gaps: 'Penalizes client-side localStorage token storage and cosmetic logouts without server-side invalidation.',
    },
    {
      title: '2. Protected route handling',
      points: '10 pts',
      tool: 'vfs_grep(requireAuth|authenticate|Bearer) + vfs_cat(routes.ts)',
      desc: 'Checks middleware enforcement on all privileged endpoints (e.g. POST /book, POST /cancel, GET /my-bookings), extraction and validation of Bearer tokens, context attachment to req.user, and explicit isolation from public routes.',
      gaps: 'Penalizes unprotected legacy routes and absence of role-based access control (RBAC).',
    },
    {
      title: '3. Booking and domain logic correctness',
      points: '10 pts',
      tool: 'vfs_grep(transaction|UPDATE|isBooked) + vfs_cat(booking.service.ts)',
      desc: 'Evaluates atomic concurrency guarantees (PostgreSQL/SQLite conditional UPDATE WHERE isBooked=0 atomic locks), dual duplicate prevention, transactional cancellation with user ownership checks, and data model consistency.',
      gaps: 'Penalizes global seat reservation conflicts where lack of movieId prevents per-movie seat bookings.',
    },
    {
      title: '4. Code structure and readability',
      points: '10 pts',
      tool: 'vfs_ls(recursive) + vfs_cat(error.middleware.ts, env.ts)',
      desc: 'Verifies multi-layer modular architecture (routes -> controller -> service -> repository), TypeScript strict mode enforcement, centralized global error handling (ZodError, ApiError, DB constraints), and consistent ApiResponse envelopes.',
      gaps: 'Penalizes untyped raw SQL inconsistencies, missing centralized error handlers, and any types.',
    },
    {
      title: '5. Integration with starter codebase',
      points: '10 pts',
      tool: 'vfs_grep(/seats|/:id/:name|legacy) + vfs_cat(README.md)',
      desc: 'Evaluates whether the submission extended the starter codebase while preserving legacy endpoint contracts, or if it executed a breaking total rewrite that breaks existing API clients.',
      gaps: 'Significant point deduction (scored 4/10) if original API contracts were deleted and replaced rather than extended.',
    },
    {
      title: '6. Frontend integration (bonus)',
      points: '10 pts (bonus)',
      tool: 'vfs_cat(public/index.html, public/app.js)',
      desc: 'Evaluates interactive UI features (cinema seat grid with tier coloring, booking confirmation modals, cancellation refund displays, toast notifications, skeleton loaders, and silent token refresh on 401).',
      gaps: 'Checks for XSS vulnerabilities (innerHTML vs textContent) and token exposure in local storage.',
    },
  ];

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-32 pb-24 font-sans space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-mono transition-colors"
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

      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-foreground">
          Evaluation Rubrics
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-muted-foreground">
          6 deterministic evaluation tracks · 60 points max (10 points each)
        </p>
      </div>

      {/* Rubrics Grid (Matches Project Scorecard Architecture) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rubrics.map((r, idx) => (
          <article
            key={idx}
            className="rounded-2xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card p-5 space-y-3 shadow-xs hover:border-[#1E66F5] transition-colors"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                {r.title}
              </h2>
              <span className="font-mono text-xs font-extrabold text-[#1E66F5] tabular-nums shrink-0">
                {r.points}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {r.desc}
            </p>

            <div className="pt-2.5 border-t border-slate-100 dark:border-border/50 space-y-1.5 text-xs">
              <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                <span className="text-slate-400 dark:text-neutral-500 mr-1.5">Probe:</span>
                <code>{r.tool}</code>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                <strong className="text-slate-700 dark:text-slate-300 font-medium mr-1.5">Deductions:</strong>
                {r.gaps}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
