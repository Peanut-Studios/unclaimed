// Decides which marks each tagged thing shows. Marks: c colour, m sign, i initials, s station.
// The promise to the player: two tags may agree by accident, but when three or four of the same ten years agree, they are
// one person's, always. The words on a card are only flavour and never needed. The playtest proves both.
import { DECADES, OWNERS, PASSENGER, PASSENGER_ID } from './data.js';
import { makeRng } from './rng.js';

export const MARKS = ['c', 'm', 'i', 's'];
export const FIELD = { c: 'color', m: 'sign', i: 'initials', s: 'station' };

// One digit per thing, in owner order: 1 colour + 2 sign + 4 initials + 8 station. Made by tools/deal.mjs.
const DEAL = [
  'bdd7b5bdb7ebeddced9eede5bd7776db7adebbde', // 2020s: 10 pairs agree by accident
  'bdb7a7bcd5d3dd7e5eb937d63b96ed79e75765d3', // 2010s: 27 pairs agree by accident
  'a5d57539e5d9b73eb73cedd57b5d7eddd9bb763e', // 2000s: 21 pairs agree by accident
  'e5db7de3759b37b9a673bdb37bddbb333b797e95', // 1990s: 22 pairs agree by accident
  'bbb665b7b555bb9675ceed7be7575b93ceb7e7cb', // 1980s: 17 pairs agree by accident
  'b93c9dc5c7bdebac37bd6757d6a3c7bdeb7dbbbb', // 1970s: 28 pairs agree by accident
  'dc9ddd5beb7bae569de5edd756dd97cdbe59a3bd', // 1960s: 26 pairs agree by accident
  '3b7de6ee7ec6c5e635ddb7b7d77ab5393779b7ea', // 1950s: 23 pairs agree by accident
  'abb79a63dddebebb5dded95d9c5676daebdab7d5', // 1940s: 31 pairs agree by accident
  'd5bc5b9a765da7b97637bbe7ee59b77d5679b7e7', // 1930s: 30 pairs agree by accident
  'db5d59757d77db75be3de7966b35577e6d5763d7', // 1920s: 18 pairs agree by accident
  'bbe75677abc3ba3bbcd57ddcea57dbabbe6e69e7', // 1910s: 32 pairs agree by accident
];

// The number of marks two sets { c, m, i, s } have in common, or -1 when they contradict each other.
export function relation(a, b) {
  let n = 0;
  for (const m of MARKS) if (a[m] && b[m]) { if (a[m] !== b[m]) return -1; n++; }
  return n;
}

function assign(decade) {
  const things = OWNERS.filter((o) => o.decade === decade).flatMap((o) => o.things.map(([key, name, text], n) => ({ key, name, text, owner: o.id, n, decade })));
  return things.map((t, i) => { const b = parseInt(DEAL[decade][i], 16); return { ...t, marks: MARKS.filter((_, k) => (b >> k) & 1) }; });
}

const rng = makeRng(1911);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// All tagged things, in owner order, then the Passenger's twelve (one per decade).
export const THINGS = DECADES.flatMap((d, i) => assign(i));
// Nothing is handed in before the line opened (1911), or before a year that its owner's story or things speak of.
function since(o) { const { year } = DECADES[o.decade]; const told = [...`${o.story} ${o.things.map((t) => t[2]).join(' ')}`.matchAll(/\b(?:19|20)\d\d\b/g)].map((m) => Number(m[0]) - year).filter((n) => n >= 0 && n <= 9); return Math.min(9, Math.max(year === 1910 ? 1 : 0, ...told.map((n) => n + 1))); }
THINGS.forEach((t) => { const from = since(OWNERS[t.owner]); t.date = `${rng.int(1, 28)} ${rng.pick(MONTHS)} ${DECADES[t.decade].year + from + (rng.int(0, t.decade ? 9 : 5) % ((t.decade ? 10 : 6) - from))}`; });
PASSENGER.things.forEach(([key, name, text], n) => THINGS.push({ key, name, text, owner: PASSENGER_ID, n, decade: n, marks: ['m'], date: null }));
THINGS.forEach((t, id) => { t.id = id; });

export const ownerOf = (thing) => (thing.owner === PASSENGER_ID ? { ...PASSENGER, id: PASSENGER_ID, sign: 'lantern' } : OWNERS[thing.owner]);
// What a thing shows: { c, m, i, s } with real values.
export function shown(thing) {
  const o = ownerOf(thing); const out = {};
  for (const m of thing.marks) out[m] = o[FIELD[m]];
  return out;
}
export const lookOf = (thing) => { const s = shown(thing); return { key: thing.key, color: s.c || null, sign: s.m || null, tag: true, plain: thing.id }; };
