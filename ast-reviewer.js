/**
 * AST Reviewer: A deterministic AST citation loupe on a terraced code bed.
 * Sliding across the register blocks locks onto verified line spans
 * with deterministic coordinates.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, unproj, spring, stepS,
  mk, pointer, put, register, disposer, solid,
} = HL;

const PROOFS = [
  "jwt.service.ts:54–82",
  "tx.service.ts:108–134",
  "route.guard.ts:19–42",
  "config.env.ts:18–42",
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.6);
  fit(C, [[-8, -8, -4], [108, 68, 30]], 200, 160);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);

  // Bed plate
  const [br, bi] = rings(-6, -6, 106, 66, 5, 1.8);
  put(solid(g), prism(P, front, br, bi, -4, 0));

  // Register blocks representing AST file spans
  const blocks = [];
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
  let activeIdx = null;
  let drawnLx = NaN;

  function drawLoupe() {
    const lx = loupeSp.x;
    if (Math.abs(lx - drawnLx) < 0.1) return;
    drawnLx = lx;
    const [lr, li] = rings(lx - 12, 6, lx + 12, 54, 4, 1.4);
    put(loupeSolid, prism(P, front, lr, li, 4, 16));
    loupeSolid.sil.classList.toggle("hi", activeIdx !== null);
  }

  function tick(dt) {
    const moving = stepS(loupeSp, dt);
    drawLoupe();
    return moving;
  }

  const loop = register(stage, tick);
  bag.add(loop.unregister);

  function pick(pos) {
    if (!pos) {
      if (activeIdx !== null) {
        activeIdx = null;
        read.textContent = "rest";
        loupeSp.t = 40;
        blocks.forEach((b) => b.blkSolid.sil.classList.remove("hi"));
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
        b.blkSolid.sil.classList.toggle("hi", k === idx);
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

  read.textContent = "rest";

  return {
    set(val) {
      loop.wake();
    },
    destroy: bag.dispose,
  };
}

hairline({
  name: "ast-reviewer",
  means: "Deterministic AST citation loupe locking onto verified line spans.",
  rules: [1, 3, 4, 8],
  range: [10, 25, 40],
  tour: [[150, 150], [210, 170], [270, 150]],
  mount,
});

