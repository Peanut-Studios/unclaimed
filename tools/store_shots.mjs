// Takes the store page screenshots (1920x1080) from the real game into itch/screenshots.
// Run after a visible change: node tools/store_shots.mjs   Parcel stays out of store art, so these nights are played without him.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await serve('game'); const browser = await chromium.launch(); const dir = 'itch/screenshots';
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 }); page.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
await page.goto(`http://127.0.0.1:${server.address().port}/?new&manual&seed=1`); await page.waitForSelector('body[data-ready="1"]', { timeout: 15000 });
await page.click('[data-act=begin]'); await page.click('[data-act=closeModal]');

// Plays by the rules until `until(game)` holds, never buying the dog, then shows that night.
const night = (until, seed = 1) => page.evaluate(async ([test, s]) => {
  const { Bot } = await import('./js/bot.js'); const g = new __pw.Game(s); const buy = g.canBuy.bind(g); g.canBuy = (id) => id !== 'dog' && buy(id); const bot = new Bot({ dog: false }); const done = new Function('g', `return ${test}`);
  for (let i = 0; i < 40000 && !done(g); i++) bot.step(g); __pw.use(g); __pw.app.ui.showTab('desk'); document.getElementById('toasts').replaceChildren(); __pw.app.ui.quick = true; __pw.app.ui.hint();
}, [until, seed]);
const shot = async (name) => { await page.waitForTimeout(700); if (await page.isVisible('#dog')) throw new Error('the dog is in the picture'); await page.screenshot({ path: `${dir}/${name}.png` }); };
const at = async (sel) => { const b = await page.locator(sel).first().boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); };
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });

await night('g.peopleDone >= 12 && g.errands.on < 0 && g.errands.notes.length && !g.errands.lights && g.desk.length > 7'); await at('#desk .thing'); await shot('1-read-the-things');
await night('g.peopleDone >= 24 && !g.errands.lights && g.boxes.some((b) => b.things.length === 4)'); await page.mouse.move(700, 26); await page.click('[data-act=tie]'); await shot('2-somebody-comes'); await page.click('[data-act=closeClaim]');
await night('g.peopleDone >= 30 && g.errands.on >= 0 && !g.errands.lights && g.errands.active.got > 5'); { const path = await page.evaluate(async () => { const { Bot } = await import('./js/bot.js'); return new Bot().sweep(__pw.game).path; }); await page.mouse.move(...path[0]); await page.mouse.down(); for (const p of path) await page.mouse.move(...p, { steps: 3 }); await shot('3-notes-on-the-wall'); await page.mouse.up(); }
await night('g.peopleDone >= 60 && g.errands.lights > 5'); await page.mouse.move(430, 560); await shot('4-big-lights');
await night('g.peopleDone >= 64 && !g.errands.lights'); await page.evaluate(() => { const { ui } = __pw.app; ui.year = 3; ui.face = null; ui.showTab('book'); }); await page.mouse.move(700, 26); await shot('5-the-book');
await browser.close(); server.close(); console.log(fs.readdirSync(dir).map((f) => `${f} ${Math.round(fs.statSync(`${dir}/${f}`).size / 1024)} KB`).join('\n'));
