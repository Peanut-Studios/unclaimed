// All sound is made here: every effect is rendered to a buffer once, so it starts the moment play() is called.
// Music is a slow waltz for a small hours piano, scheduled a few notes at a time from the same kind of buffers.
const TAU = Math.PI * 2; const STORE = 'unclaimed.audio';
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const noise = (seed) => { let a = seed; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x3fffffff - 1; }; };

// tone(d, rate, start, note, length, gain, partials, attack)
function tone(d, R, at, m, len, gain, parts = [[1, 1], [2, 0.3], [3, 0.1]], att = 0.004) {
  const f = hz(m); const i0 = Math.floor(at * R); const n = Math.min(d.length - i0, Math.floor(len * R));
  for (const [mul, amp] of parts) { const w = TAU * f * mul / R; if (f * mul > R * 0.45) continue; const k = Math.exp(-5 * (0.7 + mul * 0.3) / (len * R)); let e = 1; for (let i = 0; i < n; i++) { d[i0 + i] += Math.sin(w * i) * e * amp * gain * Math.min(1, i / (att * R)) * Math.min(1, (n - i) / (0.02 * R)); e *= k; } }
}
// hiss(d, rate, start, length, gain, cutoff low, cutoff high): a soft band of noise with a fast rise
function hiss(d, R, at, len, gain, lo, hi, att = 0.004, seed = 7) {
  const r = noise(seed); const i0 = Math.floor(at * R); const n = Math.min(d.length - i0, Math.floor(len * R)); let a = 0; let b = 0; const ka = 1 - Math.exp(-TAU * hi / R); const kb = 1 - Math.exp(-TAU * lo / R);
  for (let i = 0; i < n; i++) { a += ka * (r() - a); b += kb * (a - b); d[i0 + i] += (a - b) * gain * Math.min(1, i / (att * R)) * (1 - i / n) ** 2; }
}
const thud = (d, R, at, f0, f1, len, gain) => { const i0 = Math.floor(at * R); const n = Math.min(d.length - i0, Math.floor(len * R)); let p = 0; for (let i = 0; i < n; i++) { const t = i / n; p += TAU * (f1 + (f0 - f1) * Math.exp(-t * 7)) / R; d[i0 + i] += Math.sin(p) * gain * (1 - t) ** 2 * Math.min(1, i / (0.002 * R)); } };
const BELL = [[1, 0.8], [2.01, 0.5], [2.98, 0.35], [4.2, 0.22], [5.4, 0.12]]; const WOOD = [[1, 1], [2.7, 0.35], [5.2, 0.12]]; const WARM = [[1, 1], [2, 0.35], [3, 0.12], [4, 0.05]];
const SCALE = [0, 2, 4, 7, 9]; const step = (n) => 57 + SCALE[n % 5] + 12 * Math.floor(n / 5);

export const SOUNDS = {
  shelve: [0.32, (d, R) => { thud(d, R, 0, 190, 80, 0.16, 0.6); hiss(d, R, 0, 0.12, 0.7, 300, 2600); hiss(d, R, 0.07, 0.1, 0.35, 500, 3000, 0.004, 9); }],
  full: [0.9, (d, R) => { thud(d, R, 0, 190, 80, 0.16, 0.5); hiss(d, R, 0, 0.12, 0.6, 300, 2600); tone(d, R, 0.05, 76, 0.7, 0.24, BELL); tone(d, R, 0.12, 81, 0.75, 0.24, BELL); }],
  paper: [0.24, (d, R) => { hiss(d, R, 0, 0.09, 1.1, 1200, 6500); hiss(d, R, 0.06, 0.16, 0.9, 1800, 7500, 0.02, 11); tone(d, R, 0, 81, 0.16, 0.12, WOOD); }],
  place: [0.2, (d, R) => { thud(d, R, 0, 260, 130, 0.1, 0.55); hiss(d, R, 0, 0.07, 0.8, 500, 3500); }],
  back: [0.24, (d, R) => { hiss(d, R, 0, 0.2, 0.9, 400, 2800, 0.03); thud(d, R, 0.05, 160, 90, 0.12, 0.35); }],
  ready: [0.5, (d, R) => { tone(d, R, 0, 69, 0.35, 0.3, WOOD); tone(d, R, 0.09, 74, 0.4, 0.3, WOOD); }],
  claim: [2.2, (d, R) => { hiss(d, R, 0, 0.16, 0.8, 1500, 7000, 0.05); tone(d, R, 0.12, 88, 1.8, 0.34, BELL, 0.001); tone(d, R, 0.3, 88, 1.8, 0.26, BELL, 0.001); [57, 64, 69, 73, 76].forEach((m, i) => tone(d, R, 0.42 + i * 0.07, m, 1.5, 0.17, WARM, 0.01)); }],
  tangled: [0.6, (d, R) => { tone(d, R, 0, 58, 0.3, 0.5, WOOD); tone(d, R, 0.16, 53, 0.4, 0.5, WOOD); hiss(d, R, 0, 0.1, 0.4, 400, 2000); }],
  no: [0.2, (d, R) => { tone(d, R, 0, 52, 0.18, 0.5, WOOD); }],
  buy: [0.8, (d, R) => { hiss(d, R, 0, 0.06, 1, 1500, 7000); thud(d, R, 0.05, 220, 110, 0.12, 0.5); tone(d, R, 0.08, 86, 0.6, 0.24, BELL, 0.001); tone(d, R, 0.15, 91, 0.6, 0.2, BELL, 0.001); }],
  dog: [0.5, (d, R) => { for (const at of [0, 0.2]) { const i0 = Math.floor(at * R); const n = Math.floor(0.13 * R); let p = 0; for (let i = 0; i < n; i++) { const t = i / n; p += TAU * (430 - 210 * t + 160 * Math.sin(t * 3.1)) / R; d[i0 + i] += Math.tanh(Math.sin(p) * 2.4 + Math.sin(p * 2) * 0.8) * 0.42 * Math.sin(t * Math.PI) ** 0.6; } hiss(d, R, at, 0.1, 0.5, 600, 3000); } }],
  dogOff: [0.5, (d, R) => { for (let i = 0; i < 6; i++) hiss(d, R, i * 0.07, 0.05, 1, 300, 1800, 0.004, 20 + i); }],
  tube: [0.4, (d, R) => { hiss(d, R, 0, 0.28, 1.3, 250, 1500, 0.09); thud(d, R, 0.2, 130, 260, 0.14, 0.35); }],
  shelfUp: [1.2, (d, R) => [69, 73, 76, 81].forEach((m, i) => tone(d, R, i * 0.08, m, 0.9, 0.24, BELL, 0.002))],
  decade: [3.6, (d, R) => { for (const [at, len] of [[0, 0.5], [0.62, 1.5]]) for (const m of [62, 65, 69, 71]) { const f = hz(m); const i0 = Math.floor(at * R); const n = Math.floor(len * R); let p = 0; for (let i = 0; i < n; i++) { const t = i / R; const env = Math.min(1, t / 0.07) * Math.min(1, (len - t) / 0.16); p += TAU * f * (1 - 0.02 * Math.max(0, 1 - t / 0.09)) / R; d[i0 + i] += (Math.sin(p) + 0.4 * Math.sin(2 * p) + 0.16 * Math.sin(3 * p)) * 0.13 * env; } } for (let i = 0; i < 9; i++) hiss(d, R, 0.9 + i * 0.27, 0.16, 0.55, 200, 1400, 0.03, 40 + i); }],
  end: [6, (d, R) => { [45, 52, 57, 61, 64, 69, 73, 76, 81, 88].forEach((m, i) => tone(d, R, i * 0.24, m, 4, 0.17, WARM, 0.01)); }],
  tick: [0.08, (d, R) => { tone(d, R, 0, 84, 0.06, 0.4, WOOD); }],
};
for (let i = 0; i < 15; i++) SOUNDS[`pick${i}`] = [0.22, (d, R) => { tone(d, R, 0, step(i), 0.2, 0.42, WOOD, 0.002); hiss(d, R, 0, 0.05, 0.55, 700, 4500); }];

// Eight bars of three beats: a bass note, then two soft chords; the tune wanders over the chord tones.
const BARS = [[50, 57, 60, 65], [46, 57, 62, 65], [41, 57, 60, 64], [48, 55, 60, 64], [50, 57, 60, 65], [43, 58, 62, 65], [45, 55, 61, 64], [50, 57, 62, 65]]; const BEAT = 0.86;

export function render(name, rate) { const [len, fn] = SOUNDS[name]; const d = new Float32Array(Math.ceil(len * rate)); fn(d, rate); let peak = 0; for (const v of d) peak = Math.max(peak, Math.abs(v)); const quiet = { tick: 0.3, tube: 0.42, dogOff: 0.4, dog: 0.38, paper: 0.55, place: 0.55 }[name] || (name.startsWith('pick') ? 0.5 : 0.7); if (peak) for (let i = 0; i < d.length; i++) d[i] *= quiet / peak; return d; }
export function renderNote(m, rate) { const d = new Float32Array(Math.ceil(2.8 * rate)); tone(d, rate, 0, m, 2.7, 0.5, [[1, 1], [2, 0.28], [3, 0.09], [4.02, 0.05]], 0.008); return d; }

export class Audio {
  constructor() { this.on = true; this.music = true; try { const s = JSON.parse(localStorage.getItem(STORE)); if (s) { this.on = s.on !== false; this.music = s.music !== false; } } catch { /* no storage */ } this.buf = {}; this.notes = {}; this.log = []; }
  store() { try { localStorage.setItem(STORE, JSON.stringify({ on: this.on, music: this.music })); } catch { /* no storage */ } }
  // Browsers only allow sound after a click, so the first press starts it.
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; this.ctx = new C({ latencyHint: 'interactive' }); const c = this.ctx;
    this.out = c.createGain(); this.out.gain.value = this.on ? 0.9 : 0; this.out.connect(c.destination); this.sfx = c.createGain(); this.sfx.gain.value = 0.8; this.sfx.connect(this.out); this.mus = c.createGain(); this.mus.gain.value = this.music ? 0.3 : 0; this.mus.connect(this.out);
    const make = (d) => { const b = c.createBuffer(1, d.length, c.sampleRate); b.copyToChannel(d, 0); return b; };
    const names = Object.keys(SOUNDS); const first = ['shelve', 'full', 'paper', 'place', 'tick', 'pick0', 'pick1', 'pick2', 'pick3']; for (const n of first) this.buf[n] = make(render(n, c.sampleRate));
    const rest = names.filter((n) => !this.buf[n]); const more = () => { for (let i = 0; i < 2 && rest.length; i++) { const n = rest.shift(); if (!this.buf[n]) this.buf[n] = make(render(n, c.sampleRate)); } if (rest.length) setTimeout(more, 12); }; setTimeout(more, 30); this.make = make;
    this.bar = 0; this.nextAt = c.currentTime + 1.5; clearInterval(this.timer); this.timer = setInterval(() => this.schedule(), 700);
    document.addEventListener('visibilitychange', () => { if (document.hidden) c.suspend(); else c.resume(); });
  }
  play(name, gain = 1, rate = 1) {
    if (!this.ctx || !this.on) return; if (!this.buf[name]) { if (!SOUNDS[name]) return; this.buf[name] = this.make(render(name, this.ctx.sampleRate)); }
    const s = this.ctx.createBufferSource(); s.buffer = this.buf[name]; s.playbackRate.value = rate; const g = this.ctx.createGain(); g.gain.value = gain; s.connect(g); g.connect(this.sfx); s.start(); if (this.log.length < 400) this.log.push(name);
  }
  pick(n) { const i = Math.min(14, n - 1); this.play(`pick${Math.max(0, i)}`, 0.8); }
  note(m, at, gain) { if (!this.notes[m]) this.notes[m] = this.make(renderNote(m, this.ctx.sampleRate)); const s = this.ctx.createBufferSource(); s.buffer = this.notes[m]; const g = this.ctx.createGain(); g.gain.value = gain; s.connect(g); g.connect(this.mus); s.start(at); }
  schedule() {
    const c = this.ctx; if (!c || c.state !== 'running' || !this.on || !this.music) { if (c) this.nextAt = Math.max(this.nextAt, c.currentTime + 0.3); return; }
    if (this.nextAt < c.currentTime) this.nextAt = c.currentTime + 0.1;
    while (this.nextAt < c.currentTime + 1.6) { const ch = BARS[this.bar % 8]; const t = this.nextAt; const r = Math.random; this.note(ch[0], t, 0.62); for (const b of [1, 2]) for (const m of ch.slice(1)) if (r() < 0.72) this.note(m, t + b * BEAT + r() * 0.02, 0.2 + r() * 0.07); if (this.bar % 16 > 3 && r() < 0.75) this.note(ch[1 + Math.floor(r() * 3)] + 12, t + (r() < 0.5 ? 0 : BEAT * 1.5), 0.36); this.bar++; this.nextAt += BEAT * 3; }
  }
  set(what, v) { this[what] = v; this.store(); if (!this.ctx) return; const t = this.ctx.currentTime; if (what === 'on') this.out.gain.setTargetAtTime(v ? 0.9 : 0, t, 0.02); else this.mus.gain.setTargetAtTime(v ? 0.3 : 0, t, 0.2); }
}
