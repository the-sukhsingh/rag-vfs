import {chromium} from 'playwright';
import {serve} from './server.mjs';
const {server, url} = await serve();
const b = await chromium.launch({headless: true});
const p = await b.newPage({viewport: {width: 1920, height: 1080}});
await p.goto(url, {waitUntil: 'domcontentloaded'});
await p.evaluate(() => window.__filmReady);
await p.evaluate(() => { window.__heroTime = 10.3; });
await p.evaluate(() => window.seek(window.__heroTime));
await p.evaluate(() => document.querySelector('.subs').style.display = 'none');
await p.screenshot({path: 'public/poster.png'});
await b.close(); server.close();

