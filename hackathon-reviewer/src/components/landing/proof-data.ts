// Sample fact-checks for the landing page: one claim from a demo video each,
// and where in the code it was found.
// Taken from the StellarCinema sample evaluation used across the landing page.

export type TreeRole = "path" | "match" | "evidence";

export interface TreeNode {
  depth: number;
  kind: string;
  name: string;
  role?: TreeRole;
}

export interface Proof {
  id: string;
  /** Short tab label */
  name: string;
  /** What the team said in their demo */
  claim: string;
  /** When they said it */
  at: string;
  points: number;
  title: string;
  file: string;
  query: string;
  digest: string;
  scan: string;
  lineStart: number;
  /** First and last cited line, inclusive */
  cited: [number, number];
  code: string[];
  tree: TreeNode[];
}

export const PROOFS: Proof[] = [
  {
    id: "auth",
    name: "Sign-in",
    claim: "Sessions refresh without signing users out",
    at: "01:42",
    points: 10,
    title: "Dual JWT and refresh token rotation",
    file: "src/auth/auth.service.ts",
    query: 'MethodDefinition[name="generateTokens"]',
    digest: "sha256:e4f9b28a…c901",
    scan: "0.24 ms",
    lineStart: 54,
    cited: [56, 63],
    code: [
      "async generateTokens(userId: string, email: string) {",
      "  const payload = { sub: userId, email, iat: Date.now() };",
      "  const accessToken = await this.jwtService.signAsync(payload, {",
      '    secret: this.config.get("JWT_ACCESS_SECRET"),',
      '    expiresIn: "15m",',
      "  });",
      "  const refreshToken = await this.jwtService.signAsync(payload, {",
      '    secret: this.config.get("JWT_REFRESH_SECRET"),',
      '    expiresIn: "7d",',
      "  });",
      "  await this.tokenStore.persistRefreshHash(userId, hash(refreshToken));",
      "  return { accessToken, refreshToken };",
      "}",
    ],
    tree: [
      { depth: 0, kind: "ClassDeclaration", name: "AuthService", role: "path" },
      { depth: 1, kind: "MethodDefinition", name: "validateUser" },
      { depth: 1, kind: "MethodDefinition", name: "generateTokens", role: "match" },
      { depth: 2, kind: "CallExpression", name: "signAsync(access)", role: "evidence" },
      { depth: 2, kind: "CallExpression", name: "signAsync(refresh)", role: "evidence" },
      { depth: 2, kind: "CallExpression", name: "persistRefreshHash" },
      { depth: 1, kind: "MethodDefinition", name: "revokeSession" },
    ],
  },
  {
    id: "concurrency",
    name: "Booking",
    claim: "Two people can never book the same seat",
    at: "02:15",
    points: 10,
    title: "Atomic row-level lock in one transaction",
    file: "src/booking/booking.service.ts",
    query: 'BinaryExpression[text="isBooked = false"]',
    digest: "sha256:92fd4180…b729",
    scan: "0.31 ms",
    lineStart: 88,
    cited: [89, 93],
    code: [
      "async reserveSeatAtomic(tx: EntityManager, seatId: string, userId: string) {",
      "  const result = await tx.createQueryBuilder()",
      "    .update(SeatEntity)",
      '    .set({ isBooked: true, reservedBy: userId, reservedAt: () => "NOW()" })',
      '    .where("id = :id AND isBooked = false", { id: seatId })',
      "    .execute();",
      "  if (result.affected === 0) {",
      '    throw new ConflictException("Seat already reserved");',
      "  }",
      "}",
    ],
    tree: [
      { depth: 0, kind: "ClassDeclaration", name: "BookingService", role: "path" },
      { depth: 1, kind: "MethodDefinition", name: "reserveSeatAtomic", role: "path" },
      { depth: 2, kind: "CallExpression", name: "update(SeatEntity)", role: "evidence" },
      { depth: 3, kind: "BinaryExpression", name: "isBooked = false", role: "match" },
      { depth: 2, kind: "IfStatement", name: "affected === 0" },
      { depth: 1, kind: "MethodDefinition", name: "cancelBooking" },
    ],
  },
  {
    id: "architecture",
    name: "Architecture",
    claim: "Controllers, services and data access are separate layers",
    at: "03:04",
    points: 10,
    title: "Controller, service and repository layers",
    file: "src/movies/movie.module.ts",
    query: 'Decorator[name="Module"]',
    digest: "sha256:3a890e44…61c2",
    scan: "0.15 ms",
    lineStart: 12,
    cited: [12, 17],
    code: [
      "@Module({",
      "  imports: [TypeOrmModule.forFeature([MovieEntity, ShowtimeEntity])],",
      "  controllers: [MovieController],",
      "  providers: [MovieService, MovieRepository],",
      "  exports: [MovieService],",
      "})",
      "export class MovieModule {}",
    ],
    tree: [
      { depth: 0, kind: "Program", name: "movie.module.ts", role: "path" },
      { depth: 1, kind: "Decorator", name: "@Module", role: "match" },
      { depth: 2, kind: "Property", name: "imports" },
      { depth: 2, kind: "Property", name: "controllers", role: "evidence" },
      { depth: 2, kind: "Property", name: "providers", role: "evidence" },
      { depth: 2, kind: "Property", name: "exports" },
      { depth: 1, kind: "ClassDeclaration", name: "MovieModule" },
    ],
  },
  {
    id: "frontend",
    name: "Seat picker",
    claim: "Picking a seat updates instantly, before the server answers",
    at: "03:50",
    points: 10,
    title: "Optimistic seat selection in one store",
    file: "src/web/store/use-booking-store.ts",
    query: 'CallExpression[callee.name="create"]',
    digest: "sha256:56c07a33…19d8",
    scan: "0.17 ms",
    lineStart: 18,
    cited: [20, 24],
    code: [
      "export const useBookingStore = create<BookingState>((set, get) => ({",
      "  selectedSeats: [],",
      "  selectSeat: (seatId) => set((s) => ({",
      "    selectedSeats: s.selectedSeats.includes(seatId)",
      "      ? s.selectedSeats.filter((id) => id !== seatId)",
      "      : [...s.selectedSeats, seatId],",
      "  })),",
      "}));",
    ],
    tree: [
      { depth: 0, kind: "Program", name: "use-booking-store.ts", role: "path" },
      { depth: 1, kind: "VariableDeclaration", name: "useBookingStore", role: "path" },
      { depth: 2, kind: "CallExpression", name: "create<BookingState>", role: "match" },
      { depth: 3, kind: "Property", name: "selectedSeats" },
      { depth: 3, kind: "ArrowFunction", name: "selectSeat", role: "evidence" },
      { depth: 4, kind: "ConditionalExpression", name: "includes(seatId)", role: "evidence" },
    ],
  },
];
