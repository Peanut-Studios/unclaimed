// The rules of Unclaimed. Pure, runs in Node, driven only by the methods below. The page listens to `events`.
import { TOTAL, BOX, DECADES, OWNERS, PASSENGER_ID, PASSENGER, KINDS, AGE_PAY, RULES, UPGRADES, upgrade } from './data.js';
import { THINGS, shown } from './marks.js';
import { Heap } from './heap.js';
import { makeRng } from './rng.js';
import { Errands } from './errands.js';

export const SAVE_VERSION = 1;

export class Game {
  constructor(seed = Math.floor(Math.random() * 1e9)) {
    this.rng = makeRng(seed); this.heap = new Heap(); this.events = [];
    this.coins = 0; this.earned = 0; this.time = 0; this.up = Object.fromEntries(UPGRADES.map((u) => [u.id, 0]));
    this.shelves = KINDS.map(() => 0); this.shelfTotal = KINDS.map((_, k) => this.heap.items.filter((it) => it.kind === k).length);
    this.desk = []; this.boxes = [{ things: [] }, { things: [] }, { things: [] }]; this.long = []; // the Passenger's box
    this.fumbled = []; // owners whose things were tied up wrongly once: no first-time bonus for them
    this.solved = {}; // owner id -> { first: right the first time, at: seconds }
    this.hand = null; // { kinds, ids, tags } while the player is sweeping; tags: how many tagged things came along
    this.tubeKind = -1; this.tubeIn = 0; this.dog = { rest: 0, trip: 0, id: -1 };
    this.stats = { armfuls: 0, full: 0, bestArmful: 0, bestPay: 0, first: 0, tangled: 0, dog: 0, tube: 0 };
    this.errands = new Errands(this); // notes from the town
    this.step = 0; this.ended = false; this.endSeen = false; // step: how far the opening hints have got
  }

  emit(type, data = {}) { this.events.push({ type, ...data }); }
  drain() { const e = this.events; this.events = []; return e; }
  val(id) { return upgrade(id).vals[this.up[id]]; }
  get everybody() { return this.peopleDone === OWNERS.length; } // all home: only the floor is left
  get cap() { return this.everybody ? RULES.lastArms : this.val('hands') * (this.errands.strong > 0 ? 2 : 1); } // how much an armful holds right now
  get arm() { return this.everybody ? RULES.lastReach : this.val('reach'); }
  get kindsAtOnce() { return this.everybody || this.errands.strong > 0 ? KINDS.length : this.val('trolley'); }
  get left() { return TOTAL - this.shelves.reduce((a, b) => a + b, 0) - Object.keys(this.solved).length * BOX - (this.ended ? PASSENGER.things.length : 0); }
  get peopleDone() { return Object.keys(this.solved).length; }
  decadeDone(d) { return OWNERS.filter((o) => o.decade === d && this.solved[o.id]).length; }
  item(id) { return this.heap.items[id]; }
  thing(id) { return THINGS[this.heap.items[id].tagged]; }

  // ------------------------------------------------------------ pay
  wages() { return this.val('wage') * (1 + RULES.thanks * this.peopleDone); }
  shelfLevel(k) { const n = this.shelves[k]; return RULES.shelfMarks.filter((m) => n >= m).length + (n >= this.shelfTotal[k] ? 1 : 0); }
  payFor(it) { return AGE_PAY[it.decade] * this.wages() * (1 + RULES.shelfBonus * this.shelfLevel(it.kind)); }
  pay(n) { this.coins += n; this.earned += n; }

  shelve(ids, mult, how) {
    let pay = 0; const levels = this.shelves.map((_, k) => this.shelfLevel(k));
    for (const id of ids) { const it = this.item(id); pay += this.payFor(it) * mult; this.shelves[it.kind]++; }
    pay = Math.max(ids.length, Math.round(pay)); this.pay(pay);
    this.emit('shelved', { ids, pay, how, full: mult > 1 });
    levels.forEach((l, k) => { if (this.shelfLevel(k) > l) this.emit('shelfUp', { kind: k, level: this.shelfLevel(k) }); });
    this.errands.shelved(ids, pay); this.errands.offer(); this.checkEnd(); return pay;
  }

  // ------------------------------------------------------------ sweeping up ordinary things
  // What you can point at you can pick up: open to the hand, or on top right under the pointer.
  open(it, px, py) { return this.heap.exposed(it) || (px !== undefined && (this.heap.topAt(px, py) === it || (it.tagged >= 0 && this.heap.tagAt(px, py) === it))); }

  startSweep(id, px, py) {
    const it = this.item(id); if (this.hand || !it || it.gone || it.kind < 0 || !this.open(it, px, py)) return false;
    this.hand = { kinds: [it.kind], ids: [], tags: 0 }; this.pickUp([it]); return true;
  }

  pickUp(list) {
    const room = this.cap - this.hand.ids.length; const got = list.slice(0, room); if (!got.length) return 0;
    const falls = this.heap.take(got.map((it) => it.id)); this.hand.ids.push(...got.map((it) => it.id));
    this.emit('grab', { ids: got.map((it) => it.id), n: this.hand.ids.length, full: this.hand.ids.length === this.cap }); this.fell(falls);
    return got.length;
  }

  fell(falls) { if (falls.length) this.emit('fall', { falls }); }

  sweep(x, y) {
    const h = this.hand; if (!h) return 0; const full = h.ids.length >= this.cap;
    if (!full && h.kinds.length < this.kindsAtOnce) { const t = this.heap.topAt(x, y); if (t && t.kind >= 0 && !h.kinds.includes(t.kind)) h.kinds.push(t.kind); }
    const got = full ? 0 : this.pickUp(this.heap.reach(x, y, this.arm, (it) => h.kinds.includes(it.kind)));
    // Pockets have room even when the arms are full. They take what lies open first, then what is buried right under the path, and only from the years being worked on.
    const room = (this.everybody ? PASSENGER.things.length : this.val('desk')) - h.tags; if (room > 0) for (const it of this.heap.reach(x, y, this.val('reach'), (t) => t.tagged >= 0 && this.wanted(t), true).slice(0, room)) { h.tags++; this.fetch(it.id, 'sweep'); }
    return got;
  }

  // Brings a tagged thing up from the pile without asking whether a hand could reach it. Lantern things go straight to the long box.
  fetch(id, how) { const falls = this.heap.take([id]); const lantern = this.thing(id).owner === PASSENGER_ID; (lantern ? this.long : this.desk).push(id); this.emit('took', { id, to: lantern ? 'long' : 'desk', how }); this.errands.tagOut(); if (lantern) this.checkEnd(); this.fell(falls); this.noticeLong(id); }

  endSweep() {
    const h = this.hand; if (!h) return 0; this.hand = null; const n = h.ids.length; const full = n >= this.cap;
    this.stats.armfuls++; if (full) this.stats.full++; this.stats.bestArmful = Math.max(this.stats.bestArmful, n);
    this.errands.armful(); // before the shelves: a boost that this armful wins starts with the next one
    const pay = this.shelve(h.ids, full ? this.val('neat') : 1, 'hand'); this.stats.bestPay = Math.max(this.stats.bestPay, pay);
    if (this.step === 0 && this.stats.armfuls >= 2) this.step = 1; return pay;
  }

  // ------------------------------------------------------------ tagged things: pile, desk, boxes
  // Can a tagged thing be taken from the pile: in reach, or glowing under the lamp at the pointer.
  canTake(id, px, py) {
    const it = this.item(id); if (!it || it.gone || it.tagged < 0) return false; if (this.open(it, px, py)) return true;
    const r = this.glowReach; return r > 0 && px !== undefined && this.lit(it) && Math.hypot(it.x - px, it.y - py) <= r;
  }

  // The lamp and the pockets look at the newest years that still lie in the pile and the ten before, so they never wait for
  // the last person of a decade. They stay near the years being worked on, or the desk would fill with things for much later.
  get front() { const d = DECADES.findIndex((_, i) => this.decadeDone(i) < 10); return d < 0 ? DECADES.length : d; }
  get deepest() {
    if (this.deepKey === this.heap.version && this.deepFront === this.front) return this.deep; let d = DECADES.length; for (const it of this.heap.items) if (it.tagged >= 0 && !it.gone && it.decade < d && this.thing(it.id).owner !== PASSENGER_ID) d = it.decade;
    this.deepKey = this.heap.version; this.deepFront = this.front; this.deep = Math.min(d + RULES.ahead, this.front + RULES.aheadMost); return this.deep;
  }
  lit(it) { return it.decade <= this.deepest; }
  // Whether the pockets have nothing left to bring until somebody on the desk is found.
  get pocketsDry() { return this.up.desk > 0 && !this.everybody && !this.heap.items.some((it) => it.tagged >= 0 && !it.gone && this.thing(it.id).owner !== PASSENGER_ID && this.lit(it)); }
  wanted(it) { return this.lit(it) || (this.thing(it.id).owner === PASSENGER_ID && this.heap.exposed(it)); }

  // How far from the pointer buried tags glow. The big lights reach the whole pile.
  get glowReach() { return this.errands.lights > 0 ? 2000 : this.val('lamp'); }
  glows(px, py) { const r = this.glowReach; return r ? [...this.heap.near(px - r, py - r, px + r, py + r)].map((id) => this.item(id)).filter((it) => it.tagged >= 0 && this.lit(it) && Math.hypot(it.x - px, it.y - py) <= r && !this.heap.exposed(it)) : []; }

  // Takes a tagged thing out of the pile, to the desk or straight into a box (or the long box).
  take(id, px, py, to = 'desk') {
    if (!this.canTake(id, px, py)) return false;
    if (this.refuse(id, to)) return false; this.fetch(id, 'hand');
    if (this.step === 1) this.step = 2; if (to !== 'desk' && this.where(id) === this.desk) this.move(id, to); return true;
  }

  // Why a thing may not go there: the long box takes only lantern things, and they go nowhere else; a box holds four.
  refuse(id, to) {
    const lantern = this.thing(id).owner === PASSENGER_ID; const why = to === 'long' && !lantern ? 'long' : typeof to === 'number' && lantern ? 'lantern' : typeof to === 'number' && (!this.boxes[to] || this.boxes[to].things.length >= BOX) ? 'boxFull' : null;
    if (why) this.emit('refused', { why, box: to }); return !!why;
  }

  noticeLong(id) { if (this.thing(id).owner === PASSENGER_ID && !this.longSeen) { this.longSeen = true; this.emit('longBox'); } }

  where(id) { if (this.desk.includes(id)) return this.desk; if (this.long.includes(id)) return this.long; return this.boxes.map((b) => b.things).find((l) => l.includes(id)) || null; }

  // Moves a held thing: to = 'desk', 'pile' (with x, y), 'long' or a box number.
  move(id, to, x, y) {
    const from = this.where(id); if (!from) return false;
    const target = to === 'desk' ? this.desk : to === 'long' ? this.long : to === 'pile' ? null : this.boxes[to] && this.boxes[to].things;
    if (target === from || target === undefined) return false;
    if (this.refuse(id, to)) return false;
    from.splice(from.indexOf(id), 1);
    if (to === 'pile') { this.heap.drop(id, x, y); this.emit('putBack', { id }); } else { target.push(id); this.emit('moved', { id, to }); }
    if (typeof to === 'number' && this.step === 2) this.step = 3; if (typeof to === 'number' && target.length === BOX) this.emit('boxReady', { box: to });
    this.checkEnd(); return true;
  }

  // Everything the things in a box say about their owner: { d, c, m, i, s } as lists of different values.
  label(list) {
    const out = { d: [], c: [], m: [], i: [], s: [] }; const add = (k, v) => { if (v !== undefined && !out[k].includes(v)) out[k].push(v); };
    for (const id of list) { const t = this.thing(id); if (t.owner !== PASSENGER_ID) add('d', DECADES[t.decade].name); const s = shown(t); for (const k of ['c', 'm', 'i', 's']) add(k, s[k]); }
    return out;
  }

  // The question the things in a box answer in two different ways, or null: { mark, says }. Three or more things that agree
  // are always one person's (marks.js), so a wrong box always has one.
  clash(list) { const l = this.label(list); const mark = Object.keys(l).find((k) => l[k].length > 1); return mark ? { mark, says: l[mark] } : null; }

  // The one thing that does not go with the other three, or -1.
  odd(list) { const l = list.filter((id) => !this.clash(list.filter((x) => x !== id))); return list.length === BOX && this.clash(list) && l.length === 1 ? l[0] : -1; }

  // Ties up a full box. Right: its owner comes. Wrong: you hear what does not agree, and whoever has two or more things in it
  // loses the first-time bonus. The bonus belongs to the person, not to the box.
  tie(n) {
    const b = this.boxes[n]; if (!b || b.things.length < BOX) return null; const count = {};
    for (const id of b.things) { const o = this.thing(id).owner; count[o] = (count[o] || 0) + 1; }
    const best = Number(Object.keys(count).sort((x, y) => count[y] - count[x])[0]); const wrong = b.things.filter((id) => this.thing(id).owner !== best);
    if (wrong.length) {
      const lost = Object.keys(count).map(Number).filter((o) => count[o] > 1 && !this.fumbled.includes(o)); this.stats.tangled++; this.fumbled.push(...lost);
      this.emit('tangled', { box: n, clash: this.clash(b.things), odd: this.odd(b.things), lost: lost.length > 0 }); return false;
    }
    const o = OWNERS[best]; const first = !this.fumbled.includes(best); const before = this.decadeDone(o.decade);
    this.solved[best] = { first, at: Math.round(this.time) }; if (first) this.stats.first++;
    const tip = Math.round(this.tipFor(o.decade) * (first ? RULES.firstTry : 1)); this.pay(tip);
    const things = b.things; b.things = []; if (this.step < 4) this.step = 4;
    this.emit('claimed', { owner: best, tip, first, box: n, things, everybody: this.everybody });
    if (before + 1 === DECADES[o.decade].owners.length) { const gift = Math.round(RULES.dayDone * 10 * AGE_PAY[o.decade] * this.val('wage')); this.pay(gift); this.emit('decade', { decade: o.decade, gift }); }
    this.errands.offer(); this.checkEnd(); return true;
  }

  // What a person pays: never less than two full armfuls of things as old as theirs, so people stay the best pay.
  tipFor(d) { return Math.max(RULES.tip * BOX, 2 * this.val('hands') * this.val('neat')) * AGE_PAY[d] * this.wages(); }

  get longReady() { return this.long.length === PASSENGER.things.length && this.left === PASSENGER.things.length; }
  checkEnd() { if (!this.ended && this.longReady && !this.saidReady) { this.saidReady = true; this.emit('lastBox'); } }
  finish() { if (!this.longReady || this.ended) return false; this.ended = true; this.emit('end'); return true; }

  // ------------------------------------------------------------ tools
  cost(id) { const u = upgrade(id); return this.up[id] >= u.max ? Infinity : u.costs[this.up[id]]; }
  canBuy(id) { return this.coins >= this.cost(id); }
  buy(id) {
    if (!this.canBuy(id)) return false; this.coins -= this.cost(id); this.up[id]++;
    if (id === 'boxes') while (this.boxes.length < this.val('boxes')) this.boxes.push({ things: [] });
    if (id === 'tube' && this.tubeKind < 0) this.tubeKind = 0;
    this.emit('bought', { id, level: this.up[id] }); return true;
  }

  point(kind) { if (!this.up.tube) return false; this.tubeKind = kind; this.emit('pointed', { kind }); return true; }

  // The dog's nose knows its owner: he digs out another thing of the same person, always. When none are left in the pile,
  // the others are on the desk or in a box, and he says so without needing a rest.
  sniff(id) {
    if (!this.up.dog || this.dog.rest > 0 || this.dog.trip > 0 || !this.where(id)) return false; const { owner } = this.thing(id);
    const pool = this.heap.items.filter((it) => !it.gone && it.tagged >= 0 && THINGS[it.tagged].owner === owner).map((it) => it.id);
    if (!pool.length) { this.emit('dogNothing'); return false; }
    this.dog = { rest: 0, trip: RULES.dogTrip, id: this.rng.pick(pool) }; this.stats.dog++; this.emit('dogOff', { id: this.dog.id }); return true;
  }

  tick(dt) {
    if (this.ended) return; this.time += dt;
    if (this.dog.trip > 0) {
      this.dog.trip -= dt;
      if (this.dog.trip <= 0) {
        const { id } = this.dog; this.dog = { rest: this.val('dog'), trip: 0, id: -1 };
        if (!this.item(id).gone) this.fetch(id, 'dog'); this.emit('dogBack', { id });
      }
    } else if (this.dog.rest > 0) { this.dog.rest = Math.max(0, this.dog.rest - dt); if (!this.dog.rest) this.emit('dogReady'); }
    if (this.up.tube && this.tubeKind >= 0) {
      this.tubeIn -= dt;
      if (this.tubeIn <= 0) {
        this.tubeIn = RULES.tubeEvery; this.gulp();
      }
    }
  }

  // The tube takes some of its kind. When none lie on top it moves on by itself to the kind that has the most.
  gulp() {
    const top = KINDS.map(() => []); for (const it of this.heap.items) if (it.kind >= 0 && !it.gone && this.heap.exposed(it)) top[it.kind].push(it.id);
    if (!top[this.tubeKind].length) { const from = this.tubeKind; const best = top.reduce((b, l, k) => (l.length > top[b].length ? k : b), 0); if (top[best].length) { this.tubeKind = best; this.emit('pointed', { kind: best, from, auto: true }); } }
    const got = top[this.tubeKind].slice(0, this.val('tube')); const dry = !got.length; if (dry !== !!this.tubeDry) { this.tubeDry = dry; this.emit('tubeDry', { dry }); }
    if (got.length) { const from = got.map((id) => [this.item(id).x, this.item(id).y]); const falls = this.heap.take(got); this.stats.tube += got.length; this.emit('tube', { ids: got, from }); this.fell(falls); this.shelve(got, 1, 'tube'); }
    return got.length;
  }

  // While the page is out of sight the tube goes on for a while. Returns what it shelved and earned.
  away(seconds) {
    const had = this.coins; let n = 0; if (this.up.tube && !this.ended) for (let k = Math.floor(Math.min(seconds, RULES.awayMax) / RULES.tubeEvery); k > 0; k--) { const got = this.gulp(); if (!got) break; n += got; }
    return { n, pay: this.coins - had };
  }

  // Where a quick double click sends a thing from the desk: the box used last while it has room, else an empty one, or -1.
  quickBox(last) { const b = this.boxes[last]; return b && b.things.length && b.things.length < BOX ? last : this.boxes.findIndex((x) => !x.things.length); }

  // ------------------------------------------------------------ saving
  toJSON() {
    const hand = this.hand ? this.hand.ids : [];
    return { v: SAVE_VERSION, heap: this.heap.toJSON(), hand, coins: Math.round(this.coins), earned: Math.round(this.earned), time: Math.round(this.time), up: this.up, desk: this.desk, boxes: this.boxes, long: this.long, longSeen: !!this.longSeen,
      solved: this.solved, tubeKind: this.tubeKind, dogRest: this.dog.rest, stats: this.stats, step: this.step, ended: this.ended, endSeen: this.endSeen, fumbled: this.fumbled, errands: this.errands.toJSON() };
  }

  static fromJSON(d) {
    if (!d || d.v !== SAVE_VERSION || !d.heap) throw new Error('not a save'); const g = new Game(); const num = (x, f = 0) => (Number.isFinite(x) ? x : f);
    g.heap.load(d.heap); g.coins = num(d.coins); g.earned = num(d.earned); g.time = num(d.time); g.step = num(d.step); g.ended = !!d.ended; g.longSeen = !!d.longSeen;
    for (const u of UPGRADES) g.up[u.id] = Math.max(0, Math.min(u.max, Math.floor(num(d.up && d.up[u.id])))); while (g.boxes.length < g.val('boxes')) g.boxes.push({ things: [] });
    g.fumbled = (Array.isArray(d.fumbled) ? d.fumbled : []).filter((o) => OWNERS[o]); g.endSeen = !!d.endSeen; Object.assign(g.stats, d.stats); for (const [k, v] of Object.entries(d.solved || {})) if (OWNERS[k]) g.solved[k] = v;
    // Each held thing goes back where it was. Anything the save lost track of returns to the pile, so the count always adds up.
    const tagged = new Map(g.heap.items.filter((it) => it.tagged >= 0).map((it) => [it.id, it])); const seen = new Set();
    const keep = (list, to, max) => { for (const id of list || []) { const it = tagged.get(id); if (it && it.gone && !seen.has(id) && !g.solved[THINGS[it.tagged].owner] && to.length < max) { seen.add(id); to.push(id); } } };
    keep(d.desk, g.desk, THINGS.length); (d.boxes || []).forEach((b, i) => { if (g.boxes[i]) { keep(b.things, g.boxes[i].things, BOX); } }); keep(d.long, g.long, 12);
    for (const b of g.boxes) for (const id of b.things.filter((x) => THINGS[g.item(x).tagged].owner === PASSENGER_ID)) { b.things.splice(b.things.indexOf(id), 1); g.long.push(id); }
    for (const id of g.desk.filter((x) => THINGS[g.item(x).tagged].owner === PASSENGER_ID)) { g.desk.splice(g.desk.indexOf(id), 1); g.long.push(id); } // older saves kept them there
    for (const [id, it] of tagged) if (it.gone && !seen.has(id) && !g.solved[THINGS[it.tagged].owner] && !g.ended) g.heap.drop(id, 300 + (id % 260), 500);
    for (const id of d.hand || []) if (g.item(id) && g.item(id).gone) g.heap.drop(id, 300 + (id % 260), 500); // an armful in mid-air goes back
    for (const it of g.heap.items) if (it.kind >= 0 && it.gone) g.shelves[it.kind]++;
    g.tubeKind = g.up.tube ? Math.max(0, Math.min(KINDS.length - 1, num(d.tubeKind))) : -1; g.dog.rest = num(d.dogRest); g.errands.load(d.errands); g.errands.offer(); g.drain(); return g;
  }
}
