// Lebende Kreaturen: aus schattierten Teilen gebaut und jedes Bild neu gesetzt (Atmen, Blinzeln, Schweif, Flügel, Ausholen).
// render(t, o) → Canvas 128×128. o: back (Rückansicht), act (Angriffsschwung), hurt (0..1), dark (Silhouette)
// Baupläne: quad, biped, bird, blob, serpent, fish, insect, drake, ghost, crab. Merkmale: ears, tail, horn, mane, crest, wings, spikes, shell, pattern, top, tentacles, aura, float
import { Px, ramp } from './px.js';

const N = 128, K = N / 72, INK = [26, 20, 36];
// Einpassung: Jede Art wird einmal probeweise gezeichnet (vorn, hinten, im Angriff). Berührt sie den Bildrand, wird sie schrittweise verkleinert,
// bis nichts mehr abgeschnitten ist. Das Ergebnis wird je Art gemerkt.
const FIT = new Map();
function fitOf(beast) {
  const S = beast.s, key = `${S.name}|${S.size}|${S.wx}|${S.hy}|${S.plan}`; if (FIT.has(key)) return FIT.get(key);
  let best = 0.6; const seed = beast.seed;
  for (const f of [1, 0.96, 0.92, 0.88, 0.84, 0.8, 0.76, 0.72, 0.68, 0.64]) { let cut = false; beast.seed = 0;
    for (const o of [{}, { back: true }, { act: 1 }]) { for (const t of [0.05, 0.15, 0.2, 0.55, 0.9, 1.3, 1.7, 2.15, 2.6, 3.0]) { const d = beast.render(t, { ...o, fit: f, bare: true }).getContext('2d').getImageData(0, 0, N, N).data; for (let i = 0; i < N && !cut; i++) for (let m = 0; m < 6; m++) if (d[(m * N + i) * 4 + 3] || d[((N - 1 - m) * N + i) * 4 + 3] || d[(i * N + m) * 4 + 3] || d[(i * N + N - 1 - m) * 4 + 3]) cut = true; if (cut) break; } if (cut) break; }
    if (!cut) { best = f; break; } }  // Krabben: die Scheren schnappen schneller, als die Probe abtastet
  beast.seed = seed; FIT.set(key, best); return best;
}
export class Beast {
  constructor(spec) { this.s = spec; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = N; this.cx = this.cv.getContext('2d'); this.seed = Math.random() * 10; }
  render(t, o = {}) {
    const S = this.s, p = new Px(N, N), M = ramp(S.main), B = ramp(S.belly || '#ffffff'), A = ramp(S.accent), Gl = ramp(S.glow || '#ffffff'), sz = Math.min(1.17, S.size || 1) * (o.fit ?? fitOf(this)), back = !!o.back;
    t += this.seed; const br = Math.sin(t * 2.3), bl = (t % 3.4) < 0.13 || o.hurt > 0.3, sw = Math.sin(t * 3.1), act = o.act || 0, lean0 = -act * 5 + (o.hurt || 0) * 4, fl0 = Math.sin(t * 5);
    // Eigene Bewegungsart je Art: hüpfen, wiegen, zucken, schweben, schwer atmen
    const idle = S.idle, wx = S.wx || 1, hy = S.hy || 1;
    const fy = (S.float ? -6 + Math.sin(t * 1.8) * 2.5 : 0) + (idle === 'bounce' ? -Math.abs(Math.sin(t * 3.4)) * 2.2 : idle === 'hover' ? Math.sin(t * 2.1) * 1.6 : idle === 'heavy' ? Math.sin(t * 1.1) * 0.8 : 0);
    const lean = lean0 + (idle === 'sway' ? Math.sin(t * 1.5) * 1.8 : idle === 'twitch' ? ((t % 2.3) < 0.1 ? 2.4 : (t % 2.3) < 0.2 ? -1.6 : 0) : 0);
    const X = x => (36 + (x - 36) * sz * wx + lean) * K, Y = y => (62 + (y + fy - 62) * sz * hy) * K, k2 = sz * K;
    const e = (x, y, rx, ry, R, q) => p.ell(X(x), Y(y), rx * sz * wx * K, ry * sz * hy * K, R, q);
    const P = (pts, R, q) => p.poly(pts.map(([x, y]) => [X(x), Y(y)]), R, q);
    const L = (x0, y0, x1, y1, c, w = 1) => p.line(X(x0), Y(y0), X(x1), Y(y1), c, Math.max(1, Math.round(w * sz)));
    // Augen-Arten: big (groß, glänzend), dot (Knopfauge), slit (farbige Iris, Schlitzpupille), angry (Braue), sleepy (halbes Lid)
    const eye = (x, y, big = 1) => { if (back) return; const st = S.eye; if (st === 'big') big *= 1.28; if (st === 'dot') big *= 0.72; const ex = X(x), ey = Y(y), w = Math.round(2.8 * big * K), h = Math.round((bl ? 0.7 : (st === 'dot' ? 2.8 : 3.8) * big) * K); p.rect(ex, ey + (bl ? 2 * K : 0), w, h, INK); if (bl) return;
      if (st === 'slit') { p.rect(ex, ey, w, h, Gl[3]); p.rect(ex + Math.floor(w / 2) - 1, ey, 2, h, INK); p.rect(ex, ey, w, 1, INK); } else { p.rect(ex, ey, Math.max(2, Math.round(K)), Math.max(2, Math.round(K)), [255, 255, 255]); p.rect(ex + w - 2, ey + h - 2, 2, 2, Gl[3]); if (st === 'big') p.rect(ex + w - 3, ey + 1, 2, 2, [255, 255, 255]); }
      if (st === 'angry') p.line(ex - 2, ey + 1, ex + w + 1, ey - Math.round(1.6 * K), INK, 2); if (st === 'sleepy') p.rect(ex - 1, ey - 1, w + 2, Math.round(h * 0.45) + 1, M[2]); };
    const flame = (x, y, s = 1) => { s *= 0.72; const f = Math.sin(t * 9 + x) * 1.2, R1 = ramp(S.cold ? '#4aa8e0' : '#e8501a'), R2 = ramp(S.cold ? '#a8e8ff' : '#ffb030'); P([[x - 4.5 * s, y], [x - 3 * s, y - 6 * s], [x + f * 0.8, y - 13 * s + f], [x + 3.4 * s, y - 6 * s], [x + 4.5 * s, y]], R1, { t: 2 }); e(x, y - 1.5 * s, 4.5 * s, 3.4 * s, R1, { flat: true }); P([[x - 2.6 * s, y], [x + f * 0.5, y - 8 * s + f], [x + 2.6 * s, y]], R2, { t: 3 }); e(x, y - 1 * s, 2.4 * s, 2 * s, ramp(S.cold ? '#ffffff' : '#fff0a0'), { flat: true }); };
    const tail1 = (x, y) => {
      const tt = S.tail; if (!tt) return;
      if (tt === 'fluff') { e(x + 5, y - 2 + sw, 7, 5, M, { rot: -0.5 + sw * 0.15 }); e(x + 9, y - 5 + sw, 4, 3, B, { rot: -0.5 }); }
      else if (tt === 'double') { for (const d of [-3, 3]) { e(x + 5, y - 2 + d + sw * (d > 0 ? 1 : -1), 7, 4, M, { rot: -0.5 + d * 0.08 }); e(x + 10, y - 5 + d + sw * (d > 0 ? 1 : -1), 3.4, 2.6, Gl, { rot: -0.5 }); } }
      else if (tt === 'flame') { e(x + 4, y, 4, 3, M); flame(x + 8, y - 2, 1.15); }
      else if (tt === 'leaf') { P([[x, y], [x + 6, y - 9 + sw], [x + 13, y - 8 + sw], [x + 9, y + 1]], A, { t: 3 }); L(x + 2, y, x + 11, y - 7 + sw, A[0]); }
      else if (tt === 'fin') { e(x + 3, y + 3, 6, 3.4, M, { rot: 0.5 }); P([[x + 6, y + 2], [x + 14, y - 3 + sw], [x + 13, y + 9 + sw]], A, { t: 3 }); }
      else if (tt === 'thin') { L(x, y, x + 9, y - 8 + sw * 2, A[1], 2); e(x + 10, y - 9 + sw * 2, 2.6, 2.6, Gl); }
      else if (tt === 'spike') { e(x + 4, y + 1, 6, 3.4, M, { rot: -0.2 }); P([[x + 7, y - 2 + sw], [x + 16, y - 6 + sw], [x + 9, y + 4 + sw]], Gl, { t: 3 }); }
    };
    const tail = (x, y) => { const n = S.tails || 1; for (let i = 0; i < n; i++) tail1(x - i * 1.2, y - (i - (n - 1) / 2) * 5.5); };
    const ears = (hx, hy, r) => {
      const Ek = S.ears, tw = Math.sin(t * 1.3) > 0.94 ? 1 : 0; if (!Ek) return;
      if (Ek === 'point') { P([[hx - r * 0.8, hy - r * 0.4], [hx - r * 0.7, hy - r * 1.7 - tw], [hx - r * 0.1, hy - r * 0.8]], M, { t: 2 }); P([[hx + r * 0.2, hy - r * 0.8], [hx + r * 0.8, hy - r * 1.7], [hx + r * 0.9, hy - r * 0.3]], M, { t: 1 }); if (!back) P([[hx - r * 0.62, hy - r * 0.7], [hx - r * 0.6, hy - r * 1.35 - tw], [hx - r * 0.3, hy - r * 0.85]], B, { t: 2 }); }
      else if (Ek === 'round') { e(hx - r * 0.75, hy - r * 0.75, r * 0.36, r * 0.36, M); e(hx + r * 0.75, hy - r * 0.75, r * 0.36, r * 0.36, M, { sh: -1 }); if (!back) e(hx - r * 0.75, hy - r * 0.75, r * 0.18, r * 0.18, B, { flat: true }); }
      else if (Ek === 'long') { e(hx - r * 0.5, hy - r * 1.4 - tw, r * 0.24, r * 0.8, M, { rot: -0.15 }); e(hx + r * 0.5, hy - r * 1.4, r * 0.24, r * 0.8, M, { rot: 0.2, sh: -1 }); e(hx - r * 0.5, hy - r * 1.9 - tw, r * 0.16, r * 0.22, Gl); e(hx + r * 0.55, hy - r * 1.9, r * 0.16, r * 0.22, Gl); }
      else if (Ek === 'leaf') { P([[hx - r * 0.5, hy - r * 0.7], [hx - r * 1.5, hy - r * 1.2 - tw], [hx - r * 1.0, hy - r * 0.3]], A, { t: 3 }); P([[hx + r * 0.5, hy - r * 0.7], [hx + r * 1.5, hy - r * 1.2], [hx + r * 1.0, hy - r * 0.3]], A, { t: 1 }); }
      else if (Ek === 'fin') { P([[hx - r * 0.6, hy - r * 0.5], [hx - r * 1.5, hy - r * 1.3 - tw], [hx - r * 1.3, hy - r * 0.1]], A, { t: 3 }); P([[hx + r * 0.6, hy - r * 0.5], [hx + r * 1.5, hy - r * 1.3], [hx + r * 1.3, hy - r * 0.1]], A, { t: 1 }); L(hx - r * 0.7, hy - r * 0.5, hx - r * 1.35, hy - r * 1.1, A[4]); }
      else if (Ek === 'droop') { e(hx - r * 0.95, hy + r * 0.15, r * 0.3, r * 0.75, A, { rot: 0.25 }); e(hx + r * 0.95, hy + r * 0.15, r * 0.3, r * 0.75, A, { rot: -0.25, sh: -1 }); }
    };
    const horn = (hx, hy, r) => {
      if (S.horn === 'bud') { e(hx, hy - r * 1.05, 2.4, 3, Gl); e(hx, hy - r * 0.8, 3, 1.6, A, { flat: true }); }
      if (S.horn === 'antler') for (const s of [-1, 1]) { const x0 = hx + s * r * 0.4, y0 = hy - r * 0.8; L(x0, y0, x0 + s * 5, y0 - 9, B[1], 2); L(x0 + s * 3, y0 - 5, x0 + s * 8, y0 - 7, B[1], 1.4); L(x0 + s * 5, y0 - 9, x0 + s * 3, y0 - 13, B[2], 1.4); e(x0 + s * 5, y0 - 10, 1.6, 1.6, Gl); }
      if (S.horn === 'single') { P([[hx - 2.2, hy - r * 0.8], [hx + 0.5, hy - r * 2.1], [hx + 2.4, hy - r * 0.8]], Gl, { t: 3 }); L(hx - 1, hy - r * 1.2, hx + 1.4, hy - r * 1.4, Gl[1]); }
      if (S.horn === 'crown') for (const [dx, h] of [[-4.5, 5], [0, 8], [4.5, 5]]) P([[hx + dx - 2, hy - r * 0.78], [hx + dx, hy - r * 0.78 - h], [hx + dx + 2, hy - r * 0.78]], Gl, { t: 3 });
      if (S.horn === 'ram') for (const s of [-1, 1]) { e(hx + s * r * 0.78, hy - r * 0.35, 4.2, 4.2, B, { sh: s > 0 ? -1 : 0 }); e(hx + s * r * 0.86, hy - r * 0.2, 2, 2, M, { flat: true }); }
      if (S.horn === 'flame') flame(hx, hy - r * 0.9, 1);
    };
    const wings = (x, y, s = 1) => {
      const w = S.wings, f = fl0 * (act ? 2 : 1); if (!w) return;
      if (w === 'feather') { P([[x, y], [x + 9 * s, y - (15 + f * 5) * s], [x + 19 * s, y - (9 + f * 4) * s], [x + 15 * s, y + 2 * s]], B, { t: 2 }); P([[x - 3 * s, y + 1], [x + 5 * s, y - (11 + f * 4) * s], [x + 12 * s, y - (5 + f * 3) * s], [x + 9 * s, y + 3 * s]], A, { t: 3 }); }
      else if (w === 'bat') { P([[x, y], [x + 6 * s, y - (14 + f * 5) * s], [x + 17 * s, y - (10 + f * 4) * s], [x + 13 * s, y - 3 * s], [x + 20 * s, y + 1 * s], [x + 9 * s, y + 3 * s]], A, { t: 1 }); L(x, y, x + 6 * s, y - (14 + f * 5) * s, A[0]); L(x, y, x + 17 * s, y - (10 + f * 4) * s, A[0]); }
      else if (w === 'leaf') { e(x + 8 * s, y - (6 + f * 3) * s, 9 * s, 4 * s, A, { rot: -0.6 }); e(x + 6 * s, y + 1 * s, 7 * s, 3 * s, A, { rot: 0.1, sh: -1 }); }
      else if (w === 'fire') { flame(x + 6 * s, y - 2 * s, 1.5 * s); flame(x + 13 * s, y - 1 * s, 1.1 * s); }
    };
    // Rückenzier: Dornen (Standard), Kristalle, Panzerplatten, Blätter, Flämmchen
    const spikes = (x0, x1, y, n = S.spikes) => { const k = S.spk; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / Math.max(1, n - 1), h = 5 + (i % 2) * 2;
      if (k === 'crystal') { P([[x - 2.4, y - h * 0.45], [x + 0.4, y - h - 2], [x + 3, y - h * 0.45], [x + 0.4, y + 1.5]], Gl, { t: 3 }); L(x + 0.4, y - h - 1, x + 0.4, y, [255, 255, 255]); }
      else if (k === 'plate') { e(x, y - 1.5, 3.6, 3 + (i % 2), A, { sh: i % 2 ? -1 : 0 }); e(x - 0.6, y - 2.6, 1.4, 1, Gl, { flat: true }); }
      else if (k === 'leaf') { P([[x - 1, y + 1], [x - 4, y - h * 0.6], [x + 0.5, y - h - 1.5], [x + 3.4, y - h * 0.5]], A, { t: 3 }); L(x - 0.5, y, x + 0.5, y - h, A[0]); }
      else if (k === 'flame') flame(x, y + 1, 0.62 + (i % 2) * 0.14);
      else P([[x - 2.6, y + 1], [x + 0.6, y - h], [x + 3, y + 1]], Gl, { t: 3 }); } };
    const pattern = (cx, cy, rx, ry) => { if (S.pattern === 'stripes') for (let i = -1; i <= 1; i++) L(cx + i * rx * 0.45 - 1, cy - ry * 0.75, cx + i * rx * 0.45 + 2, cy - ry * 0.05, A[1], 1.6); if (S.pattern === 'spots') for (const [dx, dy, r] of [[-0.5, -0.35, 2], [0.1, -0.5, 1.6], [0.5, -0.2, 2.2], [-0.15, -0.05, 1.4]]) e(cx + dx * rx, cy + dy * ry, r, r * 0.8, A, { flat: true }); if (S.pattern === 'glow') for (const [dx, dy] of [[-0.45, -0.3], [0, -0.45], [0.45, -0.25]]) e(cx + dx * rx, cy + dy * ry, 1.6, 1.6, Gl, { flat: true });
      if (S.pattern === 'scales') for (let j = 0; j < 2; j++) for (let i = -2; i <= 2; i++) e(cx + (i + j * 0.5) * rx * 0.3, cy - ry * (0.55 - j * 0.32), 1.9, 1.3, A, { flat: true, sh: 1 });
      if (S.pattern === 'runes') for (const [dx, dy, a] of [[-0.42, -0.35, 1], [0.05, -0.5, 0], [0.45, -0.3, 2]]) { const x = cx + dx * rx, y = cy + dy * ry; L(x, y - 2.4, x, y + 2.4, Gl[3], 1.2); L(x - 1.8, y - (a === 1 ? 1.4 : -1.4), x + 1.8, y + (a === 2 ? 1.4 : 0), Gl[4], 1.2); }
      if (S.pattern === 'plates') for (const dx of [-0.5, 0, 0.5]) { e(cx + dx * rx, cy - ry * 0.5, rx * 0.27, ry * 0.36, A, { sh: dx > 0 ? -1 : 0 }); L(cx + dx * rx - rx * 0.2, cy - ry * 0.62, cx + dx * rx + rx * 0.15, cy - ry * 0.66, A[4]); }
      if (S.pattern === 'band') { L(cx - rx * 0.75, cy - ry * 0.1, cx + rx * 0.75, cy - ry * 0.2, A[1], 2.4); L(cx - rx * 0.7, cy - ry * 0.3, cx + rx * 0.7, cy - ry * 0.4, Gl[3], 1.2); } };
    const aura = () => { if (!S.aura) return; const R = ramp(S.aura); for (let i = 0; i < 6; i++) e(36 + Math.cos(t * 1.7 + i * 1.05) * 27, 40 + Math.sin(t * 2.3 + i * 1.7) * 19, 1.5, 1.5, R, { flat: true, sh: 1 }); };
    const plan = S.plan;
    if (plan === 'quad') {
      const by = 46 + br * 0.4, hx = 24, hy = 33 + br * 0.9 - act * 2, r = S.mane ? 10 : 11.5;
      tail(52, 42); wings(40, by - 8);
      for (const x of [30, 50]) e(x, 57, 3.2, 6, M, { sh: -1 });
      e(40, by, 16, 10 + br * 0.3, M); e(40, by + 4, 12, 5, B, { flat: true }); pattern(42, by, 14, 9);
      if (S.shell) { e(42, by - 4, 13, 8, ramp(S.shell)); L(34, by - 8, 50, by - 8, ramp(S.shell)[0]); L(42, by - 11, 42, by + 1, ramp(S.shell)[0]); }
      if (S.spikes) spikes(32, 52, by - 9 - (S.shell ? 2 : 0));
      for (const x of [26, 45]) { e(x, 57, 3.4, 6.5, M); e(x, 62, 3.8, 1.8, A, { flat: true }); }
      if (S.mane === 'fire') { flame(30, 34, 1.3); flame(34, 36, 1); } else if (S.mane) e(30, 39 + br * 0.5, 9, 8, A);
      ears(hx, hy, r); e(hx, hy, r, r * 0.92, M); horn(hx, hy, r);
      if (!back) { e(hx - 5, hy + 4.5, 5.5, 4, B); p.rect(X(hx - 9.6), Y(hy + 3), 2 * k2, 1.6 * k2, INK); if (act > 0.5) e(hx - 5, hy + 7, 3, 2, ramp('#c83a4a'), { flat: true }); }
      eye(hx - 6.5, hy - 2.5); eye(hx + 2.5, hy - 2.5, 0.9);
    } else if (plan === 'biped') {
      const by = 46 + br * 0.4, hx = 34, hy = 26 + br - act * 2, r = 11;
      tail(44, 52); wings(42, by - 6);
      e(30, 61, 5, 2.4, A, { flat: true }); e(42, 61, 5, 2.4, A, { flat: true });
      e(36, by, 12, 14 + br * 0.3, M); e(35, by + 2, 8, 10, B, { flat: true }); pattern(38, by - 2, 10, 12);
      if (S.shell) e(40, by - 1, 9, 12, ramp(S.shell), { sh: -1 });
      if (S.spikes) spikes(42, 46, by - 10, Math.min(3, S.spikes));
      if (S.mane) e(36, 36, 9, 4, A);
      e(24 - act * 3, 44 + sw * 0.6, 3.2, 6, M, { rot: 0.5 + act }); e(48, 44 - sw * 0.6, 3.2, 6, M, { rot: -0.5, sh: -1 });
      ears(hx, hy, r); e(hx, hy, r, r * 0.9, M); horn(hx, hy, r);
      if (!back) { e(hx - 2, hy + 4, 6, 4, B); p.rect(X(hx - 3), Y(hy + 2.6), 2.4 * k2, 1.6 * k2, INK); for (const s of [-1, 1]) L(hx - 2 + s * 3, hy + 4, hx - 2 + s * 8, hy + 3 + s, B[0]); }
      eye(hx - 7, hy - 3); eye(hx + 2, hy - 3);
    } else if (plan === 'bird') {
      const fl = Math.sin(t * (act ? 22 : 5)) * (act ? 0.9 : 0.35), by = 44 + br * 0.8 - Math.abs(fl) * 2, hx = 27, hy = 30 + br - act * 2, r = 9, leg = S.legs === 'long' ? 6 : 0;
      if (S.tail === 'fan') for (let i = -2; i <= 2; i++) P([[49, by + 2], [62 + Math.abs(i), by - 4 + i * 4 + sw], [60, by + i * 4 + 3 + sw]], i % 2 ? A : Gl, { t: 2 });
      else if (S.tail === 'flame') flame(56, by + 2, 1.4);
      else P([[48, by], [62, by - 5 + sw], [61, by + 6 + sw], [50, by + 6]], A, { t: 2 });
      L(36, by + 9, 35, 61 + leg * 0.2, Gl[1], 1.4); L(43, by + 9, 43, 61 + leg * 0.2, Gl[1], 1.4);
      e(46, by - 6 - fl * 6, 5, 11, A, { rot: 0.9 + fl });
      e(38, by, 13, 10.5, M); e(35, by + 3, 8, 6, B, { flat: true }); pattern(40, by, 11, 9);
      e(40, by - 2 + fl * 3, 9, 5.5, A, { rot: 0.35 - fl * 0.8 }); if (S.wings === 'fire') flame(44, by - 6 + fl * 3, 1.2);
      if (S.crest === 'flame') flame(hx + 2, hy - r * 0.9, 1);
      else if (S.crest === 'long') { P([[hx - 1, hy - r * 0.8], [hx + 8, hy - r * 1.9], [hx + 12, hy - r * 0.9], [hx + 6, hy - r * 0.5]], Gl, { t: 3 }); } else if (S.crest) P([[hx - 1, hy - r * 0.8], [hx + 3, hy - r * 1.8], [hx + 6, hy - r * 0.6]], Gl, { t: 3 });
      ears(hx, hy, r);
      e(hx, hy, r, r * 0.92, M);
      if (!back) { e(hx - 2, hy + 3, 5, 3.4, B, { flat: true }); const bk = S.beak === 'long' ? 7 : S.beak === 'hook' ? 2 : 0; P([[hx - 8, hy], [hx - 15 - bk - act * 2, hy + 2.5 + (S.beak === 'hook' ? 2 : 0)], [hx - 8, hy + 4.5]], Gl, { t: 2 }); }
      eye(hx - 5, hy - 3, S.eyes === 'big' ? 1.25 : 0.95); if (S.eyes === 'big' && !back) eye(hx + 2, hy - 3, 1.1);
    } else if (plan === 'serpent') {
      // S-förmig aufgerichteter Leib, Kopf oben links
      const seg = 18, pts = [];
      for (let i = 0; i <= seg; i++) { const u = i / seg; pts.push([56 - u * 32 + Math.sin(u * 7.2 + t * 1.6) * (7 - u * 3), 59 - u * 31 - Math.sin(u * 3.14) * 3 + (u > 0.8 ? br * 0.8 - act * 2 : 0), 3.4 + u * 3.2]); }
      if (S.tail === 'flame') flame(pts[0][0] + 3, pts[0][1], 1.1);
      else if (S.tail === 'fin') P([[pts[0][0], pts[0][1] - 3], [pts[0][0] + 9, pts[0][1] - 6 + sw], [pts[0][0] + 8, pts[0][1] + 5 + sw]], A, { t: 3 });
      else if (S.tail === 'spike') P([[pts[0][0], pts[0][1] - 2], [pts[0][0] + 9, pts[0][1] + sw], [pts[0][0], pts[0][1] + 3]], Gl, { t: 3 });
      for (let i = 0; i < seg; i++) { const [x, y, r] = pts[i]; e(x, y, r + 0.6, r, (i >> 1) % 2 && S.pattern === 'stripes' ? A : M, { sh: i % 2 ? 0 : -1 }); if (!back && i % 2) e(x - 0.6, y + r * 0.5, r * 0.55, r * 0.35, B, { flat: true }); if (S.spikes && i % 4 === 0 && i > 3) P([[x - 2, y - r + 1], [x + 0.5, y - r - 5], [x + 3, y - r + 1]], Gl, { t: 3 }); }
      const [hx, hy] = pts[seg], r = 8.5; wings(pts[10][0] + 2, pts[10][1] - 5, 0.9);
      if (S.mane) e(hx + 5, hy + 4, 7, 6, A); ears(hx, hy, r); e(hx, hy, r, r * 0.86, M); horn(hx, hy, r);
      if (!back) { e(hx - 4, hy + 3.4, 5, 3.2, B); p.rect(X(hx - 8), Y(hy + 2.4), 1.8 * k2, 1.4 * k2, INK); if (act > 0.4) L(hx - 8, hy + 5, hx - 13, hy + 7, ramp('#e83a5a')[2], 1.2); }
      eye(hx - 5.5, hy - 2.4, 0.95); eye(hx + 2, hy - 2.4, 0.85);
    } else if (plan === 'fish') {
      // Seitenansicht, schwebt; flat = Rochen mit breiten Flossen
      const by = 44 + br * 1.2 + (S.float ? 0 : Math.sin(t * 1.8) * 2), fl = Math.sin(t * (act ? 16 : 4)) * 0.5;
      if (S.flat) { P([[38, by - 2], [24, by - 14 - fl * 8], [14, by - 2 - fl * 3], [30, by + 4]], A, { t: 3 }); P([[38, by + 2], [26, by + 13 + fl * 6], [16, by + 5 + fl * 2], [30, by + 2]], A, { t: 1 }); L(54, by, 68, by + 3 + sw * 2, A[1], 1.4); e(40, by, 15, 6.5, M); e(38, by + 2.5, 10, 3, B, { flat: true }); }
      else { P([[52, by], [64, by - 8 + sw * 2], [61, by], [64, by + 8 + sw * 2]], A, { t: 2 }); P([[34, by - 8], [42, by - 17 + fl * 2], [48, by - 7]], A, { t: 3 }); e(38, by, 16, 9.5, M); e(36, by + 4, 11, 4.5, B, { flat: true }); P([[38, by + 4], [46, by + 12 + fl * 5], [44, by + 3]], A, { t: 1 }); }
      pattern(40, by, 13, 8); if (S.spikes) spikes(32, 48, by - (S.flat ? 6 : 9));
      if (S.crest) P([[26, by - 6], [29, by - 15], [34, by - 7]], Gl, { t: 3 }); horn(26, by - 1, 8);
      if (!back) { p.rect(X(22.5), Y(by + 2.6), 3.4 * k2, 1.2 * k2, INK); if (S.whisk) { L(23, by + 4, 17, by + 8 + sw, Gl[2]); L(25, by + 5, 21, by + 11 + sw, Gl[2]); } }
      eye(26, by - 4, 1.1);
    } else if (plan === 'crab') {
      // Krabbe: breiter Panzer, zwei große Scheren, Stielaugen, seitliche Beinchen
      const by = 50 + br * 0.6, sn = Math.sin(t * (act ? 14 : 3)) * (act ? 0.6 : 0.2), col = ramp(S.shell || S.main);
      for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 36 + sd * (10 + i * 4), st = Math.sin(t * 5 + i + sd) * 0.8; L(x, by + 3, x + sd * 5, by + 7 + st, A[1], 1.6); L(x + sd * 5, by + 7 + st, x + sd * 6, 61, A[0], 1.3); }
      e(36, by, 18, 10, col); e(36, by + 4, 12, 4.5, B, { flat: true }); pattern(36, by - 1, 15, 8); if (S.spikes) spikes(26, 46, by - 9);
      if (S.top === 'coral') for (const [x, h, d] of [[29, 8, -2], [37, 11, 0], [44, 8, 2]]) { L(x, by - 8, x + d, by - 8 - h, A[3], 1.6); e(x + d, by - 8 - h, 1.5, 1.5, Gl); } else if (S.top === 'flame') { flame(30, by - 8, 1.1); flame(38, by - 10, 1.4); flame(45, by - 8, 1); }
      // Scheren: links (vorn, groß) schnappt beim Angriff
      L(22, by - 2, 14 + 3 - act * 2.5, by - 8, col[1], 2.4);
      e(11 + 3 - act * 3, by - 12, 7, 5.5, col, { rot: -0.4 });
      P([[5 + 3 - act * 3, by - 13], [1 + 3 - act * 3.5, by - 19 - sn * 6], [9 + 3 - act * 3, by - 16]], Gl, { t: 3 });
      P([[5 + 3 - act * 3, by - 11], [0 + 3 - act * 3.5, by - 8 + sn * 6], [8 + 3 - act * 3, by - 8]], Gl, { t: 2 });
      L(50, by - 2, 58, by - 7, col[1], 2.2);
      e(61, by - 10, 5.5, 4.5, col, { rot: 0.4, sh: -1 });
      P([[64, by - 12], [69, by - 16 + sn * 4], [62, by - 14]], Gl, { t: 3 });
      P([[65, by - 9], [70, by - 7 - sn * 4], [63, by - 7]], Gl, { t: 2 });
      // Stielaugen
      for (const [x, d] of [[30, -1], [41, 1]]) { L(x, by - 8, x + d, by - 15 + br, col[2], 1.6); e(x + d, by - 16 + br, 3, 3, [[255, 255, 255], [255, 255, 255], [255, 255, 255], [255, 255, 255], [255, 255, 255]], { flat: true }); if (!back && !bl) p.rect(X(x + d - 1.4), Y(by - 17 + br), 2 * k2, 2.4 * k2, INK); }
      if (!back) p.rect(X(33), Y(by + 1), 6 * k2, 1.2 * k2, INK);
    } else if (plan === 'insect') {
      // Käfer/Insekt: Kopf links, Brust, großer Hinterleib, sechs Beine, Fühler, optional Flügel/Panzer/Stachel
      const by = 46 + br * 0.8, hx = 22, hy = 42 + br - act * 2, r = 7.5, fl = Math.sin(t * (act ? 30 : 14));
      for (let i = 0; i < 3; i++) { const x = 31 + i * 8, st = Math.sin(t * 6 + i * 2) * (act ? 2 : 0.6); L(x, by + 4, x - 4 + st, by + 10, A[1], 1.4); L(x - 4 + st, by + 10, x - 6 + st, 61, A[0], 1.2); }
      if (S.wings) { e(41, by - 12 - fl * 2, 12, 5, Gl, { rot: -0.5 + fl * 0.25, flat: true }); e(47, by - 9 + fl * 2, 10, 4, Gl, { rot: -0.2 - fl * 0.2, flat: true, sh: -1 }); }
      if (S.tail === 'spike') P([[58, by - 1], [68, by - 5 + sw], [60, by + 5]], Gl, { t: 3 }); else if (S.tail === 'flame') flame(62, by + 1, 1.2);
      e(50, by + 1, 11, 8, M, { rot: 0.15 }); if (S.pattern === 'stripes') for (let i = 0; i < 3; i++) L(45 + i * 5, by - 6 + i * 0.5, 45 + i * 5, by + 8, A[1], 1.6); else pattern(50, by + 1, 9, 7);
      if (S.shell) { e(47, by - 3, 13, 7.5, ramp(S.shell)); L(47, by - 10, 47, by + 3, ramp(S.shell)[0]); e(42, by - 6, 2.4, 1.6, ramp(S.shell)[4], { flat: true }); }
      if (S.spikes) spikes(42, 56, by - 8);
      e(35, by, 8, 7, A); e(34, by + 3, 5, 3, B, { flat: true });
      L(hx - 2, hy - r * 0.8, hx - 8, hy - r * 2 + sw, A[1], 1.2); L(hx + 2, hy - r * 0.8, hx + 1, hy - r * 2.2 - sw, A[1], 1.2); e(hx - 8, hy - r * 2 + sw, 1.5, 1.5, Gl); e(hx + 1, hy - r * 2.2 - sw, 1.5, 1.5, Gl);
      e(hx, hy, r, r * 0.9, M); horn(hx - 2, hy + 1, r);
      if (!back) P([[hx - 5, hy + 3], [hx - 11 - act * 2, hy + 5], [hx - 5, hy + 6]], Gl, { t: 2 });
      eye(hx - 5, hy - 2, 1.2);
    } else if (plan === 'drake') {
      // Drache: aufgerichteter Leib, langer Hals, zwei große Schwingen, kräftiger Schweif
      const by = 45 + br, hx = 21, hy = 23 + br * 1.4 - act * 3, r = 8.5, fl = fl0 * (act ? 1.6 : 0.6);
      P([[50, by + 2], [62, by + 9 + sw], [67, by + 5 + sw * 2], [54, by - 5]], M, { t: 2 });
      if (S.tail === 'flame') flame(67, by + 4 + sw * 2, 1.2);
      else if (S.tail === 'spike') P([[64, by + 2 + sw * 2], [71, by + 4 + sw * 2], [64, by + 9 + sw * 2]], Gl, { t: 3 });
      else if (S.tail === 'fin') P([[64, by + 1 + sw * 2], [71, by - 3 + sw * 2], [70, by + 11 + sw * 2]], A, { t: 3 });
      P([[42, by - 8], [50, by - 29 - fl * 6], [65, by - 21 - fl * 5], [58, by - 12], [64, by - 4]], A, { t: 1 });
      e(46, 56, 5, 6, M, { sh: -1 }); e(32, 57, 4.4, 5, M, { sh: -1 }); e(45, 61, 5, 2.2, A, { flat: true }); e(31, 61, 4.4, 2.2, A, { flat: true });
      e(40, by, 13, 11, M); e(36, by + 4, 8, 6, B, { flat: true }); pattern(42, by, 11, 9); if (S.spikes) spikes(37, 52, by - 10);
      for (let i = 0; i < 4; i++) e(31 - i * 2.6, by - 7 - i * 4.2, 5.6 - i * 0.4, 5, M, { sh: i % 2 ? 0 : -1 });
      P([[38, by - 6], [40, by - 27 - fl * 7], [55, by - 23 - fl * 6], [50, by - 12], [56, by - 5], [44, by - 2]], A, { t: 2 }); L(38, by - 6, 40, by - 27 - fl * 7, A[0]); L(38, by - 6, 55, by - 23 - fl * 6, A[0]);
      if (S.mane) e(hx + 5, hy + 3, 5, 5, A); ears(hx, hy, r); e(hx, hy, r, r * 0.85, M); horn(hx, hy, r);
      if (!back) { e(hx - 6, hy + 2.5, 5.5, 3.6, M); e(hx - 6, hy + 4, 4, 1.8, B, { flat: true }); p.rect(X(hx - 11), Y(hy + 1.2), 1.6 * k2, 1.3 * k2, INK); }
      eye(hx - 4, hy - 2.5, 1);
    } else if (plan === 'ghost') {
      // Geist: schwebender Leib, der in einen Schweif ausläuft, zwei Ärmchen, Irrlichter
      const by = 38 + br * 1.5 + Math.sin(t * 1.8) * 2.5, r = 13;
      for (let i = 0; i < 6; i++) { const u = i / 5; e(38 + u * 14 + Math.sin(t * 2.4 + i) * 2.4 * u, by + 8 + u * 16, 9 - u * 7, 6 - u * 4, M, { sh: i % 2 ? -1 : 0 }); }
      e(21 - act * 3, by + 4 + sw, 4.5, 3, M, { rot: 0.5 }); e(51, by + 3 - sw, 4.5, 3, M, { rot: -0.5, sh: -1 });
      wings(44, by - 4);
      e(36, by, r + 1, r, M); e(34, by + 4, 8, 5, B, { flat: true }); pattern(36, by, 12, 10);
      if (S.top === 'flame') { flame(30, by - 11, 1.1); flame(37, by - 13, 1.5); flame(43, by - 11, 1); } else if (S.top === 'cloud') { e(29, by - 11, 6, 4.5, B); e(38, by - 13, 7, 5, B); e(45, by - 10, 5, 4, B, { sh: -1 }); }
      if (S.hood) P([[23, by - 5], [37, by - 23 + sw], [50, by - 4], [36, by - 11]], A, { t: 2 });
      ears(36, by - 2, r); horn(36, by - 1, r - 1); if (S.spikes) spikes(28, 46, by - 11);
      e(20, by + 17 + sw * 2, 1.7, 1.7, Gl); e(55, by - 11 - sw * 2, 1.7, 1.7, Gl);
      eye(27, by - 3, 1.3); eye(38, by - 3, 1.3); if (!back) p.rect(X(31), Y(by + 4), 5 * k2, (act > 0.3 ? 3.2 : 1.2) * k2, INK);
    } else { // blob
      const sq = br * 0.9, by = 48 - sq * 0.5, top = S.top ?? 'moss', ty = by - 12;
      if (S.tentacles) for (let i = 0; i < S.tentacles; i++) { const x = 26 + i * (20 / Math.max(1, S.tentacles - 1)), w = Math.sin(t * 3 + i) * 2.5; L(x, by + 8, x + w, by + 15, A[2], 1.6); L(x + w, by + 15, x - w, by + 22, A[1], 1.4); e(x - w, by + 22, 1.4, 1.4, Gl); }
      wings(44, by - 6);
      e(36, by, 17 + sq * 0.5, 13 - sq * 0.5, M); e(36, by + 5, 12, 5, B, { flat: true }); pattern(36, by, 15, 11);
      if (S.shell) { e(38, by - 4, 13, 8, ramp(S.shell)); L(30, by - 8, 46, by - 8, ramp(S.shell)[0]); }
      if (S.spikes) spikes(26, 46, by - 11);
      if (top === 'moss') { e(30, ty, 7, 4, A); e(40, ty - 1, 6, 4, A, { sh: -1 }); e(35, ty - 3, 4, 3, A, { sh: 1 }); e(26, ty - 2, 1.6, 1.6, Gl); e(43, ty - 4, 1.4, 1.4, Gl); }
      else if (top === 'flame') { flame(30, ty + 1, 1.2); flame(37, ty - 2, 1.6); flame(43, ty + 1, 1.1); }
      else if (top === 'coral') for (const [x, h, d] of [[28, 9, -3], [35, 12, 0], [42, 9, 3]]) { L(x, ty + 3, x + d * 0.4, ty - h * 0.5, A[2], 1.8); L(x + d * 0.4, ty - h * 0.5, x + d, ty - h, A[3], 1.4); L(x + d * 0.4, ty - h * 0.5, x - d * 0.6 + 2, ty - h * 0.8, A[3], 1.2); e(x + d, ty - h, 1.5, 1.5, Gl); }
      else if (top === 'crystal') for (const [x, h, w] of [[28, 8, 3], [35, 13, 3.6], [42, 9, 3]]) P([[x - w, ty + 3], [x, ty - h], [x + w, ty + 3]], Gl, { t: 3 });
      else if (top === 'cloud') { e(28, ty + 1, 6, 4.5, B); e(37, ty - 2, 8, 6, B); e(45, ty + 2, 5, 4, B, { sh: -1 }); }
      else if (top === 'leaf') { P([[36, ty + 3], [28, ty - 9 + sw], [38, ty - 3]], A, { t: 3 }); P([[36, ty + 3], [45, ty - 8 - sw], [40, ty + 1]], A, { t: 2 }); }
      ears(36, by - 3, 13); horn(36, by - 2, 12);
      if (!S.tentacles) { e(22, 60, 4, 2.4, M, { sh: -1 }); e(50, 60, 4, 2.4, M, { sh: -1 }); }
      eye(27, by - 3, 1.1); eye(38, by - 3, 1.1); if (!back) p.rect(X(31), Y(by + 4), 5 * k2, 1.2 * k2, INK);
    }
    if (!o.bare) aura();
    if (S.shards && !o.bare) { const R = ramp(S.shards); e(36, 62, 20, 2.2, R, { flat: true, sh: 2 }); for (let i = 0; i < 3; i++) { const a = t * 1.4 + i * 2.09, x = 36 + Math.cos(a) * 29, y = 34 + Math.sin(a) * 9 + Math.sin(t * 2 + i) * 2, front = Math.sin(a) > 0; if (front !== !!back || true) P([[x, y - 5], [x + 3, y], [x, y + 5], [x - 3, y]], R, { t: front ? 3 : 1 }); } }
    p.outline(INK);
    if (o.hurt > 0) { const d = p.d; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { d[i] += (255 - d[i]) * o.hurt; d[i + 1] += (255 - d[i + 1]) * o.hurt; d[i + 2] += (255 - d[i + 2]) * o.hurt; } }
    if (o.dark > 0) { const d = p.d, k = 1 - o.dark; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { d[i] = 14 + (d[i] - 14) * k; d[i + 1] = 16 + (d[i + 1] - 16) * k; d[i + 2] = 34 + (d[i + 2] - 34) * k; } }
    this.cx.clearRect(0, 0, N, N); this.cx.putImageData(new ImageData(p.d, N, N), 0, 0);
    if (!back) return this.cv;
    this.fc ||= Object.assign(document.createElement('canvas'), { width: N, height: N });
    const f = this.fc.getContext('2d');
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, N, N);
    f.setTransform(-1, 0, 0, 1, N, 0);
    f.drawImage(this.cv, 0, 0);
    return this.fc;
  }
}
