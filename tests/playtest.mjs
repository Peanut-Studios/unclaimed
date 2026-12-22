// The playtest: the rules, the fairness of every puzzle, and whole games played by the bots.
// Usage: node tests/playtest.mjs
import { TOTAL, BOX, DECADES, OWNERS, PASSENGER, PASSENGER_ID, KINDS, UPGRADES, SIGN_NAMES } from '../game/js/data.js';
import { THINGS, FAIR, solvable, sortings, shown } from '../game/js/marks.js';
import { THINGS as DRAWINGS, COLORS } from '../game/js/things.js';
import { Game } from '../game/js/logic.js';
import { play } from '../tools/balance.mjs';

let n = 0; let failed = 0;
const ok = (cond, what) => { n++; if (!cond) { failed++; console.log(`FAIL ${what}`); } };
const section = (s) => console.log(`-- ${s}`);
const copy = (g) => Game.fromJSON(JSON.parse(JSON.stringify(g.toJSON())));

section('people and their things');
ok(OWNERS.length === 120 && DECADES.length === 12, '120 people in 12 decades');
ok(new Set(OWNERS.map((o) => o.name)).size === 120, 'every person has a name of their own');
for (const o of OWNERS) {
  ok(o.things.length === BOX && o.story.length > 40, `${o.name} has four things and a story`);
  ok(SIGN_NAMES[o.sign] && o.sign !== 'lantern' && COLORS[o.color], `${o.name} has a known sign and colour`);
}
for (const t of THINGS) ok(DRAWINGS[t.key] && t.text, `${t.name} has a drawing and a text`);
for (const k of KINDS) for (const key of k.keys) ok(DRAWINGS[key], `${k.name}: drawing ${key}`);
for (const u of UPGRADES) ok(DRAWINGS[u.icon] && u.costs.length === u.vals.length - 1 && u.costs.every((c, i) => !i || c > u.costs[i - 1]), `${u.name} has a picture and rising costs`);
ok(THINGS.filter((t) => t.owner === PASSENGER_ID).length === 12 && PASSENGER.story.length === 3, 'the Passenger has twelve things and three pages');

section('every decade can be sorted by reasoning, in exactly one way');
DECADES.forEach((d, i) => {
  const l = THINGS.filter((t) => t.decade === i && t.owner !== PASSENGER_ID); const s = sortings(l);
  ok(solvable(l), `${d.name}: reasoning alone sorts it`);
  ok(s && s.length === 1 && s[0].every((q) => q.every((t) => t.owner === q[0].owner)), `${d.name}: one way to sort it, and it is the right one`);
  ok(l[0].tries === FAIR[i], `${d.name}: FAIR in marks.js is stale, put ${l[0].tries} there`);
  ok(l.every((t) => Object.keys(shown(t)).length >= 1), `${d.name}: every thing shows at least one mark`);
});

section('the pile');
{
  const g = new Game(3); ok(g.heap.items.length === TOTAL && g.left === TOTAL && TOTAL === 5000, 'exactly 5,000 things');
  ok(g.heap.items.filter((it) => it.tagged >= 0).length === 492, '492 of them are tagged');
  const open = g.heap.items.filter((it) => g.heap.exposed(it)); ok(open.length > 150 && open.length < 700, `a sensible number lie on top (${open.length})`);
  ok(open.filter((it) => it.decade <= 1).length > open.length * 0.9, 'the newest things are outside');
  const deep = g.heap.items.find((it) => it.decade === 11 && it.kind >= 0); ok(!g.startSweep(deep.id), 'a buried thing cannot be picked up');
  const deepTag = g.heap.items.find((it) => it.decade === 11 && it.tagged >= 0); ok(!g.take(deepTag.id, deepTag.x, deepTag.y), 'nor can a buried tag, without the lamp');
  g.up.lamp = 1; ok(g.canTake(deepTag.id, deepTag.x + 10, deepTag.y) && !g.canTake(deepTag.id, deepTag.x + 300, deepTag.y), 'the lamp reaches buried tags near the pointer');
}

section('sweeping');
{
  const g = new Game(5); const s = g.heap.items.find((it) => it.kind >= 0 && g.heap.exposed(it)); ok(g.startSweep(s.id), 'an open plain thing starts an armful');
  for (let x = 60; x < 800; x += 9) for (const y of [420, 480, 540, 600]) g.sweep(x, y);
  ok(g.hand.ids.length === 4, 'hands hold four at first'); ok(g.hand.ids.every((id) => g.item(id).kind === s.kind), 'an armful is one kind');
  const pay = g.endSweep(); ok(pay >= 6 && g.coins === pay && g.left === TOTAL - 4, 'a full armful pays more and shortens the count'); ok(g.shelves[s.kind] === 4, 'and lands on its shelf');
}

section('boxes');
{
  const g = new Game(7); const own = (o) => g.heap.items.filter((it) => it.tagged >= 0 && g.thing(it.id).owner === o).map((it) => it.id); g.up.lamp = 4; g.up.desk = 5;
  const grab = (id, to) => { const it = g.item(id); return g.take(id, it.x, it.y, to); };
  const a = own(0); const b = own(1); for (const id of [...a.slice(0, 3), b[0]]) ok(grab(id, 0), 'a thing goes straight into a box');
  ok(!grab(b[1], 0), 'a box holds four'); ok(g.tie(0) === false && g.boxes[0].things.length === 4, 'a wrong box stays together the first time');
  g.drain(); ok(g.tie(0) === false && g.desk.length === 1 && g.desk[0] === b[0], 'the second time the odd one goes back to the desk');
  ok(g.drain().find((e) => e.type === 'tangled').odd[0] === b[0], 'and is named'); const before = g.coins; grab(a[3], 0); ok(g.tie(0) === true && g.solved[0] && !g.solved[0].first && g.coins > before, 'the right four bring the owner');
  const pas = own(PASSENGER_ID); grab(pas[0]); ok(g.longSeen && g.move(pas[0], 'long'), 'lantern things have a box of their own'); ok(!g.move(b[0], 'long'), 'which takes nothing else');
  ok(g.move(b[0], 'pile', 400, 500) && !g.item(b[0]).gone, 'a thing can go back on the pile');
  g.up.desk = 0; const more = own(2).concat(own(3), own(4)); let taken = 0; for (const id of more) if (grab(id)) taken++; ok(g.desk.length === 8 && taken === 8, 'a full desk refuses more');
  const h = copy(g); ok(h.left === g.left && h.desk.length === 8 && h.long.length === 1 && h.peopleDone === 1, 'a save keeps desk, boxes and people');
}

section('tools');
{
  const g = new Game(11); g.coins = 1e7; for (const u of UPGRADES) { ok(g.buy(u.id), `${u.name} can be bought`); } ok(g.boxes.length === 4, 'another box appears');
  const it = g.heap.items.find((t) => t.tagged >= 0 && g.heap.exposed(t) && g.thing(t.id).owner !== PASSENGER_ID); g.take(it.id, it.x, it.y); ok(g.sniff(it.id), 'the dog takes a scent'); ok(!g.sniff(it.id), 'one trip at a time');
  g.tubeKind = -1; for (let i = 0; i < 30; i++) g.tick(0.1); const back = g.desk[g.desk.length - 1]; const s = shown(g.thing(it.id)); const r = shown(g.thing(back)); ok(back !== it.id && Object.keys(s).some((k) => s[k] === r[k]), 'he brings something with a matching mark');
  g.point(4); const left = g.left; for (let i = 0; i < 60; i++) g.tick(0.5); ok(g.shelves[4] > 3 && g.left < left && g.shelves.every((v, k) => k === 4 || !v), 'the tube takes only the kind it points at');
  g.drain(); for (const u of UPGRADES) { g.coins = 1e12; while (g.buy(u.id)) g.coins = 1e12; ok(g.up[u.id] === u.max && !g.buy(u.id), `${u.name} stops at its last level`); }
}

section('saves');
{
  const g = new Game(13); const s = g.heap.items.find((it) => it.kind >= 0 && g.heap.exposed(it)); g.startSweep(s.id); const h = copy(g); ok(h.left === TOTAL && !h.item(s.id).gone, 'an armful in the air is not lost');
  g.endSweep(); ok(copy(g).left === g.left, 'the count survives a save'); ok(JSON.stringify(g.toJSON()).length < 90000, 'a save stays small');
  for (const junk of [null, {}, { v: 99 }, { v: 1 }]) { let threw = false; try { Game.fromJSON(junk); } catch { threw = true; } ok(threw, 'junk is not a save'); }
}

section('whole games');
{
  const t = Date.now(); const a = play({ seed: 1 }); console.log(`careful player: ${a.minutes.toFixed(0)} min, ${a.people} people, ${a.first} right the first time, ${a.tangled} tangles`);
  ok(a.ended && a.left === 0 && a.people === 120, 'the careful player empties the floor and meets the Passenger'); ok(a.minutes > 75 && a.minutes < 170, 'in 75 to 170 minutes'); ok(a.first >= 90, 'reasoning gets most boxes right the first time');
  ok(a.bought[0][1] < 90 && a.bought.filter(([, s]) => s < 600).length >= 8, 'the first tool comes within 90 seconds, eight within ten minutes');
  const gaps = a.bought.map(([, s], i) => s - (i ? a.bought[i - 1][1] : 0)); ok(Math.max(...gaps) < 780, `never 13 minutes without a new tool (longest ${(Math.max(...gaps) / 60).toFixed(1)} min)`);
  ok(copy(a.game).left === 0 && copy(a.game).ended, 'a finished night stays finished');
  const c = play({ seed: 1, smart: false, max: 140 * 60 }); console.log(`careless player in 140 min: ${c.people} people, ${c.tangled} tangles`); ok(c.people < 40, 'guessing gets nowhere near as far');
  console.log(`(played in ${((Date.now() - t) / 1000).toFixed(1)} s)`);
}

console.log(failed ? `PLAYTEST FAIL: ${failed} of ${n} checks` : `PLAYTEST PASS: ${n} checks`);
process.exit(failed ? 1 : 0);
