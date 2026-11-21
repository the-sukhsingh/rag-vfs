import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const ctx = await b.newContext({ storageState: 'capture/auth.json' });
const p = await ctx.newPage();
await p.goto('http://localhost:3001/knowledge', { waitUntil: 'networkidle' });
await p.getByText('Platform Overview').waitFor();
const res = await p.evaluate(async () => {
  const t = Object.entries(localStorage).find(([k]) => /token/i.test(k))?.[1];
  const H = { Authorization: 'Bearer ' + t };
  const j = await (await fetch('/api/documents', { headers: H })).json();
  const out = [];
  for (const d of (j.documents || []).filter(d => d.name === 'acme-onboarding-guide.md')) {
    const r = await fetch('/api/documents?id=' + d.id, { method: 'DELETE', headers: H });
    out.push([d.id, r.status]);
  }
  return { names: (j.documents || []).map(d => d.name), deleted: out };
});
console.log(JSON.stringify(res));
await b.close();

