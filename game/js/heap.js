// The pile: where 5,000 things lie, what is on top, and how it slumps when something is taken out.
// Pure geometry in stage units (the stage is 1280 x 720). No DOM. Same seed, same pile.
import { TOTAL, KINDS, COMMON_WEIGHT, DECADES } from './data.js';
import { THINGS as SHAPES, tagSpot } from './things.js';
import { THINGS as TAGGED, lookOf } from './marks.js';
import { COLORS } from './things.js';
import { makeRng } from './rng.js';

export const UNIT = 0.5; // stage units per drawing unit: a typical thing is about 45 wide
export const CX = 428; export const BASE = 668;
const CELL = 36; const COLS = Math.ceil(880 / CELL); const ROWS = Math.ceil(740 / CELL);
const HALF = (d) => 396 - 150 * (d / 11); const HIGH = (d) => 424 - 236 * (d / 11); // the mound the places are dealt in; mound() then gives each shell its real size

// How big the pile looks, in parts of its first size, while so many things (in thousands) are left. It shrinks fast at first,
// because the first thousand things take a player half an hour, and slowly at the end, so that there is still something to sweep.
const LOOKS = [0.08, 0.16, 0.235, 0.295, 0.35, 0.405, 0.465, 0.54, 0.635, 0.78, 1]; const WIDE = 416; const TALL = 450;
export const mound = (left) => { const t = Math.max(0, Math.min(10, left / 500)); const i = Math.min(9, Math.floor(t)); const a = LOOKS[i] + (LOOKS[i + 1] - LOOKS[i]) * (t - i); return [WIDE * a ** 0.42, TALL * a ** 0.58]; };

// The heap leans on nothing: things on the floor lie in a band that curves like the front of a mound.
export const floorAt = (x, id = 0) => { const u = Math.min(1, Math.abs(x - CX) / 430); return BASE + 22 - u * u * 46 - ((id * 37) % 30); };

export class Heap {
  constructor(seed = 1911) {
    this.version = 0; // goes up whenever a thing leaves the pile or comes back
    this.items = []; this.cells = Array.from({ length: COLS * ROWS }, () => []); this.topZ = 0; this.left = 0;
    const rng = makeRng(seed); const sum = COMMON_WEIGHT.reduce((a, b) => a + b); const commons = TOTAL - TAGGED.length; let given = 0; const colors = Object.keys(COLORS);
    const plan = DECADES.map((_, d) => { const n = d === DECADES.length - 1 ? commons - given : Math.round(commons * COMMON_WEIGHT[d] / sum); given += n; return n; });
    let inside = 0; // things in this shell and the ones within it
    // Built from the inside out: the oldest decade is the core, each newer one a shell over it.
    for (let d = DECADES.length - 1; d >= 0; d--) {
      const list = [];
      for (let i = 0; i < plan[d]; i++) {
        const kind = i % KINDS.length; const era = Math.min(2, Math.max(0, Math.floor(d / 4) + (rng.next() < 0.18 ? rng.pick([-1, 1]) : 0)));
        list.push({ kind, tagged: -1, look: { key: KINDS[kind].keys[era], color: rng.next() < 0.7 ? rng.pick(colors) : null, sign: null, tag: false, plain: rng.int(0, 3) } });
      }
      for (const t of TAGGED) if (t.decade === d) list.push({ kind: -1, tagged: t.id, look: lookOf(t) });
      inside += list.length; const shell = mound(inside); const order = rng.pickDistinct(list, list.length);
      // Tagged things keep to the upper part of their shell, so a new layer always shows a few at once.
      order.sort((a, b) => (a.tagged >= 0 ? 0.35 + ((a.tagged * 0.618) % 1) * 0.65 : 0.5) - (b.tagged >= 0 ? 0.35 + ((b.tagged * 0.618) % 1) * 0.65 : 0.5));
      for (const it of order) {
        let x; let y; const w = HALF(d); const h = HIGH(d);
        do { x = CX + (rng.next() * 2 - 1) * w; y = BASE + 14 - rng.next() * (h + 14); } while (!this.inMound(x, y, w, h));
        const [mw, mh] = shell; x = CX + (x - CX) * (mw / w); y = Math.min(BASE - (BASE - y) * (y < BASE ? mh / h : 1), floorAt(x, this.items.length));
        this.add({ ...it, decade: d, x, y, rot: (rng.next() - 0.5) * (it.tagged >= 0 ? 0.9 : 2.6) });
      }
      this.settle(this.items.filter((it) => !this.held(it))); // nothing starts in mid-air
    }
    this.start = this.items.map((it) => [it.x, it.y, it.z]);
  }

  inMound(x, y, w, h) { const u = (x - CX) / w; return y > BASE - h * (1 - Math.abs(u) ** 1.7) && y < floorAt(x); }

  add(it) {
    const [size, hw, hh] = SHAPES[it.look.key]; const s = size * UNIT;
    Object.assign(it, { id: this.items.length, size: s, hw: hw * s, hh: hh * s, z: ++this.topZ, gone: false, cells: [] }); // place() must follow every new z
    it.r = (it.hw + it.hh) / 2; it.cos = Math.cos(it.rot); it.sin = Math.sin(it.rot);
    this.items.push(it); this.place(it); this.left++;
  }

  place(it) {
    const R = Math.max(it.hw, it.hh); const x0 = Math.max(0, Math.floor((it.x - R) / CELL)); const x1 = Math.min(COLS - 1, Math.floor((it.x + R) / CELL));
    const y0 = Math.max(0, Math.floor((it.y - R) / CELL)); const y1 = Math.min(ROWS - 1, Math.floor((it.y + R) / CELL));
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) { const c = this.cells[cy * COLS + cx]; c.push(it); it.cells.push(c); }
    this.stir(it);
  }

  stir(it) { for (const c of it.cells) for (const o of c) o.seen = undefined; }

  lift(it) { this.stir(it); for (const c of it.cells) c.splice(c.lastIndexOf(it), 1); it.cells = []; }

  // Ids of everything whose touch box may meet the rectangle.
  near(x0, y0, x1, y1) {
    const out = new Set();
    for (let cy = Math.max(0, Math.floor(y0 / CELL)); cy <= Math.min(ROWS - 1, Math.floor(y1 / CELL)); cy++) {
      for (let cx = Math.max(0, Math.floor(x0 / CELL)); cx <= Math.min(COLS - 1, Math.floor(x1 / CELL)); cx++) for (const o of this.cells[cy * COLS + cx]) out.add(o.id);
    }
    return out;
  }

  // What can be seen in a rectangle, bottom first: the top `deep` things of every cell. The rest is buried for sure.
  top(x0, y0, x1, y1, deep) {
    const out = new Set();
    for (let cy = Math.max(0, Math.floor(y0 / CELL)); cy <= Math.min(ROWS - 1, Math.floor(y1 / CELL)); cy++) {
      for (let cx = Math.max(0, Math.floor(x0 / CELL)); cx <= Math.min(COLS - 1, Math.floor(x1 / CELL)); cx++) { const c = this.cells[cy * COLS + cx]; for (let i = Math.max(0, c.length - deep); i < c.length; i++) out.add(c[i]); }
    }
    return [...out].sort((a, b) => a.z - b.z);
  }

  covers(it, x, y, grow = 0) {
    const dx = x - it.x; const dy = y - it.y;
    const a = Math.abs(dx * it.cos + dy * it.sin) / (it.hw + grow); if (a >= 1) return false;
    const b = Math.abs(-dx * it.sin + dy * it.cos) / (it.hh + grow); if (b >= 1) return false;
    return a * a * a + b * b * b < 1; // a box with well rounded corners
  }

  // The thing on top at a point, or null.
  topAt(x, y, grow = 0) {
    const cx = Math.floor(x / CELL); const cy = Math.floor(y / CELL); if (cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS) return null;
    const c = this.cells[cy * COLS + cx]; // things are only ever placed on top, so each cell is already in order
    for (let i = c.length - 1; i >= 0; i--) if (this.covers(c[i], x, y, grow)) return c[i];
    return null;
  }

  // The thing whose paper tag is on top at a point, or null. A tag sticks out from its thing, and people click the tag.
  tagAt(x, y) {
    let best = null; const top = this.topAt(x, y);
    for (const id of this.near(x - 24, y - 24, x + 24, y + 24)) { const it = this.items[id]; if (it.tagged >= 0 && (!best || it.z > best.z) && (!top || it.z >= top.z) && this.onTag(it, x, y)) best = it; }
    return best;
  }

  onTag(it, x, y) {
    const [tx, ty] = tagSpot(it.look.key); const dx = (x - it.x) / it.size; const dy = (y - it.y) / it.size; const px = dx * it.cos + dy * it.sin - tx - 3; const py = -dx * it.sin + dy * it.cos - ty + 2;
    const a = px * Math.cos(0.5) + py * Math.sin(0.5); const b = -px * Math.sin(0.5) + py * Math.cos(0.5); return a > -1 && a < 31 && b > -11 && b < 9;
  }

  // Can a hand get at it: its middle or two of four points around the middle are on top.
  // Remembered until something changes nearby.
  exposed(it) { if (it.gone) return false; if (it.seen === undefined) it.seen = this.look(it); return it.seen; }

  look(it) {
    if (this.topAt(it.x, it.y) === it) return true;
    let n = 0;
    for (const [a, b] of [[0.55, 0], [-0.55, 0], [0, 0.55], [0, -0.55]]) {
      const lx = a * it.hw; const ly = b * it.hh;
      if (this.topAt(it.x + lx * it.cos - ly * it.sin, it.y + lx * it.sin + ly * it.cos) === it && ++n === 2) return true;
    }
    return false;
  }

  // Everything within r of a point that a hand can get at and that passes the test, nearest first. deep: what is buried there too, after the rest.
  reach(x, y, r, test, deep = false) {
    const out = [];
    for (const id of this.near(x - r, y - r, x + r, y + r)) { const it = this.items[id]; const d = Math.hypot(it.x - x, it.y - y); if (d > r || !test(it)) continue; if (this.exposed(it)) out.push([d, it]); else if (deep) out.push([d + 1000, it]); }
    return out.sort((a, b) => a[0] - b[0]).map((e) => e[1]);
  }

  rests(it, o) { if (o.z >= it.z) return false; const dx = o.x - it.x; const dy = o.y - it.y; const r = (o.r + it.r) * 0.62; return dx * dx + dy * dy < r * r; }

  held(it) { // is there something under it, or the floor
    if (it.y >= floorAt(it.x, it.id) - 1) return true;
    // A direct walk over the grid (no set): this is the hot path of a slump.
    const cx0 = Math.max(0, Math.floor((it.x - 24) / CELL)); const cx1 = Math.min(COLS - 1, Math.floor((it.x + 24) / CELL));
    const cy0 = Math.max(0, Math.floor((it.y - 24) / CELL)); const cy1 = Math.min(ROWS - 1, Math.floor((it.y + 24) / CELL));
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) for (const o of this.cells[cy * COLS + cx]) if (this.rests(it, o)) return true;
    return false;
  }

  // Takes things out. Returns what tumbled: [{ it, x0, y0 }]. The caller animates it; the rules already have it settled.
  take(ids) {
    const queue = [];
    for (const id of ids) { const it = this.items[id]; if (it.gone) continue; this.lift(it); it.gone = true; this.left--; this.version++; this.wake(it, queue); }
    const all = this.settle(queue); if (ids.length) all.push(...this.slump());
    const once = new Map(); for (const f of all) if (!once.has(f.it)) once.set(f.it, f); return [...once.values()]; // a thing that fell twice is shown falling once, from where it was
  }

  // The pile sags as it gets smaller: what sticks out of the shape it should have by now slides down and in, onto the rest.
  slump(most = 60) {
    const [w, h] = mound(this.left); const out = []; const over = (it, deep) => { const u = Math.abs(it.x - CX) / (w - deep * 0.6); return u >= 1 || it.y < BASE - (h - deep) * (1 - u ** 1.7); };
    for (const it of this.items) if (!it.gone && it.y < floorAt(it.x, it.id) + 1 && over(it, -8)) out.push(it);
    if (!out.length) return out; if (out.length > most) { out.sort((a, b) => a.y - b.y); out.length = most; } out.sort((a, b) => a.z - b.z); const moved = []; const queue = [];
    for (const it of out) {
      const x0 = it.x; const y0 = it.y; const deep = 6 + ((it.id * 37) % 34); this.lift(it); this.wake(it, queue); it.z = ++this.topZ;
      for (let i = 0; i < 160 && over(it, deep); i++) { it.y = Math.min(it.y + 5, floorAt(it.x, it.id)); it.x += Math.sign(CX - it.x) * Math.min(3, Math.abs(CX - it.x)); }
      this.place(it); moved.push({ it, x0, y0 });
    }
    return [...moved, ...this.settle([...queue, ...out.filter((it) => !it.queued)])];
  }

  wake(it, queue) { for (const id of this.near(it.x - 40, it.y - 40, it.x + 40, it.y + 40)) { const o = this.items[id]; if (!o.queued && this.rests(o, it)) { o.queued = true; queue.push(o); } } }

  settle(queue) {
    const moved = [];
    for (let guard = 0; queue.length && guard < 3000; guard++) {
      let k = 0; for (let i = 1; i < queue.length; i++) if (queue[i].z < queue[k].z) k = i;
      const it = queue.splice(k, 1)[0]; it.queued = false;
      if (it.gone || this.held(it)) continue;
      const x0 = it.x; const y0 = it.y; this.lift(it); this.wake(it, queue);
      it.z = ++this.topZ;
      do { it.y += 6; it.x += Math.sign(CX - it.x) * Math.min(3, Math.abs(CX - it.x)); } while (!this.held(it));
      it.y = Math.min(it.y, floorAt(it.x, it.id)); this.place(it); moved.push({ it, x0, y0 });
    }
    for (const it of queue) it.queued = false;
    return moved;
  }

  // Puts a thing back on the pile at a point; it falls to whatever is below.
  drop(id, x, y) {
    const it = this.items[id]; it.x = Math.max(60, Math.min(800, x)); it.y = Math.max(230, Math.min(floorAt(it.x, id), y)); it.z = ++this.topZ; it.gone = false; this.left++; this.version++;
    while (!this.held(it)) it.y += 6;
    it.y = Math.min(it.y, floorAt(it.x, id)); this.place(it); return it;
  }

  // Saving: which things are gone (a bit each) and where the tumbled ones ended up.
  toJSON() {
    const bits = new Uint8Array(Math.ceil(this.items.length / 8)); const moved = [];
    for (const it of this.items) {
      if (it.gone) { bits[it.id >> 3] |= 1 << (it.id & 7); continue; }
      const s = this.start[it.id]; if (it.z !== s[2]) moved.push([it.id, Math.round(it.x), Math.round(it.y), it.z]);
    }
    moved.sort((a, b) => a[3] - b[3]); let bin = ''; for (const b of bits) bin += String.fromCharCode(b);
    return { gone: btoa(bin), moved: moved.map((m) => m.slice(0, 3)) };
  }

  load(data) {
    const bin = atob(data.gone); if (bin.length !== Math.ceil(this.items.length / 8)) throw new Error('bad pile');
    for (const it of this.items) if (bin.charCodeAt(it.id >> 3) & (1 << (it.id & 7))) { this.lift(it); it.gone = true; this.left--; this.version++; }
    for (const [id, x, y] of data.moved || []) { const it = this.items[id]; if (!it || it.gone || !Number.isFinite(x + y)) continue; this.lift(it); it.x = x; it.y = y; it.z = ++this.topZ; this.place(it); }
    this.slump(TOTAL); this.settle(this.items.filter((it) => !it.gone && !this.held(it))); // nights saved when the pile kept its size
  }
}
