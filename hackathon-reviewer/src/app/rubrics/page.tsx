import Link from 'next/link';
import { ShieldCheck, ArrowLeft, UploadCloud } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function RubricsPage() {
  const rubrics = [
    {
      title: '1. Authentication Implementation',
      points: '10 Points',
      tool: 'vfs_grep(jwt|bcrypt|cookie|token) + vfs_cat(auth.service.ts)',
      desc: 'Evaluates password complexity (regex + salt rounds), token management (dual JWT with type-claim confusion protection), refresh token rotation, anti-enumeration on auth routes, rate limiting, and secure cookie hygiene (httpOnly, secure, sameSite=strict).',
      gaps: 'Penalizes client-side localStorage token storage and cosmetic logouts without server-side invalidation.',
    },
    {
      title: '2. Protected Route Handling',
      points: '10 Points',
      tool: 'vfs_grep(requireAuth|authenticate|Bearer) + vfs_cat(routes.ts)',
      desc: 'Checks middleware enforcement on all privileged endpoints (e.g. POST /book, POST /cancel, GET /my-bookings), extraction and validation of Bearer tokens, context attachment to req.user, and explicit isolation from public routes.',
      gaps: 'Penalizes unprotected legacy routes and absence of role-based access control (RBAC).',
    },
    {
      title: '3. Booking / Domain Logic Correctness',
      points: '10 Points',
      tool: 'vfs_grep(transaction|UPDATE|isBooked) + vfs_cat(booking.service.ts)',
      desc: 'Evaluates atomic concurrency guarantees (PostgreSQL/SQLite conditional UPDATE WHERE isBooked=0 atomic locks), dual duplicate prevention, transactional cancellation with user ownership checks, and data model consistency.',
      gaps: 'Penalizes global seat reservation conflicts where lack of movieId prevents per-movie seat bookings.',
    },
    {
      title: '4. Code Structure & Readability',
      points: '10 Points',
      tool: 'vfs_ls(recursive) + vfs_cat(error.middleware.ts, env.ts)',
      desc: 'Verifies multi-layer modular architecture (routes -> controller -> service -> repository), TypeScript strict mode enforcement, centralized global error handling (ZodError, ApiError, DB constraints), and consistent ApiResponse envelopes.',
      gaps: 'Penalizes untyped raw SQL inconsistencies and missing centralized error handlers.',
    },
    {
      title: '5. Integration with Existing Codebase',
      points: '10 Points',
      tool: 'vfs_grep(/seats|/:id/:name|legacy) + vfs_cat(README.md)',
      desc: 'Evaluates whether the submission extended the starter codebase while preserving legacy endpoint contracts, or if it executed a breaking total rewrite that breaks existing API clients.',
      gaps: 'Significant point deduction (scored 4/10) if original API contracts were deleted and replaced rather than extended.',
    },
    {
      title: '6. Frontend Integration (Bonus)',
      points: '10 Points',
      tool: 'vfs_cat(public/index.html, public/app.js)',
      desc: 'Evaluates interactive UI features (cinema seat grid with tier coloring, booking confirmation modals, cancellation refund displays, toast notifications, skeleton loaders, and silent token refresh on 401).',
      gaps: 'Checks for XSS vulnerabilities (innerHTML vs textContent) and token exposure in local storage.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Resend Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.06]">
        <div className="space-y-1.5">
          <Link href="/">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs font-mono text-[#888e90] hover:text-[#fcfdff] hover:bg-white/[0.05] gap-1.5 mb-2 -ml-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Leaderboard
            </Button>
          </Link>

          <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-[#fcfdff] flex items-center gap-2">
            Grand-Final Rubric Standards
          </h1>

          <p className="text-xs sm:text-sm text-[#888e90] max-w-xl">
            6 core technical evaluation categories (60 points total) verified deterministically against the in-memory Virtual File System.
          </p>
        </div>

        <Link href="/evaluate">
          <Button
            size="sm"
            className="h-9 px-4 text-xs font-medium gap-2 bg-[#fcfdff] text-[#000000] hover:bg-[#f1f7fe] active:scale-[0.98] transition-all shadow-none rounded-lg"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            Evaluate Repos
          </Button>
        </Link>
      </div>

      {/* Resend Rubric Cards List */}
      <div className="space-y-3.5">
        {rubrics.map((r, idx) => (
          <Card key={idx} className="border-white/[0.08] bg-[#0a0a0c] shadow-none hover:border-white/[0.14] transition-colors">
            <CardHeader className="p-5 pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-medium text-[#fcfdff]">{r.title}</CardTitle>
                <div className="text-[11px] font-mono text-[#888e90] mt-1 flex items-center gap-1.5">
                  <span>VFS Tool:</span>
                  <code className="px-2 py-0.5 rounded bg-[#06060a] text-[#fcfdff]/90 border border-white/[0.08] text-[10px]">
                    {r.tool}
                  </code>
                </div>
              </div>

              <Badge variant="outline" className="font-mono text-xs font-medium py-0.5 px-3 border-white/[0.14] text-[#fcfdff] bg-[#101012]">
                {r.points}
              </Badge>
            </CardHeader>

            <CardContent className="p-5 pt-1 space-y-3 text-xs leading-relaxed">
              <p className="text-[#888e90]">{r.desc}</p>
              <div className="p-3 rounded-lg bg-[#06060a]/70 border border-white/[0.06] text-[#888e90] font-mono text-[11px]">
                <strong className="text-[#fcfdff]">Security & Architecture Deductions: </strong>
                {r.gaps}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
