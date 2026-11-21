import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://localhost:3001';
const G = 'js7acbtrh9efv83dgc94vga5gn8j9rw3';
const OUT = path.resolve('clips');
fs.mkdirSync(OUT, { recursive: true });
const only = process.argv[2]; // optional scene id
const marksFile = path.join(OUT, 'marks.json');
const marks = fs.existsSync(marksFile) ? JSON.parse(fs.readFileSync(marksFile, 'utf8')) : {};

const CURSOR = `
(() => {
  const mk = () => {
    if (document.getElementById('__cur')) return;
    const c = document.createElement('div'); c.id = '__cur';
    c.style.cssText = 'position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:rgba(217,90,43,.85);border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.35);z-index:2147483647;pointer-events:none;transition:transform .08s linear';
    document.documentElement.appendChild(c);
    addEventListener('mousemove', e => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => { c.style.transform = 'scale(.7)'; }, true);
    addEventListener('mouseup', () => { c.style.transform = 'scale(1)'; }, true);
  };
  if (document.readyState !== 'loading') mk(); else addEventListener('DOMContentLoaded', mk);
})();`;

const browser = await chromium.launch({ channel: 'chrome' });

// Log in once, keep the session for the scenes that start already signed in.
const authCtx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const ap = await authCtx.newPage();
await ap.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
await ap.fill('input[type=email]', 'demo@docket.ai');
await ap.fill('input[type=password]', 'docket2026');
await ap.keyboard.press('Enter');
await ap.waitForURL('**/knowledge');
await authCtx.storageState({ path: 'capture/auth.json' });
await authCtx.close();

async function scene(id, { auth = true } = {}, fn) {
  if (only && only !== id) return;
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: path.join(OUT, id), size: { width: 1920, height: 1080 } },
    ...(auth ? { storageState: 'capture/auth.json' } : {}),
  });
  await ctx.addInitScript(CURSOR);
  const p = await ctx.newPage();
  const t0 = Date.now();
  await p.mouse.move(960, 540);
  // mark() records when the real UI is visible, so the loading splash can be trimmed off.
  const mark = () => { marks[id] = +((Date.now() - t0) / 1000).toFixed(2); };
  const note = (k) => { marks[id + '_' + k] = +((Date.now() - t0) / 1000).toFixed(2); };
  try { await fn(p, mark, note); } catch (e) { console.log(id, 'ERR', e.message.split('\n')[0]); }
  const len = +((Date.now() - t0) / 1000).toFixed(2);
  const v = p.video();
  await ctx.close();
  await v.saveAs(path.join(OUT, `${id}.webm`));
  marks[id + '_len'] = len;
  fs.writeFileSync(marksFile, JSON.stringify(marks, null, 2));
  console.log(id, 'ready at', marks[id], 'total', len);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function moveTo(p, loc, { steps = 30, dx = 0, dy = 0 } = {}) {
  const b = await loc.first().boundingBox();
  await p.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2 + dy, { steps });
}
async function click(p, loc) { await moveTo(p, loc); await sleep(250); await loc.first().click(); }
async function smoothScroll(p, to, ms = 4000) {
  await p.evaluate(async ([to, ms]) => {
    const el = [document.scrollingElement, ...document.querySelectorAll('main')]
      .filter(Boolean).sort((a, b) => b.scrollHeight - a.scrollHeight)[0];
    const from = el.scrollTop, t0 = performance.now();
    await new Promise((res) => {
      const f = (t) => { const k = Math.min(1, (t - t0) / ms); el.scrollTop = from + (to - from) * (k * k * (3 - 2 * k)); k < 1 ? requestAnimationFrame(f) : res(); };
      requestAnimationFrame(f);
    });
  }, [to, ms]);
}

// S1: landing page
await scene('s1', { auth: false }, async (p, mark) => {
  await p.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await p.getByText('Build your first Docket').waitFor();
  mark();
  await sleep(1200);
  await moveTo(p, p.getByText('Build your first Docket'), { steps: 40 });
  await sleep(900);
  await smoothScroll(p, 700, 4500);
  await sleep(1500);
});

// S2: sign in + dashboard
await scene('s2', { auth: false }, async (p, mark, note) => {
  await p.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await p.getByText('Use demo@docket.ai').waitFor();
  mark();
  await sleep(600);
  await click(p, p.getByText('Use demo@docket.ai'));
  await sleep(500);
  await click(p, p.getByRole('button', { name: 'Sign In to Workspace' }));
  note('clicked');
  await p.getByText('Platform Overview').waitFor();
  await p.getByText('Loading').first().waitFor({ state: 'hidden', timeout: 30000 }).catch(() => {});
  note('loaded');
  await sleep(1200);
  await moveTo(p, p.getByText('Verified answers').first(), { steps: 40 });
  await sleep(1200);
  await smoothScroll(p, 420, 2500);
  await sleep(600);
});

// S3: upload + attach
await scene('s3', {}, async (p, mark) => {
  await p.goto(`${BASE}/knowledge`, { waitUntil: 'networkidle' });
  await p.getByText('Platform Overview').waitFor();
  mark();
  await sleep(600);
  const up = p.getByText('Upload document').first();
  await moveTo(p, up);
  await sleep(300);
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), up.click()]);
  await fc.setFiles('capture/acme-onboarding-guide.md');
  await sleep(1800);
  await click(p, p.getByText('Acme Cloud SaaS').first());
  await sleep(1000);
  await click(p, p.getByRole('button', { name: /Attach Document/ }));
  await sleep(900);
  await click(p, p.getByText('acme-onboarding-guide.md').last());
  await sleep(500);
  await click(p, p.getByRole('button', { name: /^Attach/ }).last());
  await sleep(2000);
});

async function ask(p, mark, note, q, wait) {
  await p.goto(`${BASE}/knowledge?group=${G}&tab=keys`, { waitUntil: 'networkidle' });
  await p.getByText('Try it').waitFor();
  mark();
  await sleep(400);
  await smoothScroll(p, 500, 1000);
  const inp = p.locator('input').last();
  await click(p, inp);
  await inp.fill('');
  await p.keyboard.type(q, { delay: 45 });
  await sleep(400);
  await click(p, p.getByRole('button', { name: /Ask/ }));
  note('asked');
  await p.getByText(/No sources found|acme-support-policy\.md:\d/).first().waitFor({ timeout: 30000 });
  note('answered');
  await sleep(wait);
}
await scene('s4', {}, (p, m, n) => ask(p, m, n, 'How long do customers have to request a refund?', 2800));
await scene('s5', {}, (p, m, n) => ask(p, m, n, 'Do you offer a free trial?', 2800));

// S6: connect snippets
await scene('s6', {}, async (p, mark) => {
  await p.goto(`${BASE}/knowledge?group=${G}&tab=keys`, { waitUntil: 'networkidle' });
  await p.getByText('Try it').waitFor();
  mark();
  await sleep(400);
  await smoothScroll(p, 330, 1200);
  await sleep(700);
  for (const t of ['React', 'Server SDK', 'cURL', 'Script tag']) {
    await click(p, p.getByText(t, { exact: true }).first());
    await sleep(1100);
  }
});

// S7: chat log
await scene('s7', {}, async (p, mark) => {
  await p.goto(`${BASE}/knowledge?group=${G}&tab=chats`, { waitUntil: 'networkidle' });
  await p.getByText('Chat Sessions & Conversation Logs').waitFor();
  mark();
  await sleep(900);
  await moveTo(p, p.getByText('Chat Sessions & Conversation Logs'), { steps: 30 });
  await sleep(1400);
  await moveTo(p, p.getByText('Export JSONL'), { steps: 40 });
  await sleep(2500);
});

await browser.close();



