// Draws the office: the room, the pile and whatever is flying about. Three canvases on a 1280 x 720 stage:
//   room  the wall, window, shelves and floor. Repainted only when a shelf or the sky changes.
//   heap  the pile. Only the patches that changed are repainted.
//   fx    things in the air, the armful, the lamp. Cleared when nothing moves.
// Nothing runs on a clock: frame() is asked for when there is something to show and stops when there is not.
import { KINDS, TOTAL } from './data.js';
import { Sprites, drawSign, canvas } from './art.js';
import { pen, mix, COLORS } from './things.js';
import { UNIT, CX, BASE, floorAt, mound } from './heap.js';

const W = 1280; const H = 720; const SPR = UNIT * 1.35; const DEEP = 20;
export const SHELF = (k) => ({ x: 28 + k * 67, y: 72, w: 62, h: 95 });
const ease = (t) => 1 - (1 - t) ** 3; const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Scene {
  constructor({ room, heap, fx }) { this.cv = { room, heap, fx }; this.g = Object.fromEntries(Object.entries(this.cv).map(([k, c]) => [k, c.getContext('2d')])); this.anims = []; this.dirty = []; this.q = 0; this.stillMode = false; this.pointer = null; this.hold = null; this.frames = 0; this.puffs = []; this.box = [0, 0, W, H]; this.pace = 1 / 60; this.turn = 0; this.loop = this.loop.bind(this); }

  setGame(game) { this.game = game; this.anims = []; this.puffs = []; for (const it of game.heap.items) it.air = false; this.shelfShown = game.shelves.slice(); if (this.q) this.repaint(); }

  // scale: CSS pixels per stage unit. Pixels are capped so a big screen does not make the fans spin.
  resize(scale) {
    const q = Math.min(1.7, Math.max(1, scale * (window.devicePixelRatio || 1))); if (Math.abs(q - this.q) < 0.01) return;
    this.q = q; this.glow = null; this.box = [0, 0, W, H]; for (const c of Object.values(this.cv)) { c.width = Math.round(W * q); c.height = Math.round(H * q); } this.sprites = new Sprites(SPR * q); if (this.game) this.repaint();
  }

  ctx(name) { const g = this.g[name]; g.setTransform(this.q, 0, 0, this.q, 0, 0); return g; }
  repaint() { this.paintRoom(); this.all = true; this.wake(); }

  // ---------------------------------------------------------------- the room
  get dawn() { return clamp(1 - this.game.left / TOTAL, 0, 1); }

  paintRoom() {
    const g = this.ctx('room'); const d = this.dawn; const k = pen(g); this.dawnShown = d;
    g.fillStyle = '#17443f'; g.fillRect(0, 0, W, 560);
    g.fillStyle = '#1b4e47'; for (let x = 0; x < W; x += 52) g.fillRect(x, 0, 25, 560); // striped paper
    g.fillStyle = '#0f3331'; g.fillRect(0, 468, W, 92); g.fillStyle = '#c1923a'; g.fillRect(0, 464, W, 4);
    g.fillStyle = '#0c2a29'; for (let x = 12; x < W; x += 86) { g.beginPath(); g.roundRect(x, 482, 70, 64, 4); g.fill(); }
    // Where the pile stood at ten: clean wallpaper behind it, and the clerk's chalk line, so that everyone can see how far it has come down.
    const [mw, mh] = mound(TOTAL); const edge = (n = 1) => { const p = new Path2D(); for (let u = -1; u <= 1.001; u += 0.04) { const x = CX + u * (mw + 14) * n; const y = BASE - (mh + 16) * n * (1 - Math.min(1, Math.abs(u)) ** 1.7) + Math.sin(u * 23) * 3; if (u === -1) p.moveTo(x, y); else p.lineTo(x, y); } return p; };
    const clean = edge(); g.save(); g.beginPath(); g.rect(0, 200, 862, 356); g.clip(); g.fillStyle = 'rgba(190,232,206,.075)'; g.fill(clean); g.restore();
    this.paintWindow(g, k, d);
    g.save(); g.beginPath(); g.rect(0, 200, 862, 356); g.clip(); g.setLineDash([9, 6]); g.lineWidth = 2.2; g.lineCap = 'round'; g.strokeStyle = 'rgba(244,236,214,.5)'; g.stroke(clean); g.restore();
    g.save(); g.translate(612, 300); g.rotate(0.62); g.fillStyle = 'rgba(244,236,214,.62)'; g.font = '15px "Hammersmith One"'; g.textAlign = 'center'; g.fillText('10 pm', 0, 0); g.restore();
    this.poster(g, 62, 238, 'THE NIGHT', 'TRAIN', '#c9402e', (p) => { p.fillStyle = '#f4d27a'; p.beginPath(); p.arc(84, 40, 17, 0, 7); p.fill(); p.fillStyle = '#12303a'; p.fill(new Path2D('M0 96L52 62L120 88V150H0Z')); p.fillStyle = '#e8dcb8'; p.fill(new Path2D('M8 132L74 96L112 104V122L40 150H8Z')); p.fillStyle = '#f7c548'; for (let i = 0; i < 4; i++) p.fillRect(44 + i * 16, 118 - i * 5, 8, 7); });
    this.poster(g, 672, 238, 'PICKLE', 'SANDS', '#2f9f97', (p) => { p.fillStyle = '#f2b84b'; p.fillRect(0, 100, 120, 50); p.fillStyle = '#3f7cc0'; p.fillRect(0, 74, 120, 30); p.fillStyle = '#f4e8ca'; p.beginPath(); p.arc(30, 40, 13, 0, 7); p.fill(); p.fillStyle = '#c9402e'; p.fill(new Path2D('M52 120C54 84 102 84 104 120C92 112 64 112 52 120Z')); p.fillRect(77, 96, 3, 46); });
    // floor: tiles in perspective, with a pool of lamplight
    g.fillStyle = '#0d2624'; g.fillRect(0, 556, W, 164); g.save(); g.beginPath(); g.rect(0, 556, W, 164); g.clip();
    for (let r = 0; r < 6; r++) { const y0 = 556 + r * r * 5; const y1 = 556 + (r + 1) * (r + 1) * 5; for (let c = -22; c < 23; c++) { if ((c + r) % 2) continue; const a = 34 + r * 9; const b = 34 + (r + 1) * 9; g.fillStyle = '#153a35'; g.beginPath(); g.moveTo(CX + c * a, y0); g.lineTo(CX + (c + 1) * a, y0); g.lineTo(CX + (c + 1) * b, y1); g.lineTo(CX + c * b, y1); g.fill(); } }
    let gr = g.createRadialGradient(CX, 640, 20, CX, 640, 430); gr.addColorStop(0, 'rgba(255,205,110,.34)'); gr.addColorStop(1, 'rgba(255,205,110,0)'); g.fillStyle = gr; g.save(); g.translate(0, 420); g.scale(1, 0.34); g.fillRect(0, 400, 900, 900); g.restore(); g.restore();
    // light cones from two lamps
    for (const x of [250, 606]) { g.fillStyle = 'rgba(255,214,130,.075)'; g.beginPath(); g.moveTo(x - 22, 206); g.lineTo(x + 22, 206); g.lineTo(x + 210, 720); g.lineTo(x - 210, 720); g.fill(); }
    // shelf unit
    k.r(18, 60, 822, 142, 6, '#7a4a2a', 4); for (let i = 0; i < KINDS.length; i++) this.paintShelf(i);
    for (const x of [250, 606]) { k.d(`M${x - 5} 200H${x + 5}V212L${x + 28} 226H${x - 28}L${x - 5} 212Z`, '#dcab45', 3); g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(x, 226, 22, 5, 0, 0, 7); g.fill(); }
    gr = g.createLinearGradient(840, 0, 880, 0); gr.addColorStop(0, 'rgba(6,20,20,0)'); gr.addColorStop(1, 'rgba(6,20,20,.75)'); g.fillStyle = gr; g.fillRect(840, 0, 440, H);
  }

  paintWindow(g, k, d) {
    const x = 296; const y = 226; const w = 264; const h = 214; k.r(x - 12, y - 12, w + 24, h + 28, 8, '#7a4a2a', 5);
    g.save(); g.beginPath(); g.roundRect(x, y, w, h, [60, 60, 3, 3]); g.clip();
    const sky = (night, dawn) => mix(night, dawn, clamp(d * d * 1.05, 0, 1)); const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, sky('#0a1c38', '#5d9bc4')); gr.addColorStop(0.6, sky('#16365a', '#f3b27a')); gr.addColorStop(1, sky('#24507a', '#ffe0a0')); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.globalAlpha = 1 - d * d; g.fillStyle = '#fdf0c2'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(x + ((i * 97) % w), y + ((i * 61) % 120), i % 4 ? 0.9 : 1.6, 0, 7); g.fill(); } g.beginPath(); g.arc(x + 196, y + 52, 21, 0, 7); g.fill(); g.fillStyle = sky('#0d2242', '#5d9bc4'); g.beginPath(); g.arc(x + 187, y + 46, 19, 0, 7); g.fill(); g.globalAlpha = 1;
    if (d > 0.72) { g.fillStyle = '#fff0b8'; g.beginPath(); g.arc(x + 82, y + 196 - (d - 0.72) * 260, 24, 0, 7); g.fill(); }
    g.fillStyle = sky('#0c2733', '#4c7a63'); g.fill(new Path2D(`M${x} ${y + 150}C${x + 60} ${y + 116} ${x + 110} ${y + 158} ${x + 160} ${y + 134}S${x + 240} ${y + 130} ${x + w} ${y + 146}V${y + h}H${x}Z`));
    g.fillStyle = sky('#091d26', '#335b52'); g.fillRect(x, y + 176, w, 40); g.fillStyle = '#c1923a'; g.fillRect(x, y + 176, w, 3);
    if (this.train) { const tx = x + w + 30 - this.train * (w + 560); for (let i = 0; i < 4; i++) { g.fillStyle = i ? '#7c2a22' : '#22343c'; g.beginPath(); g.roundRect(tx + i * 124, y + 134, 118, 40, i ? 4 : [18, 4, 2, 2]); g.fill(); g.fillStyle = '#ffdf8a'; for (let n = 0; n < 5; n++) g.fillRect(tx + i * 124 + 10 + n * 21, y + 142, 13, 13); } }
    g.restore(); g.fillStyle = '#7a4a2a'; g.fillRect(x + w / 2 - 3, y, 6, h); g.fillRect(x, y + 92, w, 6);
  }

  poster(g, x, y, a, b, color, art) {
    g.save(); g.translate(x, y); g.fillStyle = 'rgba(4,16,16,.45)'; g.fillRect(-3, 0, 134, 212); g.fillStyle = '#c1923a'; g.fillRect(-7, -7, 134, 210); g.fillStyle = '#17323c'; g.fillRect(0, 0, 120, 196); art(g);
    g.fillStyle = color; g.fillRect(0, 150, 120, 46); g.fillStyle = '#f4e8ca'; g.font = '17px "Hammersmith One"'; g.textAlign = 'center'; g.fillText(a, 60, 169); g.fillText(b, 60, 188); g.restore();
  }

  // A shelf fills with the kind it holds; 24 little ones stand for the whole kind.
  paintShelf(k) {
    const g = this.ctx('room'); const { x, y, w, h } = SHELF(k); const n = this.shelfShown[k]; const total = this.game.shelfTotal[k]; const show = n ? Math.max(1, Math.round((n / total) * 24)) : 0;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#2a1a14'; g.fillRect(x, y, w, h); g.fillStyle = '#3a251a'; g.fillRect(x, y, w, 9);
    const names = Object.keys(COLORS); const kind = KINDS[k];
    for (let i = 0; i < show; i++) { const row = Math.floor(i / 4); const s = this.sprites.get({ key: kind.keys[(i * 7 + k) % 3], color: names[(i * 3 + k) % 8], sign: null, tag: false, plain: 0 }); const size = 34; g.save(); g.translate(x + 9 + (i % 4) * 14.6 + (row % 2 ? 2 : -1), y + h - 14 - row * 14.5); g.rotate(((i * 37) % 9 - 4) * 0.07); g.drawImage(s, -size / 2, -size / 2, size, size); g.restore(); }
    g.fillStyle = 'rgba(10,8,6,.28)'; g.fillRect(x, y, w, 5); g.restore();
    if (n >= total) { g.fillStyle = '#ffd873'; g.fillRect(x, y, w, 3); }
  }

  // ---------------------------------------------------------------- the pile
  mark(it, x = it.x, y = it.y) { const r = Math.max(it.hw, it.hh) + 12; this.dirty.push([x - r, y - r, x + r, y + r]); this.wake(); }

  paintHeap() {
    const g = this.ctx('heap'); let rects = this.dirty; this.dirty = []; if (this.all) { this.all = false; rects = [[0, 180, 880, 720]]; }
    // Join patches that overlap so nothing is painted twice.
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const a = rects[i]; const b = rects[j]; if (a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]) { rects[i] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; rects.splice(j, 1); j = i; } }
    for (const [x0, y0, x1, y1] of rects) {
      const px = Math.floor(x0 * this.q) / this.q; const py = Math.floor(y0 * this.q) / this.q; const w = Math.ceil((x1 - px) * this.q) / this.q; const h = Math.ceil((y1 - py) * this.q) / this.q;
      g.save(); g.beginPath(); g.rect(px, py, w, h); g.clip(); g.clearRect(px, py, w, h); for (const it of this.game.heap.top(px - 22, py - 22, px + w + 22, py + h + 22, DEEP)) if (!it.air) this.stamp(g, it, it.x, it.y, it.rot); g.restore();
    }
  }

  // Remembers which part of the fx canvas was drawn on, so only that part is cleared for the next frame.
  used(x, y, r) { const b = this.box; b[0] = Math.min(b[0], x - r); b[1] = Math.min(b[1], y - r); b[2] = Math.max(b[2], x + r); b[3] = Math.max(b[3], y + r); }
  clearFx(g) { const b = this.box; if (b[2] > b[0]) g.clearRect(b[0] - 2, b[1] - 2, b[2] - b[0] + 4, b[3] - b[1] + 4); this.box = [1e9, 1e9, -1e9, -1e9]; }

  stamp(g, it, x, y, rot, scale = 1) { const s = this.sprites.get(it.look); const d = 128 * it.size * scale; if (g === this.g.fx) this.used(x, y, d * 0.72); const c = Math.cos(rot) * this.q; const n = Math.sin(rot) * this.q; g.setTransform(c, n, -n, c, x * this.q, y * this.q); g.drawImage(s, -d / 2, -d / 2, d, d); g.setTransform(this.q, 0, 0, this.q, 0, 0); }

  // ---------------------------------------------------------------- things in the air
  // Moves a thing along an arc. o: { from:[x,y], to:[x,y], dur, wait, arc, spin, grow, done }
  fly(it, o) { this.anims.push({ it, t: -(o.wait || 0), dur: 0.36, arc: 60, spin: 0, grow: 1, ...o }); this.wake(); if (this.stillMode) this.settle(); }
  tumble(falls) { for (const { it, x0, y0 } of falls) { this.mark(it, x0, y0); it.air = (it.air || 0) + 1; this.fly(it, { from: [x0, y0], to: [it.x, it.y], dur: clamp(Math.sqrt(Math.max(4, it.y - y0)) * 0.034, 0.12, 0.5), arc: 0, fall: true, done: () => { it.air = Math.max(0, it.air - 1); this.mark(it); if (it.y - y0 > 60) this.puff(it.x, it.y + 12); } }); } }
  puff(x, y) { if (this.puffs.length < 24) this.puffs.push({ x, y, t: 0 }); this.wake(); }
  passTrain() { if (!this.train && !this.stillMode) { this.train = 0.001; this.wake(); } }

  shelveShown(k, n) { this.shelfShown[k] = Math.min(this.game.shelves[k], this.shelfShown[k] + n); this.shelfDirty = this.shelfDirty || new Set(); this.shelfDirty.add(k); this.wake(); }

  // ---------------------------------------------------------------- frames
  wake() { if (!this.raf && !this.stillMode && !document.hidden) { this.last = 0; this.raf = requestAnimationFrame(this.loop); } }

  loop(now) {
    this.raf = 0;
    // Fast screens (120 Hz and up) draw an even share of their frames: enough to look smooth, and half the work.
    if (this.lastTurn && now - this.lastTurn < 40) this.pace += ((now - this.lastTurn) / 1000 - this.pace) * 0.1; this.lastTurn = now; const share = Math.max(1, Math.round(1 / 60 / this.pace));
    if (this.last && ++this.turn % share) { this.raf = requestAnimationFrame(this.loop); return; }
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016; this.last = now; const more = this.frame(dt);
    if (more && !document.hidden) this.raf = requestAnimationFrame(this.loop);
  }

  frame(dt) {
    this.frames++; const g = this.ctx('fx'); this.clearFx(g);
    if (this.train) { this.train += dt / 5.5; if (this.train > 1) this.train = 0; this.trainAt = (this.trainAt || 0) + dt; if (!this.train || this.trainAt > 0.03) { this.trainAt = 0; this.paintRoom(); } }
    for (const a of this.anims.slice()) {
      a.t += dt; if (a.t < 0) { if (!a.fall) this.stamp(g, a.it, a.from[0], a.from[1], a.it.rot, a.g0 || 1); else this.stamp(g, a.it, a.from[0], a.from[1], a.it.rot); continue; }
      const p = Math.min(1, a.t / a.dur); const e = a.fall ? p * p : ease(p); const x = a.from[0] + (a.to[0] - a.from[0]) * e; const y = a.from[1] + (a.to[1] - a.from[1]) * e - Math.sin(p * Math.PI) * a.arc;
      this.stamp(g, a.it, x, y, a.it.rot + a.spin * e, (a.g0 || 1) + (a.grow - (a.g0 || 1)) * e);
      if (p >= 1) { this.anims.splice(this.anims.indexOf(a), 1); if (a.done) a.done(); }
    }
    for (const p of this.puffs.slice()) { p.t += dt * 2.2; if (p.t >= 1) { this.puffs.splice(this.puffs.indexOf(p), 1); continue; } this.used(p.x, p.y, 48); g.fillStyle = `rgba(236,214,160,${0.28 * (1 - p.t)})`; for (const s of [-1, 0, 1]) { g.beginPath(); g.arc(p.x + s * 16 * (0.4 + p.t), p.y - Math.abs(s) * -3, 5 + p.t * 9, 0, 7); g.fill(); } }
    if (this.dirty.length || this.all) this.paintHeap();
    if (this.shelfDirty && this.shelfDirty.size) { for (const k of this.shelfDirty) this.paintShelf(k); this.shelfDirty.clear(); }
    if (Math.abs(this.dawn - this.dawnShown) > 0.02 && !this.anims.length) this.paintRoom();
    if (this.over) this.over(g);
    return this.anims.length > 0 || this.puffs.length > 0 || this.dirty.length > 0 || !!this.train || !!(this.hold && this.hold.ids.length && this.hold.t < 1);
  }

  // The armful at the pointer: a loose fan of what is held.
  drawArmful(g, ids, x, y) { this.used(x, y, 96); const n = Math.min(16, ids.length); for (let i = 0; i < n; i++) { const it = this.game.item(ids[ids.length - n + i]); const a = (i - (n - 1) / 2) * 0.16; this.stamp(g, it, x + 26 + Math.sin(a) * 46, y - 26 - Math.cos(a) * 20 - i * 1.4, a, 0.92); } }

  // Light is painted once and copied: a gradient for every glowing tag in every frame would be the dearest thing here.
  light(size, stops) { const c = canvas(size, size); const g = c.getContext('2d'); const h = size / 2; const gr = g.createRadialGradient(h, h, 1, h, h, h); for (const [at, color] of stops) gr.addColorStop(at, color); g.fillStyle = gr; g.fillRect(0, 0, size, size); return c; }

  mark13(sign) { if (!this.marks[sign]) { const c = canvas(18 * this.q, 18 * this.q); const g = c.getContext('2d'); g.scale(this.q, this.q); drawSign(g, sign, 9, 9, 13, '#5a2f12'); this.marks[sign] = c; } return this.marks[sign]; }

  drawLamp(g, x, y, r, things) {
    if (!this.glow) { this.marks = {}; this.glow = this.light(Math.round(38 * this.q), [[0, 'rgba(255,240,180,.95)'], [0.35, 'rgba(255,205,90,.6)'], [1, 'rgba(255,190,70,0)']]); this.pool = this.light(256, [[0, 'rgba(255,220,130,.20)'], [0.85, 'rgba(255,220,130,.10)'], [1, 'rgba(255,220,130,0)']]); }
    this.used(x, y, r + 22); g.drawImage(this.pool, x - r, y - r, r * 2, r * 2); for (const it of things) { this.used(it.x, it.y, 22); g.drawImage(this.glow, it.x - 19, it.y - 19, 38, 38); if (it.look.sign) g.drawImage(this.mark13(it.look.sign), it.x - 9, it.y - 9, 18, 18); }
  }

  // The big lights: the room goes dark and every tag that can be had shines through whatever lies on top of it.
  drawLights(g, things) {
    this.used(0, 205, 4); this.used(858, 716, 4); g.fillStyle = 'rgba(5,16,20,.5)'; g.fillRect(0, 204, 861, 516); this.drawLamp(g, 430, 500, 0, []);
    for (const it of things) { this.used(it.x, it.y, 30); g.drawImage(this.glow, it.x - 28, it.y - 28, 56, 56); if (it.look.sign) g.drawImage(this.mark13(it.look.sign), it.x - 11, it.y - 11, 22, 22); }
  }

  ring(g, it) { this.used(it.x, it.y, 70); g.save(); g.translate(it.x, it.y); g.rotate(it.rot); g.strokeStyle = '#ffe08a'; g.lineWidth = 2.5; g.setLineDash([7, 5]); g.beginPath(); g.roundRect(-it.hw - 5, -it.hh - 5, it.hw * 2 + 10, it.hh * 2 + 10, 12); g.stroke(); g.restore(); }

  // For tests: finish everything in the air and paint once.
  settle() { let n = 0; while (this.anims.length && n++ < 50) { const l = this.anims; this.anims = []; for (const a of l) if (a.done) a.done(); } this.puffs = []; this.train = 0; }
  still(on) { this.stillMode = on; if (on) { cancelAnimationFrame(this.raf); this.raf = 0; this.settle(); } else { this.settle(); this.paintRoom(); this.all = true; this.frame(0); this.wake(); } }
  floorAt(x) { return floorAt(x); }
}
