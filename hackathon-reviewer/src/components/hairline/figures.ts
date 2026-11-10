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

// -------------------------------------------------------------
// Figure 3: Inngest Sluice Locks (Durable Execution Pipeline)
// -------------------------------------------------------------
const STAGES = [
  { name: '1. Mount VFS', label: '18ms' },
  { name: '2. AST Regex Grep', label: '92ms' },
  { name: '3. Webhook Dispatch', label: 'async' },
];

export const inngestLocksFigure: HairlineFigureDef = {
  name: 'inngest-pipeline',
  means: 'Durable Inngest execution pipeline. Sluice gates lift sequentially with rate-limited queue concurrency.',
  rules: [1, 2, 4, 8],
  range: [15, 30, 45],
  tour: [[140, 140], [200, 160], [260, 180]],
  mount({ stage, svg, read }, value) {
    const bag = disposer();
    const C = Cam(45, 0.5, 1.6);
    fit(C, [[-10, -10, -4], [110, 80, 40]], 200, 160);
    const P = proj(C), front = facing(C);

    const g = mk('g', {}, svg);
    const gates: any[] = [];

    // Base terraced channel
    const [pr, pi] = rings(-8, -6, 108, 76, 6, 2.0);
    put(solid(g), prism(P, front, pr, pi, -4, 0));

    for (let i = 0; i < 3; i++) {
      const gx = 10 + i * 32;
      const [gr, gi] = rings(gx, 4, gx + 24, 66, 3, 1.2);
      const gateSolid = solid(g);
      gates.push({
        i,
        info: STAGES[i],
        gr,
        gi,
        gateSolid,
        sp: spring(6, { eps: 0.05 }),
        drawnH: NaN,
      });
    }

    let activeGate: number | null = null;

    function drawGate(gt: any) {
      const h = Math.max(1, gt.sp.x);
      if (Math.abs(h - gt.drawnH) < 0.05) return;
      gt.drawnH = h;
      put(gt.gateSolid, prism(P, front, gt.gr, gt.gi, 0, h));
      gt.gateSolid.sil.classList.toggle('hi', gt.i === activeGate);
    }

    function tick(dt: number) {
      let moving = false;
      gates.forEach((gt) => {
        if (stepS(gt.sp, dt)) moving = true;
        drawGate(gt);
      });
      return moving;
    }

    const loop = register(stage, tick);
    bag.add(loop.unregister);

    function pick(pos: [number, number] | null) {
      if (!pos) {
        if (activeGate !== null) {
          activeGate = null;
          read.textContent = 'rest';
          gates.forEach((gt) => {
            gt.sp.t = 6;
          });
          loop.wake();
        }
        return;
      }

      const [gx] = unproj(C, pos[0], pos[1], 0);
      const idx = clamp(Math.floor((gx - 5) / 32), 0, 2);

      if (activeGate !== idx) {
        activeGate = idx;
        read.textContent = `${STAGES[idx].name} · ${STAGES[idx].label}`;
        gates.forEach((gt) => {
          gt.sp.t = gt.i === idx ? 28 : 6;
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
      set() {
        loop.wake();
      },
      destroy: bag.dispose,
    };
  },
};

// -------------------------------------------------------------
// Figure 4: Line Proof Loupe (Deterministic Citation Loupe)
// -------------------------------------------------------------
const PROOFS = [
  'jwt.ts:54–82',
  'tx.ts:108–134',
  'guard.ts:19–42',
  'env.ts:18–42',
];

export const proofLoupeFigure: HairlineFigureDef = {
  name: 'proof-loupe',
  means: 'Deterministic AST citation loupe. Sliding over the code bed locks onto verified line spans with zero hallucination.',
  rules: [1, 3, 4, 8],
  range: [10, 25, 40],
  tour: [[150, 150], [210, 170], [270, 150]],
  mount({ stage, svg, read }, value) {
    const bag = disposer();
    const C = Cam(45, 0.5, 1.6);
    fit(C, [[-8, -8, -4], [108, 68, 30]], 200, 160);
    const P = proj(C), front = facing(C);

    const g = mk('g', {}, svg);

    // Bed plate
    const [br, bi] = rings(-6, -6, 106, 66, 5, 1.8);
    put(solid(g), prism(P, front, br, bi, -4, 0));

    // Register blocks
    const blocks: any[] = [];
    for (let i = 0; i < 4; i++) {
      const bx = 8 + i * 23;
      const [r1, r2] = rings(bx, 10, bx + 18, 50, 2.5, 1.0);
      const blkSolid = solid(g);
      put(blkSolid, prism(P, front, r1, r2, 0, 4));
      blocks.push({ i, proof: PROOFS[i], blkSolid, r1, r2 });
    }

    // Loupe prism ring that glides on top
    const loupeSolid = solid(g);
    const loupeSp = spring(40, { eps: 0.1 });
    let activeIdx: number | null = null;
    let drawnLx = NaN;

    function drawLoupe() {
      const lx = loupeSp.x;
      if (Math.abs(lx - drawnLx) < 0.1) return;
      drawnLx = lx;
      const [lr, li] = rings(lx - 12, 6, lx + 12, 54, 4, 1.4);
      put(loupeSolid, prism(P, front, lr, li, 4, 16));
      loupeSolid.sil.classList.toggle('hi', activeIdx !== null);
    }

    function tick(dt: number) {
      const moving = stepS(loupeSp, dt);
      drawLoupe();
      return moving;
    }

    const loop = register(stage, tick);
    bag.add(loop.unregister);

    function pick(pos: [number, number] | null) {
      if (!pos) {
        if (activeIdx !== null) {
          activeIdx = null;
          read.textContent = 'rest';
          loupeSp.t = 40;
          blocks.forEach((b) => b.blkSolid.sil.classList.remove('hi'));
          loop.wake();
        }
        return;
      }

      const [gx] = unproj(C, pos[0], pos[1], 8);
      const idx = clamp(Math.floor((gx - 5) / 23), 0, 3);

      if (activeIdx !== idx) {
        activeIdx = idx;
        read.textContent = `verified · ${PROOFS[idx]}`;
        loupeSp.t = 17 + idx * 23;
        blocks.forEach((b, k) => {
          b.blkSolid.sil.classList.toggle('hi', k === idx);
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
      set() {
        loop.wake();
      },
      destroy: bag.dispose,
    };
  },
};

// -------------------------------------------------------------
// Figure 5: VFS File Tree (In-Memory AST Directory Hierarchy)
// -------------------------------------------------------------
const TREE_FILES = [
  { dir: 'auth', file: 'auth.service.ts', count: '42 AST nodes', x: 8, y: 78 },
  { dir: 'auth', file: 'jwt.ts', count: '36 AST nodes', x: 42, y: 104 },
  { dir: 'routes', file: 'route.guard.ts', count: '28 AST nodes', x: 74, y: 76 },
  { dir: 'db', file: 'booking.tx.ts', count: '64 AST nodes', x: 108, y: 64 },
  { dir: 'prisma', file: 'schema.prisma', count: '19 AST nodes', x: 138, y: 88 },
];

const TREE_FOLDERS = [
  { name: 'auth/', x: 22, y: 48 },
  { name: 'routes/', x: 74, y: 42 },
  { name: 'db/', x: 118, y: 34 },
];

const TREE_FW = 32, TREE_FH = 44, TREE_LIFT = 16;

function treeFileShape() {
  return fillet(
    [
      [0, 0],
      [TREE_FW, 0],
      [TREE_FW, TREE_FH - 6],
      [TREE_FW - 6, TREE_FH],
      [0, TREE_FH],
    ],
    [1.2, 1.2, 2, 1.5, 1.2]
  );
}

function treeFolderShape(w: number, h: number) {
  return fillet(
    [
      [0, 0],
      [w, 0],
      [w, h],
      [w / 2 + 8, h],
      [w / 2 + 8, h + 5],
      [w / 2 - 8, h + 5],
      [w / 2 - 8, h],
      [0, h],
    ],
    [1.2, 1.2, 2, 1.2, 1.5, 1.5, 1.2, 2]
  );
}

export const vfsFileTreeFigure: HairlineFigureDef = {
  name: 'vfs-tree',
  means: 'In-memory Virtual File System (VFS) file tree. Directory branches and AST leaf files spring under the pointer.',
  rules: [1, 2, 4, 8, 9, 10],
  range: [20, 35, 60],
  tour: [[165, 120], [215, 155], [265, 195]],
  mount({ stage, svg, read }, value) {
    const bag = disposer();
    let stag = value;

    const C = Cam(45, 0.5, 1.62);
    fit(
      C,
      [
        [-15, 0, 0],
        [185, 125, 0],
        [0, 0, TREE_FH + TREE_LIFT + 6],
        [175, 115, TREE_FH + TREE_LIFT + 6],
      ],
      200,
      160
    );
    const P = proj(C);

    const g = mk('g', {}, svg);

    // Root Repository Node at the top
    const rootShape = treeFolderShape(46, 26);
    const rootG = mk('g', {}, g);
    const rootPath = mk('path', { class: 'sil lo' }, rootG);
    rootPath.setAttribute('d', poly(rootShape.map((p: any) => P(p[0] + 50, p[1] + 8, 0))));
    const rootDot = mk('circle', { r: 1.2, class: 'dot m' }, rootG);
    place(rootDot, P(73, 37, 0.2));

    // Hierarchical Tree Guides (orthogonal branch lines on the ground plane)
    const treeG = mk('g', {}, g);
    const trunkBranches = [
      // Trunk from root to auth/
      seg(P(73, 22, 0), P(38, 22, 0)) + seg(P(38, 22, 0), P(38, 48, 0)),
      // Trunk from root to routes/
      seg(P(73, 22, 0), P(90, 22, 0)) + seg(P(90, 22, 0), P(90, 42, 0)),
      // Trunk from root to db/
      seg(P(73, 22, 0), P(134, 22, 0)) + seg(P(134, 22, 0), P(134, 34, 0)),
      // Branch from auth/ to auth.service.ts
      seg(P(38, 58, 0), P(24, 58, 0)) + seg(P(24, 58, 0), P(24, 78, 0)),
      // Branch from auth/ to jwt.ts
      seg(P(38, 58, 0), P(58, 58, 0)) + seg(P(58, 58, 0), P(58, 104, 0)),
      // Branch from routes/ to route.guard.ts
      seg(P(90, 52, 0), P(90, 76, 0)),
      // Branch from db/ to booking.tx.ts
      seg(P(134, 44, 0), P(124, 44, 0)) + seg(P(124, 44, 0), P(124, 64, 0)),
      // Branch from db/ to schema.prisma
      seg(P(134, 44, 0), P(154, 44, 0)) + seg(P(154, 44, 0), P(154, 88, 0)),
    ];
    trunkBranches.forEach((d) => {
      mk('path', { d, class: 'nf dash lo' }, treeG);
    });

    // 3 Directory Folder Hubs
    const folderShape = treeFolderShape(32, 20);
    TREE_FOLDERS.forEach((fld) => {
      const fG = mk('g', {}, g);
      const fPath = mk('path', { class: 'sil' }, fG);
      fPath.setAttribute('d', poly(folderShape.map((p: any) => P(p[0] + fld.x, p[1] + fld.y, 0))));
      const fDot = mk('circle', { r: 1.05, class: 'dot off' }, fG);
      place(fDot, P(fld.x + 16, fld.y + 22, 0.2));
    });

    // 5 File Leaf Nodes (standing document sheets)
    const fShape = treeFileShape();
    const files: any[] = [];

    TREE_FILES.forEach((item, idx) => {
      const fileG = mk('g', {}, g);
      const face = mk('path', { class: 'sil' }, fileG);
      const ear = mk('path', { class: 'nf lo' }, fileG);
      const lines = mk('path', { class: 'nf lo' }, fileG);
      const dot = mk('circle', { r: 1.05, class: 'dot ' + (idx === 0 ? 'm' : 'off') }, fileG);

      files.push({
        idx,
        item,
        face,
        ear,
        lines,
        dot,
        z: tween(idx === 0 ? 5 : 0),
        drawnZ: NaN,
      });
    });

    let activeIdx: number | null = 0;

    function drawFile(f: any) {
      const zVal = f.z.v;
      if (Math.abs(zVal - f.drawnZ) < 0.05) return;
      f.drawnZ = zVal;

      const { x, y } = f.item;

      // File document plate
      f.face.setAttribute('d', poly(fShape.map((p: any) => P(x + p[0], y, zVal + p[1]))));

      // Folded dog-ear corner
      f.ear.setAttribute(
        'd',
        seg(P(x + TREE_FW - 6, y, zVal + TREE_FH - 6), P(x + TREE_FW, y, zVal + TREE_FH - 6))
      );

      // Code line creases
      const codeLines = [TREE_FH - 12, TREE_FH - 20, TREE_FH - 28, TREE_FH - 36]
        .map((lv) => seg(P(x + 5, y, zVal + lv), P(x + TREE_FW - 6, y, zVal + lv)))
        .join('');
      f.lines.setAttribute('d', codeLines);

      // Micro dot on file corner
      place(f.dot, P(x + 5, y, zVal + TREE_FH - 5));
    }

    function tick(_dt: number, now: number) {
      let moving = false;
      files.forEach((f) => {
        if (!tdone(f.z, now)) moving = true;
        tval(f.z, now);
        drawFile(f);
      });
      return moving;
    }

    const loop = register(stage, tick);
    bag.add(loop.unregister);

    function pick(pos: [number, number] | null) {
      const now = performance.now();
      if (!pos) {
        if (activeIdx !== null) {
          activeIdx = null;
          read.textContent = 'rest';
          files.forEach((f, k) => {
            tset(f.z, k === 0 ? 5 : 0, now, k * 25);
            f.face.classList.toggle('hi', k === 0);
            f.dot.setAttribute('class', 'dot ' + (k === 0 ? 'm' : 'off'));
          });
          loop.wake();
        }
        return;
      }

      // Hit testing against static file centers
      let best = 0, bestDist = Infinity;
      files.forEach((f) => {
        const center = P(f.item.x + TREE_FW / 2, f.item.y, TREE_FH / 2);
        const d = Math.hypot(pos[0] - center[0], pos[1] - center[1]);
        if (d < bestDist) {
          bestDist = d;
          best = f.idx;
        }
      });

      if (activeIdx !== best) {
        activeIdx = best;
        const target = TREE_FILES[best];
        read.textContent = `📁 ${target.dir}/ ── 📄 ${target.file} · ${target.count}`;

        files.forEach((f, k) => {
          const isChosen = k === best;
          const targetZ = isChosen ? TREE_LIFT : 0;
          const delay = Math.abs(k - best) * stag;
          tset(f.z, targetZ, now, delay);
          f.face.classList.toggle('hi', isChosen);
          f.dot.setAttribute('class', 'dot ' + (isChosen ? 'm' : 'off'));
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
    // Highlight first file on rest
    files[0].face.classList.add('hi');

    return {
      set(val: number) {
        stag = val;
        loop.wake();
      },
      destroy: bag.dispose,
    };
  },
};



