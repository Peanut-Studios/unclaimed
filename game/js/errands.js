// Notes from the town: somebody is short of one kind of thing. Two hang on the wall, the player picks one. Pure rules, no DOM.
// A note says what to sweep next and pays for it with a boost.
import { KINDS, UPGRADES } from './data.js';

export const ERRANDS = {
  after: 2, // people who came before the first notes
  armfuls: 2, // about how many full armfuls a note asks for
  least: 8, // things of a kind that must be left for a note to ask for it
  tags: 16, // tagged things that the big lights last for. Never seconds: nobody should lose a reward by reading
  boost: 8, // armfuls that spare hands last
  pay: 2, // times that a paid note pays its things again
};

// What a note gives when it is done.
export const GIFTS = {
  pay: { name: 'Triple pay', line: 'every one of them pays three times' },
  lights: { name: 'Big lights', line: `the room goes dark and every tag of these years shines, until ${ERRANDS.tags} are out` },
  strong: { name: 'Spare hands', line: `your next ${ERRANDS.boost} armfuls take every kind of thing and hold twice as much` },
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
  constructor(game) { this.game = game; this.notes = []; this.on = -1; this.lights = 0; this.strong = 0; this.done = 0; }

  get active() { return this.notes[this.on] || null; }
  left(kind) { return this.game.shelfTotal[kind] - this.game.shelves[kind]; }

  // Hangs up two notes when the wall is empty: two kinds of which plenty lie on top, two different gifts.
  // Once everybody is home nobody asks any more: the floor is all that is left.
  offer() {
    const g = this.game; if (g.everybody || g.ended) { if (this.notes.length) g.emit('notes', { gone: true }); this.notes = []; this.on = -1; this.lights = 0; this.strong = 0; return; } if (this.notes.length || g.peopleDone < ERRANDS.after) return;
    const open = KINDS.map(() => 0); for (const it of g.heap.items) if (it.kind >= 0 && !it.gone && g.heap.exposed(it)) open[it.kind]++;
    const plenty = KINDS.map((_, k) => k).filter((k) => k !== this.lastKind && open[k] > 0 && this.left(k) >= ERRANDS.least).sort((a, b) => open[b] - open[a]).slice(0, 5); if (plenty.length < 2) return;
    const lit = g.heap.items.some((it) => it.tagged >= 0 && !it.gone && g.lit(it)); const poor = UPGRADES.some((u) => g.up[u.id] < u.max); const gifts = g.rng.pickDistinct(Object.keys(GIFTS).filter((k) => (k !== 'lights' || lit) && (k !== 'pay' || poor)), 2); if (gifts.length < 2) return;
    this.notes = g.rng.pickDistinct(plenty, 2).map((kind, i) => ({ kind, ask: g.rng.int(0, ASKS[kind].length - 1), need: Math.min(this.left(kind), g.val('hands') * ERRANDS.armfuls), gift: gifts[i], got: 0, pay: 0 })); this.on = -1; g.emit('notes');
  }

  // Takes a note, or changes over to the other one. Each keeps its own count.
  accept(i) { if (this.on === i || !this.notes[i]) return false; this.on = i; this.game.emit('noteTaken', { i }); return true; }

  // Called when things reach the shelves, by hand or by tube. A note is also done when nothing of its kind is left, so it can never get stuck.
  shelved(ids, pay) {
    const n = this.active; if (!n) return; const mine = ids.filter((id) => this.game.item(id).kind === n.kind).length;
    if (mine) { n.got = Math.min(n.need, n.got + mine); n.pay += pay * (mine / ids.length); this.game.emit('noteMore', { n: mine }); }
    if (n.got < n.need && this.left(n.kind) > 0) return;
    let coins = 0; if (n.gift === 'pay') { coins = Math.round(n.pay * ERRANDS.pay); this.game.pay(coins); } if (n.gift === 'lights') this.lights = ERRANDS.tags; if (n.gift === 'strong') this.strong = ERRANDS.boost;
    this.done++; this.lastKind = n.kind; this.notes = []; this.on = -1; this.game.emit('noteDone', { note: n, coins });
  }

  // An armful has been put away.
  armful() { if (this.strong > 0 && !--this.strong) this.game.emit('boostOver', { gift: 'strong' }); }

  // A tagged thing has come out of the pile. The big lights also go off when nothing is left for them to show.
  tagOut() { if (this.lights > 0 && (!--this.lights || !this.game.heap.items.some((it) => it.tagged >= 0 && !it.gone && this.game.lit(it)))) { this.lights = 0; this.game.emit('boostOver', { gift: 'lights' }); } }

  toJSON() { return { notes: this.notes.map((n) => ({ ...n, pay: Math.round(n.pay) })), on: this.on, lights: this.lights, strong: this.strong, done: this.done }; }
  load(d) {
    if (!d || typeof d !== 'object') return; const num = (x, max) => Math.max(0, Math.min(max, Math.floor(Number(x)) || 0));
    this.done = num(d.done, 1e6); this.lights = num(d.lights, ERRANDS.tags); this.strong = num(d.strong, ERRANDS.boost);
    const notes = (Array.isArray(d.notes) ? d.notes : []).filter((n) => n && KINDS[n.kind] && GIFTS[n.gift] && n.need > 0 && this.left(n.kind) > 0).map((n) => ({ kind: n.kind, gift: n.gift, need: num(n.need, 1e4), ask: num(n.ask, ASKS[n.kind].length - 1), got: num(n.got, n.need - 1), pay: num(n.pay, 1e12) }));
    if (notes.length === 2) { this.notes = notes; this.on = d.on === 0 || d.on === 1 ? d.on : -1; }
  }
}
