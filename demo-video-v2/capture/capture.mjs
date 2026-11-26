// Records the two live apps at 1.5x page zoom (so UI text is big enough for video).
// usage: node capture/capture.mjs [clipId,clipId]
import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';

const RAW = 'capture/raw', OUT = 'public/clips', AUTH = 'capture/auth';
for (const d of [RAW, OUT, AUTH]) fs.mkdirSync(d, {recursive: true});
const DOCKET = 'http://localhost:3002', QUORUM = 'http://localhost:3001';
const DOCKET_GROUP = 'js7acbtrh9efv83dgc94vga5gn8j9rw3';
const HACK = 'hack-for-weeks', SUB = 'sub_mwoye35436cqlu';
const ZOOM = 1.5;
const only = process.argv[2] ? new Set(process.argv[2].split(',')) : null;
const marks = fs.existsSync(`${RAW}/marks.json`) ? JSON.parse(fs.readFileSync(`${RAW}/marks.json`, 'utf8')) : {};
const sleep = ms => new Promise(r => setTimeout(r, ms));

const INIT = `
(() => {
  const z = ${ZOOM};
  const setup = () => {
    document.documentElement.style.zoom = z;
    const st = document.createElement('style');
    st.textContent = 'nextjs-portal,[data-nextjs-toast],[data-nextjs-dev-tools-button],#__next-build-watcher,.tsqd-parent-container{display:none!important} html{scroll-behavior:auto!important}';
    document.head.appendChild(st);
    const c = document.createElement('div');
    c.innerHTML = '<svg width="34" height="34" viewBox="0 0 24 24" style="filter:drop-shadow(0 3px 5px rgba(0,0,0,.35))"><path d="M4 2l15 9-6.6 1.6L9.6 19z" fill="#1a1613" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    c.style.cssText = 'position:fixed;left:960px;top:540px;z-index:2147483647;pointer-events:none;transform-origin:4px 3px;margin:-4px 0 0 -3px';
    document.documentElement.appendChild(c);
    const mail = /[\\w.+-]+@(?!acme\\.com|docket\\.ai|example\\.com)[\\w-]+(\\.[\\w-]+)+/g;
    const fix = n => { if (n.nodeType === 3 && /[\\w.+-]+@(?!acme\\.com|docket\\.ai|example\\.com)[\\w-]+\\.[\\w.-]+/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(mail, 'name@example.com'); if (n.nodeType === 3 && /localhost:\\d+/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/https?:\\/\\/localhost:\\d+/g, 'https://docket.example').replace(/localhost:\\d+/g, 'docket.example'); };
    const walk = r => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) fix(n); };
    new MutationObserver(() => walk(document.body)).observe(document.documentElement, {subtree: true, childList: true, characterData: true}); walk(document.body);
    const mv = e => { c.style.left = (e.clientX * z) + 'px'; c.style.top = (e.clientY * z) + 'px'; };
    addEventListener('mousemove', mv, true);
    addEventListener('mousedown', () => c.style.transform = 'scale(.82)', true);
    addEventListener('mouseup', () => c.style.transform = 'scale(1)', true);
  };
  if (document.readyState !== 'loading') setup(); else addEventListener('DOMContentLoaded', setup);
})();`;

async function glide(page, x, y, steps = 30) { await page.mouse.move(x, y, {steps}); }
async function moveTo(page, loc, {steps = 30, dx = 0, dy = 0} = {}) {
  const el = loc.first();
  await el.scrollIntoViewIfNeeded().catch(() => {});
  const b = await el.boundingBox();
  if (b) await glide(page, b.x + b.width / 2 + dx, b.y + b.height / 2 + dy, steps);
}
async function click(page, loc, o) { await moveTo(page, loc, o); await sleep(220); await loc.first().click(); }
async function scrollTo(page, y, ms = 2200) {
  await page.evaluate(async ([target, dur]) => {
    const els = [document.scrollingElement, ...document.querySelectorAll('main,[data-scroll]')].filter(Boolean).sort((a, b) => b.scrollHeight - a.scrollHeight);
    const el = els[0], s = el.scrollTop, t0 = performance.now();
    await new Promise(res => { const f = n => { const k = Math.min(1, (n - t0) / dur); el.scrollTop = s + (target - s) * (k * k * (3 - 2 * k)); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  }, [y, ms]);
}

const browser = await chromium.launch({channel: 'chrome'});
async function authed(name, fn) {
  const file = `${AUTH}/${name}.json`;
  const ctx = await browser.newContext({viewport: {width: 1920, height: 1080}});
  const p = await ctx.newPage();
  await fn(p);
  await ctx.storageState({path: file});
  await ctx.close();
  return file;
}
const docketAuth = await authed('docket', async p => {
  await p.goto(`${DOCKET}/login`, {waitUntil: 'domcontentloaded', timeout: 180000});
  await p.waitForLoadState('load').catch(() => {}); await sleep(15000); // wait for hydration
  await p.getByText('Use demo@docket.ai').click();
  await p.getByRole('button', {name: 'Sign In to Workspace'}).click();
  await p.waitForURL('**/knowledge', {timeout: 90000});
});
const quorumAuth = await authed('quorum', async p => {
  await p.goto(`${QUORUM}/login`, {waitUntil: 'domcontentloaded', timeout: 180000});
  await p.waitForLoadState('load').catch(() => {}); await sleep(10000);
  const b = p.getByRole('button', {name: /Demo organizer/i}).first();
  await b.waitFor({timeout: 60000}); await b.click();
  await p.waitForURL('**/organize', {timeout: 120000});
  await sleep(800);
});

async function clip(id, auth, fn) {
  if (only && !only.has(id)) return;
  console.log('recording', id);
  const ctx = await browser.newContext({
    viewport: {width: 1920, height: 1080},
    recordVideo: {dir: `${RAW}/${id}`, size: {width: 1920, height: 1080}},
    ...(auth ? {storageState: auth} : {}),
  });
  await ctx.addInitScript(INIT);
  const page = await ctx.newPage();
  const t0 = Date.now();
  await page.mouse.move(1500, 800);
  const mark = () => { marks[id] = +((Date.now() - t0) / 1000).toFixed(2); };
  try { await fn(page, mark); } catch (e) { console.warn(`[${id}]`, e.message.split('\n')[0]); }
  const video = page.video();
  await ctx.close();
  const raw = `${RAW}/${id}.webm`;
  await video.saveAs(raw);
  const out = `${OUT}/${id}.webm`;
  execSync(`ffmpeg -y -v error -ss ${marks[id] ?? 0} -i "${raw}" -an -r 30 -c:v libvpx-vp9 -crf 24 -b:v 0 -g 10 -pix_fmt yuv420p -deadline good -cpu-used 4 "${out}"`);
  const dur = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${out}"`, {encoding: 'utf8'}));
  marks[id + '_dur'] = +dur.toFixed(2);
  fs.writeFileSync(`${RAW}/marks.json`, JSON.stringify(marks, null, 2));
  console.log(`  ${id}: ${dur.toFixed(1)}s`);
}

// ---------- Docket ----------
await clip('d_home', null, async (p, mark) => {
  await p.goto(`${DOCKET}/`, {waitUntil: 'domcontentloaded', timeout: 180000});
  await p.getByText('Build your first Docket').waitFor({timeout: 20000});
  await sleep(900); mark();
  await sleep(1400);
  await moveTo(p, p.getByText('Build your first Docket'), {steps: 40});
  await sleep(900);
  await scrollTo(p, 620, 2600);
  await sleep(1800);
});
await clip('d_chat', docketAuth, async (p, mark) => {
  await p.goto(`${DOCKET}/knowledge?group=${DOCKET_GROUP}&tab=keys`, {waitUntil: 'domcontentloaded', timeout: 180000});
  await p.getByText('Try it').waitFor({timeout: 30000});
  await sleep(500); mark();
  await scrollTo(p, 99999, 1000);
  const input = p.locator('input').last();
  await click(p, input);
  await input.fill('');
  await p.keyboard.type('How long do customers have to request a refund?', {delay: 45});
  await sleep(300);
  await click(p, p.getByRole('button', {name: /Ask/}));
  await p.getByText(/acme-support-policy\.md/i).first().waitFor({timeout: 30000}).catch(() => {});
  await scrollTo(p, 99999, 900); await sleep(3600);
  await click(p, input);
  await input.fill('');
  await p.keyboard.type('Do you offer a free trial?', {delay: 45});
  await sleep(300);
  await click(p, p.getByRole('button', {name: /Ask/}));
  await p.getByText(/No sources found|no official policy|support@acme\.com/i).first().waitFor({timeout: 30000}).catch(() => {});
  await scrollTo(p, 99999, 900); await sleep(3800);
});
await clip('d_dash', docketAuth, async (p, mark) => {
  await p.goto(`${DOCKET}/knowledge`, {waitUntil: 'domcontentloaded', timeout: 180000});
  await p.getByText('Platform Overview').waitFor({timeout: 30000});
  await sleep(1500); mark();
  await sleep(900);
  await moveTo(p, p.getByText('Verified answers').first(), {steps: 36});
  await sleep(1500);
  await click(p, p.getByText('Acme Cloud SaaS').first());
  await sleep(2000);
});
await clip('d_docs', docketAuth, async (p, mark) => {
  await p.goto(`${DOCKET}/docs?page=quickstart`, {waitUntil: 'domcontentloaded', timeout: 180000});
  await sleep(1200); mark();
  await sleep(900);
  for (const l of ['React', 'Server SDK', 'REST API']) {
    const t = p.getByRole('tab', {name: new RegExp(l, 'i')}).first();
    if (await t.isVisible().catch(() => false)) { await click(p, t, {steps: 24}); await sleep(1100); }
  }
});

// ---------- Quorum ----------
await clip('q_home', null, async (p, mark) => {
  await p.goto(`${QUORUM}/`, {waitUntil: 'domcontentloaded', timeout: 180000});
  await sleep(1500); mark();
  await sleep(1500);
  await scrollTo(p, 700, 2600);
  await sleep(1500);
});
await clip('q_hacks', quorumAuth, async (p, mark) => {
  await p.goto(`${QUORUM}/hackathons`, {waitUntil: 'domcontentloaded', timeout: 180000});
  await p.getByText('Hack for weeks').first().waitFor({timeout: 30000});
  await sleep(1000); mark();
  await sleep(900);
  await click(p, p.getByText('Hack for weeks').first(), {steps: 40});
  await p.waitForURL(`**/${HACK}**`, {timeout: 20000}).catch(() => {});
  await sleep(1800);
  await scrollTo(p, 520, 2000);
  await sleep(1500);
});
await clip('q_score', quorumAuth, async (p, mark) => {
  await p.goto(`${QUORUM}/submissions/${SUB}`, {waitUntil: 'domcontentloaded', timeout: 180000});
  await p.getByText('Loading the project').waitFor({state: 'hidden', timeout: 30000}).catch(() => {});
  await p.getByText(/Product judge|Engineering judge|Fact-check/i).first().waitFor({timeout: 30000});
  await sleep(800); mark();
  await sleep(1600);
  await scrollTo(p, 560, 2200);
  await sleep(1400);
  await scrollTo(p, 1300, 2400);
  await sleep(1500);
});
await clip('q_board', quorumAuth, async (p, mark) => {
  await p.goto(`${QUORUM}/hackathons/${HACK}#board-h`, {waitUntil: 'domcontentloaded', timeout: 180000});
  await p.getByText(/Leaderboard/i).first().waitFor({timeout: 30000});
  await sleep(900); mark();
  await sleep(1400);
  await scrollTo(p, 500, 2200);
  await sleep(1800);
});
await clip('q_org', quorumAuth, async (p, mark) => {
  await p.goto(`${QUORUM}/organize/${HACK}`, {waitUntil: 'domcontentloaded', timeout: 180000});
  await p.getByText(/Manage|Judges|Participants|Hack for weeks/i).first().waitFor({timeout: 30000}).catch(() => {});
  await sleep(1000); mark();
  await sleep(1500);
  await scrollTo(p, 420, 1800);
  await sleep(1800);
});

// ---------- organizer features (Quorum) and Docket logs ----------
const OT = 'open-track-test';
const gone = (p, text) => p.getByText(text).first().waitFor({state: 'hidden', timeout: 90000}).catch(() => {});
if (!only || [...only].some(k => /^(q_create|q_settings|q_judging|q_people|q_subs|q_arena|d_logs)$/.test(k))) {
  // warm every route once (dev servers compile on first request)
  const wctx = await browser.newContext({storageState: quorumAuth});
  for (const u of ['/organize', `/organize/${OT}`, `/api/arena?hackathonId=${HACK}`, `/hackathons/${HACK}`, `/submissions/${SUB}`]) {
    const w = await wctx.newPage(); await w.goto(QUORUM + u, {waitUntil: 'domcontentloaded', timeout: 240000}).catch(() => {}); await sleep(2500); await w.close();
  }
  await wctx.close();
}
await clip('q_create', quorumAuth, async (p, mark) => {
  await p.goto(`${QUORUM}/organize`, {waitUntil: 'domcontentloaded', timeout: 120000});
  await p.getByText('New hackathon').first().waitFor({timeout: 60000});
  await sleep(1200); mark();
  await sleep(900);
  await click(p, p.getByText('New hackathon').first(), {steps: 40});
  await sleep(1400);
  const name = p.getByPlaceholder('Spring Builders Week');
  if (await name.isVisible().catch(() => false)) {
    await click(p, name); await p.keyboard.type('Spring Builders Week', {delay: 55});
    const brief = p.getByPlaceholder('Build anything that helps people learn');
    await click(p, brief); await p.keyboard.type('Build anything that helps people learn', {delay: 40});
  }
  await sleep(1800);
});
await clip('q_settings', quorumAuth, async (p, mark) => {
  await p.goto(`${QUORUM}/organize/${OT}#settings`, {waitUntil: 'domcontentloaded', timeout: 120000});
  await p.getByText('Details').first().waitFor({timeout: 90000});
  await sleep(1200); mark();
  await sleep(1000);
  await moveTo(p, p.getByText('Copy participant link').first(), {steps: 40});
  await sleep(900);
  await click(p, p.getByText('Copy participant link').first());
  await sleep(1200);
  await scrollTo(p, 520, 2200);
  await sleep(1800);
});
await clip('q_judging', quorumAuth, async (p, mark) => {
  await p.goto(`${QUORUM}/organize/${OT}#judging`, {waitUntil: 'domcontentloaded', timeout: 120000});
  await p.getByText('Product judge').first().waitFor({timeout: 90000});
  await sleep(1200); mark();
  await sleep(1300);
  await click(p, p.getByText('Engineering judge').first(), {steps: 40});
  await sleep(2200);
  await scrollTo(p, 480, 2200);
  await sleep(1800);
});
await clip('q_people', quorumAuth, async (p, mark) => {
  await p.goto(`${QUORUM}/organize/${OT}#participants`, {waitUntil: 'domcontentloaded', timeout: 120000});
  await p.getByText('Open Track Test').first().waitFor({timeout: 90000});
  await gone(p, 'Loading participants');
  await p.getByText(/No requests are waiting|Requested/).first().waitFor({timeout: 120000}).catch(() => {});
  await sleep(1500); mark();
  await sleep(1500);
  await moveTo(p, p.getByText(/Approve|Participant/i).first(), {steps: 36});
  await sleep(2500);
});
await clip('q_subs', quorumAuth, async (p, mark) => {
  await p.goto(`${QUORUM}/organize/${OT}#submissions`, {waitUntil: 'domcontentloaded', timeout: 120000});
  await p.getByText('is-online').first().waitFor({timeout: 90000});
  await sleep(1200); mark();
  await sleep(1300);
  await moveTo(p, p.getByText('Re-run').first(), {steps: 40});
  await sleep(1500);
  await click(p, p.getByText('is-online').first(), {steps: 36});
  await sleep(3500);
});
await clip('q_arena', quorumAuth, async (p, mark) => {
  await p.goto(`${QUORUM}/hackathons/${HACK}`, {waitUntil: 'domcontentloaded', timeout: 120000});
  await p.getByText('Arena').first().waitFor({timeout: 90000});
  await gone(p, 'Loading the bracket');
  await sleep(1500); mark();
  await sleep(1200);
  await scrollTo(p, 620, 2200);
  await sleep(1400);
  const final = p.getByText('FINAL').first();
  if (await final.isVisible().catch(() => false)) { await click(p, p.getByText('Plann').last(), {steps: 36}); }
  await sleep(2800);
  await scrollTo(p, 1100, 2000);
  await sleep(1500);
});
await clip('d_logs', docketAuth, async (p, mark) => {
  await p.goto(`${DOCKET}/knowledge?group=${DOCKET_GROUP}&tab=chats`, {waitUntil: 'domcontentloaded', timeout: 120000});
  await p.getByText('Chat Sessions & Conversation Logs').waitFor({timeout: 90000});
  await sleep(1500); mark();
  await sleep(1500);
  await moveTo(p, p.getByText('Chat Sessions & Conversation Logs'), {steps: 30});
  await sleep(1500);
  const an = p.getByRole('tab', {name: /Analytics/i}).first();
  await p.goto(`${DOCKET}/knowledge?group=${DOCKET_GROUP}&tab=analytics`, {waitUntil: 'domcontentloaded', timeout: 120000});
  await sleep(3500);
});
await browser.close().catch(() => {});
console.log('done');
process.exit(0);



