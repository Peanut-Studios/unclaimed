// Deals the marks: which two or three marks each tagged thing shows. Run it after changing an owner's colour, sign, name
// or station, and paste what it prints into DEAL in marks.js. The playtest proves the result.
// Usage: node tools/deal.mjs
import { OWNERS, DECADES } from '../game/js/data.js';
import { FIELD, MARKS } from '../game/js/marks.js';
import { makeRng } from '../game/js/rng.js';

const bits = (b) => MARKS.filter((_, k) => (b >> k) & 1).length;
const sets = (n) => [...Array(16).keys()].filter((b) => bits(b) === n);

DECADES.forEach((decade, d) => {
  const people = OWNERS.filter((o) => o.decade === d); const same = people.map((a) => people.map((b) => MARKS.reduce((s, m, k) => s | (a[FIELD[m]] === b[FIELD[m]] ? 1 << k : 0), 0)));
  const n = people.length * 4; const who = (i) => i >> 2; const wide = d === 0 ? 34 : 24; // how many things show three marks; the first ten years are the lesson
  for (let seed = 1; ; seed++) {
    const rng = makeRng(seed * 100 + d); const big = new Set(rng.pickDistinct([...Array(n).keys()], wide)); const pick = (i) => rng.pick(sets(big.has(i) ? 3 : 2)); const show = [...Array(n).keys()].map(pick);
    const agree = (a, b) => ((show[a] & show[b]) & ~same[who(a)][who(b)]) === 0;
    // Threes that agree by accident, and people whose own four things do not hang together.
    const cost = () => {
      let bad = 0; const next = show.map((_, a) => show.map((__, b) => b).filter((b) => b > a && agree(a, b)));
      for (let a = 0; a < n; a++) for (const b of next[a]) for (const c of next[b]) if (agree(a, c) && !(who(a) === who(b) && who(b) === who(c))) bad++;
      for (let w = 0; w < n; w += 4) { const got = [w]; for (const x of got) for (let y = w; y < w + 4; y++) if (!got.includes(y) && (show[x] & show[y])) got.push(y); bad += (4 - got.length) * 5; }
      return bad;
    };
    let now = cost(); let heat = 2; for (let step = 0; now && step < 4000; step++) { heat *= 0.998; const i = rng.int(0, n - 1); const old = show[i]; show[i] = pick(i); const c = cost(); if (c <= now || rng.next() < Math.exp((now - c) / heat)) now = c; else show[i] = old; }
    if (now) continue;
    let pairs = 0; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (who(a) !== who(b) && agree(a, b)) pairs++;
    if (d && (pairs < 14 || pairs > 34) && seed < 60) continue; // some pairs should mislead, but not the whole desk
    console.log(`  '${show.map((b) => b.toString(16)).join('')}', // ${decade.name}: ${pairs} pairs agree by accident`); break;
  }
});
