// Karte Lichtung: 1000 × 560 Kartenpunkte, Ursprung links oben.
export const MAP = {
  id: 'lichtung', name: 'Lichtung', w: 1000, h: 560, pathW: 60,
  pts: [[0, 145], [245, 145], [245, 393], [469, 393], [469, 121], [759, 121], [759, 363], [1000, 363]],
  spots: { nuss: [151, 228], trommel: [357, 321], boeller: [630, 224], eis: [556, 257], fang: [850, 270] },
};

export function buildPath(pts, cut = 48, n = 16) {
  const P = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1], la = Math.hypot(ax - bx, ay - by), lc = Math.hypot(cx - bx, cy - by);
    const p = [bx + (ax - bx) / la * cut, by + (ay - by) / la * cut], q = [bx + (cx - bx) / lc * cut, by + (cy - by) / lc * cut];
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; P.push([u * u * p[0] + 2 * u * t * bx + t * t * q[0], u * u * p[1] + 2 * u * t * by + t * t * q[1]]); }
  }
  P.push(pts[pts.length - 1]);
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const len = L[L.length - 1], step = 2, N = Math.ceil(len / step) + 1, X = new Float64Array(N), Y = new Float64Array(N);
  for (let i = 0, k = 0; i < N; i++) { const s = Math.min(len, i * step); while (k < L.length - 2 && L[k + 1] < s) k++; const f = (s - L[k]) / (L[k + 1] - L[k] || 1); X[i] = P[k][0] + (P[k + 1][0] - P[k][0]) * f; Y[i] = P[k][1] + (P[k + 1][1] - P[k][1]) * f; }
  const at = (s, o) => { const u = Math.max(0, Math.min(len, s)) / step, i = Math.min(N - 2, u | 0), f = i === N - 2 ? (Math.min(len, Math.max(0, s)) - i * step) / (len - i * step || 1) : u - i; o.x = X[i] + (X[i + 1] - X[i]) * f; o.y = Y[i] + (Y[i + 1] - Y[i]) * f; return o; };
  const dist = (x, y) => { let d = 1e9; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); d = Math.min(d, Math.hypot(x - ax - vx * t, y - ay - vy * t)); } return d; };
  return { pts: P, len, at, dist };
}
export const PATH = buildPath(MAP.pts);
