// The page around the pile: top bar, desk and boxes, stores, the book, cards and notes. Reads the game, never changes it.
import { BOX, KINDS, UPGRADES, OWNERS, DECADES, PASSENGER, PASSENGER_ID, SIGN_NAMES, RULES, TOTAL } from './data.js';
import { ASKS, GIFTS } from './errands.js';
import { THINGS, shown, lookOf, ownerOf } from './marks.js';
import { COLORS } from './things.js';
import { makeSprite, drawSign, drawPortrait, canvas } from './art.js';
import { SHELF } from './scene.js';

export const $ = (id) => document.getElementById(id);
export const fmt = (n) => { n = Math.floor(n); return n < 100000 ? n.toLocaleString('en-US') : n < 1e6 ? `${(n / 1000).toFixed(0)}K` : `${(n / 1e6).toFixed(2)}M`; };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const PILES = [['y', 'Years'], ['c', 'Colour'], ['m', 'Sign'], ['i', 'Initials'], ['s', 'Station']];
const QUESTION = { d: 'ten years', c: 'colours', m: 'signs', i: 'initials', s: 'stations' };

const HINT_TIME = 30; // seconds of play
const HINTS = ['Hold the mouse on any plain thing and sweep over more of <b>the same kind</b>. Let go to shelve them.', 'A <b>paper tag</b> means it belonged to somebody. Click a tagged thing to put it on the desk.', '<b>Read the cards.</b> The words tell you where to look, the marks on the tag prove it. Drag what goes together into a box.', 'Everybody left <b>four things</b> in the same ten years. If nothing on their tags disagrees, <b>they are one person\'s</b>.'];

export class UI {
  constructor(game) { this.game = game; this.tab = 'desk'; this.sel = null; this.icons = new Map(); this.year = 0; this.face = null; this.shownLeft = -1; this.res = 1.6; this.pileBy = 'y'; this.shut = new Set(); this.order = []; this.steady = false; }

  // A thing's picture as its own small canvas. Drawn once, then copied.
  icon(look, size) {
    const px = Math.round((size / 116) * this.res * 100) / 100; const key = `${look.key}|${look.color}|${look.sign}|${look.color ? 0 : look.plain % 4}|${px}`;
    let s = this.icons.get(key); if (!s) { s = makeSprite({ ...look, tag: false }, px, 2.2); this.icons.set(key, s); }
    const c = canvas(116 * px, 116 * px); c.getContext('2d').drawImage(s, -6 * px, -6 * px); return c;
  }
  signIcon(sign) { const c = canvas(40, 40); drawSign(c.getContext('2d'), sign, 20, 20, 36); return c; }
  portrait(p, scale) { const c = canvas(200 * scale, 220 * scale); const g = c.getContext('2d'); g.scale(scale, scale); drawPortrait(g, p.face, p.color, p.sign); return c; }

  all() { this.notes(); this.top(); this.shelves(); this.deskTab(); this.stores(true); this.showTab(this.tab); this.hint(); this.dog(); this.pipe(); }

  // ---------------------------------------------------------------- top bar
  top() {
    const g = this.game; const left = g.left;
    if (left !== this.shownLeft) {
      const s = String(left).padStart(4, '0'); const box = $('count').firstElementChild; const old = String(Math.max(0, this.shownLeft)).padStart(4, '0');
      if (!box.children.length) for (let i = 0; i < 4; i++) box.append(el('b')); [...box.children].forEach((b, i) => { if (b.textContent !== s[i]) { b.textContent = s[i]; if (old[i] !== s[i] && this.shownLeft >= 0) { b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip'); } } }); this.shownLeft = left;
    }
    this.text($('coins'), fmt(g.coins)); this.text($('people'), `${g.peopleDone}<small> of ${OWNERS.length} people</small>`); const at = 22 * 60 + Math.floor((1 - left / TOTAL) * 471); this.text($('clock'), g.ended ? '6:00 am' : `${((Math.floor(at / 60) + 11) % 12) + 1}:${String(at % 60).padStart(2, '0')} ${at >= 1440 ? 'am' : 'pm'}`); const n = UPGRADES.filter((u) => g.canBuy(u.id)).length; this.text($('canbuy'), n || '');
  }
  text(e, html) { if (e._t !== html) { e._t = html; e.innerHTML = html; } }

  shelves() {
    const root = $('shelves'); if (!root.children.length) KINDS.forEach((k, i) => { const r = SHELF(i); const b = el('button', '', '<span></span>'); b.dataset.shelf = i; b.setAttribute('aria-label', `${k.name} shelf`); b.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`; root.append(b); });
    const g = this.game; root.classList.toggle('tube', g.up.tube > 0);
    KINDS.forEach((k, i) => { const b = root.children[i]; const l = g.shelfLevel(i); const next = RULES.shelfMarks.find((m) => g.shelves[i] < m) || g.shelfTotal[i]; this.text(b.firstElementChild, `${k.name}<b>${g.shelves[i]}</b>`); b.dataset.tip = `<b>${k.name}</b>: ${g.shelves[i]} of ${g.shelfTotal[i]}.<br>${l ? `Pays ${Math.round(l * RULES.shelfBonus * 100)}% more. ` : ''}${g.shelves[i] < g.shelfTotal[i] ? `20% more at ${next}.` : 'The shelf is full.'}${!g.up.tube ? '' : g.tubeKind !== i ? '<br>Click to point the tube here.' : g.tubeDry ? '<br>The tube waits: only tagged things lie on top.' : '<br>The tube takes these first.'}`; }); this.fresher();
  }
  // Keeps a shelf's note right while the pointer rests on it.
  fresher() { const b = document.querySelector('#shelves button:hover'); if (b && this.cardId !== null && $('card').classList.contains('tip')) { this.cardId = b.dataset.tip; $('card').innerHTML = b.dataset.tip; } }
  bump(k) { const b = $('shelves').children[k]; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  hot(k) { if (this.hotK === k) return; const c = $('shelves').children; if (this.hotK >= 0 && c[this.hotK]) c[this.hotK].classList.remove('hot'); this.hotK = k; if (k >= 0) c[k].classList.add('hot'); }
  pipe() { const g = this.game; $('pipe').hidden = !g.up.tube; if (g.up.tube) { const r = SHELF(Math.max(0, g.tubeKind)); $('pipe').firstElementChild.style.transform = `translateX(${r.x + r.w / 2 - 18}px)`; $('pipe').classList.toggle('dry', !!g.tubeDry); } }

  // ---------------------------------------------------------------- desk and boxes
  thingEl(id, size, caption) {
    const t = this.game.thing(id); const d = el('div', 'thing'); d.dataset.thing = id; d.tabIndex = 0; d.setAttribute('role', 'button'); d.setAttribute('aria-label', t.name); if (this.sel === id) d.classList.add('sel'); if (this.oddOne === id) d.classList.add('odd'); if (this.fresh === id) { d.classList.add('new'); this.fresh = null; } d.append(this.icon(lookOf(t), size));
    if (caption && this.game.up.label) { const s = shown(t); const words = [s.i, s.s].filter(Boolean); if (words.length) d.append(el('small', '', words.map((w) => { const [text, fit] = this.narrow(w); return `<i style="transform:scaleX(${fit})">${esc(text)}</i>`; }).join(''))); } return d;
  }

  // The label gun's words have to fit a small slot in full: 'Three We...' would tell nobody anything.
  narrow(word) {
    this.fits ||= new Map(); if (this.fits.has(word)) return this.fits.get(word); const text = word.replace(/ Street$/, ' St').replace(/ Road$/, ' Rd').replace(/^Little /, 'Lt ').replace(/^Great /, 'Gt ');
    this.pen ||= canvas(1, 1).getContext('2d'); this.pen.font = '700 10.500px Cabin'; const fit = [text, Math.min(1, 47 / this.pen.measureText(text).width).toFixed(3)]; if (document.fonts.status === 'loaded') this.fits.set(word, fit); return fit;
  }

  // Which boxes are shown: those with something in them and one or two empty ones, so that spare boxes leave the desk its room.
  // While the pointer is over the panel none folds away.
  openBoxes() {
    const { boxes } = this.game; const used = boxes.filter((b) => b.things.length).length; let empty = Math.max(4 - used, used % 2 ? 1 : 2); const stay = (this.steady && this.boxesOpen) || new Set();
    const show = new Set(); boxes.forEach((b, i) => { if (b.things.length) show.add(i); else if (stay.has(i)) { show.add(i); empty--; } }); boxes.forEach((b, i) => { if (!show.has(i) && empty > 0) { show.add(i); empty--; } }); this.boxesOpen = show; return show;
  }

  deskTab() {
    const g = this.game; const boxes = $('boxes'); const open = this.openBoxes(); boxes.classList.toggle('many', open.size > 4);
    boxes.replaceChildren(...g.boxes.map((b, i) => {
      if (!open.has(i)) return null; const wrong = b.things.length > 1 && !!g.clash(b.things); const e = el('div', `box${b.things.length === BOX ? ' ready' : ''}${wrong ? ' wrong' : ''}`); e.dataset.box = i; const slots = el('div', 'slots'); for (let n = 0; n < BOX; n++) { const s = el('div', 'slot'); if (b.things[n] !== undefined) { const t = this.thingEl(b.things[n], 44, false); s.append(t); } slots.append(s); }
      if (b.things.length) { const full = b.things.length === BOX; const two = el('div', 'do'); const add = (act, cls, text) => { const t = el('button', cls, text); t.dataset.act = act; t.dataset.i = i; two.append(t); }; if (full) add('tie', 'tie', wrong ? 'Tie' : 'Tie it up'); if (!full || wrong) add('tipOut', 'tip-out', 'Empty'); slots.append(two); } e.append(slots, this.labelEl(b.things)); return e;
    }).filter(Boolean));
    const long = $('long'); long.hidden = !g.longSeen && !g.ended; if (g.ended) { const b = el('button', '', 'Who was at the window?'); b.dataset.act = 'again'; b.style.cssText = 'width:100%;margin:2px 0'; long.replaceChildren(b); } else if (g.longSeen) { const s = el('div', 'slots'); for (let n = 0; n < PASSENGER.things.length; n++) { const q = el('div', 'slot'); if (g.long[n] !== undefined) q.append(this.thingEl(g.long[n], 34, false)); s.append(q); } const p = el('p', g.long.length > 2 && g.long.length < 12 ? 'known' : '', g.longReady ? '' : g.long.length >= 12 ? 'All twelve. He will come when the floor is clear.' : 'Things with a lantern. No name, no date. Keep them here.'); long.replaceChildren(p, s); if (g.longReady) { const b = el('button', '', 'Open the window'); b.dataset.act = 'finish'; b.style.cssText = 'width:100%;margin-bottom:5px'; long.prepend(b); } }
    this.piles();
  }

  // The desk never fills. It is laid out by ten years, newest first, and inside those in little piles by the chosen mark.
  // While the pointer is over the panel a thing that leaves keeps its place empty, so nothing slides under the hand.
  piles() {
    const g = this.game; this.text($('deskHead'), `The desk<span>${g.desk.length ? `${g.desk.length} tagged thing${g.desk.length > 1 ? 's' : ''}` : ''}${g.pocketsDry && g.left > 200 ? '<em>Pockets wait: find somebody first</em>' : ''}</span>`);
    const sort = $('sort'); if (g.desk.length > 4) this.sorts = true; sort.hidden = !this.sorts; if (!sort.children.length) { sort.append('Piles by'); for (const [k, name] of PILES) { const b = el('button', '', name); b.dataset.act = 'pileBy'; b.dataset.k = k; sort.append(b); } } for (const b of sort.querySelectorAll('button')) b.classList.toggle('on', b.dataset.k === this.pileBy);
    const here = new Set(g.desk); const kept = this.steady ? this.order : []; this.order = [...kept, ...g.desk.filter((id) => !kept.includes(id))];
    const parts = []; const tagged = this.order.map((id) => [id, g.thing(id)]); const lantern = tagged.filter(([, t]) => t.owner === PASSENGER_ID);
    const years = DECADES.map((d, i) => [d.name, i, tagged.filter(([, t]) => t.decade === i && t.owner !== PASSENGER_ID)]); if (lantern.length) years.unshift(['No date', -1, lantern]);
    for (const [name, i, list] of years) {
      if (!list.length) continue; const shut = this.shut.has(i); const head = el('button', 'year', `<b>${shut ? '&#9656;' : '&#9662;'}</b> ${name}<small>${list.filter(([id]) => here.has(id)).length}</small>`); head.dataset.act = 'fold'; head.dataset.i = i; head.setAttribute('aria-expanded', !shut); parts.push(head); if (shut) continue;
      const by = new Map(); for (const [id, t] of list) { const v = this.pileBy === 'y' ? '' : shown(t)[this.pileBy] || ''; if (!by.has(v)) by.set(v, []); by.get(v).push(id); }
      const row = el('div', 'piles'); for (const [v, ids] of [...by].sort((a, b) => !a[0] - !b[0] || (a[0] < b[0] ? -1 : 1))) { const p = el('div', 'pile'); if (this.pileBy !== 'y') p.append(this.pileName(v)); const things = el('div', 'things'); for (const id of ids) { const s = el('div', here.has(id) ? 'slot' : 'slot gone'); if (here.has(id)) s.append(this.thingEl(id, 58, true)); things.append(s); } p.append(things); row.append(p); } parts.push(row);
    }
    if (!parts.length) parts.push(el('p', 'none', g.everybody ? `Everybody has their things back. ${g.left > PASSENGER.things.length ? 'Only the floor is left.' : 'The floor is clear.'}` : 'Click a tagged thing in the pile and it lands here. There is always room.')); $('desk').replaceChildren(...parts); this.arrows();
  }
  settle() { this.steady = false; const was = String([...(this.boxesOpen || [])]); if (String([...this.openBoxes()]) !== was) this.deskTab(); else if (this.order.length !== this.game.desk.length) this.piles(); }
  pileName(v) { const e = el('span', 'name'); if (!v) e.textContent = 'not shown'; else if (this.pileBy === 'c') { const c = el('i', 'sw'); c.style.background = COLORS[v]; e.append(c, v); } else if (this.pileBy === 'm') e.append(this.signIcon(v), SIGN_NAMES[v]); else e.textContent = v; return e; }
  // Scrolls the desk so that a thing can be seen.
  reveal(id) { const t = $('desk').querySelector(`[data-thing="${id}"]`); if (t && this.tab === 'desk') t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  arrows() { const d = $('desk'); $('deskMove').hidden = d.scrollHeight <= d.clientHeight + 2; }

  // The box's label lists every mark inside. Two different answers to one question show up first, in red.
  labelEl(ids) {
    const l = this.game.label(ids); const e = el('div', 'label'); if (!ids.length) { e.innerHTML = '<i style="opacity:.55">Empty box</i>'; return e; }
    const word = (list) => { for (const w of list) e.append(el('i', list.length > 1 ? 'bad' : '', esc(w))); }; const say = { d: () => word(l.d), i: () => word(l.i), s: () => word(l.s) }; say.c = () => { for (const c of l.c) { const s = el('i', 'sw'); s.style.background = COLORS[c]; if (l.c.length > 1) s.style.boxShadow = '0 0 0 2.5px #c9402e'; e.append(s); } }; say.m = () => { for (const m of l.m) { const c = this.signIcon(m); if (l.m.length > 1) c.style.boxShadow = '0 0 0 2px #c9402e'; e.append(c); } }; for (const k of ['d', 'c', 'm', 'i', 's'].sort((p, q) => (l[q].length > 1) - (l[p].length > 1))) say[k](); return e;
  }

  // What does not agree in a wrong box, in words.
  clashText({ mark, says }) { const name = (v) => (mark === 'm' ? SIGN_NAMES[v] : mark === 'd' ? `the ${v}` : v); const two = says.slice(0, 2).map(name).join(' and '); return mark === 'd' ? `These are from different years: ${two}.` : `These do not agree. Two different ${QUESTION[mark]}: ${two}.`; }

  // ---------------------------------------------------------------- stores
  stores(force) {
    const g = this.game; const root = $('tab-stores');
    if (force || !root.children.length) root.replaceChildren(...UPGRADES.map((u) => { const e = el('div', 'up'); e.append(this.icon({ key: u.icon, color: ['red', 'teal', 'mustard', 'plum', 'blue', 'orange', 'mustard', 'red', 'green', 'teal', 'mustard'][UPGRADES.indexOf(u)], sign: null, plain: 0 }, 52)); const m = el('div', '', '<h3></h3><p></p>'); const b = el('button'); b.dataset.act = 'buy'; b.dataset.id = u.id; e.append(m, b); return e; }));
    UPGRADES.forEach((u, i) => { const e = root.children[i]; const lv = g.up[u.id]; const done = lv >= u.max; e.classList.toggle('done', done); this.text(e.querySelector('h3'), `${u.name} <small>${done ? 'finished' : lv ? `level ${lv}` : ''}</small>`); this.text(e.querySelector('p'), `${lv && !done ? '<b>Next:</b> ' : ''}${u.line(u.vals[done ? lv : lv + 1])}.`); const b = e.querySelector('button'); this.text(b, done ? 'Done' : fmt(g.cost(u.id))); const off = !g.canBuy(u.id); if (b.disabled !== off) b.disabled = off; });
  }

  // ---------------------------------------------------------------- the book
  book() {
    const g = this.game; const root = $('tab-book'); const years = el('div', 'years'); DECADES.forEach((d, i) => { const b = el('button', i === this.year ? 'on' : '', `${d.name}<small>${g.decadeDone(i)} of 10</small>`); b.dataset.act = 'year'; b.dataset.i = i; years.append(b); });
    const list = OWNERS.filter((o) => o.decade === this.year); const faces = el('div', 'faces'); if (this.face === null || !list.some((o) => o.id === this.face)) this.face = (list.find((o) => g.solved[o.id]) || {}).id ?? null;
    for (const o of list) { const known = !!g.solved[o.id]; const b = el('button', known ? (o.id === this.face ? 'on' : '') : 'unknown', known ? '' : '?'); if (known) { b.dataset.act = 'face'; b.dataset.i = o.id; b.setAttribute('aria-label', o.name); b.append(this.portrait(o, 0.6)); } faces.append(b); }
    const page = el('div', 'page'); const o = OWNERS[this.face]; if (o && g.solved[o.id]) { page.innerHTML = `<h3>${esc(o.name)}</h3><em>${esc(o.trade)}, ${esc(o.station)}</em>`; const row = el('div', 'row'); for (const t of THINGS.filter((x) => x.owner === o.id)) { const c = this.icon(lookOf(t), 58); c.dataset.tip = `<b>${esc(t.name)}</b><br>${esc(t.text)}`; row.append(c); } page.append(row, el('p', '', esc(o.story))); } else page.innerHTML = `<h3>Nobody yet</h3><p>Ten people left things on the line in the ${DECADES[this.year].name}. Fill a box with four things that belong together, and one of them will be on this page.</p>`;
    root.replaceChildren(years, faces, page);
  }

  showTab(t) { this.tab = t; for (const b of document.querySelectorAll('#panel nav button')) b.classList.toggle('on', b.dataset.tab === t); for (const s of ['desk', 'stores', 'book']) $(`tab-${s}`).classList.toggle('on', s === t); if (t === 'book') this.book(); if (t === 'stores') this.stores(); }

  // ---------------------------------------------------------------- cards
  marksEl(t) {
    const s = shown(t); const m = el('div', 'marks'); const add = (node, text) => { const e = el('span'); if (node) e.append(node); e.append(text); m.append(e); };
    if (t.date) add(null, DECADES[t.decade].name); if (s.c) { const c = el('i', 'sw'); c.style.background = COLORS[s.c]; add(c, s.c[0].toUpperCase() + s.c.slice(1)); } if (s.m) add(this.signIcon(s.m), SIGN_NAMES[s.m]); if (s.i) add(null, `Initials ${s.i}`); if (s.s) add(null, `Ticket from ${s.s}`); return m;
  }
  card(id, x, y) {
    const c = $('card'); if (this.cardId !== id) { this.cardId = id; const t = this.game.thing(id); c.className = ''; const top = el('div', 'top'); const words = el('div', '', `<h3>${esc(t.name)}</h3><div class="date">${t.date ? `Handed in ${t.date}` : 'No date. Nobody saw it handed in.'}</div>`); top.append(this.icon(lookOf(t), 78), words); c.replaceChildren(top, this.marksEl(t), el('p', '', esc(t.text))); }
    this.placeCard(x, y);
  }
  tip(html, x, y) { const c = $('card'); if (this.cardId !== html) { this.cardId = html; c.className = 'tip'; c.innerHTML = html; } this.placeCard(x, y); }
  placeCard(x, y) { const c = $('card'); c.classList.add('on'); const w = c.offsetWidth; const h = c.offsetHeight; let px = x + 24; if (px + w > 1272) px = x - w - 24; let py = y - h / 2; if (x > 862) { px = 862 - w - 8; } c.style.left = `${Math.max(6, px)}px`; c.style.top = `${Math.max(58, Math.min(712 - h, py))}px`; }
  hideCard() { if (this.cardId !== null) { this.cardId = null; $('card').className = ''; } }

  claim(e) {
    const o = OWNERS[e.owner]; const c = $('claim'); const m = el('div', '', `<h2>${esc(o.name)}</h2><em>${esc(o.trade)}, ${esc(o.station)}, ${DECADES[o.decade].name}</em><p>${esc(o.story)}</p>`); const f = el('footer', '', `<b>+${fmt(e.tip)} coins${e.first ? '<small>Right the first time: half as much again</small>' : '<small class="no">Tied up wrongly once: no bonus for the first try</small>'}</b>`); if (e.all) f.append(el('b', 'all', `+${fmt(e.all.gift)} coins<small>The last of the ${DECADES[e.all.decade].name}: all ten came</small>`)); const b = el('button', '', 'Goodnight'); b.dataset.act = 'closeClaim'; f.append(b); m.append(f); c.replaceChildren(this.portrait(o, 1.8), m); c.classList.add('on'); $('toasts').classList.add('low');
  }
  closeClaim() { $('claim').classList.remove('on'); $('toasts').classList.remove('low'); if (this.after) { const f = this.after; this.after = null; f(); } }
  get claimOpen() { return $('claim').classList.contains('on'); }

  banner(title, sub) { const b = $('banner'); b.innerHTML = `<div>${title}<small>${sub}</small></div>`; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
  toast(text, bad) { const t = el('div', bad ? 'bad' : '', text); const root = $('toasts'); for (const old of [...root.children]) if (old.innerHTML === t.innerHTML) old.remove(); while (root.children.length > 1) root.firstChild.remove(); root.append(t); setTimeout(() => t.remove(), 3200); }
  float(text, x, y, cls = '') { const s = el('span', cls, text); s.style.left = `${x}px`; s.style.top = `${y}px`; const root = $('floats'); if (root.children.length > 8) root.firstChild.remove(); root.append(s); setTimeout(() => s.remove(), 900); }

  // One line at the bottom until the player has done each thing once. Only the first stays until it is done: the others go after HINT_TIME seconds of play and do not come back.
  hint() {
    const g = this.game; if (this.hintsOf !== g) { this.hintsOf = g; this.hintTime = new Map(); }
    const { lights, strong } = g.errands; const left = (n) => `${n} more armful${n > 1 ? 's' : ''}`; const tips = [];
    if (g.everybody && !g.longReady && !g.ended) tips.push('<b>Everybody is home.</b> Only the floor is left: sweep over anything, it all comes along.');
    if (g.step >= 1 && !Object.values(g.up).some(Boolean) && UPGRADES.some((u) => g.canBuy(u.id)) && this.tab !== 'stores') tips.push('You have been paid. Open the <b>Stores</b> for bigger hands.');
    if (HINTS[g.step]) tips.push(HINTS[g.step]); else if (!this.quick && g.peopleDone > 1 && g.peopleDone < 8) tips.push('Quicker: <b>double-click</b> a thing on the desk to send it to the box you used last.');
    this.hintNow = tips.find((t) => t === HINTS[0] || (this.hintTime.get(t) || 0) < HINT_TIME); let t = this.hintNow;
    if (lights) t = `<b>Big lights</b> until ${lights} more ${lights > 1 ? 'tags are' : 'tag is'} out. Click a shining one to pull it out.`; else if (strong) t = `<b>Spare hands</b> for ${left(strong)}: every kind of thing, twice as many.`;
    if (t !== this.hintNow) this.hintNow = null; // a favour counts down by itself and stays until it is used up
    if (t) this.text($('hint'), t); $('hint').classList.toggle('gone', !t);
  }
  // Called by the slow clock, so a hint is only used up while somebody is playing.
  hintClock(dt) { if (!this.hintNow) return; const s = (this.hintTime.get(this.hintNow) || 0) + dt; this.hintTime.set(this.hintNow, s); if (s >= HINT_TIME && this.hintNow !== HINTS[0]) this.hint(); }

  // ---------------------------------------------------------------- notes from the town, pinned over the two posters
  notes(fresh) {
    const { errands: e } = this.game; $('notes').replaceChildren(...e.notes.map((n, i) => {
      const [who, why] = ASKS[n.kind][n.ask]; const kind = KINDS[n.kind]; const on = e.on === i; const { got } = n; const b = el('button', on ? 'on' : e.on >= 0 ? 'other' : fresh ? 'new' : ''); b.dataset.act = 'note'; b.dataset.i = i; b.style.setProperty('--p', `${Math.round((got / n.need) * 100)}%`);
      b.dataset.tip = `${on ? 'Shelve' : e.on >= 0 ? 'Click to change to this note: shelve' : 'Click to take this note, then shelve'} ${n.need} ${kind.name.toLowerCase()}, by hand or with the tube. <b>${GIFTS[n.gift].name}:</b> ${GIFTS[n.gift].line}.`;
      b.append(el('h3', '', esc(who)), this.icon({ key: kind.keys[0], color: null, sign: null, plain: 1 }, 50), el('b', '', on || got ? `${got} of ${n.need}` : `${n.need} ${kind.name.toLowerCase()}`)); b.append(on || got ? el('i') : el('span', '', esc(why))); b.append(el('em', '', GIFTS[n.gift].name)); return b;
    }));
  }

  // ---------------------------------------------------------------- the dog
  dog() {
    const g = this.game; const b = $('dog'); b.hidden = !g.up.dog; if (b.hidden) return; const away = g.dog.trip > 0; b.classList.toggle('away', away); const rest = Math.ceil(g.dog.rest); this.text(b.lastElementChild, away ? 'Digging...' : rest ? `Resting ${rest}` : 'Parcel'); const pose = rest ? 'rest' : 'sit'; if (this.pose === pose) return; this.pose = pose;
    const c = b.firstElementChild; c.width = 208; c.height = 176; const x = c.getContext('2d'); x.scale(2, 2); drawDog(x, pose);
  }

  // ---------------------------------------------------------------- notes
  modal(cls, ...nodes) { const m = $('modal'); m.className = `on ${cls}`; const c = $('modalCard'); c.replaceChildren(...nodes.map((n) => (typeof n === 'string' ? Object.assign(el('div'), { innerHTML: n }) : n))); c.scrollTop = 0; }
  closeModal() { $('modal').className = ''; }
  get modalOpen() { return $('modal').classList.contains('on'); }
  title(saved) { this.modal('title', `<h1>UN&shy;CLAIMED</h1><p>${TOTAL.toLocaleString('en-US')} lost things on the floor.<br>${OWNERS.length} people who never came back for them.<br>One night to find out who they were.</p><div class="btns"><button data-act="begin">${saved ? 'Back to work' : 'Start the shift'}</button>${saved ? `<button class="quiet" data-act="fresh">New game</button>` : ''}</div>`); }
  letter() { this.modal('', `<h2>For the new night clerk</h2><p>Everything left on the trains since 1911 is on the floor behind you. The office closes for good at six. Do not hurry: tonight the clock only moves when the pile does.</p><p>Plain things go on the shelves. <b>Things with a paper tag belonged to somebody,</b> and everybody left four. Read the cards, find the four that go together, and tonight they will come.</p><div class="btns"><button data-act="closeModal">Put the lamp on</button></div>`); }
  stats() { const g = this.game; const s = g.stats; const t = Math.round(g.time / 60); return `<dl><dt>Time on shift</dt><dd>${t >= 60 ? `${Math.floor(t / 60)} h ${t % 60} min` : `${t} min`}</dd><dt>People who came back</dt><dd>${g.peopleDone} of ${OWNERS.length}</dd><dt>Boxes right the first time</dt><dd>${s.first}</dd><dt>Best armful</dt><dd>${s.bestArmful} things, ${fmt(s.bestPay)} coins</dd><dt>Swallowed by the tube</dt><dd>${fmt(s.tube)}</dd><dt>Dug up by Parcel</dt><dd>${s.dog}</dd></dl>`; }
  settings(audio) { this.modal('', `<h2>The office</h2>${this.stats()}<div class="btns"><button class="quiet" data-act="sound">Sound: ${audio.on ? 'on' : 'off'}</button><button class="quiet" data-act="music">Music: ${audio.music ? 'on' : 'off'}</button></div><p>Your shift saves itself. To carry it to another computer, copy this code, or paste one here.</p><textarea id="code" spellcheck="false" aria-label="Save code"></textarea><div class="btns"><button class="quiet" data-act="copy">Copy my code</button><button class="quiet" data-act="paste">Load a code</button><button class="quiet" data-act="fresh">New game</button><button data-act="closeModal">Back</button></div>`); }
  sure() { this.modal('', '<h2>Start again?</h2><p>All 5,000 things go back on the floor, and everybody forgets they came.</p><div class="btns"><button class="quiet" data-act="reset">Start again</button><button data-act="closeModal">Keep going</button></div>'); }
  ending(page) {
    const g = this.game; if (page >= PASSENGER.story.length) g.endSeen = true; $('toasts').replaceChildren(); $('banner').classList.remove('on'); const n = PASSENGER.story.length; if (page < n) { const top = el('div', 'endtop'); top.append(this.portrait({ ...PASSENGER, color: null, sign: 'lantern' }, 1.5), el('h2', '', page === 0 ? 'There is somebody at the window' : 'The Passenger')); this.modal('end', top, `<p>${esc(PASSENGER.story[page])}</p><div class="btns"><button data-act="endNext" data-i="${page + 1}">${page === n - 1 ? 'Take the mitten' : 'Go on'}</button></div>`); return; }
    const m = this.icon({ key: 'mitten', color: 'red', sign: null, plain: 0 }, 150); m.style.cssText = 'width:150px;height:150px'; const top = el('div', 'endtop'); top.append(m, el('div', '', '<h2>Nothing left unclaimed</h2><p>The floor is a floor. It is six o\'clock. You put on your coat, one mitten and the kettle, in the wrong order, and Parcel walks you home.</p>')); this.modal('end', top, `${this.stats()}<div class="btns"><button data-act="closeModal">Look round the office</button><button class="quiet" data-act="fresh">Work another night</button></div>`);
  }
}

export function drawDog(g, pose) {
  const p = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); }; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(52, 80, 42, 6, 0, 0, 7); g.fill(); const A = '#d99a4e'; const B = '#a96a2f'; const C = '#f4e3c0';
  if (pose === 'rest') { p('M12 78C8 56 34 48 60 52C84 54 96 66 92 78Z', B); p('M12 76C10 56 34 49 58 53C78 56 88 66 84 76Z', A); p('M56 78C52 58 70 50 84 56C98 62 102 72 98 78Z', A); p('M62 58C56 60 54 72 60 76C68 74 68 62 62 58Z', B); p('M84 70C94 66 102 72 99 78H82Z', C); g.fillStyle = '#23303a'; g.beginPath(); g.arc(99, 71, 3.4, 0, 7); g.fill(); g.strokeStyle = '#23303a'; g.lineWidth = 2; g.stroke(new Path2D('M78 66C80 69 83 69 85 66')); p('M12 74C2 70 4 58 14 60L18 70Z', A); return; }
  p('M26 80C18 58 30 38 50 38C66 40 68 62 64 80Z', B); p('M26 80C20 58 32 40 48 40C58 42 60 62 56 80Z', A); p('M50 80C44 64 50 46 58 46C66 52 64 68 62 80Z', C); p('M24 76C10 76 6 60 14 54C16 64 22 68 28 68Z', A);
  p('M42 14C54 4 76 8 80 22C92 24 98 30 95 36C90 44 74 46 60 44C44 42 36 26 42 14Z', A); p('M76 26C88 24 98 28 95 36C90 44 76 45 68 42C68 34 70 28 76 26Z', C); p('M46 12C34 12 30 28 36 40C46 40 52 24 46 12Z', B); g.fillStyle = '#23303a'; g.beginPath(); g.arc(94, 29, 4.2, 0, 7); g.fill(); g.beginPath(); g.arc(70, 22, 2.8, 0, 7); g.fill(); g.strokeStyle = '#7d3b30'; g.lineWidth = 2; g.stroke(new Path2D('M92 35C88 40 82 40 78 38')); p('M44 42C52 48 60 48 66 45L65 50C58 53 50 52 43 47Z', '#c9402e'); g.fillStyle = '#dcab45'; g.beginPath(); g.arc(58, 53, 4, 0, 7); g.fill();
}
