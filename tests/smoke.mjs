// The bot plays a whole night through the real page: it sweeps the pile, drags things into boxes and presses the buttons.
// Fails on any script error, and when a move on the page does not do what the same move does in the rules.
// Usage: node tests/smoke.mjs [folder of the web build]   Screenshots go to build/screens.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { serve } from '../tools/serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await serve(process.argv[2] || 'game'); const url = `http://127.0.0.1:${server.address().port}/`;
fs.mkdirSync('build/screens', { recursive: true });
const browser = await chromium.launch(); const errors = []; const fails = []; const started = Date.now();
const ok = (cond, what) => { if (!cond) { fails.push(what); console.log(`FAIL ${what}`); } };
const open = async (query, opts = {}) => {
  const context = opts.context || await browser.newContext({ viewport: { width: 1280, height: 720 }, ...opts }); const page = await context.newPage(); page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url + query); page.setDefaultTimeout(5000); await page.waitForSelector('body[data-ready="1"]', { timeout: 15000 }); return page;
};
const page = await open('?new&manual&seed=1'); const shot = (name) => page.screenshot({ path: `build/screens/${name}.png` });
const pause = (ms) => page.waitForTimeout(ms);

// ------------------------------------------------ the first minutes, at normal speed
await pause(150); await shot('01-title'); await page.click('[data-act=begin]'); await shot('02-letter'); await page.click('[data-act=closeModal]'); await pause(100); await shot('03-start');
await page.evaluate(async () => { const { Bot } = await import('./js/bot.js'); window.bot = new Bot(); });
const state = () => page.evaluate(() => { const g = __pw.game; return { left: g.left, coins: g.coins, people: g.peopleDone, desk: g.desk.length, boxes: g.boxes.map((b) => b.things.length), ended: g.ended }; });
const drag = async (path, steps = 1) => { await page.mouse.move(...path[0]); await page.mouse.down(); for (const p of path.slice(1)) await page.mouse.move(p[0], p[1], { steps }); };
let a = await page.evaluate(() => bot.sweep(__pw.game)); await drag(a.path, 5); await pause(60); await shot('04-armful'); await page.mouse.up(); await pause(900);
ok((await state()).left < 5000 && (await state()).coins > 0, 'a sweep with the mouse shelves things and pays'); await shot('05-shelved');
{ // a paper tag: read it, click it, drag it into a box, drag it back out
  const t = await page.evaluate(() => { const g = __pw.game; const it = g.heap.items.find((i) => i.tagged >= 0 && g.heap.exposed(i) && g.heap.topAt(i.x, i.y) === i); return { id: it.id, x: it.x, y: it.y }; });
  await page.mouse.move(t.x, t.y); await pause(60); ok(await page.isVisible('#card.on'), 'pointing at a tagged thing shows its card'); await shot('06-card'); await page.mouse.click(t.x, t.y); await pause(500); ok((await state()).desk === 1, 'a click takes it to the desk');
  const mid = async (sel) => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  await drag([await mid(`[data-thing="${t.id}"]`), await mid('[data-box="1"]')], 4); await shot('07-drag'); await page.mouse.up(); ok((await state()).boxes[1] === 1, 'a drag puts it in a box');
  await drag([await mid(`[data-thing="${t.id}"]`), await mid('#desk')], 4); await page.mouse.up(); ok((await state()).desk === 1, 'and back on the desk');
  await page.locator(`[data-thing="${t.id}"]`).click(); await page.click('[data-box="0"]', { position: { x: 90, y: 66 } }); ok((await state()).boxes[0] === 1, 'or: click it, then click a box');
  await drag([await mid(`[data-thing="${t.id}"]`), [430, 560]], 4); await page.mouse.up(); await pause(80); const s = await state(); ok(!s.desk && !s.boxes[0], 'or back on the pile');
}
{ // it must rest when nothing happens
  await page.mouse.move(640, 26); await pause(900); const f = await page.evaluate(() => __pw.app.scene.frames); await pause(500); const f2 = await page.evaluate(() => __pw.app.scene.frames); ok(f2 === f, `no frames are drawn while nothing moves (${f2 - f})`);
}

{ // hints: the first waits for the player, the others go by themselves and stay away
  const hint = await page.evaluate(async () => {
    const { ui } = __pw.app; const real = __pw.game; const el = document.getElementById('hint'); const on = () => !!el.textContent && !el.classList.contains('gone'); const out = [];
    const g = new __pw.Game(5); __pw.use(g); __pw.advance(60); out.push(on()); g.step = 3; ui.hint(); out.push(on() && /four things/.test(el.textContent)); __pw.advance(29); out.push(on()); __pw.advance(2); out.push(!on()); ui.showTab('book'); ui.hint(); ui.showTab('desk'); ui.hint(); out.push(!on()); __pw.use(real); return out;
  });
  ok(hint.every(Boolean), `the hint about four things goes after half a minute and stays away (${hint})`);
}

// ------------------------------------------------ the whole night, by clicks, without waiting for things to fly
await page.evaluate(() => { __pw.still(true); window.done = { sweep: 0, take: 0, move: 0, tie: 0, buy: 0, sniff: 0, point: 0, note: 0, byRule: 0 }; });
// Moves are real pointer and click events on whatever lies at that spot of the page; sent from inside the page, so a night takes seconds.
const play = (until, max) => page.evaluate(([goal, ms]) => {
  const g = __pw.game; const t0 = performance.now(); const box = document.getElementById('stage').getBoundingClientRect(); let missed = null;
  const at = (type, x, y) => { const el = document.elementFromPoint(x + box.left, y + box.top) || document.body; el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x + box.left, clientY: y + box.top, button: 0, pointerId: 1 })); return el; };
  const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; };
  const press = (el) => { const [x, y] = mid(el); const hit = document.elementFromPoint(x + box.left, y + box.top); if (hit !== el && !el.contains(hit)) { missed = `${el.className || el.id} is covered by ${hit && (hit.id || hit.className)}`; return; } at('pointerdown', x, y); at('pointerup', x, y); hit.click(); };
  const tab = (t) => { if (__pw.app.ui.tab !== t) press(document.querySelector(`[data-tab=${t}]`)); }; const q = (s) => document.querySelector(s); const place = (to) => (to === 'pile' ? [420, 560] : mid(q(to === 'desk' ? '#deskHead' : to === 'long' ? '#long .slots' : `[data-box="${to}"] .label`)));
  const held = (id) => { const t = q(`[data-thing="${id}"]`); t.scrollIntoView({ block: 'nearest' }); return t; };
  while (!missed && performance.now() - t0 < ms) {
    if (__pw.app.ui.claimOpen) { press(q('[data-act=closeClaim]')); if (goal === 'claim') return { done: true }; } if (g.left <= goal || g.longReady) return { done: true };
    const a = bot.next(g); if (done[a.act] !== undefined) done[a.act]++; const before = JSON.stringify([g.left, g.coins, g.desk, g.boxes]); tab(a.act === 'buy' ? 'stores' : 'desk');
    if (a.act === 'sweep') { at('pointermove', ...a.path[0]); at('pointerdown', ...a.path[0]); if (!g.hand) { at('pointerup', ...a.path[0]); bot.do(g, a); __pw.sync(); done.byRule++; } else { for (const p of a.path) at('pointermove', ...p); at('pointerup', ...a.path[a.path.length - 1]); } }
    else if (a.act === 'note') { press(q(`#notes [data-i="${a.i}"]`)); if (g.errands.on !== a.i) missed = 'a click on a note does not take it'; }
    else if (a.act === 'buy') press(q(`[data-act=buy][data-id=${a.id}]`));
    else if (a.act === 'tie') { press(q(`[data-act=tie][data-i="${a.box}"]`)); if (goal === 'claim' && __pw.app.ui.claimOpen) return { done: true }; }
    else if (a.act === 'sniff') { press(held(a.id)); press(q('#dog')); bot.scent(g, a.id, g.dog.trip > 0 ? g.dog.id : undefined); }
    else if (a.act === 'move' || a.act === 'take') {
      if (typeof a.to === 'number' && !q(`[data-box="${a.to}"]`)) at('pointermove', 420, 560); // spare boxes fold away: the first empty one shows when the pointer leaves the desk
      const from = a.act === 'take' ? [a.x, a.y] : mid(held(a.id));
      const input = __pw.app.input; const under = a.act === 'take' ? input.aim(...from) : null; const glow = under && under.tagged < 0 ? input.glow(...from) : null;
      if (glow && glow.id === a.id && a.to === 'desk') { at('pointermove', ...from); at('pointerdown', ...from); at('pointerup', ...from); done.glow = (done.glow || 0) + 1; }
      else if (under && under.id !== a.id) { g.take(a.id, a.x, a.y, a.to); __pw.sync(); done.byRule++; } // something lies half over it: a person would point beside the middle
      else { at('pointermove', ...from); at('pointerdown', ...from); at('pointermove', from[0] + 9, from[1]); const to = place(a.to); at('pointermove', ...to); at('pointerup', ...to); }
    }
    if (g.up.tube && done.point < 12 && done.sweep % 9 === 8) { const n = g.shelves.map((_, k) => g.heap.items.filter((it) => it.kind === k && g.heap.exposed(it)).length); press(q(`[data-shelf="${n.indexOf(Math.max(...n))}"]`)); done.point++; }
    if (!['wait', 'sniff', 'note'].includes(a.act) && before === JSON.stringify([g.left, g.coins, g.desk, g.boxes]) ) { window.idle = (window.idle || 0) + 1; if (window.idle > 60) missed = `nothing happened: ${JSON.stringify(a).slice(0, 160)}`; } else window.idle = 0;
    __pw.advance(a.time);
  }
  return { done: false, missed, left: g.left };
}, [until, max]);
const look = async (name) => { await page.mouse.move(700, 26); await page.evaluate(() => { __pw.still(false); }); await pause(250); await shot(name); await page.evaluate(() => __pw.still(true)); };
const leg = async (goal) => { for (let i = 0; i < 8; i++) { const r = await play(goal, 8000); if (r.done) return; if (r.missed) { ok(false, r.missed); return; } console.log(`  ${r.left} left after ${((Date.now() - started) / 1000).toFixed(0)} s`); } ok(false, `the bot did not get down to ${goal}`); };

await leg('claim'); await look('08-claim'); await page.evaluate(() => { if (__pw.app.ui.claimOpen) document.querySelector('[data-act=closeClaim]').click(); });
await leg(4300); await look('09-early'); await page.click('[data-tab=stores]'); await shot('10-stores'); await page.click('[data-tab=book]'); await shot('11-book'); await page.click('[data-tab=desk]');
{ // leave and come back
  const s = await state(); await page.evaluate(() => __pw.saver.save(__pw.game)); const again = await open('?manual', { context: page.context() }); await again.screenshot({ path: 'build/screens/12-welcome-back.png' }).catch(() => {}); const l = await again.evaluate(() => __pw.game.left);
  ok(l === s.left, `a new page goes on where the last one stopped (${l} and ${s.left})`); await again.close();
}
await leg(2500); await look('13-middle');
{ // a wrong box says what does not agree, and the desk sorts itself into piles
  const saved = await page.evaluate(() => JSON.stringify(__pw.game.toJSON())); await page.evaluate(() => { __pw.still(false); __pw.app.ui.closeClaim(); const g = __pw.game; const free = g.heap.items.filter((i) => i.tagged >= 0 && !i.gone && g.thing(i.id).owner < 120).sort((a, b) => a.decade - b.decade).slice(0, 34); for (const i of free) g.fetch(i.id, 'dog'); __pw.sync(); });
  await pause(500); await shot('19-desk'); const seen = () => page.locator('#desk .thing').count(); const n = await seen(); ok(n === (await state()).desk && n >= 34, `everything on the desk is laid out (${n})`);
  ok(await page.isVisible('#deskMove'), 'a long desk has arrows'); await page.click('[data-act=deskDown]'); ok(await page.evaluate(() => document.getElementById('desk').scrollTop) > 0, 'which scroll it'); await page.click('[data-act=pileBy][data-k=m]'); await shot('20-piles');
  ok(await page.evaluate(() => [...document.querySelectorAll('#desk .pile')].every((p) => new Set([...p.querySelectorAll('.thing')].map((t) => { const x = __pw.game.thing(Number(t.dataset.thing)); return x.marks.includes('m') ? x.owner === 120 ? 'l' : __pw.app.ui.icon && p.querySelector('.name').textContent : 'none'; })).size === 1)), 'piles hold one sign each'); await page.click('#desk .year'); ok(await seen() < n, 'a click folds ten years away'); await page.click('#desk .year'); await page.click('[data-act=pileBy][data-k=y]');
  { // the desk holds still under the hand, a double click sends a thing to the box and back, and a box can be emptied at once
    await page.evaluate(() => { for (const b of __pw.game.boxes) for (const id of b.things.slice()) __pw.game.move(id, 'desk'); __pw.sync(); document.getElementById('desk').scrollTop = 0; }); await page.mouse.move(1000, 400); await pause(400); const spots = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#desk .thing, #boxes .box')].map((t) => { const r = t.getBoundingClientRect(); return [t.dataset.thing || `box${t.dataset.box}`, `${Math.round(r.x)},${Math.round(r.y)}`]; })));
    const first = await page.evaluate(() => { const t = document.querySelector('#desk .thing'); const r = t.getBoundingClientRect(); return [Number(t.dataset.thing), r.x + r.width / 2, r.y + 20]; }); const was = await spots(); await page.mouse.dblclick(first[1], first[2]); await pause(400);
    ok(await page.evaluate((id) => __pw.game.boxes[0].things.includes(id), first[0]), 'a double click puts a thing into a box'); const now = await spots(); ok(Object.keys(was).filter((k) => k !== String(first[0])).every((k) => was[k] === now[k]), 'and nothing else on the desk moves');
    const inBox = await page.evaluate(() => { const r = document.querySelector('#boxes .thing').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await page.mouse.dblclick(...inBox); await pause(400); ok(await page.evaluate(() => !__pw.game.boxes[0].things.length), 'a double click in the box sends it back'); ok(JSON.stringify(await spots()) === JSON.stringify(was), 'to the place it had');
    await page.evaluate(() => { for (const id of __pw.game.desk.slice(0, 3)) __pw.game.move(id, 1); __pw.sync(); }); await page.click('[data-act=tipOut]'); ok(await page.evaluate(() => __pw.game.boxes.every((b) => !b.things.length)), 'one button empties a box'); await page.mouse.move(430, 500); await pause(50); ok(await page.locator('#desk .gone').count() === 0, 'the gaps close when the pointer leaves');
  }
  await page.evaluate(() => { const g = __pw.game; const b = g.boxes[0]; for (const id of b.things.slice()) g.move(id, 'desk'); const l = g.desk.filter((id) => g.thing(id).owner < 120); const a = l[0]; const mate = l.find((id) => id !== a && g.thing(id).owner === g.thing(a).owner); const odd = l.filter((id) => g.thing(id).owner !== g.thing(a).owner).slice(0, mate ? 2 : 3); for (const id of [a, mate, ...odd]) if (id !== undefined) g.move(id, 0); __pw.sync(); });
  await page.click('[data-act=tie][data-i="0"]'); await pause(120); ok(/do not agree|different years/.test(await page.textContent('#toasts')), 'a wrong box says what does not agree'); await pause(450); ok(await page.evaluate(() => { const s = document.getElementById('stage'); const b = document.querySelector('#boxes .box').getBoundingClientRect(); const l = document.querySelector('#boxes .label').getBoundingClientRect(); const t = document.querySelector('#boxes .tie').getBoundingClientRect(); return t.bottom <= l.top + 1 && !s.scrollLeft && !document.getElementById('panel').scrollLeft && b.width < 210; }), 'a long label does not push the page about, and the button leaves it free'); await page.evaluate(() => __pw.app.scene.settle()); await pause(300); await shot('21-clash');
  await page.evaluate((s) => { __pw.use(__pw.Game.fromJSON(JSON.parse(s))); __pw.still(true); }, saved);
}
 await leg(900);
{ // the lamp never gets in the way of a sweep: whatever plain thing lies on top is what a press and drag picks up
  const r = await page.evaluate(() => { const g = __pw.game; const save = JSON.stringify(g.toJSON()); const fresh = new __pw.Game(3); fresh.up.lamp = 4; __pw.use(fresh); const { input } = __pw.app; const heap = document.getElementById('heap'); const s = document.getElementById('stage').getBoundingClientRect(); let tried = 0; let bad = 0; let glows = 0;
    const send = (type, x, y) => heap.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x + s.left, clientY: y + s.top, button: 0 }));
    for (let x = 140; x < 720; x += 24) for (let y = 330; y < 660; y += 24) { const it = fresh.heap.topAt(x, y); if (!it || it.kind < 0 || fresh.heap.tagAt(x, y)) continue; tried++; if (input.glow(x, y)) glows++; send('pointerdown', x, y); send('pointermove', x + 9, y); if (!input.sweeping || !fresh.hand || fresh.hand.kinds[0] !== it.kind) bad++; if (fresh.hand) { const ids = fresh.hand.ids; fresh.hand = null; input.sweeping = false; for (const id of ids) { const o = fresh.item(id); fresh.heap.drop(id, o.x, o.y); } } input.cancel(); }
    __pw.use(__pw.Game.fromJSON(JSON.parse(save))); return { tried, bad, glows }; }); console.log(`sweeps under the lamp: ${r.tried} tried, ${r.glows} of them on a glow, ${r.bad} failed`); ok(r.tried > 60 && r.glows > 5 && !r.bad, 'the lamp never blocks a sweep');
}
{ // two minutes on another tab
  const r = await page.evaluate(() => { const save = JSON.stringify(__pw.game.toJSON()); const { left, coins } = __pw.game; __pw.app.ui.closeClaim(); __pw.comeBack(120); const g = __pw.game; const out = { shelved: left - g.left, paid: g.coins - coins, says: document.getElementById('toasts').textContent, shown: parseInt(document.getElementById('count').textContent, 10) === g.left }; __pw.use(__pw.Game.fromJSON(JSON.parse(save))); return out; }); ok(r.shelved > 20 && r.paid > 0 && /While you were away/.test(r.says) && r.shown, `the tube catches up after time away (${r.shelved} things)`);
}
await page.evaluate(() => __pw.still(false)); await page.mouse.move(430, 610); await pause(200); await shot('14-lamp'); await page.evaluate(() => __pw.still(true));
await leg(12); await look('15-last-box'); ok((await state()).people === 120, 'all 120 people came');
await page.click('[data-act=finish]'); await pause(150); await shot('16-passenger');
{ // a reload in the middle of the ending does not lose it
  const again = await open('?manual', { context: page.context() }); await again.click('[data-act=begin]'); await pause(100); ok(await again.isVisible('#modal.end [data-act=endNext]'), 'after a reload the ending starts again'); await again.close();
}
for (let i = 0; i < 3; i++) await page.click('[data-act=endNext]'); await pause(100); await shot('17-ending'); await page.click('#modal [data-act=closeModal]'); ok(await page.isVisible('[data-act=again]'), 'the ending can be read again'); await page.click('[data-tab=stores]'); await pause(80); await shot('22-stores-done'); ok(await page.evaluate(() => [...document.querySelectorAll('.up')].every((u) => u.scrollHeight <= u.clientHeight + 1)), 'every tool keeps its text in its own row'); await page.click('[data-tab=desk]'); ok((await state()).ended && (await state()).left === 0, 'the night ends with nothing on the floor');
console.log('moves by mouse', JSON.stringify(await page.evaluate(() => window.done))); await page.close();

// ------------------------------------------------ a phone on its side, by touch
{
  const phone = await open('?new&manual&seed=2', { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await phone.tap('[data-act=begin]'); await phone.tap('[data-act=closeModal]'); await phone.waitForTimeout(250); await phone.screenshot({ path: 'build/screens/18-phone.png' });
  const t = await phone.evaluate(() => { const g = __pw.game; const it = g.heap.items.find((i) => i.tagged >= 0 && g.heap.exposed(i) && g.heap.topAt(i.x, i.y) === i); const s = document.getElementById('stage').getBoundingClientRect(); return [it.x * __pw.app.scale + s.left, it.y * __pw.app.scale + s.top]; }); await phone.touchscreen.tap(...t); ok(await phone.evaluate(() => __pw.game.desk.length) === 1, 'a tap takes a tagged thing on a phone'); await phone.close();
}

await browser.close(); server.close();
for (const e of errors) console.log(`SCRIPT ERROR ${e}`);
if (errors.length || fails.length) { console.log(`SMOKE FAIL: ${fails.length} checks, ${errors.length} script errors`); process.exit(1); }
console.log(`SMOKE PASS in ${((Date.now() - started) / 1000).toFixed(0)} s, no script errors`);
