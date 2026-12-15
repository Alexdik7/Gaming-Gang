// Partikelsystem für Kampfeffekte – gezeichnet in voller Auflösung über der Pixel-Szene.
// Weiche Leuchtpunkte (additiv) für Feuer/Licht/Funken, Rauch und Staub, Tropfen, Blätter, Gesteinsbrocken, Windstreifen, Schockringe, verästelte Blitze.
const SPR = new Map();
function sprite(col) { let s = SPR.get(col); if (s) return s; s = document.createElement('canvas'); s.width = s.height = 48; const c = s.getContext('2d'), g = c.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, col); g.addColorStop(0.35, col + 'c0'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 48, 48); SPR.set(col, s); return s; }
export const RAMP = {
  fire: ['#fff6d0', '#ffd848', '#ff9a20', '#e8481a', '#8a2a18', '#3a2420'], ember: ['#fff0a0', '#ffb030', '#e8501a'], smoke: ['#5a5058', '#6a626a', '#7a747a'], steam: ['#f4f8ff', '#e0ecf4', '#d0dce8'],
  water: ['#f0fbff', '#9ad8ff', '#4aa8f0', '#2a78d0'], mist: ['#ffffff', '#e8f6ff', '#c8e8fa'], dust: ['#e8d8b8', '#c8b088', '#a89068'], leaf: ['#b8f08a', '#63bd68', '#3a9455'],
  spark: ['#ffffff', '#fff8a0', '#f2d040'], light: ['#ffffff', '#fff8d0', '#ffe890'], dark: ['#c8a8ff', '#8060b8', '#3a2a58', '#1a1028'], wind: ['#ffffff', '#e0f8ff', '#a8e0f0'], heal: ['#ffffff', '#b8ffd0', '#7dffb0'], rock: ['#c8b090', '#8a6a48', '#5a4430'],
};
const rnd = (a, b) => a + Math.random() * (b - a);
export class Vfx {
  constructor() { this.p = []; this.em = []; this.bolts = []; this.beams = []; }
  clear() { this.p.length = this.em.length = this.bolts.length = this.beams.length = 0; }
  // Einzelteilchen. kind: glow | smoke | drop | leaf | rock | spark | streak | ring | feather
  add(o) { this.p.push({ kind: 'glow', vx: 0, vy: 0, g: 0, drag: 0, l: 0.5, s0: 4, s1: 0, a: 1, add: true, ramp: RAMP.fire, rot: 0, vr: 0, turb: 0, ...o, ml: o.l ?? 0.5 }); }
  // Dauer-Quelle: ruft fn(k) rate-mal pro Sekunde über dur Sekunden
  emit(dur, rate, fn) { this.em.push({ t: 0, dur, rate, acc: 0, fn }); }
  update(dt) {
    for (const e of this.em) { e.t += dt; e.acc += dt * e.rate; while (e.acc >= 1) { e.acc -= 1; e.fn(Math.min(1, e.t / e.dur)); } } this.em = this.em.filter(e => e.t < e.dur);
    for (const q of this.p) { if (q.turb) { q.vx += Math.sin(q.y * 0.21 + q.l * 17) * q.turb * dt; q.vy += Math.cos(q.x * 0.19 + q.l * 13) * q.turb * dt * 0.5; } if (q.drag) { const d = Math.max(0, 1 - q.drag * dt); q.vx *= d; q.vy *= d; } q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; q.l -= dt; if (q.floor && q.y > q.floor && q.vy > 0) { q.y = q.floor; q.vy *= -0.35; q.vx *= 0.6; q.vr *= 0.5; } }
    this.p = this.p.filter(q => q.l > 0);
    for (const b of this.bolts) { b.t += dt; b.re -= dt; if (b.re <= 0) { b.re = 0.045; b.pts = bolt(b.x0, b.y0, b.x1, b.y1, b.jag, b.branch); } } this.bolts = this.bolts.filter(b => b.t < b.dur);
    for (const b of this.beams) b.t += dt; this.beams = this.beams.filter(b => b.t < b.dur);
  }
  // ---------------------------------------------------------------- Quellen
  fire(x, y, n = 10, o = {}) { for (let i = 0; i < n; i++) this.add({ x: x + rnd(-1, 1) * (o.w ?? 8), y: y + rnd(-1, 1) * (o.h ?? 4), vx: rnd(-14, 14) + (o.vx || 0), vy: -rnd(30, 80) * (o.up ?? 1) + (o.vy || 0), l: rnd(0.3, 0.65) * (o.life ?? 1), s0: rnd(5, 9) * (o.size ?? 1), s1: 1, ramp: RAMP.fire, turb: 60, drag: 1.2 }); }
  embers(x, y, n = 6, sp = 80) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(sp * 0.3, sp); this.add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: 90, l: rnd(0.35, 0.8), s0: 1.4, ramp: RAMP.ember, drag: 1 }); } }
  smoke(x, y, n = 5, o = {}) { for (let i = 0; i < n; i++) this.add({ kind: 'smoke', add: false, x: x + rnd(-8, 8), y: y + rnd(-4, 4), vx: rnd(-12, 12), vy: -rnd(14, 34), l: rnd(0.6, 1.1), s0: rnd(5, 8), s1: rnd(12, 18), a: o.a ?? 0.38, ramp: o.ramp || RAMP.smoke, drag: 0.8 }); }
  dust(x, y, n = 8, o = {}) { for (let i = 0; i < n; i++) this.add({ kind: 'smoke', add: false, x: x + rnd(-6, 6), y: y + rnd(-2, 2), vx: rnd(-1, 1) * (o.sp ?? 50), vy: -rnd(4, 26), l: rnd(0.4, 0.8), s0: rnd(3, 6), s1: rnd(9, 14), a: 0.5, ramp: RAMP.dust, drag: 2.4 }); }
  sparks(x, y, n = 12, ramp = RAMP.spark, sp = 140) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(sp * 0.3, sp); this.add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 160, l: rnd(0.15, 0.4), s0: 1.6, ramp, drag: 2 }); } }
  burst(x, y, n, ramp, sp = 90, size = 5) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(sp * 0.2, sp); this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: rnd(0.25, 0.55), s0: rnd(size * 0.6, size * 1.3), s1: 0.5, ramp, drag: 3 }); } }
  drops(x, y, n, dx = 0, dy = -1, sp = 120, floor) { for (let i = 0; i < n; i++) { const a = Math.atan2(dy, dx) + rnd(-0.7, 0.7), v = rnd(sp * 0.4, sp); this.add({ kind: 'drop', add: false, x: x + rnd(-4, 4), y: y + rnd(-4, 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 420, l: rnd(0.4, 0.9), s0: rnd(1.6, 3), ramp: RAMP.water, floor }); } }
  mist(x, y, n = 6) { for (let i = 0; i < n; i++) this.add({ kind: 'smoke', add: false, x: x + rnd(-12, 12), y: y + rnd(-6, 6), vx: rnd(-20, 20), vy: -rnd(6, 24), l: rnd(0.5, 0.9), s0: rnd(5, 8), s1: rnd(12, 18), a: 0.3, ramp: RAMP.mist, drag: 1.5 }); }
  leaves(x, y, n, vx = 0, vy = 0, sp = 70) { for (let i = 0; i < n; i++) this.add({ kind: 'leaf', add: false, x: x + rnd(-8, 8), y: y + rnd(-8, 8), vx: vx + rnd(-sp, sp), vy: vy + rnd(-sp, sp * 0.3), g: 70, drag: 1.4, turb: 90, l: rnd(0.7, 1.3), s0: rnd(3, 5), rot: rnd(0, 6), vr: rnd(-9, 9), ramp: RAMP.leaf }); }
  rocks(x, y, n, sp = 130, floor) { for (let i = 0; i < n; i++) { const a = rnd(-2.6, -0.5), v = rnd(sp * 0.4, sp); this.add({ kind: 'rock', add: false, x: x + rnd(-6, 6), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 520, l: rnd(0.6, 1), s0: rnd(2.5, 5.5), rot: rnd(0, 6), vr: rnd(-12, 12), ramp: RAMP.rock, floor }); } }
  feathers(x, y, n, col = '#f0f4f8') { for (let i = 0; i < n; i++) this.add({ kind: 'feather', add: false, x, y, vx: rnd(-70, 70), vy: rnd(-90, -10), g: 60, drag: 2.2, turb: 70, l: rnd(0.8, 1.4), s0: rnd(3, 5), rot: rnd(0, 6), vr: rnd(-6, 6), col }); }
  ring(x, y, col, r = 40, l = 0.35, flat = 0.4, w = 3) { this.add({ kind: 'ring', add: true, x, y, l, s0: 4, s1: r, col, flat, w }); }
  streaks(x0, y0, x1, y1, n, ramp = RAMP.wind, spread = 26) { const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1; for (let i = 0; i < n; i++) { const off = rnd(-spread, spread), v = rnd(260, 420); this.add({ kind: 'streak', x: x0 - dy / d * off + rnd(-10, 10), y: y0 + dx / d * off + rnd(-10, 10), vx: dx / d * v, vy: dy / d * v, l: d / v * rnd(0.9, 1.4), s0: rnd(10, 22), a: 0.7, ramp }); } }
  bolt(x0, y0, x1, y1, dur = 0.3, o = {}) { this.bolts.push({ x0, y0, x1, y1, dur, t: 0, re: 0, jag: o.jag ?? 12, branch: o.branch ?? 2, w: o.w ?? 2.4, col: o.col || '#fff8a0', pts: null }); }
  beam(x0, y0, x1, y1, dur, col = '#fff2b0', w = 12) { this.beams.push({ x0, y0, x1, y1, dur, t: 0, col, w }); }
  // ---------------------------------------------------------------- Zeichnen
  draw(c) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const b of this.beams) { const k = b.t / b.dur, w = Math.sin(Math.min(1, k * 1.15) * Math.PI) * b.w * (0.85 + Math.sin(b.t * 60) * 0.15); if (w <= 0.2) continue; c.globalCompositeOperation = 'lighter'; for (const [m, col, a] of [[2.6, b.col, 0.25], [1.4, b.col, 0.6], [0.55, '#ffffff', 1]]) { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w * m; c.beginPath(); c.moveTo(b.x0, b.y0); c.lineTo(b.x1, b.y1); c.stroke(); } }
    for (const q of this.p) {
      const k = 1 - q.l / q.ml, R = q.ramp, col = q.col || R[Math.min(R.length - 1, Math.floor(k * R.length))], s = q.s0 + (q.s1 - q.s0) * k, a = q.a * (k < 0.12 ? k / 0.12 : k > 0.6 ? (1 - k) / 0.4 : 1);
      c.globalCompositeOperation = q.add ? 'lighter' : 'source-over'; c.globalAlpha = Math.max(0, a);
      if (q.kind === 'glow' || q.kind === 'smoke') { if (s > 0.3) { const sp = sprite(col); if (q.add) { c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.max(0, a) * 0.7; c.drawImage(sp, q.x - s, q.y - s, s * 2, s * 2); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, a) * 0.45; } c.drawImage(sp, q.x - s, q.y - s, s * 2, s * 2); } }
      else if (q.kind === 'spark') { const v = Math.hypot(q.vx, q.vy) || 1, len = Math.min(9, v * 0.035) + 1; c.strokeStyle = col; c.lineWidth = q.s0; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx / v * len, q.y - q.vy / v * len); c.stroke(); }
      else if (q.kind === 'streak') { const v = Math.hypot(q.vx, q.vy) || 1, g = c.createLinearGradient(q.x, q.y, q.x - q.vx / v * q.s0, q.y - q.vy / v * q.s0); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.strokeStyle = g; c.lineWidth = 1.3; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx / v * q.s0, q.y - q.vy / v * q.s0); c.stroke(); }
      else if (q.kind === 'drop') { const v = Math.hypot(q.vx, q.vy) || 1, len = Math.min(7, v * 0.03) + q.s0; c.strokeStyle = R[2]; c.lineWidth = q.s0; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx / v * len, q.y - q.vy / v * len); c.stroke(); c.fillStyle = R[0]; c.beginPath(); c.arc(q.x, q.y, q.s0 * 0.45, 0, 7); c.fill(); }
      else if (q.kind === 'leaf') { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.scale(1, 0.45 + Math.abs(Math.sin(q.rot * 0.7)) * 0.55); c.fillStyle = R[1]; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.75, s, 0); c.quadraticCurveTo(0, s * 0.75, -s, 0); c.fill(); c.fillStyle = R[0]; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.75, s, 0); c.lineTo(-s, 0); c.fill(); c.strokeStyle = R[2]; c.lineWidth = 0.5; c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, 0); c.stroke(); c.restore(); }
      else if (q.kind === 'rock') { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillStyle = R[2]; c.beginPath(); c.moveTo(-s, -s * 0.2); c.lineTo(-s * 0.3, -s); c.lineTo(s * 0.8, -s * 0.6); c.lineTo(s, s * 0.4); c.lineTo(s * 0.1, s); c.lineTo(-s * 0.8, s * 0.6); c.fill(); c.fillStyle = R[1]; c.beginPath(); c.moveTo(-s, -s * 0.2); c.lineTo(-s * 0.3, -s); c.lineTo(s * 0.8, -s * 0.6); c.lineTo(0, 0); c.fill(); c.fillStyle = R[0]; c.beginPath(); c.moveTo(-s * 0.3, -s); c.lineTo(s * 0.8, -s * 0.6); c.lineTo(s * 0.2, -s * 0.3); c.fill(); c.restore(); }
      else if (q.kind === 'feather') { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillStyle = q.col; c.beginPath(); c.ellipse(0, 0, s, s * 0.32, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, 0); c.stroke(); c.restore(); }
      else if (q.kind === 'ring') { c.strokeStyle = q.col; c.lineWidth = q.w * (1 - k) + 0.4; c.beginPath(); c.ellipse(q.x, q.y, s, s * q.flat, 0, 0, 7); c.stroke(); }
    }
    for (const b of this.bolts) { if (!b.pts) continue; const fade = 1 - Math.max(0, b.t / b.dur - 0.6) / 0.4; c.globalCompositeOperation = 'lighter'; for (const [m, col, a] of [[4, b.col, 0.22], [2, b.col, 0.6], [0.8, '#ffffff', 1]]) { c.globalAlpha = a * fade; c.strokeStyle = col; for (const seg of b.pts) { c.lineWidth = b.w * m * seg.w; c.beginPath(); seg.p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } } }
    c.restore();
  }
}
// Verästelter Blitz: Mittelpunkt-Verschiebung + Seitenäste
function bolt(x0, y0, x1, y1, jag, branch) {
  const main = [[x0, y0], [x1, y1]];
  for (let it = 0, j = jag; it < 4; it++, j *= 0.55) for (let i = main.length - 1; i > 0; i--) { const a = main[i - 1], b = main[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, o = rnd(-j, j); main.splice(i, 0, [(a[0] + b[0]) / 2 - dy / d * o, (a[1] + b[1]) / 2 + dx / d * o]); }
  const out = [{ p: main, w: 1 }];
  for (let k = 0; k < branch; k++) { const i = 2 + Math.floor(Math.random() * (main.length - 4)), s = main[i], dx = x1 - x0, dy = y1 - y0, ang = Math.atan2(dy, dx) + rnd(0.5, 1.1) * (Math.random() < 0.5 ? -1 : 1), len = rnd(14, 30), br = [s]; for (let n = 1; n <= 4; n++) br.push([s[0] + Math.cos(ang) * len * n / 4 + rnd(-3, 3), s[1] + Math.sin(ang) * len * n / 4 + rnd(-3, 3)]); out.push({ p: br, w: 0.55 }); }
  return out;
}
