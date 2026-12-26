// Turns things.js drawings into cached sprites: colour, stitched sign, paper tag and a dark rim so that
// things stay readable in a heap. Also draws the signs themselves and the owners' portraits.
import { THINGS, COLORS, PLAIN, pen, mix, tagSpot } from './things.js';

const INK = '#1e3038';
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

// The signs people mark their things with. Each fills a -10..10 box in the current fill colour.
const SIGNS = {
  anchor: (g) => { g.lineWidth = 3; g.stroke(new Path2D('M0 -5V8M-5 -1H5M-8 2C-7 9 7 9 8 2')); g.beginPath(); g.arc(0, -7, 2.4, 0, 7); g.lineWidth = 2; g.stroke(); },
  bee: (g) => { g.save(); g.globalAlpha *= 0.55; g.beginPath(); g.ellipse(-5, -5, 5, 3.4, 0.6, 0, 7); g.ellipse(5, -5, 5, 3.4, -0.6, 0, 7); g.fill(); g.restore(); g.fill(new Path2D('M-5 -2H5V1H-5ZM-6 2.500H6L5 5.500H-5ZM-3.500 7H3.500L0 10Z')); circle(g, 0, -5, 3); },
  star: (g) => g.fill(new Path2D('M0 -10L2.900 -3.500L9.800 -2.900L4.600 1.700L6.200 8.500L0 4.900L-6.200 8.500L-4.600 1.700L-9.800 -2.900L-2.900 -3.500Z')),
  leaf: (g) => { g.lineWidth = 2.4; g.stroke(new Path2D('M0 5V11')); g.fill(new Path2D('M0 -11C11 -4 10 7 0 8C-10 7 -11 -4 0 -11Z')); g.save(); g.strokeStyle = '#f4e8ca'; g.lineWidth = 1.5; g.stroke(new Path2D('M0 -6V7M0 1L-5 -3M0 1L5 -3M0 5L-5 2M0 5L5 2')); g.restore(); },
  wave: (g) => { g.lineWidth = 3; g.stroke(new Path2D('M-9 -4C-6 -9 -3 -9 0 -4S6 1 9 -4M-9 4C-6 -1 -3 -1 0 4S6 9 9 4')); },
  cat: (g) => { g.fill(new Path2D('M-8 -9L-3 -5H3L8 -9V2C8 10 -8 10 -8 2Z')); g.save(); g.fillStyle = '#f4e8ca'; circle(g, -3.4, 0, 1.5); circle(g, 3.4, 0, 1.5); g.restore(); },
  fish: (g) => { g.fill(new Path2D('M-10 0C-5 -8 3 -7 5 -1L10 -6V6L5 1C3 7 -5 8 -10 0Z')); g.save(); g.fillStyle = '#f4e8ca'; circle(g, -5, -1.4, 1.4); g.restore(); },
  moon: (g) => g.fill(new Path2D('M3 -9.500C-4 -5 -4 5 4 9.500C-6 11 -10 4 -10 0S-6 -11 3 -9.500Z')),
  bell: (g) => { g.fill(new Path2D('M-2 -9H2V-7C7 -6 6 1 9 5H-9C-6 1 -7 -6 -2 -7Z')); circle(g, 0, 7.4, 2.4); },
  feather: (g) => { g.lineWidth = 1.8; g.stroke(new Path2D('M3 -7C-1 0 -5 6 -8 11')); g.fill(new Path2D('M9 -11C0 -10 -7 -5 -7 5L-3 3L-5 7C2 7 4 3 5 0L1 1L7 -3C9 -5 9 -8 9 -11Z')); g.save(); g.strokeStyle = '#f4e8ca'; g.lineWidth = 1.2; g.stroke(new Path2D('M6 -8C1 -3 -2 2 -4 6')); g.restore(); },
  crown: (g) => g.fill(new Path2D('M-9 7L-10 -6L-4 0L0 -8L4 0L10 -6L9 7Z')),
  snow: (g) => { g.lineWidth = 2.2; for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 3); g.stroke(new Path2D('M0 -10V10M-3 -8L0 -5L3 -8M-3 8L0 5L3 8')); g.restore(); } },
  hare: (g) => { g.fill(new Path2D('M-5 0C-9 -10 -3 -13 -1 -2H1C3 -13 9 -10 5 0C9 9 -9 9 -5 0Z')); g.save(); g.fillStyle = '#f4e8ca'; circle(g, -2.4, 2, 1.1); circle(g, 2.4, 2, 1.1); g.restore(); },
  sun: (g) => { circle(g, 0, 0, 5); g.lineWidth = 2.2; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.stroke(new Path2D('M0 -7V-10')); g.restore(); } },
  acorn: (g) => { g.fill(new Path2D('M-7 0H7C7 6 2 8 0 10.500C-2 8 -7 6 -7 0Z')); g.fill(new Path2D('M-9 -2C-9 -9 9 -9 9 -2ZM-1 -10H2V-6H-1Z')); },
  key: (g) => { g.lineWidth = 2.8; g.beginPath(); g.arc(-5, -4, 4, 0, 7); g.stroke(); g.stroke(new Path2D('M-2 -1L8 8M4 4.500L7 1.500M7 7.500L10 5')); },
  heart: (g) => g.fill(new Path2D('M0 9C-14 -1 -8 -11 0 -4C8 -11 14 -1 0 9Z')),
  rose: (g) => { for (let i = 0; i < 5; i++) circle(g, Math.cos(i * 1.257 - 1.57) * 5.2, Math.sin(i * 1.257 - 1.57) * 5.2, 4.3); g.save(); g.fillStyle = '#f4e8ca'; circle(g, 0, 0, 2.5); g.restore(); },
  thistle: (g) => { g.fill(new Path2D('M-8 -10L-3 -6L0 -11L3 -6L8 -10L5 -1H-5Z')); circle(g, 0, 2.6, 5); g.lineWidth = 2; g.stroke(new Path2D('M0 6V11M0 10L5 7')); },
  lantern: (g) => { g.lineWidth = 1.9; g.stroke(new Path2D('M-5 -5C-6 -12 6 -12 5 -5')); g.fill(new Path2D('M-6 -6H6V-3.500H-6ZM-8 6.500H8V10H-8Z')); g.stroke(new Path2D('M-5 -3L-7 7M5 -3L7 7')); g.save(); g.fillStyle = '#e2702a'; g.fill(new Path2D('M0 -3.500C5 1 3.500 6 0 6S-5 1 0 -3.500Z')); g.restore(); },
};

export function drawSign(g, sign, x, y, size, color = INK) {
  g.save(); g.translate(x, y); g.scale(size / 20, size / 20); g.fillStyle = color; g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
  SIGNS[sign](g); g.restore();
}

// look = { key, color (a name, or null for plain), sign, tag, plain }
export function paintThing(g, look) {
  const [, , , mx, my, ms, draw] = THINGS[look.key];
  const C = look.color ? COLORS[look.color] : PLAIN[(look.plain || 0) % PLAIN.length];
  g.save(); draw(pen(g), C); g.restore();
  if (look.sign) {
    const r = Math.max(14.5, ms * 0.66);
    g.fillStyle = 'rgba(16,30,36,.45)'; circle(g, mx + 1.2, my + 1.5, r + 1); g.fillStyle = '#f6ecd2'; circle(g, mx, my, r);
    drawSign(g, look.sign, mx, my, r * 1.42);
  }
}

function paintTag(g, key) {
  const [x, y] = tagSpot(key);
  g.save(); g.strokeStyle = '#f6ecd2'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 9, y + 6); g.quadraticCurveTo(x - 2, y - 8, x + 4, y - 2); g.stroke();
  g.translate(x + 3, y - 2); g.rotate(0.5); g.fillStyle = '#c79a3c'; g.fill(new Path2D('M0 0L7 -8H30V8H7Z')); g.fillStyle = '#fff3cf'; g.fill(new Path2D('M0 -1.500L7 -9.500H29V6H7Z'));
  g.fillStyle = '#c9402e'; circle(g, 8, -1.6, 2.3); g.strokeStyle = '#a3906a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(14, -4); g.lineTo(25, -4); g.moveTo(14, 1); g.lineTo(22, 1); g.stroke(); g.restore();
}

export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

// A sprite is a square canvas holding a -64..64 unit box at `px` pixels per unit.
export function makeSprite(look, px, rim = 2.6) {
  const S = 128 * px; const a = canvas(S, S); const g = a.getContext('2d');
  g.setTransform(px, 0, 0, px, S / 2, S / 2);
  paintThing(g, look); if (look.tag) paintTag(g, look.key);
  if (!rim) return a;
  const sil = canvas(S, S); const s = sil.getContext('2d'); s.drawImage(a, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#10262b'; s.fillRect(0, 0, S, S);
  const out = canvas(S, S); const o = out.getContext('2d');
  const d = rim * px; o.globalAlpha = 0.95;
  for (let i = 0; i < 8; i++) o.drawImage(sil, Math.cos(i * 0.785) * d, Math.sin(i * 0.785) * d);
  o.globalAlpha = 0.35; o.drawImage(sil, d * 1.4, d * 2.1); o.globalAlpha = 1; o.drawImage(a, 0, 0);
  return out;
}

export class Sprites {
  constructor(px) { this.px = px; this.map = new Map(); }
  get(look) {
    const id = `${look.key}|${look.color}|${look.sign}|${look.tag ? 1 : 0}|${look.color ? 0 : look.plain % 4}`;
    let s = this.map.get(id);
    if (!s) { s = makeSprite(look, this.px); this.map.set(id, s); }
    return s;
  }
}

// ------------------------------------------------------------------ people, as poster portraits
const SKINS = { s1: '#f0c7a2', s2: '#e2ac82', s3: '#c98d62', s4: '#a56b45', s5: '#74462e' };
const HAIR = { k: '#23262b', n: '#6b4229', g: '#c4622d', y: '#e3b75a', w: '#e9e4d6' };
// face: tokens from owners-*.js, such as 's5 afro k specs'. 'soft' and 'grin' are moods; the clothes follow from the rest. Draws a bust in a 200 x 220 box.
export function drawPortrait(g, face, colorName, sign) {
  const T = new Set(face.split(' ')); const k = pen(g); const has = (x) => T.has(x);
  const skin = SKINS[[...T].find((x) => SKINS[x])] || SKINS.s2; const hair = HAIR[[...T].find((x) => HAIR[x])] || HAIR.n;
  const C = COLORS[colorName] || '#7f8f92'; const dark = mix(C, '#12262c', 0.45);
  g.save(); g.beginPath(); g.rect(0, 0, 200, 220); g.clip();
  const bg = g.createLinearGradient(0, 0, 0, 220); bg.addColorStop(0, '#16404a'); bg.addColorStop(1, '#2c6b62'); g.fillStyle = bg; g.fillRect(0, 0, 200, 220);
  g.fillStyle = 'rgba(255,214,120,.20)'; g.fill(new Path2D('M40 0H120L220 220H-10Z')); g.fillStyle = 'rgba(255,225,150,.20)'; g.fill(new Path2D('M62 0H98L170 220H40Z'));
  if (has('ghost')) g.globalAlpha = 0.72;
  g.translate(100, has('child') ? 134 : 112); if (has('child')) g.scale(0.84, 0.84);
  if (has('long') || has('veil')) k.d('M-44 -22C-52 -76 52 -76 44 -22C48 12 52 40 44 62H-44C-52 40 -48 12 -44 -22Z', hair, 9);
  if (has('bob')) k.d('M-46 -18C-50 -72 50 -72 46 -18V20H-46Z', hair, 8);
  if (has('pony')) k.d('M28 -40C70 -40 66 10 52 34C50 10 44 -8 26 -20Z', hair, 6);
  if (has('afro')) k.e(0, -26, 60, 54, hair, 10);
  k.d('M-78 120C-78 62 -44 50 -18 46H18C44 50 78 62 78 120Z', C, 13);
  const wear = [...`${face}${colorName}${sign}`].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7) % 4; k.r(-15, 18, 30, 40, 8, skin, 7);
  if (wear === 0) { k.d('M-24 46L0 78L24 46L34 52L6 100H-6L-34 52Z', dark, 0); k.d('M-15 46L0 66L15 46Z', '#f4e8ca', 3); } // coat over a shirt
  else if (wear === 1) { k.r(-23, 36, 46, 24, 8, mix(C, '#fff0c0', 0.25), 6); k.l('M-21 48H21', dark, 2.5); } // roll neck
  else if (wear === 2) { k.d('M-20 45L0 88L20 45L10 44H-10Z', '#f4e8ca', 3); k.l('M0 88V120', dark, 4); for (const y of [96, 108]) k.e(8, y, 3.4, 3.4, '#dcab45', 1); } // cardigan
  else { k.d('M-22 45C-14 62 14 62 22 45L16 44C10 54 -10 54 -16 44Z', dark, 0); g.save(); g.clip(new Path2D('M-78 120C-78 62 -44 50 -18 46H18C44 50 78 62 78 120Z')); g.fillStyle = mix(C, '#fff0c0', 0.45); for (const y of [74, 94, 112]) g.fillRect(-80, y, 160, 7); g.restore(); } // stripes
  k.e(-37, -10, 7, 10, skin, 3); k.e(37, -10, 7, 10, skin, 3);
  k.d('M-36 -26C-36 -62 36 -62 36 -26V-4C36 22 16 36 0 36S-36 22 -36 -4Z', skin, 9);
  // face: two eyes, a nose plane and a small mouth
  g.fillStyle = '#23303a'; circle(g, -14, -8, 3.4); circle(g, 14, -8, 3.4); g.fillStyle = mix(skin, '#8a3f2a', 0.3); g.fill(new Path2D('M0 -8L7 9H-2Z'));
  const mouth = () => {
    g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = '#7d3b30'; if (!has('grin')) { g.stroke(new Path2D(has('soft') ? 'M-7 19.500C-3 21 4 21 8 19.500' : 'M-9 18C-4 23 5 23 10 17')); return; }
    g.fillStyle = '#7d3b30'; g.fill(new Path2D('M-12 15C-8 29 9 29 13 15Z')); g.fillStyle = '#f8f0dc'; g.fill(new Path2D('M-9 16.500H10L8.500 20H-7.500Z'));
  };
  mouth(); g.strokeStyle = mix(hair, '#23303a', 0.3); g.stroke(new Path2D(has('soft') ? 'M-21 -15L-9 -20.500M9 -20.500L21 -15' : has('grin') ? 'M-20 -19C-16 -23 -12 -23 -9 -20M9 -20C12 -23 16 -23 20 -19' : 'M-20 -17L-9 -19M9 -19L20 -17'));
  if (has('beard')) k.d('M-37 -4C-30 10 -16 8 -10 12C-4 8 4 8 10 12C16 8 30 10 37 -4C40 30 18 50 0 50S-40 30 -37 -4Z', hair, 7);
  if (has('beard')) mouth();
  if (has('tash')) k.d('M0 10C10 6 20 10 26 18C14 20 6 18 0 15C-6 18 -14 20 -26 18C-20 10 -10 6 0 10Z', hair, 2);
  if (has('short')) k.d('M-39 -18C-44 -72 44 -72 39 -18C32 -30 24 -36 10 -38C-8 -32 -28 -34 -39 -18Z', hair, 7);
  if (has('curly')) for (const [x, y] of [[-34, -26], [-28, -44], [-12, -54], [8, -56], [26, -46], [35, -28]]) k.e(x, y, 15, 15, hair, 5);
  if (has('bob') || has('long') || has('pony') || has('bun')) k.d('M-40 -14C-46 -74 46 -74 40 -14C34 -34 20 -42 -8 -42C-22 -40 -34 -30 -40 -14Z', hair, 6);
  if (has('bun')) k.e(0, -68, 18, 15, hair, 5);
  if (has('afro')) k.d('M-40 -20C-34 -58 34 -58 40 -20C28 -36 -28 -36 -40 -20Z', hair, 5);
  if (has('bald')) k.d('M-39 -20C-42 -34 -34 -38 -32 -38L-34 -14ZM39 -20C42 -34 34 -38 32 -38L34 -14Z', hair, 0);
  const hat = mix(C, '#1b2c33', 0.55);
  if (has('cap')) { k.d('M-42 -30C-42 -76 42 -76 42 -30Z', hat, 7); k.d('M-44 -30C-20 -40 30 -40 52 -22C30 -18 -20 -20 -44 -26Z', '#1b2c33', 3); }
  if (has('flat')) { k.d('M-46 -30C-48 -66 26 -78 46 -34C24 -40 -10 -38 -46 -26Z', hat, 7); k.d('M-46 -30C-10 -42 28 -42 52 -26C30 -20 -20 -20 -46 -26Z', hat, 4); }
  if (has('beanie')) { k.d('M-41 -26C-46 -84 46 -84 41 -26Z', C, 8); k.r(-44, -36, 88, 16, 7, mix(C, '#fff0c0', 0.3), 4); }
  if (has('bowler')) { k.d('M-36 -38C-40 -88 40 -88 36 -38Z', '#2a3a42', 8); k.d('M-60 -38C-30 -28 30 -28 60 -38C54 -18 -54 -18 -60 -38Z', '#2a3a42', 5); k.r(-37, -46, 74, 9, 0, C, 2); }
  if (has('tophat')) { k.d('M-34 -34L-38 -106H38L34 -34Z', '#2a3a42', 9); k.r(-35, -50, 70, 13, 0, C, 3); k.e(0, -32, 60, 10, '#2a3a42', 4); }
  if (has('cloche')) { k.d('M-46 -8C-52 -84 52 -84 46 -8C34 -26 -30 -32 -46 -8Z', C, 9); k.d('M-46 -28C-20 -42 20 -42 46 -28V-20C20 -34 -20 -34 -46 -18Z', dark, 2); }
  if (has('sunhat')) { k.e(0, -34, 78, 17, '#e6c987', 7); k.d('M-34 -36C-34 -82 34 -82 34 -36Z', '#e6c987', 6); k.d('M-35 -46C-14 -36 14 -36 35 -46V-36C14 -26 -14 -26 -35 -36Z', C, 3); }
  if (has('helmet')) { k.d('M-44 -26C-48 -84 48 -84 44 -26Z', hat, 9); k.r(-50, -32, 100, 11, 5, dark, 3); }
  if (has('turban')) { k.d('M-46 -20C-56 -86 56 -86 46 -20C24 -40 -24 -40 -46 -20Z', C, 8); k.l('M-44 -30C-10 -50 10 -62 30 -66M44 -30C10 -50 -10 -62 -30 -66', dark, 4); k.e(0, -46, 8, 8, '#dcab45', 3); }
  if (has('headscarf')) { k.d('M-44 -2C-54 -80 54 -80 44 -2C36 -36 -36 -36 -44 -2Z', C, 8); k.d('M-44 -6C-40 20 -20 40 0 44L-14 56C-40 40 -52 14 -44 -6ZM44 -6C40 20 20 40 0 44L14 56C40 40 52 14 44 -6Z', C, 4); }
  if (has('hijab')) k.d('M-46 0C-56 -86 56 -86 46 0C48 30 60 50 52 74H-52C-60 50 -48 30 -46 0ZM-32 -8C-32 20 -14 36 0 36S32 20 32 -8C30 -44 -30 -44 -32 -8Z', C, 0);
  if (has('specs')) { g.lineWidth = 3.4; g.strokeStyle = '#1e2c34'; for (const x of [-15, 15]) { g.beginPath(); g.arc(x, -8, 11, 0, 7); g.fillStyle = 'rgba(200,235,230,.25)'; g.fill(); g.stroke(); } g.stroke(new Path2D('M-4 -9H4M-26 -10L-36 -13M26 -10L36 -13')); }
  if (sign) { g.fillStyle = '#f6ecd2'; circle(g, 44, 78, 12); drawSign(g, sign, 44, 78, 16); }
  g.restore();
}
