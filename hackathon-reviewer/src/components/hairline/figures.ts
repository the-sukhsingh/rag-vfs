import { HL } from './hairline-kernel';

const {
  Cam, clamp, facing, fit, prism, proj, rings, unproj, spring, stepS,
  flatDot, mk, place, pointer, put, register, disposer, solid,
  tween, tset, tval, tdone, fillet, poly, open, seg, rad, rrect, run, hull, ringAt,
} = HL;

export interface HairlineFigureDef {
  name: string;
  means: string;
  rules: number[];
  range: [number, number, number];
  tour: [number, number][] | null;
  mount: (
    ctx: { stage: HTMLElement; svg: SVGSVGElement; read: { textContent: string } },
    value: number
  ) => { set: (val: number) => void; destroy: () => void };
}

// -------------------------------------------------------------
// Figure 1: VFS Terrain & AST Radar
// -------------------------------------------------------------
const N = 7, CELL = 18, FOOT = 14, HMAX = 48, EXT = N * CELL, PB = 5;

const falloff = (u: number) =>
  u <= 0 ? 1 : u <= 0.4 ? 1 - (u / 0.4) * 0.7 : u <= 1 ? 0.3 - ((u - 0.4) / 0.6) * 0.2 : 0.08;

const VFS_FILES = [
  'src/auth.service.ts:54–82',
  'src/routes/guards.ts:19–42',
  'src/booking/tx.ts:108–134',
  'src/config/env.ts:12–30',
  'src/common/jwt.ts:40–64',
  'package.json:1–48',
  'src/app/page.tsx:1–90',
  'src/db/client.ts:25–70',
  'src/middleware.ts:8–34',
];

export const vfsTerrainFigure: HairlineFigureDef = {
  name: 'vfs-radar',
  means: 'In-memory Virtual File System (VFS) AST tree. Pillars rise under the cursor with deterministic file coordinates.',
  rules: [1, 4, 5, 8],
  range: [2, 3.5, 5],
  tour: [[160, 130], [240, 180], [180, 220]],
  mount({ stage, svg, read }, value) {
    const bag = disposer();
    const C = Cam(45, 0.5, 1.6);
    fit(
      C,
      [[-6, -6, -PB], [EXT + 6, EXT + 6, -PB], [EXT + 6, -6, -PB], [-6, EXT + 6, -PB], [0, 0, HMAX * 0.75]],
      200,
      160
    );
    const P = proj(C), front = facing(C);
    let R = value * CELL;
    let over: string | null = null;

    const g = mk('g', {}, svg);
    const cols: any[] = [];
    const [pr, pi] = rings(-6, -6, EXT + 6, EXT + 6, 8, 2.0);
    put(solid(g), prism(P, front, pr, pi, -PB, 0));

    // Diagonal by diagonal for back-to-front paint order
    for (let s = 0; s <= 2 * (N - 1); s++) {
      for (let i = 0; i < N; i++) {
        const j = s - i;
        if (j < 0 || j >= N) continue;
        const u = i / (N - 1), v = j / (N - 1);
        const h0 = 4 + 20 * Math.exp(-((u - 0.25) ** 2 + (v - 0.75) ** 2) / 0.08) + 12 * Math.exp(-((u - 0.75) ** 2 + (v - 0.3) ** 2) / 0.04);
        const x0 = i * CELL + (CELL - FOOT) / 2;
        const y0 = j * CELL + (CELL - FOOT) / 2;
        const [ring, inner] = rings(x0, y0, x0 + FOOT, y0 + FOOT, 2.4, 0.8);
        cols.push({
          i,
          j,
          h0,
          ring,
          inner,
          sp: spring(h0, { eps: 0.04 }),
          el: solid(g),
          drawn: NaN,
        });
      }
    }

    const mark = mk('g', {}, g);
    const md: any[] = [];
    for (let k = 0; k < 9; k++) {
      md.push(flatDot(mark, C, 0.55, k === 4 ? 'dot' : 'dot m'));
    }

    const peak = cols.reduce((a, b) => (b.h0 > a.h0 ? b : a));
    let mc: any = null, want = peak;

    function drawMark() {
      if (want !== mc) {
        mc = want;
        mc.el.g.after(mark);
      }
      const cx = (mc.i + 0.5) * CELL;
      const cy = (mc.j + 0.5) * CELL;
      const h = Math.max(0.6, mc.sp.x);
      md.forEach((el: any, k: number) => {
        place(el, P(cx + ((k % 3) - 1) * 2.5, cy + (Math.floor(k / 3) - 1) * 2.5, h));
      });
    }

    function drawCol(c: any) {
      const h = Math.max(0.6, c.sp.x);
      if (Math.abs(h - c.drawn) < 0.04) return;
      c.drawn = h;
      put(c.el, prism(P, front, c.ring, c.inner, 0, h));
      c.el.sil.classList.toggle('hi', c === want && over !== null);
    }

    let moving = true;
    function tick(dt: number) {
      let active = false;
      cols.forEach((c) => {
        if (stepS(c.sp, dt)) active = true;
        drawCol(c);
      });
      drawMark();
      moving = active;
      return active;
    }

    const loop = register(stage, tick);
    bag.add(loop.unregister);

    function pick(pos: [number, number] | null) {
      if (!pos) {
        if (over !== null) {
          over = null;
          want = peak;
          read.textContent = 'rest';
          cols.forEach((c) => {
            c.sp.t = c.h0;
          });
          loop.wake();
        }
        return;
      }

      const [gx, gy] = unproj(C, pos[0], pos[1], 0);
      let best: any = null, bestD = Infinity;

      cols.forEach((c) => {
        const cx = (c.i + 0.5) * CELL;
        const cy = (c.j + 0.5) * CELL;
        const d = Math.hypot(gx - cx, gy - cy);
        if (d < bestD) {
          bestD = d;
          best = c;
        }
        const u = d / R;
        c.sp.t = clamp(c.h0 + (HMAX - c.h0) * falloff(u), 2, HMAX);
      });

      if (best) {
        want = best;
        const fileIdx = (best.i * 7 + best.j) % VFS_FILES.length;
        const fileStr = VFS_FILES[fileIdx];
        if (over !== fileStr) {
          over = fileStr;
          read.textContent = fileStr;
        }
      }
      loop.wake();
    }

    bag.add(
      pointer(stage, {
        move: pick,
        down: pick,
        leave: () => pick(null),
      })
    );

    read.textContent = 'rest';

    return {
      set(val) {
        R = val * CELL;
        loop.wake();
      },
      destroy: bag.dispose,
    };
  },
};

// -------------------------------------------------------------
// Figure 2: Rubric Deck (60-Point Grand Final Rubrics)
// -------------------------------------------------------------
const RUBRICS = [
  { name: '1. Auth & JWT', pts: '10/10' },
  { name: '2. Route Guard', pts: '8/10' },
  { name: '3. Concurrency', pts: '8/10' },
  { name: '4. TS Architecture', pts: '6/10' },
  { name: '5. Starter Extension', pts: '6/10' },
  { name: '6. UI & State', pts: '4/10' },
];

const RN = RUBRICS.length, RW = 80, RH = 50, RG = 14, RTW = 20, RTH = 6;
const REST_TH = -12, FWD_TH = 16, LIFT_Z = 14;

export const rubricDeckFigure: HairlineFigureDef = {
  name: 'rubric-deck',
  means: '60-point deterministic rubric cards. Pulling a card inspects its verified proof citation and awarded points.',
  rules: [1, 2, 4, 8],
  range: [20, 45, 70],
  tour: [[160, 110], [200, 150], [240, 190]],
  mount({ stage, svg, read }, value) {
    const bag = disposer();
    let stagger = value;
    const C = Cam(45, 0.5, 1.55);
    fit(C, [[-6, -8, 0], [RW + 6, (RN - 1) * RG + 8, RH + LIFT_Z + 4]], 200, 160);
    const P = proj(C);

    const g = mk('g', {}, svg);
    const cards: any[] = [];

    for (let i = 0; i < RN; i++) {
      const t0 = 8 + (i % 3) * 22;
      const shape = fillet(
        [[0, 0], [RW, 0], [RW, RH], [t0 + RTW, RH], [t0 + RTW, RH + RTH], [t0, RH + RTH], [t0, RH], [0, RH]],
        [1, 1, 3, 1.5, 2, 2, 1.5, 3]
      );
      const cardEl = mk('g', {}, g);
      const back = mk('path', { class: 'sil' }, cardEl);
      const face = mk('path', {}, cardEl);
      const crease = mk('path', { class: 'nf lo' }, cardEl);

      cards.push({
        i,
        info: RUBRICS[i],
        t0,
        shape,
        cardEl,
        back,
        face,
        crease,
        tw: tween(0),
        drawnTh: NaN,
        drawnLift: NaN,
      });
    }

    function renderCard(c: any, th: number, lift: number, isHi: boolean) {
      if (Math.abs(th - c.drawnTh) < 0.2 && Math.abs(lift - c.drawnLift) < 0.2) return;
      c.drawnTh = th;
      c.drawnLift = lift;

      const yb = c.i * RG;
      const s = Math.sin(rad(th)), cos = Math.cos(rad(th));
      const w = (u: number, v: number) => P(u, yb + v * s, v * cos + lift);
      const wb = (u: number, v: number) => P(u, yb + v * s - 1.2 * cos, v * cos + 1.2 * s + lift);

      c.back.setAttribute('d', poly(c.shape.map((p: any) => wb(p[0], p[1]))));
      c.face.setAttribute('d', poly(c.shape.map((p: any) => w(p[0], p[1]))));
      c.crease.setAttribute(
        'd',
        seg(w(4, RH - 8), w(RW - 4, RH - 8)) + seg(w(4, RH - 16), w(RW - 4, RH - 16))
      );
      c.face.classList.toggle('hi', isHi);
    }

    let activeIdx: number | null = null;

    function tick(dt: number, now: number) {
      let isMoving = false;
      cards.forEach((c) => {
        const p = tval(c.tw, now);
        if (!tdone(c.tw, now)) isMoving = true;
        const th = REST_TH + (FWD_TH - REST_TH) * p;
        const lift = LIFT_Z * p;
        renderCard(c, th, lift, c.i === activeIdx);
      });
      return isMoving;
    }

    const loop = register(stage, tick);
    bag.add(loop.unregister);

    function pick(pos: [number, number] | null) {
      const now = performance.now();
      if (!pos) {
        if (activeIdx !== null) {
          activeIdx = null;
          read.textContent = 'rest';
          cards.forEach((c) => tset(c.tw, 0, now, 0));
          loop.wake();
        }
        return;
      }

      // Hit test static resting bounds
      const [gx, gy] = unproj(C, pos[0], pos[1], RH * 0.5);
      const idx = Math.min(RN - 1, Math.max(0, Math.round(gy / RG)));

      if (activeIdx !== idx) {
        activeIdx = idx;
        read.textContent = `${RUBRICS[idx].name} · ${RUBRICS[idx].pts}`;
        cards.forEach((c) => {
          const dist = Math.abs(c.i - idx);
          const target = c.i === idx ? 1 : 0;
          tset(c.tw, target, now, dist * stagger);
        });
        loop.wake();
      }
    }

    bag.add(
      pointer(stage, {
        move: pick,
        down: pick,
        leave: () => pick(null),
      })
    );

    read.textContent = 'rest';

    return {
      set(val) {
        stagger = val;
      },
      destroy: bag.dispose,
    };
  },
};

