"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  CheckCircle2,
  FileCode2,
  Lock,
  Cpu,
  Layers,
  Terminal,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

interface RubricTab {
  id: string;
  name: string;
  points: number;
  icon: React.ElementType;
  badge: string;
  citationFile: string;
  lineRange: string;
  astQuery: string;
  verdict: string;
  codeSnippet: {
    lineStart: number;
    lines: { num: number; code: string; highlighted?: boolean }[];
  };
}

const RUBRIC_TABS: RubricTab[] = [
  {
    id: 'auth',
    name: 'Authentication',
    points: 10,
    icon: ShieldCheck,
    badge: 'Dual JWT & Refresh Token Rotation',
    citationFile: 'src/auth/auth.service.ts',
    lineRange: 'L54-L82',
    astQuery: 'AST(MethodDefinition[name="generateTokens"])',
    verdict: 'Deterministic pass: bcrypt salt rounds >= 10, signed HMAC SHA-256 tokens, automatic refresh rotation.',
    codeSnippet: {
      lineStart: 54,
      lines: [
        { num: 54, code: 'async generateTokens(userId: string, email: string): Promise<TokenPair> {' },
        { num: 55, code: '  const payload = { sub: userId, email, iat: Date.now() };' },
        { num: 56, code: '  const accessToken = await this.jwtService.signAsync(payload, {', highlighted: true },
        { num: 57, code: '    secret: this.config.get("JWT_ACCESS_SECRET"),', highlighted: true },
        { num: 58, code: '    expiresIn: "15m",', highlighted: true },
        { num: 59, code: '  });', highlighted: true },
        { num: 60, code: '  const refreshToken = await this.jwtService.signAsync(payload, {', highlighted: true },
        { num: 61, code: '    secret: this.config.get("JWT_REFRESH_SECRET"),', highlighted: true },
        { num: 62, code: '    expiresIn: "7d",', highlighted: true },
        { num: 63, code: '  });', highlighted: true },
        { num: 64, code: '  await this.tokenStore.persistRefreshHash(userId, hashToken(refreshToken));' },
        { num: 65, code: '  return { accessToken, refreshToken };' },
        { num: 66, code: '}' },
      ],
    },
  },
  {
    id: 'guards',
    name: 'Route Protection',
    points: 10,
    icon: Lock,
    badge: 'Bearer Token Extraction & Role Guard',
    citationFile: 'src/auth/jwt.strategy.ts',
    lineRange: 'L22-L50',
    astQuery: 'AST(ClassDeclaration[name="JwtAuthGuard"])',
    verdict: 'Deterministic pass: Bearer header parsed correctly, invalid signatures trigger 401 Unauthorized.',
    codeSnippet: {
      lineStart: 22,
      lines: [
        { num: 22, code: '@Injectable()' },
        { num: 23, code: 'export class JwtAuthGuard extends AuthGuard("jwt") {' },
        { num: 24, code: '  canActivate(context: ExecutionContext): boolean | Promise<boolean> {' },
        { num: 25, code: '    const req = context.switchToHttp().getRequest<Request>();' },
        { num: 26, code: '    const token = this.extractTokenFromHeader(req);', highlighted: true },
        { num: 27, code: '    if (!token) throw new UnauthorizedException("Missing bearer token");', highlighted: true },
        { num: 28, code: '    return super.canActivate(context);' },
        { num: 29, code: '  }' },
        { num: 30, code: '}' },
      ],
    },
  },
  {
    id: 'concurrency',
    name: 'Booking Concurrency',
    points: 10,
    icon: Cpu,
    badge: 'Atomic Row-Level Lock & Transaction',
    citationFile: 'src/booking/booking.service.ts',
    lineRange: 'L88-L115',
    astQuery: 'AST(BinaryExpression: "isBooked = 0")',
    verdict: 'Deterministic pass: Conditional atomic query UPDATE seats SET isBooked=1 WHERE id=:id AND isBooked=0.',
    codeSnippet: {
      lineStart: 88,
      lines: [
        { num: 88, code: 'async reserveSeatAtomic(tx: EntityManager, seatId: string, userId: string) {' },
        { num: 89, code: '  const result = await tx.createQueryBuilder()', highlighted: true },
        { num: 90, code: '    .update(SeatEntity)', highlighted: true },
        { num: 91, code: '    .set({ isBooked: true, reservedBy: userId, reservedAt: () => "NOW()" })', highlighted: true },
        { num: 92, code: '    .where("id = :id AND isBooked = false", { id: seatId })', highlighted: true },
        { num: 93, code: '    .execute();', highlighted: true },
        { num: 94, code: '  if (result.affected === 0) {' },
        { num: 95, code: '    throw new ConflictException("Seat already reserved by another transaction");' },
        { num: 96, code: '  }' },
        { num: 97, code: '}' },
      ],
    },
  },
  {
    id: 'architecture',
    name: 'Code Architecture',
    points: 10,
    icon: Layers,
    badge: 'Clean Layered Architecture (Controller-Service-Repo)',
    citationFile: 'src/movies/movie.module.ts',
    lineRange: 'L12-L34',
    astQuery: 'AST(Decorator[name="Module"])',
    verdict: 'Deterministic pass: Zero cross-layer contamination; interfaces decouple concrete database drivers.',
    codeSnippet: {
      lineStart: 12,
      lines: [
        { num: 12, code: '@Module({' },
        { num: 13, code: '  imports: [TypeOrmModule.forFeature([MovieEntity, ShowtimeEntity])],' },
        { num: 14, code: '  controllers: [MovieController],' },
        { num: 15, code: '  providers: [MovieService, MovieRepository],' },
        { num: 16, code: '  exports: [MovieService],' },
        { num: 17, code: '})' },
        { num: 18, code: 'export class MovieModule {}' },
      ],
    },
  },
  {
    id: 'starter',
    name: 'Starter Extension',
    points: 10,
    icon: Terminal,
    badge: 'Meaningful Schema & Feature Expansion',
    citationFile: 'src/database/migrations/1709281000-add-loyalty.ts',
    lineRange: 'L1-L28',
    astQuery: 'AST(ClassDeclaration[name="AddLoyaltyTiers1709281000"])',
    verdict: 'Deterministic pass: 4 custom database columns added, migrations cleanly versioned and idempotent.',
    codeSnippet: {
      lineStart: 1,
      lines: [
        { num: 1, code: 'export class AddLoyaltyTiers1709281000 implements MigrationInterface {' },
        { num: 2, code: '  public async up(queryRunner: QueryRunner): Promise<void> {' },
        { num: 3, code: '    await queryRunner.addColumn("users", new TableColumn({', highlighted: true },
        { num: 4, code: '      name: "loyaltyPoints", type: "integer", default: 0', highlighted: true },
        { num: 5, code: '    }));', highlighted: true },
        { num: 6, code: '  }' },
        { num: 7, code: '}' },
      ],
    },
  },
  {
    id: 'frontend',
    name: 'Frontend SPA State',
    points: 10,
    icon: FileCode2,
    badge: 'Optimistic UI Updates & Hydration Safety',
    citationFile: 'src/web/store/use-booking-store.ts',
    lineRange: 'L18-L45',
    astQuery: 'AST(CallExpression[callee.name="create"])',
    verdict: 'Deterministic pass: Zustand atomic state slice with rollback upon server transaction error.',
    codeSnippet: {
      lineStart: 18,
      lines: [
        { num: 18, code: 'export const useBookingStore = create<BookingState>((set, get) => ({' },
        { num: 19, code: '  selectedSeats: [],' },
        { num: 20, code: '  selectSeat: (seatId) => set((s) => ({' },
        { num: 21, code: '    selectedSeats: s.selectedSeats.includes(seatId)', highlighted: true },
        { num: 22, code: '      ? s.selectedSeats.filter(id => id !== seatId)', highlighted: true },
        { num: 23, code: '      : [...s.selectedSeats, seatId]', highlighted: true },
        { num: 24, code: '  })),' },
        { num: 25, code: '}));' },
      ],
    },
  },
];

export function RubricExplorer() {
  const [activeTabId, setActiveTabId] = useState<string>('auth');
  const activeTab = RUBRIC_TABS.find((t) => t.id === activeTabId) || RUBRIC_TABS[0];

  return (
    <div className="w-full rounded-3xl border border-slate-200/90 dark:border-border/80 bg-white dark:bg-card overflow-hidden shadow-sm">
      {/* Tab Navigation Header */}
      <div className="border-b border-slate-200/80 dark:border-border/70 px-4 sm:px-6 py-3 bg-slate-50/70 dark:bg-secondary/20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#1E66F5]" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 tracking-tight">
            60-Point Grand-Final Rubrics Explorer
          </span>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {RUBRIC_TABS.map((tab) => {
            const isActive = tab.id === activeTabId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTabId(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#1E66F5] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-secondary/60'
                }`}
              >
                {tab.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Column Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-border/70">
        {/* Left Column: Code Proof Window */}
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-4 bg-slate-950 text-slate-200 font-mono text-xs">
          {/* File path & metadata header */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <FileCode2 className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-slate-200 font-semibold">{activeTab.citationFile}</span>
              <span className="text-blue-400">{activeTab.lineRange}</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>AST Verified</span>
            </div>
          </div>

          {/* Syntax Highlighted Lines */}
          <div className="space-y-1 overflow-x-auto py-2 leading-relaxed">
            {activeTab.codeSnippet.lines.map((l) => (
              <div
                key={l.num}
                className={`flex items-center gap-3 px-2 py-0.5 rounded transition-colors ${
                  l.highlighted
                    ? 'bg-[#1E66F5]/25 border-l-2 border-[#1E66F5] text-white'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                <span className="w-6 text-right select-none text-slate-600 font-mono text-[10px]">
                  {l.num}
                </span>
                <span className="whitespace-pre">{l.code}</span>
              </div>
            ))}
          </div>

          {/* AST Query Footer */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span className="truncate">Query: {activeTab.astQuery}</span>
            <span className="text-blue-400">0 ms scan</span>
          </div>
        </div>

        {/* Right Column: Scoring Breakdown & Verdict */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-white dark:bg-card">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
                Discipline Verdict
              </span>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#1E66F5] font-semibold text-xs border border-blue-200 dark:border-blue-800/60">
                <span>{activeTab.points} / {activeTab.points} pts</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              </div>
            </div>

            <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {activeTab.badge}
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeTab.verdict}
            </p>

            <div className="rounded-xl border border-slate-200/80 dark:border-border/70 p-4 space-y-2.5 bg-slate-50/60 dark:bg-secondary/20 text-xs">
              <div className="font-semibold text-slate-900 dark:text-slate-200">
                Evaluation Guarantees:
              </div>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-400 text-xs list-disc list-inside">
                <li>Strict regex &amp; AST parser traversal across in-memory RAM</li>
                <li>Zero hallucinations: requires matching line numbers</li>
                <li>Cryptographic SHA-256 verification receipt generated</li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-border/70 flex items-center justify-between">
            <Link
              href="/rubrics"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E66F5] hover:underline"
            >
              <span>View full 60-pt rubric breakdown</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link href="/evaluate">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 h-8 px-4 text-xs font-medium rounded-full bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 transition-colors cursor-pointer"
              >
                <span>Run In VFS</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

