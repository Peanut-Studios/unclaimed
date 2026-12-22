// Contact sheets of every drawing, for checking by eye. Usage: node tools/sheet.mjs [things|people] [out.png]
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const what = process.argv[2] || 'things'; const out = process.argv[3] || `build/screens/sheet-${what}.png`;
fs.mkdirSync('build/screens', { recursive: true });
const server = await serve('.'); const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1560, height: 1300 } });
page.on('pageerror', (e) => { console.error(String(e)); process.exitCode = 1; });
await page.goto(`http://127.0.0.1:${server.address().port}/tools/sheet.html?w=${what}`);
await page.waitForSelector('body[data-ready="1"]', { timeout: 20000 });
await (await page.$('#c')).screenshot({ path: out });
await browser.close(); server.close(); console.log(`saved ${out}`);
