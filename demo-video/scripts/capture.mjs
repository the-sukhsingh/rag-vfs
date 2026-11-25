import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'tmp-clips');
const OUT_DIR = path.join(ROOT, 'public', 'clips');
const AUTH_DIR = path.join(ROOT, 'tmp-auth');
fs.mkdirSync(RAW_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(AUTH_DIR, { recursive: true });

const DOCKET = 'http://localhost:3002';
const QUORUM = 'http://localhost:3001';
const DOCKET_GROUP = 'js7acbtrh9efv83dgc94vga5gn8j9rw3';
const QUORUM_HACKATHON = 'hack-for-weeks';
const QUORUM_SUBMISSION = 'sub_mwoye35436cqlu';

const only = process.argv[2];
const onlySet = only ? new Set(only.split(',')) : null;
const marksFile = path.join(RAW_DIR, 'marks.json');
const marks = fs.existsSync(marksFile) ? JSON.parse(fs.readFileSync(marksFile, 'utf8')) : {};

const CURSOR_SCRIPT = `
(() => {
  const mk = () => {
    if (document.getElementById('__demo_cur')) return;
    const c = document.createElement('div');
    c.id = '__demo_cur';
    c.style.cssText = 'position:fixed;left:960px;top:540px;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:rgba(217,90,43,0.9);border:3px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,0.35);z-index:2147483647;pointer-events:none;transition:transform 0.08s ease';
    document.documentElement.appendChild(c);
    addEventListener('mousemove', e => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => { c.style.transform = 'scale(0.72)'; }, true);
    addEventListener('mouseup', () => { c.style.transform = 'scale(1)'; }, true);
  };
  if (document.readyState !== 'loading') mk();
  else addEventListener('DOMContentLoaded', mk);
})();`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function moveTo(page, loc, { steps = 28, dx = 0, dy = 0 } = {}) {
  const el = loc.first();
  await el.scrollIntoViewIfNeeded().catch(() => {});
  const box = await el.boundingBox();
  if (!box) return;
  await page.mouse.move(box.x + box.width / 2 + dx, box.y + box.height / 2 + dy, { steps });
}

async function click(page, loc, { steps = 24 } = {}) {
  await moveTo(page, loc, { steps });
  await sleep(180);
  await loc.first().click();
}

async function smoothScroll(page, toY, durationMs = 2600) {
  await page.evaluate(async ([target, ms]) => {
    const candidates = [document.scrollingElement, ...document.querySelectorAll('main, [data-scroll]')]
      .filter(Boolean)
      .sort((a, b) => b.scrollHeight - a.scrollHeight);
    const el = candidates[0] || document.scrollingElement;
    const start = el.scrollTop;
    const t0 = performance.now();
    await new Promise((resolve) => {
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / ms);
        const eased = k * k * (3 - 2 * k);
        el.scrollTop = start + (target - start) * eased;
        if (k < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }, [toY, durationMs]);
}

const browser = await chromium.launch({ channel: 'chrome' });

// 1. Authenticate Docket once
console.log('Signing into Docket (3002)...');
{
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const p = await ctx.newPage();
  await p.goto(`${DOCKET}/login`, { waitUntil: 'networkidle' });
  await p.fill('input[type=email]', 'demo@docket.ai');
  await p.fill('input[type=password]', 'docket2026');
  await p.keyboard.press('Enter');
  await p.waitForURL('**/knowledge', { timeout: 20000 });
  await ctx.storageState({ path: path.join(AUTH_DIR, 'docket.json') });
  await ctx.close();
}

// 2. Authenticate Quorum as Organizer once (for /organize + /hackathons)
console.log('Signing into Quorum (3001)...');
{
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const p = await ctx.newPage();
  await p.goto(`${QUORUM}/login`, { waitUntil: 'domcontentloaded' });
  const orgBtn = p.getByRole('button', { name: /Demo organizer/i }).first();
  await orgBtn.waitFor({ timeout: 15000 });
  await orgBtn.click();
  await p.waitForURL('**/organize', { timeout: 15000 }).catch(() => {});
  await sleep(600);
  await ctx.storageState({ path: path.join(AUTH_DIR, 'quorum.json') });
  await ctx.close();
}

async function recordClip(id, authFile, fn) {
  if (onlySet && !onlySet.has(id)) return;
  console.log(`Recording ${id}...`);
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: path.join(RAW_DIR, id), size: { width: 1920, height: 1080 } },
    ...(authFile ? { storageState: authFile } : {}),
  });
  await ctx.addInitScript(CURSOR_SCRIPT);
  const page = await ctx.newPage();
  const t0 = Date.now();
  await page.mouse.move(960, 540);
  const mark = () => {
    marks[id] = +((Date.now() - t0) / 1000).toFixed(2);
  };
  try {
    await fn(page, mark);
  } catch (err) {
    console.warn(`[${id}] warning:`, err.message.split('\n')[0]);
  }
  const totalLen = +((Date.now() - t0) / 1000).toFixed(2);
  const video = page.video();
  await ctx.close();
  const webmPath = path.join(RAW_DIR, `${id}.webm`);
  await video.saveAs(webmPath);

  const trimStart = marks[id] ?? 0;
  const mp4Path = path.join(OUT_DIR, `${id}.mp4`);
  execSync(
    `ffmpeg -y -ss ${trimStart} -i "${webmPath}" -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -r 30 -an "${mp4Path}"`,
    { stdio: 'ignore' }
  );
  const dur = parseFloat(
    execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${mp4Path}"`, { encoding: 'utf8' }).trim()
  );
  marks[id + '_trimmed_dur'] = +dur.toFixed(3);
  marks[id + '_raw_len'] = totalLen;
  fs.writeFileSync(marksFile, JSON.stringify(marks, null, 2));
  console.log(`  -> ${id}.mp4 (${dur.toFixed(2)}s, trimmed ${trimStart}s)`);
}

// ---------- DOCKET CLIPS (PORT 3002) ----------

await recordClip('s4_docket_home', null, async (p, mark) => {
  await p.goto(`${DOCKET}/`, { waitUntil: 'networkidle' });
  await p.getByText('Build your first Docket').waitFor({ timeout: 15000 });
  mark();
  await sleep(1000);
  await moveTo(p, p.getByText('Build your first Docket'), { steps: 32 });
  await sleep(900);
  await smoothScroll(p, 780, 3200);
  await sleep(1200);
  await smoothScroll(p, 1520, 2200);
  await sleep(900);
});

await recordClip('s5_docket_dashboard', path.join(AUTH_DIR, 'docket.json'), async (p, mark) => {
  await p.goto(`${DOCKET}/knowledge`, { waitUntil: 'networkidle' });
  await p.getByText('Platform Overview').waitFor({ timeout: 20000 });
  await p.getByText('Loading').first().waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
  mark();
  await sleep(1200);
  await moveTo(p, p.getByText('Verified answers').first(), { steps: 30 });
  await sleep(1200);
  await click(p, p.getByText('Acme Cloud SaaS').first());
  await sleep(1600);
  const docRow = p.getByText('acme-support-policy.md').first();
  if (await docRow.isVisible().catch(() => false)) {
    await moveTo(p, docRow, { steps: 28 });
    await sleep(1000);
  }
  await p.goto(`${DOCKET}/documents`, { waitUntil: 'networkidle' });
  await sleep(1800);
});

await recordClip('s6_docket_chat', path.join(AUTH_DIR, 'docket.json'), async (p, mark) => {
  await p.goto(`${DOCKET}/knowledge?group=${DOCKET_GROUP}&tab=keys`, { waitUntil: 'networkidle' });
  await p.getByText('Try it').waitFor({ timeout: 20000 });
  mark();
  await sleep(400);
  await smoothScroll(p, 520, 900);
  const input = p.locator('input').last();
  await click(p, input);
  await input.fill('');
  await p.keyboard.type('How long do customers have to request a refund?', { delay: 32 });
  await sleep(250);
  await click(p, p.getByRole('button', { name: /Ask/ }));
  await p.getByText(/acme-support-policy\.md/i).first().waitFor({ timeout: 25000 }).catch(() => {});
  await sleep(2600);

  await click(p, input);
  await input.fill('');
  await p.keyboard.type('Do you offer a free trial?', { delay: 34 });
  await sleep(250);
  await click(p, p.getByRole('button', { name: /Ask/ }));
  await p.getByText(/No sources found|no official policy|support@acme\.com/i).first().waitFor({ timeout: 25000 }).catch(() => {});
  await sleep(2600);
});

await recordClip('s7a_docket_docs', path.join(AUTH_DIR, 'docket.json'), async (p, mark) => {
  await p.goto(`${DOCKET}/docs?page=quickstart`, { waitUntil: 'networkidle' });
  await sleep(600);
  mark();
  await sleep(1000);
  for (const label of ['React', 'Server SDK', 'REST API', 'Widget']) {
    const tab = p.getByRole('tab', { name: new RegExp(label, 'i') }).first();
    if (await tab.isVisible().catch(() => false)) {
      await click(p, tab, { steps: 20 });
      await sleep(950);
    }
  }
  await smoothScroll(p, 350, 1400);
  await sleep(900);
});

await recordClip('s7b_docket_logs', path.join(AUTH_DIR, 'docket.json'), async (p, mark) => {
  await p.goto(`${DOCKET}/knowledge?group=${DOCKET_GROUP}&tab=chats`, { waitUntil: 'networkidle' });
  await p.getByText('Chat Sessions & Conversation Logs').waitFor({ timeout: 20000 });
  mark();
  await sleep(1000);
  await moveTo(p, p.getByText('Chat Sessions & Conversation Logs'), { steps: 28 });
  await sleep(1400);
  await p.goto(`${DOCKET}/billing`, { waitUntil: 'networkidle' });
  await sleep(1800);
});

// ---------- QUORUM CLIPS (PORT 3001) ----------

await recordClip('s8_quorum_home', null, async (p, mark) => {
  await p.goto(`${QUORUM}/`, { waitUntil: 'networkidle' });
  await sleep(600);
  mark();
  await sleep(1200);
  await smoothScroll(p, 760, 2600);
  await sleep(1100);
  await smoothScroll(p, 1650, 2200);
  await sleep(1100);
});

await recordClip('s9_quorum_hackathons', path.join(AUTH_DIR, 'quorum.json'), async (p, mark) => {
  await p.goto(`${QUORUM}/hackathons`, { waitUntil: 'networkidle' });
  await p.getByText('Hack for weeks').first().waitFor({ timeout: 15000 });
  mark();
  await sleep(1000);
  await click(p, p.getByText('Hack for weeks').first());
  await p.waitForURL(`**/${QUORUM_HACKATHON}**`, { timeout: 15000 }).catch(() => {});
  await sleep(1200);
  await smoothScroll(p, 480, 1800);
  await sleep(1200);
  await smoothScroll(p, 1150, 1600);
  await sleep(1200);
});

await recordClip('s10_quorum_scorecard', path.join(AUTH_DIR, 'quorum.json'), async (p, mark) => {
  await p.goto(`${QUORUM}/submissions/${QUORUM_SUBMISSION}`, { waitUntil: 'domcontentloaded' });
  await p.getByText('Loading the project').waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
  await p.getByText(/Product judge|Engineering judge|Fact-check/i).first().waitFor({ timeout: 20000 });
  await sleep(600);
  mark();
  await sleep(1400);
  await smoothScroll(p, 480, 1800);
  await sleep(1200);
  await smoothScroll(p, 1080, 2000);
  await sleep(1300);
  await smoothScroll(p, 1680, 1800);
  await sleep(1200);
});

await recordClip('s11a_quorum_board', path.join(AUTH_DIR, 'quorum.json'), async (p, mark) => {
  await p.goto(`${QUORUM}/hackathons/${QUORUM_HACKATHON}#board-h`, { waitUntil: 'domcontentloaded' });
  await p.getByText(/Leaderboard/i).first().waitFor({ timeout: 15000 });
  await sleep(700);
  mark();
  await sleep(1200);
  await smoothScroll(p, 760, 2200);
  await sleep(2000);
});

await recordClip('s11b_quorum_org', path.join(AUTH_DIR, 'quorum.json'), async (p, mark) => {
  await p.goto(`${QUORUM}/organize/${QUORUM_HACKATHON}`, { waitUntil: 'domcontentloaded' });
  await p.getByText(/Manage|Judges|Participants|Hack for weeks/i).first().waitFor({ timeout: 15000 }).catch(() => {});
  await sleep(700);
  mark();
  await sleep(1400);
  await smoothScroll(p, 380, 1400);
  await sleep(1100);
  await p.goto(`${QUORUM}/pricing`, { waitUntil: 'domcontentloaded' });
  await sleep(1800);
});

await browser.close();
console.log('All live clips captured!');
