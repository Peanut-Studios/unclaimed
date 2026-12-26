// Starts everything and passes the game's events on to the page, the canvases and the sound.
import { KINDS, DECADES, PASSENGER_ID } from './data.js';
import { Game } from './logic.js';
import { ASKS, GIFTS } from './errands.js';
import { Scene, SHELF } from './scene.js';
import { UI, $, fmt } from './ui.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { Saver } from './save.js';

const params = new URLSearchParams(location.search); const manual = params.has('manual'); // tests move the clock themselves
const saver = new Saver(); const audio = new Audio(); const app = { scale: 1, sound: (n, g) => audio.play(n, g) };
const centre = (el) => { const r = el.getBoundingClientRect(); const s = $('stage').getBoundingClientRect(); return [(r.left + r.width / 2 - s.left) / app.scale, (r.top + r.height / 2 - s.top) / app.scale]; };
const shelfAt = (k) => { const r = SHELF(k); return [r.x + r.w / 2, r.y + r.h * 0.6]; };

const scene = new Scene({ room: $('room'), heap: $('heap'), fx: $('fx') }); app.scene = scene; app.game = new Game(params.has('seed') ? Number(params.get('seed')) : undefined); const ui = new UI(app.game); app.ui = ui;
app.firstTouch = () => audio.start(); app.select = (id) => { if (ui.sel === id) return; ui.sel = id; ui.deskTab(); };
app.sniff = (id) => { const g = app.game; if (!g.up.dog || g.dog.trip > 0) return; if (g.dog.rest > 0) ui.toast('Parcel is having a rest.'); else { g.sniff(id); app.select(null); app.sync(); } };

function use(game) { app.game = game; input.hover = null; ui.hideCard(); ui.game = game; ui.sel = null; ui.shownLeft = -1; ui.order = []; ui.sorts = false; ui.face = null; ui.pose = null; scene.setGame(game); ui.all(); }

// ---------------------------------------------------------------- events from the rules
const REFUSED = { long: 'That box is kept for somebody else. Only things with a lantern go in.', boxFull: 'That box already has four things in it.', lantern: 'A lantern thing. It goes in the long box with the others.' };
const on = {
  grab(e) { for (const id of e.ids) { const it = app.game.item(id); scene.mark(it); } audio.pick(e.n); if (e.full) audio.play('ready', 0.7); },
  fall(e) { scene.tumble(e.falls); },
  shelved(e, S) {
    const g = app.game; const n = {}; for (const id of e.ids) { const k = g.item(id).kind; n[k] = (n[k] || 0) + 1; }
    if (e.how === 'hand') {
      const [x, y] = input.at; const step = Math.min(0.03, 0.4 / e.ids.length); const share = {}; e.ids.forEach((id, i) => { const it = g.item(id); const k = it.kind; scene.fly(it, { from: [x + 26 + (i % 8) * 4, y - 40 - (i % 5) * 4], to: shelfAt(k), wait: i * step, dur: 0.34, arc: 46, spin: 1.4, grow: 0.6, done: () => { share[k] = (share[k] || 0) + 1; scene.shelveShown(k, 1); if (share[k] === n[k]) { ui.bump(k); audio.play(e.full ? 'full' : 'shelve', 0.9); } } }); });
      ui.float(`+${fmt(e.pay)}${e.full && e.ids.length > 1 ? ' full armful' : ''}`, x, y - 60, e.full ? 'full' : '');
    } else { const k = g.item(e.ids[0]).kind; ui.float(`+${fmt(e.pay)}`, shelfAt(k)[0], 128); }
    S.shelves = true;
  },
  tube(e) { audio.play('tube', 0.5); e.ids.forEach((id, i) => { const it = app.game.item(id); scene.mark(it, ...e.from[i]); scene.fly(it, { from: e.from[i], to: [shelfAt(it.kind)[0], 82], wait: i * 0.02, dur: 0.4, arc: 20, spin: 3, grow: 0.4, done: () => scene.shelveShown(it.kind, 1) }); }); },
  shelfUp(e, S) { S.shelves = true; if (app.game.shelves[e.kind] === app.game.shelfTotal[e.kind]) return; audio.play('shelfUp', 0.6); ui.toast(`${KINDS[e.kind].name} now pay ${e.level * 20}% more`); },
  took(e, S) { const it = app.game.item(e.id); scene.mark(it); audio.play('paper'); S.desk = true; ui.fresh = e.id; if (e.how === 'hand' && !input.skipFly && ui.tab !== 'desk') ui.showTab('desk'); if (e.how !== 'hand' || !input.skipFly) (S.flyTo = S.flyTo || []).push({ it, from: e.how === 'dog' ? [60, 540] : [it.x, it.y] }); const i = e.how === 'sweep' ? null : app.game.thing(e.id).owner === PASSENGER_ID ? -1 : it.decade; if (i !== null) ui.shut.delete(i); },
  moved(e, S) { ui.oddOne = null; if (typeof e.to === 'number') input.box = e.to; audio.play('place', 0.8); ui.fresh = e.id; S.desk = true; },
  putBack(e, S) { audio.play('back', 0.8); scene.mark(app.game.item(e.id)); S.desk = true; },
  refused(e) { audio.play('no'); ui.toast(REFUSED[e.why], true); },
  boxReady() { audio.play('ready', 0.8); },
  tangled(e, S) { audio.play('tangled'); S.desk = true; S.shake = e.box; ui.oddOne = e.odd; ui.toast(`${ui.clashText(e.clash)}${e.odd >= 0 ? ` The ${app.game.thing(e.odd).name.toLowerCase()} is the odd one out.` : ''}${e.lost ? ' Whoever owns two or more of these pays no first-try bonus now.' : ''}`, true); },
  claimed(e, S) { audio.play('claim'); S.claim = e; S.desk = true; S.shelves = true; S.save = true; if (ui.tab === 'book') ui.book(); if (e.everybody) S.all = true; },
  // The bonus stands on the last person's card; the banner waits until that card is closed.
  decade(e, S) { audio.play('decade', 0.9); scene.passTrain(); S.claim.all = e; ui.after = () => ui.banner(`The ${DECADES[e.decade].name} have gone home`, `All ten people came. +${fmt(e.gift)} coins`); },
  longBox(e, S) { S.desk = true; ui.toast('A lantern, and no date. Things like this go in a box of their own.'); },
  lastBox(e, S) { S.desk = true; ui.showTab('desk'); audio.play('shelfUp'); ui.toast('The floor is clear. There is somebody at the window.'); },
  end(e, S) { S.desk = true; audio.play('end'); ui.ending(0); saver.save(app.game); },
  bought(e, S) { audio.play('buy', 0.8); S.desk = true; S.shelves = true; ui.dog(); ui.pipe(); if (e.id === 'dog' && e.level === 1) ui.toast('This is Parcel. Give him one thing to smell and he digs up another of the same person\'s.'); if (e.id === 'tube' && e.level === 1) ui.toast('Click a shelf to choose what the tube takes first. It moves on by itself.'); if (e.id === 'lamp' && e.level === 1) ui.toast('Your pointer is the lamp now. Move it over the pile: buried tags glow. Click one to pull it out.'); },
  pointed(e, S) { S.shelves = true; ui.pipe(); if (!e.auto) audio.play('tick'); else if (!told) { told = true; ui.toast(`No more ${KINDS[e.from].name.toLowerCase()} on top. The tube has moved on to ${KINDS[e.kind].name.toLowerCase()}.`); } }, tubeDry(e, S) { ui.pipe(); S.shelves = true; },
  notes(e, S) { if (e.gone) { S.notes = true; return; } S.notes = 'new'; audio.play('paper', 0.5); if (!app.game.errands.done) ui.toast('Two notes on the wall. Pick one, and mind what it gives you.'); },
  noteTaken(e, S) { audio.play('paper'); S.notes = true; ui.hideCard(); }, noteMore(e, S) { S.notes = S.notes || true; },
  noteDone(e, S) { audio.play('shelfUp', 0.9); S.notes = S.notes || true; const [who] = ASKS[e.note.kind][e.note.ask]; ui.toast(`${who} got their ${KINDS[e.note.kind].name.toLowerCase()}. ${e.note.gift === 'pay' ? `+${fmt(e.coins)} coins` : `${GIFTS[e.note.gift].name}!`}`); },
  boostOver(e) { ui.toast(e.gift === 'lights' ? 'The big lights go off.' : 'The spare hands go home.'); },
  dogOff() { audio.play('dogOff'); ui.dog(); }, dogReady() { ui.dog(); audio.play('dog', 0.35); }, dogNothing() { audio.play('no'); ui.toast('Parcel looks at you. The rest of theirs is already up here.'); },
  dogBack(e, S) { audio.play('dog', 0.8); ui.dog(); S.show = e.id; scene.all = true; scene.wake(); },
};

app.sync = () => {
  const S = {}; for (const e of app.game.drain()) if (on[e.type]) on[e.type](e, S);
  if (S.claim) ui.claim(S.claim); if (S.all) ui.after = () => ui.banner('Everybody is home', 'Only the floor is left. Sweep over anything: it all comes along now.'); if (S.notes) ui.notes(S.notes === 'new');
  if (S.desk) ui.deskTab(); if (S.shelves) ui.shelves(); ui.top(); if (ui.tab === 'stores') ui.stores(); ui.hint();
  if (input.hover && input.hover.gone) { input.hover = null; ui.hideCard(); }
  if (S.shake !== undefined) { const b = document.querySelector(`[data-box="${S.shake}"]`); if (b) b.classList.add('shake'); }
  if (S.show !== undefined) ui.reveal(S.show);
  if (S.flyTo && ui.tab === 'desk') for (const { it, from } of S.flyTo) { const t = document.querySelector(`[data-thing="${it.id}"]`); if (t) { t.style.visibility = 'hidden'; const to = centre(t); scene.fly(it, { from, to: [to[0], Math.min(705, to[1])], dur: 0.3, arc: 50, grow: 1, done: () => { t.style.visibility = ''; } }); } }
  if (S.save && saver.getGame) saver.save(); scene.wake();
};

const input = new Input(app); app.input = input; scene.over = (g) => input.draw(g);

// ---------------------------------------------------------------- buttons
const acts = {
  begin() { audio.start(); ui.closeModal(); if (!app.game.stats.armfuls && !app.game.peopleDone) ui.letter(); saver.start(() => app.game); playing = true; ui.hint(); if (app.game.ended && !app.game.endSeen) ui.ending(0); },
  again() { ui.ending(0); },
  fresh() { ui.sure(); }, async reset() { await saver.clear(); use(new Game()); ui.closeModal(); playing = true; saver.start(() => app.game); ui.showTab('desk'); ui.letter(); },
  closeModal() { ui.closeModal(); if (!playing) ui.title(saved); }, menu() { ui.settings(audio); }, sound() { audio.set('on', !audio.on); ui.settings(audio); }, music() { audio.set('music', !audio.music); ui.settings(audio); },
  async copy() { $('code').value = Saver.exportCode(app.game); $('code').select(); try { await navigator.clipboard.writeText($('code').value); ui.toast('Copied.'); } catch { ui.toast('Press Ctrl and C to copy it.'); } },
  paste() { try { const r = Saver.importCode($('code').value); use(r.game); saver.save(app.game); ui.closeModal(); ui.toast('Welcome back.'); } catch (e) { ui.toast(e.message, true); } },
  buy(b) { app.game.buy(b.dataset.id); app.sync(); }, tie(b) { app.game.tie(Number(b.dataset.i)); app.sync(); }, closeClaim() { ui.closeClaim(); }, finish() { app.game.finish(); app.sync(); }, endNext(b) { ui.ending(Number(b.dataset.i)); if (app.game.endSeen && saver.getGame) saver.save(); },
  note(b) { app.game.errands.accept(Number(b.dataset.i)); app.sync(); },
  dog() { if (input.tookPile) return; if (ui.sel !== null) app.sniff(ui.sel); else ui.toast('Drag something from your desk to his nose.'); }, year(b) { ui.year = Number(b.dataset.i); ui.face = null; ui.book(); }, face(b) { ui.face = Number(b.dataset.i); ui.book(); },
  tipOut(b) { for (const id of app.game.boxes[Number(b.dataset.i)].things.slice()) app.game.move(id, 'desk'); app.sync(); },
  pileBy(b) { ui.pileBy = b.dataset.k; ui.order = []; ui.piles(); $('desk').scrollTop = 0; }, fold(b) { const i = Number(b.dataset.i); if (!ui.shut.delete(i)) ui.shut.add(i); ui.piles(); }, deskUp() { $('desk').scrollTop -= 120; }, deskDown() { $('desk').scrollTop += 120; },
};
$('stage').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (b) { if (!['buy', 'tie', 'finish'].includes(b.dataset.act)) audio.play('tick'); acts[b.dataset.act](b); return; }
  const t = e.target.closest('[data-tab]'); if (t) { audio.play('tick'); ui.showTab(t.dataset.tab); ui.hint(); return; }
  const s = e.target.closest('[data-shelf]'); if (s) { app.game.point(Number(s.dataset.shelf)); app.sync(); return; }
  if (e.target.closest('#claim')) { ui.closeClaim(); return; }
  if (ui.sel !== null && !e.target.closest('[data-thing]')) { const to = e.target.closest('[data-box]'); const id = ui.sel; if (to) input.send(id, Number(to.dataset.box)); else if (e.target.closest('#long')) input.send(id, 'long'); else if (e.target.closest('#desk')) input.send(id, 'desk'); }
});
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'TEXTAREA') return; const t = document.activeElement && document.activeElement.dataset; if ((e.key === 'Enter' || e.key === ' ') && t && t.thing) { app.select(Number(t.thing)); e.preventDefault(); return; }
  if (e.key === 'Escape') { if (ui.claimOpen) ui.closeClaim(); else if (ui.modalOpen && playing && !$('modal').classList.contains('end')) ui.closeModal(); else app.select(null); } else if (['1', '2', '3'].includes(e.key) && !ui.modalOpen) ui.showTab(['desk', 'stores', 'book'][e.key - 1]);
  else if ((e.key === 'Enter' || e.key === ' ') && ui.claimOpen && e.target === document.body) ui.closeClaim();
});

// ---------------------------------------------------------------- clock: the rules only need a slow tick; drawing asks for its own frames
let told = false; // whether it has been said that the tube moves on by itself
let hidden = 0; let playing = false; let saved = false; let last = 0;
function tick(dt) { if (!playing || (ui.modalOpen && !manual)) return; app.game.tick(dt); ui.hintClock(dt); if (app.game.events.length) app.sync(); if (app.game.up.dog) ui.dog(); }
if (!manual) setInterval(() => { const now = performance.now(); const dt = Math.min(1, (now - last) / 1000); last = now; if (!document.hidden) tick(dt); }, 200);
// Nothing runs while the page is out of sight. When it comes back, the tube catches up on what it would have shelved.
function comeBack(seconds) {
  if (!playing || ui.modalOpen || app.game.hand || seconds < 20) return; app.sync(); const { n, pay } = app.game.away(seconds); app.game.drain(); if (!n) return;
  scene.setGame(app.game); input.hover = null; ui.hideCard(); ui.all(); ui.toast(`While you were away the tube shelved ${n} thing${n > 1 ? 's' : ''}. +${fmt(pay)} coins`); app.sync(); if (saver.getGame) saver.save();
}
document.addEventListener('visibilitychange', () => { const now = performance.now(); last = now; if (document.hidden) { hidden = now; return; } scene.wake(); if (hidden) comeBack((now - hidden) / 1000); hidden = 0; });

function fit() { const { clientWidth: vw, clientHeight: vh } = document.documentElement; const s = Math.min(vw / 1280, vh / 720); app.scale = s; $('stage').style.transform = `translate(${(vw - 1280 * s) / 2}px, ${(vh - 720 * s) / 2}px) scale(${s})`; scene.resize(s); ui.res = Math.min(2.4, Math.max(1.3, s * (window.devicePixelRatio || 1) * 1.15)); }

await Promise.all([document.fonts.load('20px "Hammersmith One"'), document.fonts.load('16px Cabin'), document.fonts.load('700 16px Cabin')]);
if (!params.has('new')) { const rec = await saver.load(); if (rec) { app.game = rec.game; saved = true; } }
fit(); use(app.game); window.addEventListener('resize', () => { fit(); ui.deskTab(); }); ui.title(saved); last = performance.now();
window.__pw = { app, get game() { return app.game; }, audio, saver, sync: app.sync, advance: (s) => { tick(s); }, still: (on2) => scene.still(on2), settle: () => { scene.settle(); }, use, comeBack, Game };
document.body.dataset.ready = '1';
