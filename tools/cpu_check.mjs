// How hard the page works: script and paint time while nobody moves, while sweeping, and with the lamp over the pile.
// Usage: node tools/cpu_check.mjs
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright'); const server = await serve('game'); const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto(`http://127.0.0.1:${server.address().port}/?new&seed=1`); await page.waitForSelector('body[data-ready="1"]'); await page.click('[data-act=begin]'); await page.click('[data-act=closeModal]'); await page.waitForTimeout(500);
const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable'); const read = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
const measure = async (what, act) => { const a = await read(); const f = await page.evaluate(() => __pw.app.scene.frames); await act(); const b = await read(); const f2 = await page.evaluate(() => __pw.app.scene.frames); const t = b.Timestamp - a.Timestamp; console.log(`${what.padEnd(16)} ${((b.TaskDuration - a.TaskDuration) / t * 100).toFixed(1).padStart(5)}% of one core, ${(f2 - f) / t | 0} frames a second, ${f2 > f ? ((b.TaskDuration - a.TaskDuration) * 1000 / (f2 - f)).toFixed(1) : 0} ms a frame`); };
const wander = async (n) => { for (let i = 0; i < n; i++) await page.mouse.move(640 + Math.sin(i / 9) * 380, 850 + Math.cos(i / 6) * 90); };
await measure('nobody moves', () => page.waitForTimeout(4000));
await page.evaluate(() => { __pw.game.up.hands = 8; __pw.game.up.reach = 6; __pw.game.up.trolley = 4; __pw.game.up.lamp = 4; });
await measure('lamp', () => wander(240));
const plain = () => page.evaluate(() => { const g = __pw.game; const l = g.heap.items.filter((i) => i.kind >= 0 && g.heap.topAt(i.x, i.y) === i); const i = l[g.stats.armfuls * 31 % l.length]; return [i.x * __pw.app.scale, i.y * __pw.app.scale]; });
await measure('sweeping', async () => { for (let r = 0; r < 5; r++) { const [x, y] = await plain(); await page.mouse.move(x, y); await page.mouse.down(); for (let i = 0; i < 30; i++) { await page.mouse.move(x + Math.sin(i / 5) * 160, y + Math.sin(i / 3) * 60); await page.waitForTimeout(12); } await page.mouse.up(); await page.waitForTimeout(700); } });
await page.evaluate(() => { __pw.game.up.tube = 6; __pw.game.tubeKind = 3; });
await measure('tube, watching', async () => { await page.mouse.move(20, 20); await page.waitForTimeout(6000); });
await browser.close(); server.close();
