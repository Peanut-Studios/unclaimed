// A pen that draws the way a hand does: lines that waver, paint that pools at the edges.
const NUM = /[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g;
export function flatten(d) { // an SVG path as lists of points about 2.5 units apart
  const t = d.match(NUM); const out = []; let cur = null; let x = 0; let y = 0; let cx = 0; let cy = 0; let i = 0; let cmd = ''; const num = () => Number(t[i++]);
  const line = (x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x, y1 - y) / 2.5)); for (let k = 1; k <= n; k++) cur.pts.push([x + (x1 - x) * k / n, y + (y1 - y) * k / n]); x = x1; y = y1; };
  const curve = (f, len) => { const n = Math.max(3, Math.round(len / 2.5)); for (let k = 1; k <= n; k++) cur.pts.push(f(k / n)); };
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) cmd = t[i++]; const rel = cmd !== cmd.toUpperCase(); const ox = rel ? x : 0; const oy = rel ? y : 0;
    switch (cmd.toUpperCase()) {
      case 'M': x = ox + num(); y = oy + num(); cur = { pts: [[x, y]], closed: false }; out.push(cur); cmd = rel ? 'l' : 'L'; break;
      case 'L': line(ox + num(), oy + num()); break; case 'H': line(ox + num(), y); break; case 'V': line(x, oy + num()); break;
      case 'C': case 'S': { let a; let b; if (cmd.toUpperCase() === 'C') { a = ox + num(); b = oy + num(); } else { a = 2 * x - cx; b = 2 * y - cy; } const c = ox + num(); const e = oy + num(); const X = ox + num(); const Y = oy + num(); const x0 = x; const y0 = y; curve((u) => { const v = 1 - u; return [v * v * v * x0 + 3 * v * v * u * a + 3 * v * u * u * c + u * u * u * X, v * v * v * y0 + 3 * v * v * u * b + 3 * v * u * u * e + u * u * u * Y]; }, Math.hypot(a - x0, b - y0) + Math.hypot(c - a, e - b) + Math.hypot(X - c, Y - e)); x = X; y = Y; cx = c; cy = e; continue; }
      case 'A': { const r = num(); num(); num(); num(); const sw = num(); const X = ox + num(); const Y = oy + num(); const dx = X - x; const dy = Y - y; const q = Math.hypot(dx, dy); const h = Math.sqrt(Math.max(0, r * r - q * q / 4)) * (sw ? 1 : -1); const mx = (x + X) / 2 - dy / q * h; const my = (y + Y) / 2 + dx / q * h; const a0 = Math.atan2(y - my, x - mx); let a1 = Math.atan2(Y - my, X - mx); if (sw && a1 < a0) a1 += 6.2832; if (!sw && a1 > a0) a1 -= 6.2832; curve((u) => { const a = a0 + (a1 - a0) * u; return [mx + Math.cos(a) * r, my + Math.sin(a) * r]; }, Math.abs(a1 - a0) * r); x = X; y = Y; break; }
      case 'Z': { const [X, Y] = cur.pts[0]; line(X, Y); cur.closed = true; break; }
    }
    cx = x; cy = y;
  }
  return out;
}
const PAPER = '#f8efdb'; const INK = '#2b2723';

// bare: how much of the paper shines through the paint. People get almost none, so that skin and hair keep their colour.
export function handPen(g, { shadeOf, mix, bare = 0.2 }) {
  let n = 0; const rnd = (a) => { const v = Math.sin((n * 12.9898 + a * 78.233)) * 43758.5453; return v - Math.floor(v); };
  const wob = (pts, amp, salt) => { const a = rnd(salt) * 6.3; const b = rnd(salt + 1) * 6.3; const c = rnd(salt + 2) * 6.3; let s = 0; return pts.map(([x, y], i) => { if (i) s += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); return [x + amp * (Math.sin(s * 0.085 + a) * 0.8 + Math.sin(s * 0.21 + b) * 0.45), y + amp * (Math.sin(s * 0.075 + c) * 0.8 + Math.sin(s * 0.24 + a) * 0.45)]; }); };
  const poly = (list) => { const p = new Path2D(); for (const { pts, closed } of list) { pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (closed) p.closePath(); } return p; };
  // A pen line that swells and thins as it goes, and now and then runs dry: one filled ribbon a stretch, which is far quicker than many short strokes.
  const inkLine = (list, color, w, salt, gaps = 0.02) => {
    const p = new Path2D(); const dot = (x, y, r) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, 6.2832, true); }; // the same way round as the ribbon, so that the two add up
    const ribbon = (run) => {
      if (run.length < 2) return; const a = []; const b = [];
      run.forEach(([x, y, r], i) => { const [x0, y0] = run[Math.max(0, i - 1)]; const [x1, y1] = run[Math.min(run.length - 1, i + 1)]; const q = Math.hypot(x1 - x0, y1 - y0) || 1; const nx = -(y1 - y0) / q * r; const ny = (x1 - x0) / q * r; a.push([x + nx, y + ny]); b.push([x - nx, y - ny]); });
      a.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); b.reverse().forEach(([x, y]) => p.lineTo(x, y)); p.closePath();
      dot(...run[0]); dot(...run[run.length - 1]);
      for (let i = 1; i < run.length - 1; i++) { const ux = run[i][0] - run[i - 1][0]; const uy = run[i][1] - run[i - 1][1]; const vx = run[i + 1][0] - run[i][0]; const vy = run[i + 1][1] - run[i][1]; if (ux * vx + uy * vy < 0.75 * Math.hypot(ux, uy) * Math.hypot(vx, vy)) dot(...run[i]); } // round the corners
    };
    for (const { pts } of list) {
      let s = rnd(salt) * 9; let run = [];
      pts.forEach(([x, y], i) => {
        if (i) s += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
        if (i && rnd(salt + 5 + Math.floor(s / 9)) < gaps) { ribbon(run); run = []; }
        run.push([x, y, w / 2 * (0.72 + 0.34 * Math.sin(s * 0.06 + salt) + 0.16 * Math.sin(s * 0.19))]);
      });
      ribbon(run);
    }
    g.fillStyle = color; g.fill(p);
  };
  const box = (list) => { let a = 99, b = 99, c = -99, d = -99; for (const { pts } of list) for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
  // A painted shape: bare paper inside the line, paint that misses it a little, pools and a darker edge, a shadow side, then the ink.
  const shape = (raw, c, w = 5) => {
    n++; const list = raw.map((r) => ({ ...r, closed: true })); const [x0, y0, x1, y1] = box(list); const big = Math.max(x1 - x0, y1 - y0); const small = big < 16; const off = small ? 0 : 1.1;
    const line = list.map((r) => ({ ...r, pts: wob(r.pts, small ? 0.35 : 0.9, 1) })); const L = poly(line);
    const P = poly(list.map((r) => ({ ...r, pts: wob(r.pts, small ? 0.3 : 1.5, 7).map(([x, y]) => [x + off, y + off]) })));
    g.fillStyle = bare < 0.1 ? c : PAPER; g.fill(L); g.save(); g.clip(L); g.fillStyle = mix(c, PAPER, w ? bare : 0.05); g.fill(P);
    if (!small && w) {
      g.save(); g.clip(P);
      for (let i = 0; i < (big > 40 ? 4 : 2); i++) {
        const r = big * (0.2 + rnd(20 + i) * 0.25); const gx = x0 + rnd(30 + i) * (x1 - x0); const gy = y0 + rnd(40 + i) * (y1 - y0); const pool = g.createRadialGradient(gx, gy, r * 0.75, gx, gy, r);
        pool.addColorStop(0, `${c}3c`); pool.addColorStop(0.85, `${c}66`); pool.addColorStop(1, `${c}00`); g.fillStyle = pool; g.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 10);
      }
      g.restore();
    }
    const shadow = (m, color) => { const s = new Path2D(); s.rect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40); s.addPath(P, new DOMMatrix([1, 0, 0, 1, -w * m, -w * m * 0.85])); g.save(); g.clip(P); g.fillStyle = color; g.fill(s, 'evenodd'); g.restore(); };
    if (w) { shadow(2.1, `${c}88`); shadow(1.1, `${shadeOf(c)}66`); }
    g.strokeStyle = `${mix(c, shadeOf(c), 0.4)}aa`; g.lineWidth = small ? 1 : 2; g.stroke(P); g.restore();
    inkLine(line, INK, small ? 1.6 : 2.5, 3, 0.03);
  };
  const rr = (x, y, w, h, r) => { const q = Math.max(0.1, Math.min(r, w / 2, h / 2)); const c = q * 0.55; return `M${x + q} ${y}H${x + w - q}C${x + w - q + c} ${y} ${x + w} ${y + q - c} ${x + w} ${y + q}V${y + h - q}C${x + w} ${y + h - q + c} ${x + w - q + c} ${y + h} ${x + w - q} ${y + h}H${x + q}C${x + q - c} ${y + h} ${x} ${y + h - q + c} ${x} ${y + h - q}V${y + q}C${x} ${y + q - c} ${x + q - c} ${y} ${x + q} ${y}Z`; };
  const el = (x, y, a, b) => { const p = a * 0.552; const q = b * 0.552; return `M${x + a} ${y}C${x + a} ${y + q} ${x + p} ${y + b} ${x} ${y + b}C${x - p} ${y + b} ${x - a} ${y + q} ${x - a} ${y}C${x - a} ${y - q} ${x - p} ${y - b} ${x} ${y - b}C${x + p} ${y - b} ${x + a} ${y - q} ${x + a} ${y}Z`; };
  const k = { g, d: (d, c, w) => shape(flatten(d), c, w), r: (x, y, w, h, r, c, s) => shape(flatten(rr(x, y, w, h, r)), c, s), e: (x, y, a, b, c, s) => shape(flatten(el(x, y, a, b)), c, s),
    l: (d, c, w = 4) => { n++; const list = flatten(d).map((r) => ({ ...r, pts: wob(r.pts, w > 3 ? 0.8 : 0.6, 1) })); if (w >= 4) { inkLine(list, INK, w + 4, 3, 0); inkLine(list, mix(c, PAPER, bare), w + 0.2, 3, 0); g.save(); g.translate(w * 0.12, w * 0.12); inkLine(list, c, w * 0.6, 3, 0); g.restore(); } else inkLine(list, c, w * 1.05, 3, 0.02); },
    o: (x, y, a, b, c, w) => k.l(el(x, y, a, b), c, w),
    t: (x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); } };
  return k;
}
