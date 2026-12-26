// The playtest: the rules, the fairness of every puzzle, and whole games played by the bots.
// Usage: node tests/playtest.mjs
import { ASKS, ERRANDS } from '../game/js/errands.js';
import { TOTAL, BOX, DECADES, OWNERS, PASSENGER, PASSENGER_ID, KINDS, UPGRADES, SIGN_NAMES, RULES } from '../game/js/data.js';
import { THINGS, relation, shown } from '../game/js/marks.js';
import { THINGS as DRAWINGS, COLORS, tagSpot } from '../game/js/things.js';
import { Game } from '../game/js/logic.js';
import { Bot } from '../game/js/bot.js';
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

section('words, dates and pictures do not contradict each other');
for (const t of THINGS.filter((x) => x.owner !== PASSENGER_ID)) {
  const { c } = shown(t); const said = t.name.toLowerCase().match(/\b(white|black|red|blue|green|pink|orange|yellow|teal|plum|mustard|gold|golden|silver)\b/); ok(!c || !said || said[0] === c, `${t.name} is drawn ${c}`);
  const year = Number(t.date.slice(-4)); const o = OWNERS[t.owner]; const from = DECADES[t.decade].year; ok(year >= Math.max(1911, from) && year < from + 10, `${t.name}: ${t.date}`);
  for (const [y] of `${o.story} ${t.text}`.matchAll(/\b(?:19|20)\d\d\b/g)) if (Number(y) >= from && Number(y) < from + 10) ok(year >= Number(y), `${t.name} was handed in ${t.date}, before its story of ${y}`);
}

section('when tags agree they are right');
DECADES.forEach((d, i) => {
  const l = THINGS.filter((t) => t.decade === i && t.owner !== PASSENGER_ID); const agree = l.map((a) => l.map((b) => relation(shown(a), shown(b)) >= 0)); const wrong = []; let pairs = 0;
  // Three of different people never agree by accident; so neither do four. This holds for what can be seen on the tags alone.
  for (let a = 0; a < 40; a++) for (let b = a + 1; b < 40; b++) { if (!agree[a][b]) continue; if (l[a].owner !== l[b].owner) pairs++; for (let c = b + 1; c < 40; c++) if (agree[a][c] && agree[b][c] && !(l[a].owner === l[b].owner && l[b].owner === l[c].owner)) wrong.push([l[a].name, l[b].name, l[c].name].join(' + ')); }
  ok(!wrong.length, `${d.name}: three things agree by accident (${wrong[0]}). Run tools/deal.mjs`); ok(pairs > 3, `${d.name}: some pairs still mislead (${pairs})`);
  for (const o of OWNERS.filter((p) => p.decade === i)) {
    const own = l.filter((t) => t.owner === o.id); const got = [own[0]]; for (const x of got) for (const y of own) if (!got.includes(y) && relation(shown(x), shown(y)) > 0) got.push(y);
    ok(got.length === BOX && own.every((t) => t.marks.length >= 2 && t.marks.length <= 3), `${o.name}: the four things hang together, with two or three marks each`);
  }
});

section('the pile');
{
  const g = new Game(3); ok(g.heap.items.length === TOTAL && g.left === TOTAL && TOTAL === 5000, 'exactly 5,000 things');
  ok(g.heap.items.filter((it) => it.tagged >= 0).length === 492, '492 of them are tagged');
  const open = g.heap.items.filter((it) => g.heap.exposed(it)); ok(open.length > 150 && open.length < 700, `a sensible number lie on top (${open.length})`);
  ok(open.filter((it) => it.decade <= 1).length > open.length * 0.9, 'the newest things are outside');
  { // the pile must look smaller as it is cleared, and never leave a thing in mid-air
    const p = new Game(2); const b = new Bot(); const area = () => { let n = 0; for (let y = 180; y < 720; y += 8) for (let x = 0; x < 870; x += 8) if (p.heap.topAt(x, y)) n++; return n; }; const all = area(); const at = {}; let twice = 0; let most = 0;
    const take = p.heap.take.bind(p.heap); p.heap.take = (ids) => { const f = take(ids); if (new Set(f.map((m) => m.it)).size !== f.length) twice++; if (p.left > 1000) most = Math.max(most, f.length); return f; };
    for (const n of [4000, 3000, 2000, 1000]) { while (p.left > n) b.step(p); at[n] = area() / all; }
    ok(at[4000] < 0.8 && at[3000] < 0.63 && at[2000] < 0.5 && at[1000] < 0.38, `the pile shrinks: ${Object.entries(at).map(([n, a]) => `${Math.round(a * 100)}% of its size with ${n} left`).join(', ')}`);
    ok(!twice && most < 90, `a slide is shown once per thing and stays small (${most} at most)`); ok(p.heap.items.every((t) => t.gone || p.heap.held(t)), 'nothing is left hanging');
    const q = Game.fromJSON(JSON.parse(JSON.stringify(p.toJSON()))); ok(q.left === p.left && q.heap.items.every((t) => t.gone || q.heap.held(t)), 'nor after a reload');
  }
  const deep = g.heap.items.find((it) => it.decade === 11 && it.kind >= 0); ok(!g.startSweep(deep.id), 'a buried thing cannot be picked up');
  const deepTag = g.heap.items.find((it) => it.decade === 11 && it.tagged >= 0); ok(!g.take(deepTag.id, deepTag.x, deepTag.y), 'nor can a buried tag, without the lamp');
  // What you can point at you can pick up, even when most of it is covered.
  let dead = 0; for (let x = 100; x < 760; x += 13) for (let y = 260; y < 680; y += 13) { const it = g.heap.topAt(x, y); if (it && it.tagged >= 0 && !g.canTake(it.id, x, y)) dead++; if (it && it.kind >= 0) { if (g.startSweep(it.id, x, y)) { const { ids } = g.hand; g.hand = null; for (const id of ids) { const o = g.item(id); g.heap.drop(id, o.x, o.y); } } else dead++; } } ok(!dead, `nothing you can point at refuses to be picked up (${dead})`);
  const tag = g.heap.items.find((it) => it.decade === 1 && it.tagged >= 0 && !g.heap.exposed(it)); g.up.lamp = 1; ok(g.canTake(tag.id, tag.x + 10, tag.y) && !g.canTake(tag.id, tag.x + 300, tag.y), 'the lamp reaches buried tags near the pointer');
  ok(!g.canTake(deepTag.id, deepTag.x + 10, deepTag.y), 'but not those of years far below'); g.up.lamp = 4; let far = 0; for (let x = 100; x < 760; x += 60) for (let y = 300; y < 680; y += 60) far += g.glows(x, y).filter((it) => it.decade > 1).length; ok(!far, 'only the two newest decades glow at first');
  const w = new Game(7); const tags = w.heap.items.filter((it) => it.tagged >= 0 && w.heap.exposed(it)); let hit = 0; for (const it of tags) for (let k = 0; k < 9; k++) { const [tx, ty] = tagSpot(it.look.key); const u = (tx + 3 + 13 + (k % 3 - 1) * 8) * it.size; const v = (ty + 5 + Math.floor(k / 3) * 5) * it.size; const x = it.x + u * it.cos - v * it.sin; const y = it.y + u * it.sin + v * it.cos; if (w.heap.tagAt(x, y) === it) { hit++; ok(w.canTake(it.id, x, y), 'a paper tag can be clicked'); break; } } ok(hit > tags.length / 2, `paper tags can be found by pointing at them (${hit} of ${tags.length})`);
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
  const g = new Game(7); const own = (o) => g.heap.items.filter((it) => it.tagged >= 0 && g.thing(it.id).owner === o).map((it) => it.id); g.up.lamp = 4;
  const grab = (id, to) => { const it = g.item(id); return g.take(id, it.x, it.y, to); };
  const a = own(0); const b = own(1); for (const id of [...a.slice(0, 3), b[0]]) ok(grab(id, 0), 'a thing goes straight into a box');
  ok(!grab(b[1], 0), 'a box holds four'); ok(g.tie(0) === false && g.boxes[0].things.length === 4, 'a wrong box stays together the first time');
  const told = g.drain().find((e) => e.type === 'tangled'); ok(told.clash && told.clash.says.length > 1, 'and says what does not agree');
  ok(g.tie(0) === false && g.boxes[0].things.length === 4 && !g.desk.length, 'pressing again does not solve it');
  { // a wrong try sticks to the person, never to the box
    const c = own(5); const h = copy(g); h.up.lamp = 4; for (const id of h.boxes[0].things.slice()) h.move(id, 'desk'); for (const id of c) h.fetch(id, 'hand'); for (const id of c) h.move(id, 0); ok(h.tie(0) && h.solved[5].first, 'the next person in the same box still gets the bonus');
    for (const id of a.slice(0, 3)) h.move(id, 1); h.fetch(a[3], 'hand'); h.move(a[3], 1); ok(h.tie(1) && !h.solved[0].first, 'and the one tied up wrongly does not, in any box');
  }
  g.move(b[0], 'desk'); const before = g.coins; grab(a[3], 0); ok(g.tie(0) === true && g.solved[0] && !g.solved[0].first && g.coins > before, 'the right four bring the owner');
  const pas = own(PASSENGER_ID); g.fetch(pas[0], 'hand'); ok(g.longSeen && g.long[0] === pas[0] && !g.desk.includes(pas[0]), 'lantern things go to a box of their own'); ok(!g.move(b[0], 'long'), 'which takes nothing else'); ok(!g.move(pas[0], 1), 'and they go nowhere else');
  ok(g.move(b[0], 'pile', 400, 500) && !g.item(b[0]).gone, 'a thing can go back on the pile');
  let taken = 0; for (let o = 2; o < 30; o++) for (const id of own(o)) { g.fetch(id, 'hand'); taken++; } ok(taken === 112 && g.desk.length === 112, 'the desk never fills');
  const h = copy(g); ok(h.left === g.left && h.desk.length === 112 && h.long.length === 1 && h.peopleDone === 1, 'a save keeps desk, boxes and people');
}

section('tools');
{
  const g = new Game(11); g.coins = 1e7; for (const u of UPGRADES) { ok(g.buy(u.id), `${u.name} can be bought`); } ok(g.boxes.length === 4, 'another box appears');
  g.tubeKind = -1; const nose = (id) => { g.fetch(id, 'hand'); let brought = 0; for (let k = 0; k < 3; k++) { g.dog.rest = 0; const n = g.desk.length; if (!g.sniff(id)) break; ok(!g.sniff(id), 'one trip at a time'); g.tick(3); const back = g.desk[g.desk.length - 1]; if (g.desk.length === n + 1 && g.thing(back).owner === g.thing(id).owner) brought++; } return brought; };
  for (const o of [0, 37, 64, 119]) { const id = g.heap.items.find((t) => t.tagged >= 0 && g.thing(t.id).owner === o).id; g.up.lamp = 4; ok(nose(id) === 3, `${OWNERS[o].name}: the dog brings all three others, whatever their marks`); g.dog.rest = 0; g.drain(); ok(!g.sniff(id) && !g.dog.rest && g.drain()[0].type === 'dogNothing', 'then says there are no more, and needs no rest'); }
  { const p = new Game(12); p.up.desk = 5; p.up.reach = 6; const s = p.heap.items.find((t) => t.kind >= 0 && p.heap.exposed(t)); p.startSweep(s.id); for (let x = 60; x < 800; x += 9) p.sweep(x, 540); ok(p.desk.length === 0 || p.hand.tags === p.desk.length + p.long.length, 'pockets count'); p.endSweep(); p.up.hands = 8; p.startSweep(p.heap.items.find((t) => t.kind >= 0 && p.heap.exposed(t)).id); for (let y = 320; y < 660; y += 40) for (let x = 60; x < 800; x += 9) p.sweep(x, y); ok(p.hand.tags > 0 && p.hand.tags <= 8, `a sweep brings tagged things along (${p.hand.tags})`); }
  { // the last level keeps its promise on a pile in the middle of the night, and only brings years being worked on
    const p = new Game(1); const b = new Bot(); while (p.left > 3000) b.step(p); p.endSweep(); ok(p.heap.items.filter((t) => t.tagged >= 0 && !t.gone && p.wanted(t)).length >= 20, 'plenty of them are left to bring'); p.up.desk = 5; p.up.reach = 5; const s = p.heap.items.find((t) => t.kind >= 0 && !t.gone && p.heap.exposed(t)); const had = new Set(p.desk); p.startSweep(s.id); for (let i = 0; i <= 90; i++) p.sweep(120 + i * 7, i % 30 < 15 ? 480 + (i % 15) * 8 : 600 - (i % 15) * 8);
    ok(p.hand.tags === p.val('desk'), `a long sweep brings as many as Deep pockets promises (${p.hand.tags} of ${p.val('desk')})`); ok(p.desk.every((id) => had.has(id) || p.item(id).decade <= p.front + RULES.aheadMost), 'none from years far below');
    { const q = copy(p); for (const t of q.heap.items) if (t.tagged >= 0 && !t.gone && q.lit(t) && q.thing(t.id).owner !== PASSENGER_ID) q.fetch(t.id, 'hand'); const out = q.pocketsDry || q.heap.items.some((t) => t.tagged >= 0 && !t.gone && q.lit(t) && q.thing(t.id).owner !== PASSENGER_ID); ok(out && !p.pocketsDry, 'and when the desk has to wait for somebody, the game knows and says so'); }
  }
  g.point(4); const left = g.left; for (let i = 0; i < 60; i++) g.tick(0.5); ok(g.shelves[4] > 3 && g.left < left && g.shelves.every((v, k) => k === 4 || !v), 'the tube takes the kind it points at');
  { // when its kind has run dry the tube moves on by itself, and it catches up on time away
    const p = new Game(5); p.up.tube = 6; p.point(8); for (let i = 0; i < 600; i++) p.tick(0.5); const ev = p.drain(); ok(ev.some((e) => e.type === 'pointed' && e.auto) && p.shelves.filter((n) => n).length > 1 && !p.tubeDry, `the tube never stops while plain things lie on top (${p.stats.tube} shelved in 5 minutes)`);
    const was = p.left; const time = p.time; const got = p.away(120); ok(got.n > 12 * p.val('tube') && got.n <= 24 * p.val('tube') && was - p.left === got.n && got.pay > 0 && p.time === time, 'two minutes away are two minutes of the tube'); const long = p.away(1e6); ok(long.n <= RULES.awayMax / RULES.tubeEvery * p.val('tube'), 'but not more than ten'); ok(new Game(5).away(500).n === 0, 'and nothing without the tube');
  }
  { const p = new Game(6); const ids = p.heap.items.filter((t) => t.tagged >= 0 && p.thing(t.id).owner < 3).map((t) => t.id); for (const id of ids) p.fetch(id, 'hand'); ok(p.quickBox(undefined) === 0, 'a double click starts an empty box'); p.move(ids[0], 1); ok(p.quickBox(1) === 1, 'or fills the box used last'); for (const id of ids.slice(1, 4)) p.move(id, 1); ok(p.quickBox(1) === 0, 'until it is full'); for (const [i, id] of [[0, ids[4]], [2, ids[5]]]) p.move(id, i); ok(p.quickBox(1) === -1, 'and says when no box is free'); }
  g.drain(); for (const u of UPGRADES) { g.coins = 1e12; while (g.buy(u.id)) g.coins = 1e12; ok(g.up[u.id] === u.max && !g.buy(u.id), `${u.name} stops at its last level`); }
}

section('notes from the town');
{
  ok(ASKS.length === KINDS.length && ASKS.every((l) => l.length > 1 && l.every(([who, why]) => who.length <= 24 && why.length <= 40)), 'every kind has somebody who asks for it, in words that fit the note');
  const g = new Game(23); const e = g.errands; const done = (n) => { for (let o = 0; o < n; o++) { const ids = g.heap.items.filter((t) => t.tagged >= 0 && g.thing(t.id).owner === o).map((t) => t.id); for (const id of ids) { g.fetch(id, 'hand'); g.move(id, 0); } g.tie(0); } };
  done(1); ok(!e.notes.length, 'no notes before two people came'); g.solved = {}; const h = new Game(23); g.heap = h.heap; g.desk = []; g.boxes.forEach((b) => { b.things = []; }); done(2); const [a, b] = e.notes; ok(a && b && a.kind !== b.kind && a.gift !== b.gift, 'then two, for different things and different gifts');
  const top = (k) => g.heap.items.filter((t) => t.kind === k && !t.gone); const arm = (k) => { const s = top(k).find((t) => g.heap.exposed(t)) || null; if (!s || !g.startSweep(s.id)) return 0; for (const t of top(k)) g.sweep(t.x, t.y); return g.endSweep(); };
  arm(a.kind); ok(a.got === 0, 'nothing counts before a note is taken'); ok(e.accept(0) && !e.accept(0) && e.active === a, 'a note can be taken'); g.shelve([top(a.kind)[0].id], 1, 'tube'); ok(a.got === 1, 'the tube helps with it');
  ok(e.accept(1) && e.active === b && a.got === 1 && b.got === 0, 'one can change over to the other note'); arm(b.kind); ok(b.got > 0 && a.got === 1 && e.accept(0), 'and each keeps its own count');
  a.gift = 'strong'; const back = copy(g); ok(back.errands.on === 0 && back.errands.active.need === a.need && back.errands.active.got === 1 && back.errands.notes[1].got === b.got, 'both survive a save'); let n = 0; while (e.active === a && n++ < 9) arm(a.kind); ok(n <= 3 && e.done === 1, 'about two full armfuls do it'); ok(g.cap === 8 && g.kindsAtOnce === KINDS.length && e.notes.length === 2 && e.on === -1, 'spare hands hold twice as much of every kind, and two new notes hang there');
  let m = 0; while (e.strong && m < 50) { arm(m % 12); m++; } ok(g.cap === 4 && m >= ERRANDS.boost, `for ${ERRANDS.boost} armfuls`);
  { const q = copy(g); q.errands.notes = [{ kind: 5, ask: 0, need: 3, gift: 'pay', got: 0, pay: 0 }, { kind: 4, ask: 0, need: 5, gift: 'lights', got: 0, pay: 0 }]; q.errands.on = 0; const was = q.coins; const ids = top(5).slice(0, 3).map((t) => t.id); const base = (q.shelve(ids, 1, 'hand'), q.coins - was); ok(q.errands.done === 2 && base % (1 + ERRANDS.pay) === 0, 'triple pay pays every one of them three times'); }
  e.notes = [{ kind: 3, ask: 0, need: 5000, gift: 'lights', got: 0, pay: 0 }, { kind: 4, ask: 0, need: 5, gift: 'pay', got: 0, pay: 0 }]; e.on = -1; e.accept(0); e.lights = 0; g.shelves[3] = g.shelfTotal[3]; e.shelved([], 0); ok(e.lights > 0, 'a note is done when nothing of its kind is left');
  const buried = g.heap.items.filter((t) => t.tagged >= 0 && !t.gone && g.lit(t) && !g.heap.exposed(t)); ok(g.glows(0, 0).length === buried.length, 'the big lights show every buried tag of the years being worked on'); g.tick(600); ok(e.lights === ERRANDS.tags, 'and wait for whoever stops to read'); m = 0; while (e.lights && buried.length) { g.fetch(buried.pop().id, 'hand'); m++; } ok(m === ERRANDS.tags && g.glows(0, 0).length === 0, `then go off after ${ERRANDS.tags} tags`);
  { const q = copy(g); for (const u of UPGRADES) q.up[u.id] = u.max; for (let k = 0; k < 20; k++) { q.errands.notes = []; q.errands.offer(); if (q.errands.notes.some((x) => x.gift === 'pay')) break; } ok(q.errands.notes.length === 2 && !q.errands.notes.some((x) => x.gift === 'pay'), 'nobody offers coins once there is nothing left to buy');
    OWNERS.forEach((_, o) => { q.solved[o] ||= { first: true, at: 1 }; }); q.errands.offer(); ok(q.everybody && !q.errands.notes.length, 'and no notes once everybody is home'); ok(q.cap === RULES.lastArms && q.kindsAtOnce === KINDS.length, 'when an armful holds whatever is in reach'); }
  const old = JSON.parse(JSON.stringify(g.toJSON())); delete old.errands; ok(Game.fromJSON(old).errands.notes.length === 2, 'a save from before the notes gets them'); old.errands = { notes: [{ kind: 99 }], on: 7, lights: 'x' }; const back2 = Game.fromJSON(old); ok(back2.errands.notes.length === 2 && back2.errands.on === -1 && back2.errands.lights === 0, 'broken notes do no harm');
}

section('saves');
{ // a night saved by the first version: lantern things could sit in a box, and the desk had an end
  const g = new Game(17); const of = (o) => g.heap.items.filter((t) => t.tagged >= 0 && g.thing(t.id).owner === o).map((t) => t.id); const p = of(PASSENGER_ID)[0]; const q = of(3)[0]; g.fetch(p, 'hand'); g.fetch(q, 'hand'); const d = JSON.parse(JSON.stringify(g.toJSON())); d.desk = []; d.boxes[0].things = [p, q]; d.up.desk = 3;
  const h = Game.fromJSON(d); ok(!h.desk.length && h.long[0] === p && h.boxes[0].things[0] === q && h.up.desk === 3 && h.left === TOTAL, 'an older save loads, with nothing lost');
}
{
  const g = new Game(13); const s = g.heap.items.find((it) => it.kind >= 0 && g.heap.exposed(it)); g.startSweep(s.id); const h = copy(g); ok(h.left === TOTAL && !h.item(s.id).gone, 'an armful in the air is not lost');
  g.endSweep(); ok(copy(g).left === g.left, 'the count survives a save'); ok(JSON.stringify(g.toJSON()).length < 90000, 'a save stays small');
  for (const junk of [null, {}, { v: 99 }, { v: 1 }]) { let threw = false; try { Game.fromJSON(junk); } catch { threw = true; } ok(threw, 'junk is not a save'); }
}

section('whole games');
{
  const t = Date.now(); const a = play({ seed: 1 }); console.log(`careful player: ${a.minutes.toFixed(0)} min, ${a.people} people, ${a.first} right the first time, ${a.tangled} tangles`);
  ok(a.ended && a.left === 0 && a.people === 120, 'the careful player empties the floor and meets the Passenger'); ok(a.minutes > 55 && a.minutes < 120, 'in 55 to 120 minutes'); ok(a.first === 120 && !a.tangled, 'no box that agrees is ever refused');
  ok(a.bought[0][1] < 90 && a.bought.filter(([, s]) => s < 600).length >= 8, 'the first tool comes within 90 seconds, eight within ten minutes');
  const gaps = a.bought.map(([, s], i) => s - (i ? a.bought[i - 1][1] : 0)); ok(Math.max(...gaps) < 780, `never 13 minutes without a new tool (longest ${(Math.max(...gaps) / 60).toFixed(1)} min)`);
  ok(copy(a.game).left === 0 && copy(a.game).ended && !copy(a.game).endSeen, 'a finished night stays finished, and remembers whether the ending was read');
  const w = play({ seed: 2, dog: false }); console.log(`careful player without the dog: ${w.minutes.toFixed(0)} min, ${w.people} people, ${w.tangled} tangles`); ok(w.ended && !w.tangled && w.minutes < 130, 'the night can be finished without the dog');
  const c = play({ seed: 1, smart: false, max: 140 * 60 }); console.log(`careless player in 140 min: ${c.people} people, ${c.tangled} tangles`); ok(c.people < 40, 'guessing gets nowhere near as far');
  console.log(`(played in ${((Date.now() - t) / 1000).toFixed(1)} s)`);
}

console.log(failed ? `PLAYTEST FAIL: ${failed} of ${n} checks` : `PLAYTEST PASS: ${n} checks`);
process.exit(failed ? 1 : 0);
