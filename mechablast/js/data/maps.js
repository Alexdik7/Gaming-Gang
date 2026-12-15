// Karten: Weg als Stützpunkte (wird geglättet), Sperrflächen, Farbwelt. Spielfeld: x −20…20, y −12…12.
export const MAP_W = 40, MAP_H = 24;

export const MAPS = {
  neon: {
    name: 'Neonhafen', sub: 'Stadt bei Nacht', info: 'Lange Schleife mit viel Platz – gut zum Einstieg.',
    path: [[-23, -7], [-12, -7], [-12, 4], [-2, 4], [-2, -6], [8, -6], [8, 6], [23, 6]],
    blocks: [{ x: 12, y: -11, w: 7.5, h: 8, kind: 'water' }, { x: -19.5, y: 7, w: 5, h: 4.5, kind: 'building' }, { x: -8.5, y: -11.5, w: 4, h: 3, kind: 'building' }],
    rocks: [],
    theme: { ground: '#1d2a4a', ground2: '#243459', path: '#3b4a78', edge: '#3fe0ff', sky: '#070b1a', fog: '#0c1330', sun: '#9fb8ff', sunI: 1.5, amb: '#4a5ea8', ambI: 1.25, deco: 'city', accent: '#ff4fd8' },
  },
  forge: {
    name: 'Schmelzwerk', sub: 'Fabrikhalle', info: 'Zwei Engstellen am Lavabecken – Flächenschaden lohnt sich.',
    path: [[-14, -15], [-14, 2], [-5, 2], [-5, -7], [6, -7], [6, 7], [15, 7], [15, -4], [23, -4]],
    blocks: [{ x: -2.2, y: -3.6, w: 5.6, h: 7.4, kind: 'lava' }, { x: -20, y: 4.5, w: 4, h: 7, kind: 'lava' }, { x: 9.5, y: -11.5, w: 5, h: 4, kind: 'building' }],
    rocks: [],
    theme: { ground: '#3a3038', ground2: '#463a42', path: '#6b5a52', edge: '#ff9a3d', sky: '#150c0c', fog: '#241312', sun: '#ffc79a', sunI: 1.6, amb: '#7a5a58', ambI: 1.15, deco: 'factory', accent: '#ff5a1e' },
  },
  dunes: {
    name: 'Dünenposten', sub: 'Wüste am Mittag', info: 'Kurzer Weg, wenig Platz – für Könner.',
    path: [[-23, 1], [-11, 1], [-11, -7], [1, -7], [1, 6], [11, 6], [11, -2], [23, -2]],
    blocks: [{ x: -19, y: -10.5, w: 5, h: 4, kind: 'building' }],
    rocks: [{ x: -4.5, y: 4.5, r: 2.3 }, { x: 6.5, y: -6.5, r: 2.0 }, { x: -15.5, y: 7.5, r: 2.4 }, { x: 16.5, y: 5.5, r: 1.9 }, { x: 16, y: -8, r: 2.2 }],
    theme: { ground: '#d9a760', ground2: '#e3b673', path: '#a9784a', edge: '#fff0c0', sky: '#8fd0ff', fog: '#e8c58c', sun: '#fff2d0', sunI: 2.1, amb: '#c9a27a', ambI: 1.3, deco: 'desert', accent: '#3fe0ff' },
  },
};
export const MAP_IDS = Object.keys(MAPS);

// Catmull-Rom-Glättung → dichte Punktfolge mit Bogenlänge.
export function buildPath(ctrl, step = 0.25) {
  const P = [ctrl[0], ...ctrl, ctrl[ctrl.length - 1]], raw = [];
  // Ecken abrunden: an jeder Ecke zwei Hilfspunkte, dann kubisch interpolieren
  const pts = [ctrl[0]];
  for (let i = 1; i < ctrl.length - 1; i++) {
    const a = ctrl[i - 1], b = ctrl[i], c = ctrl[i + 1], R = 2.0;
    const la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const ra = Math.min(R, la / 2), rc = Math.min(R, lc / 2);
    const p1 = [b[0] + (a[0] - b[0]) / la * ra, b[1] + (a[1] - b[1]) / la * ra];
    const p2 = [b[0] + (c[0] - b[0]) / lc * rc, b[1] + (c[1] - b[1]) / lc * rc];
    pts.push(p1);
    for (let k = 1; k < 8; k++) { const t = k / 8, u = 1 - t; pts.push([u * u * p1[0] + 2 * u * t * b[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * b[1] + t * t * p2[1]]); }
    pts.push(p2);
  }
  pts.push(ctrl[ctrl.length - 1]);
  void P; void raw;
  // gleichmäßig neu abtasten
  const xs = [pts[0][0]], ys = [pts[0][1]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay);
    let d = step - carry;
    while (d <= L) { xs.push(ax + (bx - ax) * d / L); ys.push(ay + (by - ay) * d / L); d += step; }
    carry = L - (d - step);
  }
  const n = xs.length, len = (n - 1) * step;
  return {
    xs, ys, n, step, len,
    posAt(d, out) {
      const f = Math.max(0, Math.min(n - 1.0001, d / step)), i = f | 0, t = f - i;
      out.x = xs[i] + (xs[i + 1] - xs[i]) * t; out.y = ys[i] + (ys[i + 1] - ys[i]) * t;
      out.a = Math.atan2(ys[i + 1] - ys[i], xs[i + 1] - xs[i]);
      return out;
    },
    dist(x, y) {
      let best = 1e9;
      for (let i = 0; i < n; i += 2) { const dx = xs[i] - x, dy = ys[i] - y, q = dx * dx + dy * dy; if (q < best) best = q; }
      return Math.sqrt(best);
    },
  };
}
