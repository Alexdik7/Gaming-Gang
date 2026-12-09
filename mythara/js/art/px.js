// Pixel-Werkzeug: schattierte Formen direkt in Bilddaten, automatische Umrisse, Farbrampen mit Farbton-Verschiebung
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
function hsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; if (h < 0) h++; } return [h, s, l]; }
function rgb([h, s, l]) { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h * 6) % 2 - 1)), m = l - c / 2, i = Math.floor(h * 6) % 6; const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][i]; return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)]; }
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const RC = new Map();
// Rampe: [tiefer Schatten, Schatten, Grundton, Licht, Glanz] – Schatten kühler, Lichter wärmer
export function ramp(c) {
  if (RC.has(c)) return RC.get(c);
  const [h, s, l] = hsl(hex(c)), tone = (dl, dh, ds) => rgb([(h + dh + 1) % 1, cl(s + ds), cl(l + dl, 0.04, 0.97)]);
  const r = [tone(-0.3, 0.06, 0.08), tone(-0.15, 0.03, 0.05), tone(0, 0, 0), tone(0.13, -0.025, -0.04), tone(0.27, -0.05, -0.12)];
  RC.set(c, r); return r;
}
export const css = ([r, g, b], a = 1) => (a === 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a})`);
export const tone = (c, i) => css(ramp(c)[i]);

// Zeichenfläche auf Bilddaten
export class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c, a = 255) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a; }
  a(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[(y * this.w + x) * 4 + 3]; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  // Schattierte, drehbare Ellipse. R = Rampe; Licht von oben links. flat: ohne Verlauf
  ell(cx, cy, rx, ry, R, o = {}) {
    const rot = o.rot || 0, co = Math.cos(rot), si = Math.sin(rot), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) {
      const u = (x * co + y * si) / rx, v = (-x * si + y * co) / ry, d = u * u + v * v; if (d > 1) continue;
      let t = 2; if (!o.flat) { const dl = Math.hypot(u + 0.38, v + 0.46); t = dl < 0.3 ? 4 : dl < 0.66 ? 3 : dl < 1.08 ? 2 : dl < 1.34 ? 1 : 0; if (Math.max(rx, ry) < 4 && t === 4) t = 3; }
      this.set(cx + x, cy + y, Array.isArray(R[0]) ? R[cl(t + (o.sh || 0), 0, 4)] : R);
    }
  }
  // Gefülltes Polygon (konvex oder einfach), Ton nach Höhe
  poly(pts, R, o = {}) {
    let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) { const t = Array.isArray(R[0]) ? R[cl((o.t ?? 2) + (x - xs[k] < 1.2 ? 1 : xs[k + 1] - x < 1.2 ? -1 : 0), 0, 4)] : R; this.set(x, y, t); }
    }
  }
  line(x0, y0, x1, y1, c, w = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (w === 1) this.set(Math.round(x), Math.round(y), c); else this.rect(Math.round(x - w / 2), Math.round(y - w / 2), w, w, c); } }
  // Umriss um alles Deckende (dunkel, leicht eingefärbt)
  outline(c = [26, 22, 38]) {
    const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.a(x, y) && (this.a(x - 1, y) || this.a(x + 1, y) || this.a(x, y - 1) || this.a(x, y + 1))) add.push(x, y);
    for (let i = 0; i < add.length; i += 2) this.set(add[i], add[i + 1], c);
  }
  canvas(flip = false) {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const x = c.getContext('2d');
    x.putImageData(new ImageData(this.d, this.w, this.h), 0, 0);
    if (!flip) return c; const f = document.createElement('canvas'); f.width = this.w; f.height = this.h; const fx = f.getContext('2d'); fx.translate(this.w, 0); fx.scale(-1, 1); fx.drawImage(c, 0, 0); return f;
  }
}
export const sprite = (w, h, fn, outline = true) => { const p = new Px(w, h); fn(p); if (outline) p.outline(); return p.canvas(); };
export const flip = c => { const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; const x = f.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return f; };
