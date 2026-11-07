import Link from 'next/link';
import { ArrowLeft, UploadCloud, Terminal } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function RubricsPage() {
  const rubrics = [
    {
      title: '1. Authentication implementation',
      points: '10 points',
      tool: 'vfs_grep(jwt|bcrypt|cookie|token) + vfs_cat(auth.service.ts)',
      desc: 'Evaluates password complexity (regex + salt rounds), token management (dual JWT with type-claim confusion protection), refresh token rotation, anti-enumeration on auth routes, rate limiting, and secure cookie hygiene (httpOnly, secure, sameSite=strict).',
      gaps: 'Penalizes client-side localStorage token storage and cosmetic logouts without server-side invalidation.',
    },
    {
      title: '2. Protected route handling',
      points: '10 points',
      tool: 'vfs_grep(requireAuth|authenticate|Bearer) + vfs_cat(routes.ts)',
      desc: 'Checks middleware enforcement on all privileged endpoints (e.g. POST /book, POST /cancel, GET /my-bookings), extraction and validation of Bearer tokens, context attachment to req.user, and explicit isolation from public routes.',
      gaps: 'Penalizes unprotected legacy routes and absence of role-based access control (RBAC).',
    },
    {
      title: '3. Booking and domain logic correctness',
      points: '10 points',
      tool: 'vfs_grep(transaction|UPDATE|isBooked) + vfs_cat(booking.service.ts)',
      desc: 'Evaluates atomic concurrency guarantees (PostgreSQL/SQLite conditional UPDATE WHERE isBooked=0 atomic locks), dual duplicate prevention, transactional cancellation with user ownership checks, and data model consistency.',
      gaps: 'Penalizes global seat reservation conflicts where lack of movieId prevents per-movie seat bookings.',
    },
    {
      title: '4. Code structure and readability',
      points: '10 points',
      tool: 'vfs_ls(recursive) + vfs_cat(error.middleware.ts, env.ts)',
      desc: 'Verifies multi-layer modular architecture (routes -> controller -> service -> repository), TypeScript strict mode enforcement, centralized global error handling (ZodError, ApiError, DB constraints), and consistent ApiResponse envelopes.',
      gaps: 'Penalizes untyped raw SQL inconsistencies and missing centralized error handlers.',
    },
    {
      title: '5. Integration with starter codebase',
      points: '10 points',
      tool: 'vfs_grep(/seats|/:id/:name|legacy) + vfs_cat(README.md)',
      desc: 'Evaluates whether the submission extended the starter codebase while preserving legacy endpoint contracts, or if it executed a breaking total rewrite that breaks existing API clients.',
      gaps: 'Significant point deduction (scored 4/10) if original API contracts were deleted and replaced rather than extended.',
    },
    {
      title: '6. Frontend integration (bonus)',
      points: '10 points',
      tool: 'vfs_cat(public/index.html, public/app.js)',
      desc: 'Evaluates interactive UI features (cinema seat grid with tier coloring, booking confirmation modals, cancellation refund displays, toast notifications, skeleton loaders, and silent token refresh on 401).',
      gaps: 'Checks for XSS vulnerabilities (innerHTML vs textContent) and token exposure in local storage.',
    },
  ];

  return (
    <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-1.5">
          <Link href="/leaderboard">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs font-mono text-muted-foreground hover:text-foreground gap-1.5 mb-2 -ml-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Leaderboard
            </Button>
          </Link>

          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground leading-tight [text-wrap:balance]">
            Grand-Final Rubric Standards
          </h1>

          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl [text-wrap:pretty]">
            6 technical evaluation categories (60 points total) evaluated deterministically against the in-memory Virtual File System.
          </p>
        </div>

        <Link href="/evaluate">
          <Button
            size="sm"
            className="h-8 px-3.5 text-xs font-normal gap-1.5 shadow-none rounded-md"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            Evaluate repos
          </Button>
        </Link>
      </div>

      {/* Rubric Cards List */}
      <div className="space-y-3">
        {rubrics.map((r, idx) => (
          <Card key={idx} className="border-border bg-card shadow-none">
            <CardHeader className="p-4 pb-2.5 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-medium text-foreground">
                  {r.title}
                </CardTitle>
                <div className="text-xs font-mono text-muted-foreground mt-1 flex items-center gap-1.5">
                  <Terminal className="w-3 h-3 text-muted-foreground" />
                  <span>VFS tool:</span>
                  <code className="px-1.5 py-0.5 rounded bg-secondary text-foreground/90 border border-border text-[10px]">
                    {r.tool}
                  </code>
                </div>
              </div>

              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {r.points}
              </span>
            </CardHeader>

            <CardContent className="p-4 pt-1 space-y-2.5 text-xs leading-relaxed">
              <p className="text-muted-foreground [text-wrap:pretty]">{r.desc}</p>
              <div className="p-2.5 rounded-md bg-secondary/30 border border-border text-muted-foreground font-mono text-[11px]">
                <strong className="text-foreground">Deductions: </strong>
                {r.gaps}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
