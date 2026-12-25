// Notes from the town: somebody is short of one kind of thing. Two hang on the wall, the player picks one. Pure rules, no DOM.
// Only what the player's own hands shelve counts, so a note says what to sweep next and pays for it with a boost.
import { KINDS } from './data.js';

export const ERRANDS = {
  after: 2, // people who came before the first notes
  armfuls: 2, // about how many full armfuls a note asks for
  least: 8, // things of a kind that must be left for a note to ask for it
  lights: 25, // seconds the big lights stay on
  strong: 6, // armfuls that hold twice as much
};

// What a note gives when it is done.
export const GIFTS = {
  pay: { name: 'Double pay', line: 'every one of them pays again' },
  lights: { name: 'Big lights', line: `every buried tag of these years glows for ${ERRANDS.lights} s` },
  strong: { name: 'Spare hands', line: `your next ${ERRANDS.strong} armfuls hold twice as much` },
};

// Who asks, by kind (the order of KINDS), and what they say.
export const ASKS = [
  [['The bowls club', 'It rains every Saturday.'], ['Brindle Moor school', 'They walk there in a line.']],
  [['The bin men', 'Odd ones will do.'], ['The snowman contest', 'One each, any size.']],
  [['The school play', 'It\'s got nine detectives in it.'], ['The scarecrow man', 'His have blown off again.']],
  [['The tap class', 'They don\'t have to match.'], ['The night shelter', 'Any size. Dry, if you can.']],
  [['The hospital trolley', 'Nothing sad, says Sister.'], ['The lighthouse', 'It\'s a long winter.']],
  [['The amateur players', 'Act two is on a platform.'], ['Mrs. Pell\'s lodgers', 'Two are moving out.']],
  [['The football end', 'Any colours. They\'re desperate.'], ['The choir', 'They sing outdoors on Sunday.']],
  [['The eye clinic', 'They post them abroad.'], ['The bingo hall', 'Half of them can\'t see the board.']],
  [['The locksmith', 'He melts them down.'], ['The wind chime lady', 'You know the one.']],
  [['The food bank', 'With handles, please.'], ['The allotments', 'It\'s been a good year for marrows.']],
  [['The children\'s ward', 'They\'ve only got the one bear.'], ['The nursery', 'Somebody bit the last lot.']],
  [['The repair cafe', 'They like a challenge.'], ['The science club', 'They\'ll take them to bits.']],
];

export class Errands {
  constructor(game) { this.game = game; this.notes = []; this.on = -1; this.got = 0; this.pay = 0; this.lights = 0; this.strong = 0; this.done = 0; }

  get active() { return this.notes[this.on] || null; }
  left(kind) { return this.game.shelfTotal[kind] - this.game.shelves[kind]; }

  // Hangs up two notes when the wall is empty: two different kinds that lie on top, two different gifts.
  offer() {
    const g = this.game; if (this.notes.length || g.peopleDone < ERRANDS.after || g.ended) return;
    const open = KINDS.map(() => 0); for (const it of g.heap.items) if (it.kind >= 0 && !it.gone && g.heap.exposed(it)) open[it.kind]++;
    const kinds = g.rng.pickDistinct(KINDS.map((_, k) => k).filter((k) => k !== this.lastKind && open[k] > 0 && this.left(k) >= ERRANDS.least), 2); if (kinds.length < 2) return;
    const lit = g.heap.items.some((it) => it.tagged >= 0 && !it.gone && g.lit(it)); const gifts = g.rng.pickDistinct(Object.keys(GIFTS).filter((k) => k !== 'lights' || lit), 2);
    this.notes = kinds.map((kind, i) => ({ kind, ask: g.rng.int(0, ASKS[kind].length - 1), need: Math.min(this.left(kind), g.val('hands') * ERRANDS.armfuls), gift: gifts[i] })); this.on = -1; g.emit('notes');
  }

  accept(i) { if (this.on >= 0 || !this.notes[i]) return false; this.on = i; this.got = 0; this.pay = 0; this.game.emit('noteTaken', { i }); return true; }

  // Called when things reach the shelves. A note is also done when nothing of its kind is left, so it can never get stuck.
  shelved(ids, pay, how) {
    const n = this.active; if (!n) return; const mine = how === 'hand' ? ids.filter((id) => this.game.item(id).kind === n.kind).length : 0;
    if (mine) { this.got = Math.min(n.need, this.got + mine); this.pay += pay * (mine / ids.length); this.game.emit('noteMore', { got: this.got, need: n.need }); }
    if (this.got < n.need && this.left(n.kind) > 0) return;
    let coins = 0; if (n.gift === 'pay') { coins = Math.round(this.pay); this.game.pay(coins); } if (n.gift === 'lights') this.lights = ERRANDS.lights; if (n.gift === 'strong') this.strong = ERRANDS.strong;
    this.done++; this.lastKind = n.kind; this.notes = []; this.on = -1; this.game.emit('noteDone', { note: n, coins });
  }

  tick(dt) { if (this.lights > 0) { this.lights = Math.max(0, this.lights - dt); if (!this.lights) this.game.emit('lightsOut'); } }

  toJSON() { return { notes: this.notes, on: this.on, got: this.got, pay: Math.round(this.pay), lights: Math.round(this.lights), strong: this.strong, done: this.done }; }
  load(d) {
    if (!d || typeof d !== 'object') return; const num = (x, max) => Math.max(0, Math.min(max, Math.floor(Number(x)) || 0));
    const notes = (Array.isArray(d.notes) ? d.notes : []).filter((n) => n && KINDS[n.kind] && GIFTS[n.gift] && n.need > 0).map((n) => ({ kind: n.kind, gift: n.gift, need: num(n.need, 1e4), ask: num(n.ask, ASKS[n.kind].length - 1) }));
    this.done = num(d.done, 1e6); this.lights = num(d.lights, ERRANDS.lights); this.strong = num(d.strong, ERRANDS.strong); if (notes.length !== 2) return; this.notes = notes; this.on = d.on === 0 || d.on === 1 ? d.on : -1; const n = this.active; if (n && this.left(n.kind) > 0) { this.got = num(d.got, n.need - 1); this.pay = num(d.pay, 1e12); } else if (n) { this.notes = []; this.on = -1; }
  }
}
