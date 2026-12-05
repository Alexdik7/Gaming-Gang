// Lebende Kreaturen: aus schattierten Teilen gebaut und jedes Bild neu gesetzt (Atmen, Blinzeln, Schweif, Flügel, Ausholen).
// render(spec, t, o) → Canvas 128×128. o: back (Rückansicht), act (0..1 Angriffsschwung), hurt (0..1), faint (0..1)
import { Px, ramp } from './px.js';

const N = 128, K = N / 72, INK = [26, 20, 36];
export class Beast {
  constructor(spec) { this.s = spec; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = N; this.cx = this.cv.getContext('2d'); this.seed = Math.random() * 10; }
  render(t, o = {}) {
    const S = this.s, p = new Px(N, N), M = ramp(S.main), B = ramp(S.belly || '#ffffff'), A = ramp(S.accent), Gl = ramp(S.glow || '#ffffff'), sz = S.size || 1, back = !!o.back;
    t += this.seed; const br = Math.sin(t * 2.3), bl = (t % 3.4) < 0.13 || o.hurt > 0.3, sw = Math.sin(t * 3.1), act = o.act || 0, lean = -act * 5 + (o.hurt || 0) * 4;
    const e = (x, y, rx, ry, R, q) => p.ell((36 + (x - 36) * sz + lean) * K, (62 + (y - 62) * sz) * K, rx * sz * K, ry * sz * K, R, q);
    const X = x => (36 + (x - 36) * sz + lean) * K, Y = y => (62 + (y - 62) * sz) * K, k2 = sz * K;
    const P = (pts, R, q) => p.poly(pts.map(([x, y]) => [(36 + (x - 36) * sz + lean) * K, (62 + (y - 62) * sz) * K]), R, q);
    const eye = (x, y, big = 1) => { if (back) return; const ex = (36 + (x - 36) * sz + lean) * K, ey = (62 + (y - 62) * sz) * K, w = Math.round(2.8 * big * K), h = Math.round((bl ? 0.7 : 3.8 * big) * K); p.rect(ex, ey + (bl ? 2 * K : 0), w, h, INK); if (!bl) { p.rect(ex, ey, Math.max(2, Math.round(K)), Math.max(2, Math.round(K)), [255, 255, 255]); p.rect(ex + w - 2, ey + h - 2, 2, 2, Gl[3]); } };
    const tail = (x, y) => {
      const tt = S.tail; if (!tt) return;
      if (tt === 'fluff') { e(x + 5, y - 2 + sw, 7, 5, M, { rot: -0.5 + sw * 0.15 }); e(x + 9, y - 5 + sw, 4, 3, B, { rot: -0.5 }); }
      else if (tt === 'flame') { const f = Math.sin(t * 9) * 1.2; e(x + 4, y, 4, 3, M); e(x + 8, y - 5 + f * 0.4, 6, 7, ramp('#f07a2a'), { rot: 0.3 }); e(x + 9, y - 8 + f, 4, 5, ramp('#ffd040'), { rot: 0.3 }); e(x + 9, y - 10 + f, 2, 3, ramp('#fff8c0'), { flat: true }); }
      else if (tt === 'leaf') { P([[x, y], [x + 6, y - 9 + sw], [x + 13, y - 8 + sw], [x + 9, y + 1]], A, { t: 3 }); p.line(X(x + 2), Y(y), X(x + 11), Y(y - 7 + sw), A[0]); }
      else if (tt === 'fin') { e(x + 3, y + 3, 6, 3.4, M, { rot: 0.5 }); P([[x + 6, y + 2], [x + 14, y - 3 + sw], [x + 13, y + 9 + sw]], A, { t: 3 }); }
      else if (tt === 'thin') { p.line(X(x), Y(y), X(x + 9), Y(y - 8 + sw * 2), A[1], 3); e(x + 10, y - 9 + sw * 2, 2.6, 2.6, Gl); }
    };
    const ears = (hx, hy, r) => {
      const E = S.ears, tw = Math.sin(t * 1.3) > 0.94 ? 1 : 0; if (!E) return;
      if (E === 'point') { P([[hx - r * 0.8, hy - r * 0.4], [hx - r * 0.7, hy - r * 1.7 - tw], [hx - r * 0.1, hy - r * 0.8]], M, { t: 2 }); P([[hx + r * 0.2, hy - r * 0.8], [hx + r * 0.8, hy - r * 1.7], [hx + r * 0.9, hy - r * 0.3]], M, { t: 1 }); if (!back) P([[hx - r * 0.62, hy - r * 0.7], [hx - r * 0.6, hy - r * 1.35 - tw], [hx - r * 0.3, hy - r * 0.85]], B, { t: 2 }); }
      else if (E === 'round') { e(hx - r * 0.75, hy - r * 0.75, r * 0.36, r * 0.36, M); e(hx + r * 0.75, hy - r * 0.75, r * 0.36, r * 0.36, M, { sh: -1 }); if (!back) e(hx - r * 0.75, hy - r * 0.75, r * 0.18, r * 0.18, B, { flat: true }); }
      else if (E === 'long') { e(hx - r * 0.5, hy - r * 1.4 - tw, r * 0.24, r * 0.8, M, { rot: -0.15 }); e(hx + r * 0.5, hy - r * 1.4, r * 0.24, r * 0.8, M, { rot: 0.2, sh: -1 }); e(hx - r * 0.5, hy - r * 1.9 - tw, r * 0.16, r * 0.22, Gl); e(hx + r * 0.55, hy - r * 1.9, r * 0.16, r * 0.22, Gl); }
      else if (E === 'leaf') { P([[hx - r * 0.5, hy - r * 0.7], [hx - r * 1.5, hy - r * 1.2 - tw], [hx - r * 1.0, hy - r * 0.3]], A, { t: 3 }); P([[hx + r * 0.5, hy - r * 0.7], [hx + r * 1.5, hy - r * 1.2], [hx + r * 1.0, hy - r * 0.3]], A, { t: 1 }); }
    };
    const horn = (hx, hy, r) => {
      if (S.horn === 'bud') { e(hx, hy - r * 1.05, 2.4, 3, Gl); e(hx, hy - r * 0.8, 3, 1.6, A, { flat: true }); }
      if (S.horn === 'antler') for (const s of [-1, 1]) { const x0 = hx + s * r * 0.4, y0 = hy - r * 0.8; p.line(X(x0), Y(y0), X(x0 + s * 5), Y(y0 - 9), B[1], 3); p.line(X(x0 + s * 3), Y(y0 - 5), X(x0 + s * 8), Y(y0 - 7), B[1], 2); p.line(X(x0 + s * 5), Y(y0 - 9), X(x0 + s * 3), Y(y0 - 13), B[2], 2); e(x0 + s * 5, y0 - 10, 1.6, 1.6, Gl); }
    };
    const plan = S.plan;
    if (plan === 'quad') {
      const by = 46 + br * 0.4, hx = 24, hy = 33 + br * 0.9 - act * 2, r = S.mane ? 10 : 11.5;
      tail(52, 42);
      for (const [x, d] of [[30, 1], [50, 1]]) e(x, 57, 3.2, 6, M, { sh: -1 });
      e(40, by, 16, 10 + br * 0.3, M); e(40, by + 4, 12, 5, B, { flat: true });
      for (const [x] of [[26], [45]]) { e(x, 57, 3.4, 6.5, M); e(x, 62, 3.8, 1.8, A, { flat: true }); }
      if (S.mane) e(30, 39 + br * 0.5, 9, 8, A);
      ears(hx, hy, r); e(hx, hy, r, r * 0.92, M); horn(hx, hy, r);
      if (!back) { e(hx - 5, hy + 4.5, 5.5, 4, B); p.rect(X(hx - 9.6), Y(hy + 3), 2 * k2, 1.6 * k2, INK); if (act > 0.5) e(hx - 5, hy + 7, 3, 2, ramp('#c83a4a'), { flat: true }); }
      eye(hx - 6.5, hy - 2.5); eye(hx + 2.5, hy - 2.5, 0.9);
    } else if (plan === 'biped') {
      const by = 46 + br * 0.4, hx = 34, hy = 26 + br - act * 2, r = 11;
      tail(44, 52);
      e(30, 61, 5, 2.4, A, { flat: true }); e(42, 61, 5, 2.4, A, { flat: true });
      e(36, by, 12, 14 + br * 0.3, M); e(35, by + 2, 8, 10, B, { flat: true });
      if (S.mane) e(36, 36, 9, 4, A);
      e(24 - act * 3, 44 + sw * 0.6, 3.2, 6, M, { rot: 0.5 + act }); e(48, 44 - sw * 0.6, 3.2, 6, M, { rot: -0.5, sh: -1 });
      ears(hx, hy, r); e(hx, hy, r, r * 0.9, M); horn(hx, hy, r);
      if (!back) { e(hx - 2, hy + 4, 6, 4, B); p.rect(X(hx - 3), Y(hy + 2.6), 2.4 * k2, 1.6 * k2, INK); for (const s of [-1, 1]) p.line(X(hx - 2 + s * 3), Y(hy + 4), X(hx - 2 + s * 8), Y(hy + 3 + s), B[0]); }
      eye(hx - 7, hy - 3); eye(hx + 2, hy - 3);
    } else if (plan === 'bird') {
      const fl = Math.sin(t * (act ? 22 : 5)) * (act ? 0.9 : 0.35), by = 44 + br * 0.8 - Math.abs(fl) * 2, hx = 27, hy = 30 + br - act * 2, r = 9;
      P([[48, by], [62, by - 5 + sw], [61, by + 6 + sw], [50, by + 6]], A, { t: 2 });
      p.line(X(36), Y(by + 9), X(35), Y(61), Gl[1], 2); p.line(X(43), Y(by + 9), X(43), Y(61), Gl[1], 2);
      e(46, by - 6 - fl * 6, 5, 11, A, { rot: 0.9 + fl });
      e(38, by, 13, 10.5, M); e(35, by + 3, 8, 6, B, { flat: true });
      e(40, by - 2 + fl * 3, 9, 5.5, A, { rot: 0.35 - fl * 0.8 });
      if (S.crest) P([[hx - 1, hy - r * 0.8], [hx + 3, hy - r * 1.8], [hx + 6, hy - r * 0.6]], Gl, { t: 3 });
      e(hx, hy, r, r * 0.92, M); if (!back) { e(hx - 2, hy + 3, 5, 3.4, B, { flat: true }); P([[hx - 8, hy], [hx - 15 - act * 2, hy + 2.5], [hx - 8, hy + 4.5]], Gl, { t: 2 }); }
      eye(hx - 5, hy - 3, 0.95);
    } else { // blob
      const sq = br * 0.9, by = 48 - sq * 0.5;
      e(36, by, 17 + sq * 0.5, 13 - sq * 0.5, M); e(36, by + 5, 12, 5, B, { flat: true });
      e(30, by - 12, 7, 4, A); e(40, by - 13, 6, 4, A, { sh: -1 }); e(35, by - 15, 4, 3, A, { sh: 1 }); e(26, by - 14, 1.6, 1.6, Gl); e(43, by - 16, 1.4, 1.4, Gl);
      e(22, 60, 4, 2.4, M, { sh: -1 }); e(50, 60, 4, 2.4, M, { sh: -1 });
      eye(27, by - 3, 1.1); eye(38, by - 3, 1.1); if (!back) p.rect(X(31), Y(by + 4), 5 * k2, 1.2 * k2, INK);
    }
    p.outline(INK);
    if (o.hurt > 0) { const d = p.d; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { d[i] += (255 - d[i]) * o.hurt; d[i + 1] += (255 - d[i + 1]) * o.hurt; d[i + 2] += (255 - d[i + 2]) * o.hurt; } }
    if (o.dark > 0) { const d = p.d, k = 1 - o.dark; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { d[i] = 14 + (d[i] - 14) * k; d[i + 1] = 16 + (d[i + 1] - 16) * k; d[i + 2] = 34 + (d[i + 2] - 34) * k; } }
    this.cx.clearRect(0, 0, N, N); this.cx.putImageData(new ImageData(p.d, N, N), 0, 0);
    if (!back) return this.cv;
    this.fc ||= Object.assign(document.createElement('canvas'), { width: N, height: N }); const f = this.fc.getContext('2d'); f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, N, N); f.setTransform(-1, 0, 0, 1, N, 0); f.drawImage(this.cv, 0, 0); return this.fc;
  }
}
