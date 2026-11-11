"use client";

import React, { useState, useId } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  FileCode2,
  Clock3,
  Copy,
  Check,
  Code2,
  Network,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import {
  DuoAuthTokenIcon,
  DuoRouteGuardIcon,
  DuoConcurrencyLockIcon,
  DuoArchitectureLayersIcon,
  DuoMigrationSchemaIcon,
  DuoFrontendStoreIcon,
} from './landing/rubric-icons';

interface RubricTab {
  id: string;
  name: string;
  points: number;
  icon: React.ElementType;
  badge: string;
  citationFile: string;
  lineRange: string;
  astQuery: string;
  astNodeType: string;
  shaDigest: string;
  scanTime: string;
  verdict: string;
  codeSnippet: {
    lineStart: number;
    lines: { num: number; code: string; highlighted?: boolean }[];
  };
  astTreeSnippet: string;
}

const RUBRIC_TABS: RubricTab[] = [
  {
    id: 'auth',
    name: 'Authentication',
    points: 10,
    icon: DuoAuthTokenIcon,
    badge: 'Dual JWT & Refresh Token Rotation',
    citationFile: 'src/auth/auth.service.ts',
    lineRange: 'L54–L66',
    astQuery: 'AST(MethodDefinition[name="generateTokens"])',
    astNodeType: 'MethodDefinition · Async',
    shaDigest: 'sha256:e4f9b28a...c901',
    scanTime: '0.24ms',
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
    astTreeSnippet: JSON.stringify(
      {
        type: "MethodDefinition",
        key: { type: "Identifier", name: "generateTokens" },
        kind: "method",
        async: true,
        params: ["userId: string", "email: string"],
        returnType: "Promise<TokenPair>",
        body: {
          statementsCount: 5,
          calls: ["signAsync(accessToken)", "signAsync(refreshToken)", "persistRefreshHash"],
          securityGuarantees: ["HMAC-SHA256", "7d-rotation-ttl"]
        }
      },
      null,
      2
    ),
  },
  {
    id: 'guards',
    name: 'Route Protection',
    points: 10,
    icon: DuoRouteGuardIcon,
    badge: 'Bearer Token Extraction & Role Guard',
    citationFile: 'src/auth/jwt.strategy.ts',
    lineRange: 'L22–L30',
    astQuery: 'AST(ClassDeclaration[name="JwtAuthGuard"])',
    astNodeType: 'ClassDeclaration · CanActivate',
    shaDigest: 'sha256:7c18a412...03ef',
    scanTime: '0.19ms',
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
    astTreeSnippet: JSON.stringify(
      {
        type: "ClassDeclaration",
        id: { type: "Identifier", name: "JwtAuthGuard" },
        superClass: "AuthGuard('jwt')",
        decorators: ["@Injectable()"],
        methods: [
          {
            name: "canActivate",
            checks: ["extractTokenFromHeader", "throw UnauthorizedException"]
          }
        ]
      },
      null,
      2
    ),
  },
  {
    id: 'concurrency',
    name: 'Booking Concurrency',
    points: 10,
    icon: DuoConcurrencyLockIcon,
    badge: 'Atomic Row-Level Lock & Transaction',
    citationFile: 'src/booking/booking.service.ts',
    lineRange: 'L88–L97',
    astQuery: 'AST(BinaryExpression: "isBooked = false")',
    astNodeType: 'CallExpression · AtomicUpdate',
    shaDigest: 'sha256:92fd4180...b729',
    scanTime: '0.31ms',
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
    astTreeSnippet: JSON.stringify(
      {
        type: "CallExpression",
        callee: "tx.createQueryBuilder().update",
        targetEntity: "SeatEntity",
        atomicCondition: "id = :id AND isBooked = false",
        conflictHandler: "throw ConflictException",
        lockStrategy: "Row-Level Conditional Atomic"
      },
      null,
      2
    ),
  },
  {
    id: 'architecture',
    name: 'Code Architecture',
    points: 10,
    icon: DuoArchitectureLayersIcon,
    badge: 'Clean Layered Architecture (Controller-Service-Repo)',
    citationFile: 'src/movies/movie.module.ts',
    lineRange: 'L12–L18',
    astQuery: 'AST(Decorator[name="Module"])',
    astNodeType: 'Decorator · ModuleDeclaration',
    shaDigest: 'sha256:3a890e44...61c2',
    scanTime: '0.15ms',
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
    astTreeSnippet: JSON.stringify(
      {
        type: "Decorator",
        expression: "Module",
        configuration: {
          imports: ["TypeOrmModule.forFeature(...)"],
          controllers: ["MovieController"],
          providers: ["MovieService", "MovieRepository"],
          exports: ["MovieService"]
        },
        crossLayerViolations: 0
      },
      null,
      2
    ),
  },
  {
    id: 'starter',
    name: 'Starter Extension',
    points: 10,
    icon: DuoMigrationSchemaIcon,
    badge: 'Meaningful Schema & Feature Expansion',
    citationFile: 'src/database/migrations/1709281000-add-loyalty.ts',
    lineRange: 'L1–L7',
    astQuery: 'AST(ClassDeclaration[name="AddLoyaltyTiers1709281000"])',
    astNodeType: 'ClassDeclaration · Migration',
    shaDigest: 'sha256:11e9f056...bc44',
    scanTime: '0.28ms',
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
    astTreeSnippet: JSON.stringify(
      {
        type: "ClassDeclaration",
        implements: ["MigrationInterface"],
        migrationTimestamp: 1709281000,
        operations: [
          {
            action: "addColumn",
            table: "users",
            column: "loyaltyPoints",
            type: "integer"
          }
        ],
        isIdempotent: true
      },
      null,
      2
    ),
  },
  {
    id: 'frontend',
    name: 'Frontend SPA State',
    points: 10,
    icon: DuoFrontendStoreIcon,
    badge: 'Optimistic UI Updates & Hydration Safety',
    citationFile: 'src/web/store/use-booking-store.ts',
    lineRange: 'L18–L25',
    astQuery: 'AST(CallExpression[callee.name="create"])',
    astNodeType: 'CallExpression · ZustandStore',
    shaDigest: 'sha256:56c07a33...19d8',
    scanTime: '0.17ms',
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
    astTreeSnippet: JSON.stringify(
      {
        type: "CallExpression",
        callee: "create<BookingState>",
        storeSlices: ["selectedSeats", "selectSeat"],
        optimisticUpdatePattern: "toggleOrFilter",
        hydrationSafe: true
      },
      null,
      2
    ),
  },
];

/**
 * High-performance lightweight tokenizer for TS/JS syntax highlighting
 */
function renderSyntaxHighlightedLine(code: string) {
  const tokenRegex =
    /(\/\/.*$)|("[^"]*"|'[^']*'|`[^`]*`)|(@\w+)|(\b(?:async|await|const|let|var|return|export|class|extends|implements|public|private|protected|if|else|throw|new|function|import|from|type|interface)\b)|(\b(?:string|number|boolean|any|void|Promise|Record|Array|TokenPair|ExecutionContext|Request|EntityManager|MigrationInterface|QueryRunner|BookingState|SeatEntity|MovieEntity)\b)|(\b[a-zA-Z_$][a-zA-Z0-9_$]*(?=\())/g;

  let lastIdx = 0;
  let m: RegExpExecArray | null;
  const elements: React.ReactNode[] = [];
  let keyCounter = 0;

  while ((m = tokenRegex.exec(code)) !== null) {
    if (m.index > lastIdx) {
      elements.push(
        <span key={`p-${keyCounter++}`} className="text-neutral-300 dark:text-neutral-200">
          {code.slice(lastIdx, m.index)}
        </span>
      );
    }

    const [full, comment, str, decorator, keyword, type, fn] = m;

    if (comment) {
      elements.push(
        <span key={`c-${keyCounter++}`} className="text-neutral-500 italic">
          {comment}
        </span>
      );
    } else if (str) {
      elements.push(
        <span key={`s-${keyCounter++}`} className="text-[#9ece6a]">
          {str}
        </span>
      );
    } else if (decorator) {
      elements.push(
        <span key={`d-${keyCounter++}`} className="text-[#e0af68] font-medium">
          {decorator}
        </span>
      );
    } else if (keyword) {
      elements.push(
        <span key={`k-${keyCounter++}`} className="text-[#7aa2f7] font-medium">
          {keyword}
        </span>
      );
    } else if (type) {
      elements.push(
        <span key={`t-${keyCounter++}`} className="text-[#2ac3de]">
          {type}
        </span>
      );
    } else if (fn) {
      elements.push(
        <span key={`f-${keyCounter++}`} className="text-[#bb9af7]">
          {fn}
        </span>
      );
    }

    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < code.length) {
    elements.push(
      <span key={`tail-${keyCounter++}`} className="text-neutral-300 dark:text-neutral-200">
        {code.slice(lastIdx)}
      </span>
    );
  }

  return elements.length > 0 ? elements : code;
}

/**
 * Syntax highlighter for AST JSON view
 */
function renderSyntaxHighlightedJson(json: string) {
  const lines = json.split('\n');
  return lines.map((line, idx) => {
    // Check if line contains "key": value
    const match = line.match(/^(\s*)("([^"]+)")(\s*:\s*)(.*)$/);
    if (!match) {
      return (
        <div key={idx} className="leading-relaxed">
          <span className="text-neutral-500">{line}</span>
        </div>
      );
    }

    const [, indent, , key, colon, value] = match;
    let valueElement: React.ReactNode = <span className="text-neutral-300">{value}</span>;

    if (/^"[^"]*"/.test(value.trim())) {
      valueElement = <span className="text-[#9ece6a]">{value}</span>;
    } else if (/^(true|false|null|\d+)/.test(value.trim())) {
      valueElement = <span className="text-[#ff9e64]">{value}</span>;
    } else if (/^[{\[]/.test(value.trim())) {
      valueElement = <span className="text-neutral-500">{value}</span>;
    }

    return (
      <div key={idx} className="leading-relaxed">
        <span className="whitespace-pre">{indent}</span>
        <span className="text-[#7aa2f7]">"{key}"</span>
        <span className="text-neutral-500">{colon}</span>
        {valueElement}
      </div>
    );
  });
}

export function RubricExplorer() {
  const [activeTabId, setActiveTabId] = useState<string>('auth');
  const [viewMode, setViewMode] = useState<'code' | 'ast'>('code');
  const [codeCopied, setCodeCopied] = useState<boolean>(false);
  const [citationCopied, setCitationCopied] = useState<boolean>(false);
  const tabListId = useId();

  const activeTab = RUBRIC_TABS.find((t) => t.id === activeTabId) || RUBRIC_TABS[0];

  const handleCopyCode = () => {
    const textToCopy =
      viewMode === 'code'
        ? activeTab.codeSnippet.lines.map((l) => l.code).join('\n')
        : activeTab.astTreeSnippet;

    navigator.clipboard?.writeText(textToCopy);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 1800);
  };

  const handleCopyCitation = () => {
    const citation = `${activeTab.citationFile}#${activeTab.lineRange}`;
    navigator.clipboard?.writeText(citation);
    setCitationCopied(true);
    setTimeout(() => setCitationCopied(false), 1800);
  };

  // Keyboard navigation for tab list
  const handleKeyDown = (e: React.KeyboardEvent, currentIndex: number) => {
    if (e.key === 'ArrowRight') {
      const nextIndex = (currentIndex + 1) % RUBRIC_TABS.length;
      setActiveTabId(RUBRIC_TABS[nextIndex].id);
    } else if (e.key === 'ArrowLeft') {
      const prevIndex = (currentIndex - 1 + RUBRIC_TABS.length) % RUBRIC_TABS.length;
      setActiveTabId(RUBRIC_TABS[prevIndex].id);
    }
  };

  return (
    <div className="w-full rounded-3xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#0c0d12] shadow-2xs overflow-hidden transition-[border-color,background-color] duration-150 ease-out-emil">
      {/* Sleek Segmented Tab Strip */}
      <div
        role="tablist"
        aria-label="Evaluation Disciplines"
        id={tabListId}
        className="border-b border-neutral-200/80 dark:border-neutral-800/80 bg-neutral-50/60 dark:bg-neutral-900/40 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar scroll-smooth"
      >
        <div className="flex items-center gap-1.5 min-w-max">
          {RUBRIC_TABS.map((tab, idx) => {
            const isActive = tab.id === activeTabId;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                type="button"
                onClick={() => setActiveTabId(tab.id)}
                className={`group flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-150 ease-out-emil active:scale-[0.97] whitespace-nowrap cursor-pointer select-none ${
                  isActive
                    ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-neutral-50 shadow-2xs border border-neutral-200/90 dark:border-neutral-700/80 font-semibold'
                    : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 hover:bg-neutral-200/40 dark:hover:bg-neutral-800/40 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#1E66F5] dark:text-[#60a5fa]'
                      : 'text-neutral-400 dark:text-neutral-500 group-hover:text-neutral-600 dark:group-hover:text-neutral-300'
                  }`}
                />
                <span>{tab.name}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded transition-colors duration-150 ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-[#1E66F5] dark:text-[#60a5fa] font-bold'
                      : 'text-neutral-400 dark:text-neutral-500 bg-neutral-100 dark:bg-neutral-800'
                  }`}
                >
                  {tab.points}p
                </span>
              </button>
            );
          })}
        </div>

        {/* Global Grand Final Status Indicator */}
        <div className="hidden xl:flex items-center gap-2 text-[11px] font-mono text-neutral-500 dark:text-neutral-400 shrink-0 pr-1">
          <span className="size-2 rounded-full bg-emerald-500 shrink-0 ring-4 ring-emerald-500/20" />
          <span>60/60 Grand-Final Verified</span>
        </div>
      </div>

      {/* Main Two-Column Showcase */}
      <div
        role="tabpanel"
        id={`panel-${activeTab.id}`}
        aria-labelledby={`tab-${activeTab.id}`}
        className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-neutral-200/80 dark:divide-neutral-800/80"
      >
        {/* Left Column: Code / AST Window */}
        <div className="lg:col-span-7 flex flex-col bg-[#0B0C10] text-neutral-200 font-mono text-xs">
          {/* Header Bar */}
          <div className="flex items-center justify-between px-3 sm:px-6 py-2.5 border-b border-neutral-800/80 text-[11px] text-neutral-400 bg-[#0E0F14]">
            {/* File Path & Citation Badge */}
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              {/* Window Pips */}
              <div className="hidden sm:flex items-center gap-1.5 mr-1">
                <span className="size-2 rounded-full bg-neutral-700/60" />
                <span className="size-2 rounded-full bg-neutral-700/60" />
                <span className="size-2 rounded-full bg-neutral-700/60" />
              </div>
              <FileCode2 className="w-3.5 h-3.5 text-[#1E66F5] shrink-0" />
              <span className="text-neutral-200 font-medium truncate max-w-[130px] sm:max-w-none">
                {activeTab.citationFile}
              </span>
              <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono text-[10px] px-1.5 py-0.5 rounded shrink-0">
                {activeTab.lineRange}
              </span>
            </div>

            {/* Toggle Code / AST Tree + Copy button */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center rounded-lg p-0.5 bg-neutral-900 border border-neutral-800 text-[10px]">
                <button
                  type="button"
                  onClick={() => setViewMode('code')}
                  className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-md transition-all duration-150 ease-out-emil active:scale-[0.96] cursor-pointer ${
                    viewMode === 'code'
                      ? 'bg-neutral-800 text-white font-medium shadow-2xs'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Code2 className="w-3 h-3" />
                  <span>Code</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('ast')}
                  className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-md transition-all duration-150 ease-out-emil active:scale-[0.96] cursor-pointer ${
                    viewMode === 'ast'
                      ? 'bg-neutral-800 text-white font-medium shadow-2xs'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Network className="w-3 h-3" />
                  <span>AST</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyCode}
                title="Copy snippet"
                className="p-1.5 rounded-md hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition-all duration-150 ease-out-emil active:scale-90 cursor-pointer"
              >
                {codeCopied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 animate-in zoom-in-75 duration-150" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Code or AST Content */}
          <div className="flex-1 p-3 sm:p-5 overflow-x-auto min-h-[300px] leading-relaxed">
            {viewMode === 'code' ? (
              <div className="space-y-0.5 font-mono">
                {activeTab.codeSnippet.lines.map((l) => (
                  <div
                    key={l.num}
                    className={`relative flex items-start gap-4 px-3 py-0.5 rounded-sm transition-colors ${
                      l.highlighted
                        ? 'bg-[#1E66F5]/10 text-neutral-100 font-medium'
                        : 'text-neutral-400 hover:bg-neutral-900/60'
                    }`}
                  >
                    {/* Left hairline accent for matched AST lines */}
                    {l.highlighted && (
                      <span className="absolute left-0 top-0 bottom-0 w-[2.5px] bg-[#1E66F5] rounded-r-sm" />
                    )}
                    <span
                      className={`w-6 text-right select-none text-[10px] tabular-nums pt-0.5 shrink-0 ${
                        l.highlighted ? 'text-[#60a5fa] font-bold' : 'text-neutral-600'
                      }`}
                    >
                      {l.num}
                    </span>
                    <span className="whitespace-pre font-mono text-[11px] sm:text-xs">
                      {renderSyntaxHighlightedLine(l.code)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="font-mono text-[11px] sm:text-xs overflow-x-auto p-1">
                <div className="text-[10px] text-neutral-500 mb-2 pb-1 border-b border-neutral-800/80 font-mono">
                  // In-Memory Virtual File System (VFS) Abstract Syntax Tree Representation
                </div>
                {renderSyntaxHighlightedJson(activeTab.astTreeSnippet)}
              </div>
            )}
          </div>

          {/* AST Query Sub-Footer */}
          <div className="px-4 sm:px-6 py-2.5 border-t border-neutral-800/80 bg-[#0E0F14] flex items-center justify-between text-[11px] text-neutral-400">
            <div className="flex items-center gap-2 truncate">
              <span className="text-neutral-500 font-mono text-[10px]">AST QUERY:</span>
              <span className="text-neutral-300 font-medium truncate font-mono text-[11px]">
                {activeTab.astQuery}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0 text-neutral-400 text-[10px] font-mono">
              <Clock3 className="w-3 h-3 text-[#1E66F5]" />
              <span>{activeTab.scanTime} RAM scan</span>
            </div>
          </div>
        </div>

        {/* Right Column: Scoring Breakdown & Cryptographic Proof */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6 bg-white dark:bg-[#0c0d12]">
          <div className="space-y-5">
            {/* Header: Label & Point Badge */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-[#1E66F5]" />
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-semibold">
                  Deterministic Verification
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-semibold border border-emerald-200 dark:border-emerald-800/40">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>+{activeTab.points} PTS</span>
              </div>
            </div>

            {/* Title & Description */}
            <div className="space-y-2">
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                {activeTab.badge}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed font-normal [text-wrap:pretty]">
                {activeTab.verdict}
              </p>
            </div>

            {/* Crisp Proof Evidence Spec (Clean Key-Value Matrix) */}
            <div className="border border-neutral-200/80 dark:border-neutral-800/80 rounded-xl divide-y divide-neutral-200/60 dark:divide-neutral-800/60 bg-neutral-50/50 dark:bg-neutral-900/30 text-xs font-mono overflow-hidden">
              <div className="p-3 flex items-center justify-between gap-3">
                <span className="text-neutral-500 text-[11px]">AST Matcher</span>
                <span className="text-neutral-800 dark:text-neutral-200 font-medium text-[11px] truncate max-w-[200px]">
                  {activeTab.astNodeType}
                </span>
              </div>

              {/* Citation Target with one-click copy */}
              <div className="p-3 flex items-center justify-between gap-3">
                <span className="text-neutral-500 text-[11px]">Citation Target</span>
                <button
                  type="button"
                  onClick={handleCopyCitation}
                  title="Click to copy file citation"
                  className="flex items-center gap-1.5 text-neutral-800 dark:text-neutral-200 hover:text-[#1E66F5] dark:hover:text-[#60a5fa] text-[11px] transition-colors cursor-pointer group active:scale-[0.98]"
                >
                  <span>
                    {activeTab.citationFile.split('/').pop()} · {activeTab.lineRange}
                  </span>
                  {citationCopied ? (
                    <Check className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <Copy className="w-3 h-3 text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors" />
                  )}
                </button>
              </div>

              <div className="p-3 flex items-center justify-between gap-3">
                <span className="text-neutral-500 text-[11px]">SHA-256 Digest</span>
                <span className="text-neutral-700 dark:text-neutral-300 text-[11px] font-mono">
                  {activeTab.shaDigest}
                </span>
              </div>

              <div className="p-3 flex items-center justify-between gap-3">
                <span className="text-neutral-500 text-[11px]">Traversal Engine</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-medium text-[11px] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>In-Memory RAM VFS (0ms I/O)</span>
                </span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-neutral-200/80 dark:border-neutral-800/80 flex items-center justify-between gap-3">
            <Link
              href="/rubrics"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors group"
            >
              <span>Full 60-pt rubric breakdown</span>
              <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:translate-x-0.5 transition-transform duration-150" />
            </Link>

            <Link href="/evaluate">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 h-8 px-3.5 text-xs font-medium rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:text-neutral-900 transition-colors shadow-2xs active:scale-[0.97] cursor-pointer"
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
