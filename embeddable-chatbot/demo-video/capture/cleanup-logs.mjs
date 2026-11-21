import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const ctx = await b.newContext({ storageState: 'capture/auth.json' });
const p = await ctx.newPage();
await p.goto('http://localhost:3001/knowledge', { waitUntil: 'networkidle' });
await p.getByText('Platform Overview').waitFor();
const res = await p.evaluate(async () => {
  const t = Object.entries(localStorage).find(([k]) => /token/i.test(k))?.[1];
  const H = { Authorization: 'Bearer ' + t };
  const j = await (await fetch('/api/query-logs?limit=200', { headers: H })).json();
  const logs = j.logs || j.queryLogs || [];
  const out = [];
  for (const l of logs) {
    const q = l.query || l.prompt || l.question || '';
    if (/refund window/i.test(q)) continue;
    const r = await fetch('/api/query-logs?id=' + (l.id || l._id), { method: 'DELETE', headers: H });
    out.push(r.status);
  }
  return { keys: Object.keys(j), total: logs.length, sample: logs[0] && Object.keys(logs[0]), deleted: out.length, statuses: [...new Set(out)] };
});
console.log(JSON.stringify(res));
await b.close();
