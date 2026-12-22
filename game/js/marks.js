// Decides which marks each tagged thing shows, so that every decade can be solved by reasoning alone.
// Marks: c colour, m sign, i initials, s station, t trade (only in the text, when the writer flagged it).
// Nobody shares all their marks with anybody else, but every single mark can be shared, so one mark is never proof.
import { DECADES, OWNERS, PASSENGER, PASSENGER_ID, BOX } from './data.js';
import { makeRng } from './rng.js';

export const FIELD = { c: 'color', m: 'sign', i: 'initials', s: 'station', t: 'trade' };
const TYPES = ['c', 'm', 'i', 's', 't'];

// A cluster of things believed to share an owner: what is known about that owner so far.
const know = (thing) => Object.fromEntries(thing.marks.map((m) => [m, OWNERS[thing.owner][FIELD[m]]]));
export function relation(a, b) { // -1 contradiction, else the number of marks in common
  let n = 0;
  for (const m of TYPES) if (a[m] && b[m]) { if (a[m] !== b[m]) return -1; n++; }
  return n;
}

// Solves a decade the way a careful player does: join two groups only when each is the other's only possible partner.
// Returns true when that alone sorts everything into the right boxes of four.
export function solvable(things) {
  let groups = things.map((t) => ({ k: know(t), of: [t] }));
  for (let moved = true; moved;) {
    moved = false;
    const options = (g) => groups.filter((h) => h !== g && g.of.length + h.of.length <= BOX && relation(g.k, h.k) > 0);
    for (const g of groups) {
      if (g.of.length === BOX) continue;
      const opts = options(g);
      // Certain when there is one candidate, or when all the candidates are the last pieces of one box.
      const sure = opts.length === 1 ? opts[0] : (opts.reduce((n, h) => n + h.of.length, g.of.length) === BOX ? opts[0] : null);
      if (!sure) continue;
      if (sure.of[0].owner !== g.of[0].owner) return false;
      g.k = { ...g.k, ...sure.k }; g.of.push(...sure.of); groups = groups.filter((h) => h !== sure); moved = true; break;
    }
  }
  return groups.every((g) => g.of.length === BOX);
}

// Every way to sort these things into boxes of four, where a box may hold no contradiction and must hang together by shared marks.
// Stops at the second way: a decade is fair only when there is exactly one.
export function sortings(things, max = 2) {
  const n = things.length; const k = things.map(know); const rel = k.map((a) => k.map((b) => relation(a, b))); const has = things.map(() => []);
  const linked = (q) => { const got = [q[0]]; for (let i = 0; i < got.length; i++) for (const x of q) if (!got.includes(x) && rel[got[i]][x] > 0) got.push(x); return got.length === BOX; };
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { if (rel[a][b] < 0) continue; for (let c = b + 1; c < n; c++) { if (rel[a][c] < 0 || rel[b][c] < 0) continue; for (let d = c + 1; d < n; d++) { if (rel[a][d] < 0 || rel[b][d] < 0 || rel[c][d] < 0) continue; const q = [a, b, c, d]; if (linked(q)) for (const x of q) has[x].push(q); } } }
  const used = new Array(n).fill(false); const pick = []; const found = []; let steps = 0;
  const go = () => {
    if (found.length >= max || steps++ > 20000) return; let best = -1; let opts = null;
    for (let x = 0; x < n; x++) { if (used[x]) continue; const o = has[x].filter((q) => !q.some((y) => used[y])); if (!opts || o.length < opts.length) { best = x; opts = o; if (o.length < 2) break; } }
    if (best < 0) { found.push(pick.map((q) => q.map((x) => things[x]))); return; }
    for (const q of opts) { for (const x of q) used[x] = true; pick.push(q); go(); pick.pop(); for (const x of q) used[x] = false; }
  };
  go(); return steps > 20000 ? null : found;
}
const fair = (things) => { if (!solvable(things)) return false; const s = sortings(things); return !!s && s.length === 1; };

export const FAIR = [0, 51, 21, 602, 381, 41, 79, 558, 97, 757, 151, 479];
function assign(decade) {
  const owners = OWNERS.filter((o) => o.decade === decade);
  const base = owners.flatMap((o) => o.things.map(([key, name, text, t], n) => ({ key, name, text, trade: !!t, owner: o.id, n, decade })));
  // The first fair attempt for each decade is remembered, so the page starts at once. A stale number only costs time.
  for (let n = -1; n < 60000; n++) {
    const tries = n < 0 ? FAIR[decade] : n;
    const rng = makeRng(1 + tries + decade * 100000);
    const easy = decade === 0 ? 1 : 0;
    // Later attempts show a little more, so a stubborn decade still gets an answer.
    const extra = Math.min(0.9, tries / 4000);
    for (const o of owners) {
      const used = { c: 0, m: 0, i: 0, s: 0 };
      for (const t of base.filter((x) => x.owner === o.id)) {
        const want = 2 + easy - (t.trade && !easy && decade > 2 && rng.next() > extra ? 1 : 0) + (rng.next() < extra * 0.5 ? 1 : 0);
        const pool = ['c', 'm', 'i', 's'].filter((m) => used[m] < (easy ? 4 : 2));
        t.marks = rng.pickDistinct(pool.length >= want ? pool : ['c', 'm', 'i', 's'], want);
        t.marks.forEach((m) => { used[m]++; });
        if (t.trade) t.marks.push('t');
      }
    }
    if (fair(base)) return base.map((t) => ({ ...t, tries }));
  }
  throw new Error(`no fair set of marks for the ${DECADES[decade].name}`);
}

const rng = makeRng(1911);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// All tagged things, in owner order, then the Passenger's twelve (one per decade).
export const THINGS = DECADES.flatMap((d, i) => assign(i));
THINGS.forEach((t) => { t.date = `${rng.int(1, 28)} ${rng.pick(MONTHS)} ${DECADES[t.decade].year + rng.int(0, t.decade ? 9 : 5)}`; });
PASSENGER.things.forEach(([key, name, text], n) => THINGS.push({ key, name, text, owner: PASSENGER_ID, n, decade: n, marks: ['m'], date: null }));
THINGS.forEach((t, id) => { t.id = id; });

export const ownerOf = (thing) => (thing.owner === PASSENGER_ID ? { ...PASSENGER, id: PASSENGER_ID, sign: 'lantern' } : OWNERS[thing.owner]);
// What a thing shows: { c, m, i, s } with real values. The trade is left out on purpose: it is only in the text.
export function shown(thing) {
  const o = ownerOf(thing); const out = {};
  for (const m of thing.marks) if (m !== 't') out[m] = o[FIELD[m]];
  return out;
}
export const lookOf = (thing) => { const s = shown(thing); return { key: thing.key, color: s.c || null, sign: s.m || null, tag: true, plain: thing.id }; };
