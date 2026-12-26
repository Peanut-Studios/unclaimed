// Hands: sweeping the pile, picking things up and dragging them about. Works with a mouse, a pen or a finger.
import { $ } from './ui.js';
import { PASSENGER_ID } from './data.js';

const STEP = 9; // a fast sweep is checked every this many stage units, so nothing is skipped

export class Input {
  // app: { game, ui, scene, scale, sound(name, gain), sync() }
  constructor(app) {
    $('desk').addEventListener('scroll', () => app.ui.hideCard(), { passive: true });
    this.app = app; this.at = [0, 0]; this.sweeping = false; this.drag = null; this.hover = null; const s = $('stage');
    s.addEventListener('pointerdown', (e) => this.down(e)); window.addEventListener('pointermove', (e) => this.move(e)); window.addEventListener('pointerup', (e) => this.up(e)); window.addEventListener('pointercancel', () => this.cancel()); s.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  pos(e) { const r = $('stage').getBoundingClientRect(); return [(e.clientX - r.left) / this.app.scale, (e.clientY - r.top) / this.app.scale]; }
  get overPile() { return this.at[0] < 860 && this.at[1] > 190; }

  // Is this event about the pile? The dog sits partly in front of it, and a thing beside him must still be in reach.
  onPile(e, x, y) { return e.target === $('heap') || !!(e.target.closest && e.target.closest('#dog') && this.app.game.heap.topAt(x, y)); }

  // What lies open under the pointer: a tagged thing (its paper tag counts too), a plain thing, or null.
  aim(x, y) {
    const { heap } = this.app.game; return heap.tagAt(x, y) || heap.topAt(x, y) || heap.topAt(x, y, 4);
  }

  // The buried tag glowing right under the pointer, or null. A click pulls it out; a sweep that starts on it stays a sweep.
  glow(x, y) { const near = this.app.game.glows(x, y).map((o) => [Math.hypot(o.x - x, o.y - y), o]).filter(([d]) => d < 10).sort((a, b) => a[0] - b[0])[0]; return near ? near[1] : null; }

  begin(it, x, y) {
    const { game, ui, scene } = this.app; if (!game.startSweep(it.id, x, y)) return; this.sweeping = true; this.seek = false; $('heap').classList.add('sweeping'); ui.hideCard(); ui.hot(it.kind); scene.hold = game.hand; game.sweep(x, y); this.app.sync();
  }

  down(e) {
    if (e.button > 0) return; const { game, ui, scene } = this.app; this.at = this.pos(e); const [x, y] = this.at; this.app.firstTouch();
    const t = e.target.closest && e.target.closest('[data-thing]'); if (t) { this.drag = { id: Number(t.dataset.thing), from: [x, y], el: t, live: false }; return; }
    this.tookPile = this.onPile(e, x, y); if (!this.tookPile) return; if (ui.claimOpen) ui.closeClaim(); const it = this.aim(x, y); const glow = it && it.tagged >= 0 ? null : this.glow(x, y); this.app.select(null);
    if (glow) { this.press = { id: glow.id, from: [x, y] }; return; } if (!it) { this.seek = this.overPile; return; }
    if (it.tagged >= 0) { this.drag = { id: it.id, from: [x, y], pile: true, live: false }; return; }
    this.begin(it, x, y);
  }

  move(e) {
    const [px, py] = this.at; this.at = this.pos(e); const [x, y] = this.at; const { game, ui, scene } = this.app;
    if (x >= 862) ui.steady = true; else if (ui.steady && !this.drag) ui.settle();
    // A press on a glow turns into a sweep as soon as it moves; a sweep may also start beside the pile and catch the first plain thing.
    if (this.press && Math.hypot(x - this.press.from[0], y - this.press.from[1]) > 6) { const { from } = this.press; this.press = null; const it = this.aim(...from); if (it && it.kind >= 0) this.begin(it, ...from); else this.seek = true; }
    if (this.press) return;
    if (this.seek) { const n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / STEP)); for (let i = 1; i <= n && this.seek; i++) { const p = [px + (x - px) * (i / n), py + (y - py) * (i / n)]; const it = game.heap.topAt(...p); if (it && it.kind >= 0) this.begin(it, ...p); } if (this.seek) return; }
    if (this.sweeping) { const n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / STEP)); for (let i = 1; i <= n && game.hand; i++) game.sweep(px + (x - px) * (i / n), py + (y - py) * (i / n)); this.app.sync(); scene.wake(); return; }
    if (this.drag) {
      const d = this.drag; if (!d.live && Math.hypot(x - d.from[0], y - d.from[1]) > 6) { if (d.pile && !game.canTake(d.id, ...d.from)) { this.drag = null; return; } d.live = true; ui.hideCard(); const g = $('ghost'); g.replaceChildren(ui.icon(game.item(d.id).look, 76)); g.style.display = 'block'; if (d.el) d.el.classList.add('lift'); this.app.sound('paper', 0.6); }
      if (d.live) { const g = $('ghost'); g.style.left = `${x}px`; g.style.top = `${y}px`; this.mark(this.targetAt(e)); return; }
    }
    this.look(e);
  }

  // Cards and highlights under a resting pointer.
  look(e) {
    const { game, ui, scene } = this.app; const [x, y] = this.at; const old = this.hover; this.hover = null; let kind = -1; if (ui.modalOpen) { ui.hideCard(); return; }
    const el = e.target.closest ? e.target.closest('[data-thing],[data-tip]') : null;
    if (el && el.dataset.thing) ui.card(Number(el.dataset.thing), x, y); else if (el) ui.tip(el.dataset.tip, x, y);
    else if (this.onPile(e, x, y)) { let it = this.aim(x, y); if (!it || it.tagged < 0) it = this.glow(x, y) || it; if (it && it.tagged >= 0 && game.canTake(it.id, x, y)) { this.hover = it; ui.card(it.id, x, y); } else { ui.hideCard(); if (it && it.kind >= 0) kind = it.kind; } } else ui.hideCard();
    ui.hot(kind); if (old !== this.hover || (game.up.lamp && e.target === $('heap')) || (this.wasPile && e.target !== $('heap'))) scene.wake(); this.wasPile = e.target === $('heap');
  }

  targetAt(e) { const el = document.elementFromPoint(e.clientX, e.clientY); if (!el) return null; const b = el.closest('[data-box]'); if (b) return { el: b, to: Number(b.dataset.box) }; if (el.closest('#long')) return { el: $('long'), to: 'long' }; if (el.closest('#dog')) return { el: $('dog'), to: 'dog' }; if (el.closest('#tab-desk')) return { el: $('desk'), to: 'desk' }; return el === $('heap') ? { el, to: 'pile' } : null; }
  mark(t) { if (this.marked) this.marked.classList.remove('drop'); this.marked = t ? t.el : null; if (t) t.el.classList.add('drop'); }

  up(e) {
    const { game, ui, scene } = this.app; this.at = this.pos(e);
    this.seek = false; if (this.sweeping) { this.endSweep(); return; }
    if (this.press) { const { id, from } = this.press; this.press = null; game.take(id, ...from); this.app.sync(); return; }
    const d = this.drag; this.drag = null; if (!d) return; this.mark(null); $('ghost').style.display = 'none'; if (d.el) d.el.classList.remove('lift');
    if (!d.live) { if (d.pile) { game.take(d.id, ...d.from); this.app.sync(); } else this.click(d.id); return; }
    const t = this.targetAt(e); if (!t) return;
    if (t.to === 'dog') { if (d.pile) { ui.toast('He wants something from the desk or a box.', true); return; } this.app.sniff(d.id); return; }
    if (d.pile) { if (t.to !== 'pile') { this.skipFly = true; game.take(d.id, ...d.from, t.to); } } else if (t.to === 'pile') game.move(d.id, 'pile', ...this.at); else { this.skipFly = true; game.move(d.id, t.to); }
    this.app.select(null); this.app.sync(); this.skipFly = false; scene.wake();
  }

  // One click picks a thing out, two quick ones send it off: from the desk to the box used last, from a box back to the desk.
  click(id) {
    const { game, ui } = this.app; const now = performance.now(); const twice = this.last && this.last.id === id && now - this.last.at < 450; this.last = { id, at: now }; if (!twice) { this.app.select(ui.sel === id ? null : id); return; }
    this.last = null; if (game.where(id) !== game.desk) { this.send(id, 'desk'); return; }
    if (game.thing(id).owner === PASSENGER_ID) return; const to = game.quickBox(this.box); if (to < 0) { this.app.select(null); ui.toast('No box is free. Empty one, or drag this where you want it.', true); return; } ui.quick = true; this.send(id, to);
  }

  endSweep() { this.sweeping = false; $('heap').classList.remove('sweeping'); this.app.scene.hold = null; this.app.game.endSweep(); this.app.ui.hot(-1); this.app.sync(); }
  cancel() { if (this.sweeping) this.endSweep(); this.drag = null; this.press = null; this.seek = false; this.mark(null); $('ghost').style.display = 'none'; }
  send(id, to) { this.app.game.move(id, to); this.app.select(null); this.app.sync(); }

  // Drawn over the pile: the armful, the lamp and the ring around what you would pick up.
  draw(g) {
    const { game, scene } = this.app; const [x, y] = this.at;
    if (game.errands.lights > 0) scene.drawLights(g, game.heap.items.filter((it) => it.tagged >= 0 && !it.gone && game.lit(it)));
    if (this.sweeping && game.hand) { g.strokeStyle = 'rgba(255,224,138,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, game.arm, 0, 7); g.stroke(); scene.drawArmful(g, game.hand.ids, x, y); const n = game.hand.ids.length; const { cap } = game; const full = n >= cap; g.font = '18px "Hammersmith One"'; g.textAlign = 'center'; const s = game.everybody ? String(n) : full ? 'Full!' : `${n} of ${cap}`; const w = g.measureText(s).width + 18; g.fillStyle = full ? '#c9402e' : '#0a1f1f'; g.beginPath(); g.roundRect(x - w / 2, y + 24, w, 25, 6); g.fill(); g.fillStyle = '#ffe9b0'; g.fillText(s, x, y + 43); return; }
    if (!game.errands.lights && game.up.lamp && this.wasPile && !this.app.ui.modalOpen) scene.drawLamp(g, x, y, game.val('lamp'), game.glows(x, y));
    if (this.hover && !this.hover.gone) scene.ring(g, this.hover);
  }
}
