// A player for the tests. It uses the same moves as a person and pays for them in time:
// it reads the pile, sweeps kinds that lie close together, and puts boxes together from the marks it can see.
import { BOX, KINDS, UPGRADES, PASSENGER_ID } from './data.js';
import { relation, shown } from './marks.js';

const PACE = { sweep: 1.1, perThing: 0.07, travel: 0.0022, take: 1.3, match: 5, tie: 4.5, buy: 1.6 };
const ATTENTION = 28; // tagged things a person keeps on the desk before working some off

export class Bot {
  // smart: matches by the marks. careless: throws things that share one mark together, does not look at the others, and hopes.
  // dog: whether to use Parcel.
  constructor({ smart = true, speed = 1, dog = true } = {}) { this.smart = smart; this.speed = speed; this.dog = dog; this.seen = new Set(); this.smelt = new Map(); this.plans = new Map(); }

  // One action. Returns { act, time } for the caller to log or click, after doing it to the game unless dry.
  next(g) {
    const passenger = g.desk.find((id) => g.thing(id).owner === PASSENGER_ID); if (passenger !== undefined) return { act: 'move', id: passenger, to: 'long', time: 2 };
    if (g.longReady) return { act: 'finish', time: 3 };
    const full = g.boxes.findIndex((b) => b.things.length === BOX); if (full >= 0) return { act: 'tie', box: full, time: PACE.tie };
    if (g.errands.notes.length && g.errands.on < 0) return { act: 'note', i: Math.max(0, g.errands.notes.findIndex((n) => n.gift === 'lights')), time: 2 };
    const buy = UPGRADES.filter((u) => g.canBuy(u.id)).sort((a, b) => g.cost(a.id) - g.cost(b.id))[0]; if (buy) return { act: 'buy', id: buy.id, time: PACE.buy };
    if (!this.smart && (this.turn = (this.turn || 0) + 1) % 4 === 0) { const s = this.sweep(g); if (s) return s; }
    return this.match(g) || this.sniff(g) || this.fetch(g) || this.sweep(g) || this.shuffle(g) || { act: 'wait', time: 1 };
  }

  // Lets the dog smell something that still misses a friend, the fullest box first. What he brings is the same person's.
  sniff(g) {
    if (!this.smart || !this.dog || !g.up.dog || g.dog.rest || g.dog.trip) return null;
    const pool = [...g.boxes.map((b) => b.things).filter((l) => l.length).sort((a, b) => b.length - a.length).map((l) => l[0]), ...g.desk];
    const id = pool.find((x) => !this.done.has(x)); return id === undefined ? null : { act: 'sniff', id, time: 1.5 };
  }
  done = new Set(); // things the dog says have no friends left in the pile

  // The careful player only knows what they have seen: things in their hands, or lying open on the pile, now or earlier.
  look(g) { for (const it of g.heap.items) if (it.tagged >= 0 && !this.seen.has(it.id) && (it.gone || g.heap.exposed(it)) && g.thing(it.id).owner !== PASSENGER_ID) this.seen.add(it.id); }

  // Sorts the seen things of one decade into groups: three that agree are one person's; a pair only when it has no rival.
  plan(g, d) {
    const ids = [...this.seen].filter((id) => { const t = g.thing(id); return t.decade === d && !g.solved[t.owner]; }); const key = `${ids.length}/${g.decadeDone(d)}/${this.smelt.size}`;
    const old = this.plans.get(d); if (old && old.key === key) return old.of; const marks = ids.map((id) => shown(g.thing(id)));
    const smelt = (i, j) => this.smelt.has(ids[i]) && this.smelt.get(ids[i]) === this.smelt.get(ids[j]); const fit = (i, j) => (i === j ? -1 : smelt(i, j) ? 9 : relation(marks[i], marks[j])); const mates = ids.map((_, i) => ids.map((__, j) => j).filter((j) => fit(i, j) >= 0));
    const of = new Map(); const group = (l) => { const all = [...new Set(l.flatMap((i) => of.get(ids[i]) || [ids[i]]))]; for (const id of all) of.set(id, all); };
    ids.forEach((_, i) => { for (const j of mates[i]) if (j > i) for (const k of mates[j]) if (k > j && fit(i, k) >= 0) group([i, j, k]); });
    ids.forEach((_, i) => { if (of.has(ids[i])) return; const near = mates[i].filter((j) => fit(i, j) > 0 && !of.has(ids[j])).sort((a, b) => fit(i, b) - fit(i, a)); if (near.length && (fit(i, near[0]) > 1 || near.length === 1)) group([i, near[0]]); });
    this.plans.set(d, { key, of }); return of;
  }
  mates(g, id) { return this.plan(g, g.thing(id).decade).get(id) || [id]; }

  match(g) {
    const boxes = g.boxes.map((b, i) => ({ i, ids: b.things })); const free = boxes.find((b) => !b.ids.length);
    if (!this.smart) return this.guess(g, boxes, free); this.look(g);
    if (this.empty !== undefined) { const [id] = g.boxes[this.empty].things; if (id !== undefined) return { act: 'move', id, to: 'desk', time: 1 }; this.empty = undefined; }
    // A box that no longer makes sense is taken apart.
    for (const b of boxes) if (b.ids.length > 1) { const m = this.mates(g, b.ids[0]); const odd = b.ids.find((id) => !m.includes(id)); if (odd !== undefined) return { act: 'move', id: odd, to: 'desk', time: PACE.match }; }
    for (const id of g.desk) { const m = this.mates(g, id); const b = boxes.find((x) => x.ids.length && x.ids.length < BOX && m.includes(x.ids[0])); if (b) return { act: 'move', id, to: b.i, time: PACE.match }; }
    for (const b of boxes) if (b.ids.length && b.ids.length < BOX) { const m = this.mates(g, b.ids[0]); const c = boxes.find((x) => x.i > b.i && x.ids.length && m.includes(x.ids[0])); if (c) return { act: 'move', id: c.ids[0], to: b.i, time: PACE.match }; }
    const best = g.desk.map((id) => [this.mates(g, id).filter((x) => g.desk.includes(x)).length, id]).sort((x, y) => y[0] - x[0])[0]; if (!best || best[0] < 2) return null;
    if (free) return { act: 'move', id: best[1], to: free.i, time: PACE.match };
    const poor = boxes.filter((b) => b.ids.length < best[0]).sort((x, y) => x.ids.length - y.ids.length)[0]; if (!poor) return null; this.empty = poor.i; return this.match(g); // a box is worth more to a fuller group
  }

  // Which tagged thing to pull out next: one that belongs with something already found, else one from the newest decade.
  fetch(g) {
    const room = ATTENTION - g.desk.length; const held = [...g.desk, ...g.boxes.flatMap((b) => b.things)];
    const seen = g.heap.items.filter((t) => t.tagged >= 0 && (g.heap.exposed(t) || ((g.up.lamp || g.errands.lights) && !t.gone && g.lit(t) && (g.errands.lights > 0 || (t.id * 7 + g.stats.armfuls) % 40 < g.up.lamp))));
    if (this.smart) for (const t of seen) {
      if (g.thing(t.id).owner === PASSENGER_ID || !this.seen.has(t.id)) continue; const m = this.mates(g, t.id); if (!held.some((id) => m.includes(id))) continue;
      const b = g.boxes.findIndex((x) => x.things.length && x.things.length < BOX && m.includes(x.things[0])); if (b >= 0) return { act: 'take', id: t.id, x: t.x, y: t.y, to: b, time: PACE.take + PACE.match }; if (room > 0) return { act: 'take', id: t.id, x: t.x, y: t.y, to: 'desk', time: PACE.take };
    }
    const it = seen.sort((a, b) => a.decade - b.decade)[0];
    return it && room > 2 ? { act: 'take', id: it.id, x: it.x, y: it.y, to: 'desk', time: PACE.take } : null;
  }

  // The careless player drops a thing into the first box that shares any mark, whatever the other marks say, and hopes.
  guess(g, boxes, free) {
    for (const id of g.desk) {
      const mine = shown(g.thing(id)); const like = (x) => { const o = shown(g.thing(x)); return Object.keys(mine).some((k) => mine[k] === o[k]); };
      const f = boxes.find((b) => b.ids.length && b.ids.length < BOX && b.ids.some(like)); if (f) return { act: 'move', id, to: f.i, time: PACE.match };
    }
    return free && g.desk.length > 3 ? { act: 'move', id: g.desk[0], to: free.i, time: PACE.match } : null;
  }

  sweep(g) {
    // Looks at a handful of starting points and takes the richest path: nearest thing of the same kind, again and again.
    const seen = g.heap.items.filter((it) => it.kind >= 0 && g.heap.exposed(it)); if (!seen.length) return null;
    const cap = g.cap; const want = this.smart && g.errands.active ? g.errands.active.kind : -1; const reach = g.arm; let best = null; const by = KINDS.map((_, k) => seen.filter((s) => s.kind === k));
    for (let i = 0; i < 6; i++) {
      const from = want >= 0 && by[want].length ? by[want] : seen; const s = from[(g.stats.armfuls * 31 + i * 17) % from.length]; const pool = (g.kindsAtOnce >= KINDS.length ? seen : by[s.kind]).filter((o) => o !== s); const path = [s]; let len = 0;
      while (path.length < cap && pool.length) { const p = path[path.length - 1]; pool.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)); const n = pool.shift(); const d = Math.hypot(n.x - p.x, n.y - p.y); if (d > 260) break; len += Math.max(0, d - reach); path.push(n); }
      const time = PACE.sweep + len * PACE.travel + path.length * PACE.perThing; const score = path.length * (path.length >= cap ? g.val('neat') : 1) / time; if (!best || score > best.score) best = { act: 'sweep', path: path.map((o) => [o.x, o.y]), id: s.id, time, score };
    }
    return best;
  }

  // Nothing fits: put something back on the pile.
  shuffle(g) {
    this.turn = (this.turn || 0) + 1; const all = [...g.desk, ...g.boxes.flatMap((x) => x.things)]; if (!all.length) return null; const id = all[this.turn % all.length]; return { act: 'move', id, to: 'pile', x: 420, y: 560, time: 2 };
  }

  tie(g, n) { const b = g.boxes[n]; const ids = b.things.slice(); if (!g.tie(n)) for (const id of ids.slice(-2)) g.move(id, 'pile', 300 + (id % 260), 560); }

  // Sends the dog off and remembers what he told us: who smells the same, or that nobody is left down there.
  scent(g, id, bring) {
    if (bring === undefined) { this.done.add(id); return; }
    const name = this.smelt.get(id) ?? this.smelt.get(bring) ?? id; this.smelt.set(id, name); this.smelt.set(bring, name);
  }

  do(g, a) {
    if (a.act === 'move') g.move(a.id, a.to, a.x, a.y); else if (a.act === 'tie') this.tie(g, a.box);
    else if (a.act === 'buy') g.buy(a.id); else if (a.act === 'sniff') { const went = g.sniff(a.id); this.scent(g, a.id, went ? g.dog.id : undefined); } else if (a.act === 'take') g.take(a.id, a.x, a.y, a.to); else if (a.act === 'finish') g.finish(); else if (a.act === 'note') g.errands.accept(a.i);
    else if (a.act === 'sweep') { if (g.startSweep(a.id)) { for (let i = 1; i < a.path.length; i++) { const [x0, y0] = a.path[i - 1]; const [x1, y1] = a.path[i]; for (let s = 0.5; s <= 1; s += 0.5) g.sweep(x0 + (x1 - x0) * s, y0 + (y1 - y0) * s); } g.endSweep(); } }
    // Point the tube at whatever shows most of.
    return a.time / this.speed;
  }

  step(g) { const a = this.next(g); const t = this.do(g, a); g.tick(t); g.drain(); return a; }
}
