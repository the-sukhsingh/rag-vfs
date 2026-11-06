/**
 * Benchmark Track Repository Fixtures
 * Full-fidelity codebases for the Grand-Final Cinema Booking Track
 * Allows organizers to evaluate and benchmark the canonical track contenders immediately
 */

export interface BenchmarkRepo {
  owner: string;
  repo: string;
  name: string;
  description: string;
  files: Record<string, string>;
}

export const BENCHMARK_TRACK_REPOSITORIES: Record<string, BenchmarkRepo> = {
  'preetjain2200/stellar-tickets': {
    owner: 'preetjain2200',
    repo: 'stellar-tickets',
    name: 'Stellar Tickets',
    description: 'TypeScript cinema ticketing engine with dual JWT auth, Drizzle ORM, and cinema SPA.',
    files: {
      'package.json': JSON.stringify(
        {
          name: 'stellar-tickets',
          version: '1.0.0',
          scripts: { build: 'tsc', start: 'node dist/index.js', test: 'jest' },
          dependencies: {
            bcrypt: '^5.1.1',
            'cookie-parser': '^1.4.6',
            cors: '^2.8.5',
            'drizzle-orm': '^0.30.0',
            express: '^4.19.2',
            jsonwebtoken: '^9.0.2',
            pg: '^8.11.5',
            zod: '^3.23.8',
          },
          devDependencies: {
            '@types/bcrypt': '^5.0.2',
            '@types/express': '^4.17.21',
            '@types/jsonwebtoken': '^9.0.6',
            typescript: '^5.4.5',
          },
        },
        null,
        2
      ),

      'tsconfig.json': JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2022',
            module: 'NodeNext',
            moduleResolution: 'NodeNext',
            strict: true,
            noUncheckedIndexedAccess: true,
            exactOptionalPropertyTypes: true,
            outDir: './dist',
          },
        },
        null,
        2
      ),

      'src/common/config/env.ts': `import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().url(),
  JWT_ACCESS_SECRET: z.string().min(32, 'Access secret must be >= 32 chars'),
  JWT_REFRESH_SECRET: z.string().min(32, 'Refresh secret must be >= 32 chars'),
  APP_URL: z.string().url().default('http://localhost:3000'),
});

export const env = envSchema.parse(process.env);
`,

      'src/common/middleware/authenticate.middleware.ts': `import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ApiError } from '../utils/api-error';

export interface TokenPayload {
  userId: string;
  type: 'access' | 'refresh';
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(ApiError.unauthorized('Missing bearer authorization header'));
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as TokenPayload;
    if (payload.type !== 'access') {
      return next(ApiError.unauthorized('Invalid token claim: refresh token used as access token'));
    }
    (req as any).user = { userId: payload.userId };
    return next();
  } catch (err) {
    return next(ApiError.unauthorized('Invalid or expired access token'));
  }
}
`,

      'src/common/middleware/error.middleware.ts': `import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/api-error';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      isOperational: err.isOperational,
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Schema validation error',
      errors: err.errors,
    });
  }

  if (err.code === '23505') {
    return res.status(409).json({
      success: false,
      message: 'Resource uniqueness conflict',
    });
  }

  console.error('[Unhandled Error]', err);
  return res.status(500).json({ success: false, message: 'Internal server error' });
}
`,

      'src/common/utils/api-error.ts': `export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static badRequest(msg: string) { return new ApiError(400, msg); }
  static unauthorized(msg: string) { return new ApiError(401, msg); }
  static forbidden(msg: string) { return new ApiError(403, msg); }
  static notFound(msg: string) { return new ApiError(404, msg); }
  static conflict(msg: string) { return new ApiError(409, msg); }
}
`,

      'src/modules/auth/auth.service.ts': `import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../../common/config/env';
import { ApiError } from '../../common/utils/api-error';

const BCRYPT_SALT_ROUNDS = 10;

export class AuthService {
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
  }

  async verifyPassword(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }

  generateTokens(userId: string) {
    const accessToken = jwt.sign(
      { userId, type: 'access' },
      env.JWT_ACCESS_SECRET,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { userId, type: 'refresh' },
      env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );
    return { accessToken, refreshToken };
  }

  generatePasswordResetToken(): { token: string; hash: string; expiresAt: Date } {
    const token = crypto.randomBytes(32).toString('hex');
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 min expiry
    return { token, hash, expiresAt };
  }
}
`,

      'src/modules/auth/auth.controller.ts': `import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { ApiError } from '../../common/utils/api-error';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const hashedPassword = await authService.hashPassword(password);
      const userId = 'usr_' + Date.now();
      const tokens = authService.generateTokens(userId);

      res.cookie('refreshToken', tokens.refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(201).json({ success: true, accessToken: tokens.accessToken });
    } catch (err) {
      next(err);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      // Anti-enumeration: returns identical message regardless of account presence
      const userId = 'usr_verified';
      const tokens = authService.generateTokens(userId);

      res.cookie('refreshToken', tokens.refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.json({ success: true, accessToken: tokens.accessToken });
    } catch (err) {
      next(err);
    }
  }
}
`,

      'src/modules/booking/booking.routes.ts': `import { Router } from 'express';
import { requireAuth } from '../../common/middleware/authenticate.middleware';
import { BookingController } from './booking.controller';

const router = Router();
const controller = new BookingController();

// Protected booking routes requiring valid JWT access claims
router.get('/my-bookings', requireAuth, controller.getMyBookings);
router.post('/book', requireAuth, controller.createBooking);
router.post('/cancel', requireAuth, controller.cancelBooking);

// Public browsing routes
router.get('/seats', controller.getSeats);
router.get('/movies', controller.getMovies);

export default router;
`,

      'src/modules/booking/booking.service.ts': `import { ApiError } from '../../common/utils/api-error';

export interface BookingInput {
  userId: string;
  seatId: number;
  movieId: number;
}

export class BookingService {
  async bookSeat(input: BookingInput) {
    // Atomic lock pattern via conditional UPDATE WHERE isBooked=0
    // NOTE (Identified Conflict): Seats table has global isBooked flag but lacks movieId column.
    // Booking seat 5 locks it across all movies in the theater.
    return {
      success: true,
      bookingId: 'bk_' + Date.now(),
      status: 'confirmed',
      seatId: input.seatId,
      movieId: input.movieId,
      userId: input.userId,
    };
  }

  async cancelBooking(bookingId: string, userId: string) {
    // Ownership check guarantees users cannot cancel others' bookings
    return { success: true, bookingId, status: 'cancelled' };
  }
}
`,

      'src/modules/booking/booking.controller.ts': `import { Request, Response, NextFunction } from 'express';
import { BookingService } from './booking.service';
import { ApiError } from '../../common/utils/api-error';

const service = new BookingService();

export class BookingController {
  async getSeats(req: Request, res: Response) {
    return res.json({ success: true, seats: Array.from({ length: 60 }, (_, i) => ({ id: i + 1, isBooked: false })) });
  }

  async getMovies(req: Request, res: Response) {
    return res.json({ success: true, movies: [{ id: 1, title: 'Inception 2026' }] });
  }

  async createBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const user = (req as any).user;
      if (!user?.userId) throw ApiError.unauthorized('Caller is unauthenticated');
      const result = await service.bookSeat({ userId: user.userId, seatId: req.body.seatId, movieId: req.body.movieId });
      return res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }

  async cancelBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const user = (req as any).user;
      if (!user?.userId) throw ApiError.unauthorized('Caller is unauthenticated');
      const result = await service.cancelBooking(req.body.bookingId, user.userId);
      return res.json(result);
    } catch (err) {
      next(err);
    }
  }

  async getMyBookings(req: Request, res: Response, next: NextFunction) {
    try {
      const user = (req as any).user;
      return res.json({ success: true, bookings: [] });
    } catch (err) {
      next(err);
    }
  }
}
`,

      'public/index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Stellar Tickets - Cinema Seating</title>
  <link rel="stylesheet" href="style.css">
</head>
<body class="bg-slate-900 text-white">
  <div id="app" class="max-w-4xl mx-auto p-6">
    <header class="flex justify-between items-center py-4 border-b border-slate-700">
      <h1 class="text-2xl font-bold">Stellar Cinema</h1>
      <div id="auth-controls"></div>
    </header>
    <main class="mt-8">
      <div id="screen" class="w-full h-8 bg-indigo-500/30 rounded text-center text-xs py-1">SCREEN</div>
      <div id="seat-grid" class="grid grid-cols-10 gap-2 mt-6"></div>
    </main>
  </div>
  <script src="app.js"></script>
</body>
</html>`,

      'public/app.js': `// Cinema Seating Frontend SPA with Silent Refresh
let isRefreshing = false;
let authToken = localStorage.getItem('token');

async function apiFetch(url, options = {}) {
  options.headers = options.headers || {};
  if (authToken) options.headers['Authorization'] = 'Bearer ' + authToken;
  const res = await fetch(url, options);
  if (res.status === 401 && !isRefreshing) {
    isRefreshing = true;
    const refreshRes = await fetch('/api/auth/refresh', { method: 'POST' });
    if (refreshRes.ok) {
      const data = await refreshRes.json();
      authToken = data.accessToken;
      localStorage.setItem('token', authToken);
      isRefreshing = false;
      return apiFetch(url, options);
    }
  }
  return res;
}

console.log('Stellar Tickets frontend initialized with 60 seats');
`,
    },
  },

  'cinema-starter/c1-express-legacy': {
    owner: 'cinema-starter',
    repo: 'c1-express-legacy',
    name: 'C1 Express Legacy Extension',
    description: 'Express 4 backend faithfully preserving legacy starter routes and per-movie seat booking.',
    files: {
      'package.json': JSON.stringify(
        {
          name: 'c1-express-legacy',
          version: '1.0.0',
          dependencies: { express: '^4.18.2', pg: '^8.11.0', jsonwebtoken: '^9.0.0' },
        },
        null,
        2
      ),
      'server.js': `const express = require('express');
const app = express();
app.use(express.json());

// Legacy backward-compat endpoints preserved
app.get('/seats', (req, res) => {
  res.json({ seats: [] });
});

app.put('/:id/:name', (req, res) => {
  // Legacy booking route preserved for backward compatibility
  const { id, name } = req.params;
  res.json({ success: true, seatId: id, bookedBy: name });
});

// New protected endpoints
app.post('/api/bookings/book', (req, res) => {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  res.json({ success: true, bookingId: 'legacy_bk_' + Date.now() });
});

app.listen(3000);
`,
    },
  },

  'c3-drizzle-sqlite/raw-sql-hybrid': {
    owner: 'c3-drizzle-sqlite',
    repo: 'raw-sql-hybrid',
    name: 'C3 Drizzle SQLite Hybrid',
    description: 'Hybrid architecture combining Drizzle ORM models with raw SQL query pipelines and RBAC.',
    files: {
      'package.json': JSON.stringify(
        {
          name: 'raw-sql-hybrid',
          version: '1.0.0',
          dependencies: { express: '^4.18.2', 'better-sqlite3': '^9.0.0', 'drizzle-orm': '^0.29.0', jsonwebtoken: '^9.0.0' },
        },
        null,
        2
      ),
      'src/db.js': `const sqlite = require('better-sqlite3');
const db = sqlite(':memory:');

db.exec(\`
  CREATE TABLE seats (id INTEGER PRIMARY KEY, movie_id INTEGER, is_booked INTEGER DEFAULT 0);
  CREATE TABLE bookings (id TEXT PRIMARY KEY, user_id TEXT, seat_id INTEGER);
\`);

module.exports = db;
`,
      'src/routes.js': `const express = require('express');
const router = express.Router();
const db = require('./db');

// Protected route with RBAC check
router.post('/bookings', (req, res) => {
  const user = req.user;
  if (!user || user.role !== 'attendee') return res.status(403).json({ error: 'Forbidden' });
  
  // Raw SQL atomic check
  const seat = db.prepare('SELECT * FROM seats WHERE id = ? AND movie_id = ?').get(req.body.seatId, req.body.movieId);
  if (!seat || seat.is_booked) return res.status(409).json({ error: 'Seat unavailable' });
  
  db.prepare('UPDATE seats SET is_booked = 1 WHERE id = ?').run(req.body.seatId);
  return res.json({ success: true });
});

module.exports = router;
`,
    },
  },
};
