import {chromium} from 'playwright';
import path from 'node:path';
const b = await chromium.launch({headless: true});
const p = await b.newPage({viewport: {width: 1500, height: 1000}, deviceScaleFactor: 1});
await p.goto('file:///' + path.resolve('cover/thumbnail.html').replace(/\\/g, '/'));
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(500);
await p.screenshot({path: 'cover/thumbnail-3x2.png'});
await b.close();
