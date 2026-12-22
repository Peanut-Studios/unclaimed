// A player for the tests. It uses the same moves as a person and pays for them in time:
// it reads the pile, sweeps kinds that lie close together, and puts boxes together from the marks it can see.
import { BOX, KINDS, UPGRADES, PASSENGER_ID, OWNERS } from './data.js';
import { FIELD, relation, sortings } from './marks.js';

const PACE = { sweep: 1.1, perThing: 0.07, travel: 0.0022, take: 1.3, match: 5, tie: 4.5, buy: 1.6 };
const know = (g, id) => { const t = g.thing(id); return Object.fromEntries(t.marks.map((m) => [m, OWNERS[t.owner][FIELD[m]]])); };

export class Bot {
  // smart: matches by the marks. careless: throws things that share one mark together and hopes.
  constructor({ smart = true, speed = 1 } = {}) { this.smart = smart; this.speed = speed; this.seen = new Set(); this.apart = new Set(); this.plans = new Map(); }

  // What is known about a group: merged marks, or null when they contradict or come from different decades.
  merge(g, ids) {
    let k = {}; const dec = g.thing(ids[0]).decade;
    for (const id of ids) { if (g.thing(id).decade !== dec) return null; const m = know(g, id); if (relation(k, m) < 0) return null; k = { ...k, ...m }; }
    return k;
  }

  // One action. Returns { act, time } for the caller to log or click, after doing it to the game unless dry.
  next(g) {
    const passenger = g.desk.find((id) => g.thing(id).owner === PASSENGER_ID); if (passenger !== undefined) return { act: 'move', id: passenger, to: 'long', time: 2 };
    if (g.longReady) return { act: 'finish', time: 3 };
    const full = g.boxes.findIndex((b) => b.things.length === BOX); if (full >= 0 && !(this.smart && this.doubt(g, full))) return { act: 'tie', box: full, time: PACE.tie };
    const buy = UPGRADES.filter((u) => g.canBuy(u.id)).sort((a, b) => g.cost(a.id) - g.cost(b.id))[0]; if (buy) return { act: 'buy', id: buy.id, time: PACE.buy };
    const m = this.match(g); if (m) return m;
    if (g.up.dog && !g.dog.rest && !g.dog.trip) { const pool = [...g.boxes.flatMap((b) => b.things), ...g.desk]; const id = pool[g.stats.armfuls % pool.length]; if (id !== undefined && this.sniffed !== `${id}/${g.left}`) { this.sniffed = `${id}/${g.left}`; return { act: 'sniff', id, time: 1.5 }; } }
    return this.fetch(g) || this.sweep(g) || this.shuffle(g) || { act: 'wait', time: 1 };
  }

  // The careful player only knows what they have seen: things in their hands, or lying open on the pile, now or earlier.
  look(g) { for (const it of g.heap.items) if (it.tagged >= 0 && !this.seen.has(it.id) && (it.gone || g.heap.exposed(it)) && g.thing(it.id).owner !== PASSENGER_ID) this.seen.add(it.id); }
  pair(a, b) { return a < b ? `${a}/${b}` : `${b}/${a}`; }

  // Sorts the seen things of one decade into groups by reasoning from the marks. bold: also accept the likeliest guess.
  plan(g, d, bold) {
    const ids = [...this.seen].filter((id) => { const t = g.thing(id); return t.decade === d && !g.solved[t.owner]; }); const all = ids.length === (10 - g.decadeDone(d)) * BOX; const key = `${ids.length}/${g.decadeDone(d)}/${this.apart.size}/${bold}`;
    const old = this.plans.get(d); if (old && old.key === key) return old.of; let groups = ids.map((id) => ({ k: know(g, id), ids: [id] }));
    // With the whole decade in view there is only one way to sort it.
    if (all && ids.length) { const by = new Map(ids.map((id) => [g.thing(id), id])); const [only] = sortings([...by.keys()], 1); const of = new Map(); for (const box of only) { const m = box.map((t) => by.get(t)); for (const id of m) of.set(id, m); } this.plans.set(d, { key, of }); return of; }
    const fit = (p, q) => { if (p === q || p.ids.length + q.ids.length > BOX) return 0; const n = relation(p.k, q.k); return n > 0 && !p.ids.some((x) => q.ids.some((y) => this.apart.has(this.pair(x, y)))) ? n : 0; };
    const join = (p, q) => { p.k = { ...p.k, ...q.k }; p.ids.push(...q.ids); groups = groups.filter((x) => x !== q); };
    for (;;) {
      let sure = null; let likely = null;
      for (const p of groups) { if (p.ids.length === BOX) continue; const o = groups.map((q) => [fit(p, q), q]).filter(([n]) => n); if (o.length === 1 && o[0][0] > 1) { sure = [p, o[0][1]]; break; } o.sort((x, y) => y[0] - x[0]); if (o.length && (!likely || o[0][0] > likely[0] || (o[0][0] === likely[0] && o.length < likely[3]))) likely = [o[0][0], p, o[0][1], o.length]; }
      if (sure) join(...sure); else if (likely && (likely[0] > 1 || bold)) join(likely[1], likely[2]); else break;
    }
    const of = new Map(); for (const p of groups) for (const id of p.ids) of.set(id, p.ids); this.plans.set(d, { key, of }); return of;
  }
  mates(g, id) { if (g.desk.length >= g.val('desk') - 2) this.bold = g.peopleDone; const bold = this.bold === g.peopleDone; return this.plan(g, g.thing(id).decade, bold).get(id) || [id]; }

  doubt(g, n) { const ids = g.boxes[n].things; const m = this.mates(g, ids[0]); return ids.some((id) => !m.includes(id)); }

  match(g) {
    const boxes = g.boxes.map((b, i) => ({ i, ids: b.things })); const free = boxes.find((b) => !b.ids.length);
    if (!this.smart) return this.guess(g, boxes, free); this.look(g);
    // A box that no longer makes sense is taken apart.
    for (const b of boxes) if (b.ids.length > 1) { const m = this.mates(g, b.ids[0]); const odd = b.ids.find((id) => !m.includes(id)); if (odd !== undefined) return g.deskFull ? { act: 'move', id: odd, to: 'pile', x: 420, y: 560, time: 2 } : { act: 'move', id: odd, to: 'desk', time: PACE.match }; }
    for (const id of g.desk) { const m = this.mates(g, id); const b = boxes.find((x) => x.ids.length && x.ids.length < BOX && m.includes(x.ids[0])); if (b) return { act: 'move', id, to: b.i, time: PACE.match }; }
    for (const b of boxes) if (b.ids.length && b.ids.length < BOX) { const m = this.mates(g, b.ids[0]); const c = boxes.find((x) => x.i > b.i && x.ids.length && m.includes(x.ids[0])); if (c) return { act: 'move', id: c.ids[0], to: b.i, time: PACE.match }; }
    if (!free) return null; const best = g.desk.map((id) => [this.mates(g, id).filter((x) => g.desk.includes(x)).length, id]).sort((x, y) => y[0] - x[0])[0]; if (!best || (best[0] < 2 && !g.deskFull && g.boxes.length < 5)) return null;
    return { act: 'move', id: best[1], to: free.i, time: PACE.match };
  }

  // Which tagged thing to pull out next: one that belongs with something already found, else one from the newest decade.
  fetch(g) {
    const room = g.val('desk') - g.desk.length; const held = [...g.desk, ...g.boxes.flatMap((b) => b.things)];
    const seen = g.heap.items.filter((t) => t.tagged >= 0 && (g.heap.exposed(t) || (g.up.lamp && !t.gone && (t.id * 7 + g.stats.armfuls) % 40 < g.up.lamp)));
    if (this.smart) for (const t of seen) {
      if (g.thing(t.id).owner === PASSENGER_ID || !this.seen.has(t.id)) continue; const m = this.mates(g, t.id); if (!held.some((id) => m.includes(id))) continue;
      const b = g.boxes.findIndex((x) => x.things.length && x.things.length < BOX && m.includes(x.things[0])); if (b >= 0) return { act: 'take', id: t.id, x: t.x, y: t.y, to: b, time: PACE.take + PACE.match }; if (room > 0) return { act: 'take', id: t.id, x: t.x, y: t.y, to: 'desk', time: PACE.take };
    }
    const it = seen.sort((a, b) => a.decade - b.decade)[0];
    return it && room > 2 ? { act: 'take', id: it.id, x: it.x, y: it.y, to: 'desk', time: PACE.take } : null;
  }

  // The careless player drops a thing into the first box that shares any mark, and hopes.
  guess(g, boxes, free) {
    for (const id of g.desk) {
      const f = boxes.find((b) => { if (!b.ids.length || b.ids.length >= BOX) return false; const k = this.merge(g, [...b.ids, id]); return k && relation(this.merge(g, b.ids), know(g, id)) > 0; });
      if (f) return { act: 'move', id, to: f.i, time: PACE.match };
    }
    return free && g.desk.length > 3 ? { act: 'move', id: g.desk[0], to: free.i, time: PACE.match } : null;
  }

  sweep(g) {
    // Looks at a handful of starting points and takes the richest path: nearest thing of the same kind, again and again.
    const seen = g.heap.items.filter((it) => it.kind >= 0 && g.heap.exposed(it)); if (!seen.length) return null;
    const cap = g.val('hands'); const reach = g.val('reach'); let best = null; const by = KINDS.map((_, k) => seen.filter((s) => s.kind === k));
    for (let i = 0; i < 6; i++) {
      const s = seen[(g.stats.armfuls * 31 + i * 17) % seen.length]; const pool = by[s.kind].filter((o) => o !== s); const path = [s]; let len = 0;
      while (path.length < cap && pool.length) { const p = path[path.length - 1]; pool.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)); const n = pool.shift(); const d = Math.hypot(n.x - p.x, n.y - p.y); if (d > 260) break; len += Math.max(0, d - reach); path.push(n); }
      const time = PACE.sweep + len * PACE.travel + path.length * PACE.perThing; const score = path.length * (path.length >= cap ? g.val('neat') : 1) / time; if (!best || score > best.score) best = { act: 'sweep', path: path.map((o) => [o.x, o.y]), id: s.id, time, score };
    }
    return best;
  }

  // Nothing fits and the desk is full: tidy a doubtful box back, or put something back on the pile.
  shuffle(g) {
    const b = g.boxes.findIndex((x) => x.things.length && x.tries); if (b >= 0 && !g.deskFull) return { act: 'move', id: g.boxes[b].things[0], to: 'desk', time: 2 };
    this.turn = (this.turn || 0) + 1; const all = [...g.desk, ...g.boxes.flatMap((x) => x.things)]; if (!all.length) return null; const id = all[this.turn % all.length]; return { act: 'move', id, to: 'pile', x: 420, y: 560, time: 2 };
  }

  tie(g, n) {
    const b = g.boxes[n]; const ids = b.things.slice(); if (g.tie(n)) return; const said = g.events.filter((e) => e.type === 'tangled').pop();
    if (!this.smart) { for (const id of ids.slice(-2)) if (b.things.includes(id)) g.move(id, g.deskFull ? 'pile' : 'desk', 420, 560); return; }
    this.learn(b, ids, said);
  }

  // The careful player remembers what the game has said about a box.
  learn(b, ids, said) {
    const apart = (p, q) => this.apart.add(this.pair(p, q)); if (said.most === 1) { ids.forEach((p) => ids.forEach((q) => p < q && apart(p, q))); return; }
    for (const p of said.odd) for (const q of ids) if (!said.odd.includes(q)) apart(p, q);
  }

  do(g, a) {
    if (a.act === 'move') g.move(a.id, a.to, a.x, a.y); else if (a.act === 'tie') this.tie(g, a.box);
    else if (a.act === 'buy') g.buy(a.id); else if (a.act === 'sniff') g.sniff(a.id); else if (a.act === 'take') g.take(a.id, a.x, a.y, a.to); else if (a.act === 'finish') g.finish();
    else if (a.act === 'sweep') { if (g.startSweep(a.id)) { for (let i = 1; i < a.path.length; i++) { const [x0, y0] = a.path[i - 1]; const [x1, y1] = a.path[i]; for (let s = 0.5; s <= 1; s += 0.5) g.sweep(x0 + (x1 - x0) * s, y0 + (y1 - y0) * s); } g.endSweep(); } }
    // Point the tube at whatever shows most of.
    if (g.up.tube && g.tubeDry) { const n = KINDS.map((_, k) => g.heap.items.filter((it) => it.kind === k && g.heap.exposed(it)).length); g.point(n.indexOf(Math.max(...n))); g.tubeDry = false; }
    return a.time / this.speed;
  }

  step(g) { const a = this.next(g); const t = this.do(g, a); g.tick(t); g.drain(); return a; }
}
