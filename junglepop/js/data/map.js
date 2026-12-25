// Karten: je 1000 × 560 Kartenpunkte, Ursprung links oben. pts = Weg, wasser/fels = Formen, spots = gute Plätze für Hinweise.
// Form: { e: [x, y, rx, ry] } Ellipse oder { l: [[x, y], …], w } Band mit runden Biegungen. Aussehen in js/render/landschaft.js über id.
export const KW = 1000, KH = 560;
export const MAPS = {
  lichtung: { name: 'Lichtung', stufe: 'Anfänger', info: 'Wiese im Dschungel, viel Platz auf beiden Seiten.',
    pts: [[0, 145], [245, 145], [245, 393], [469, 393], [469, 121], [759, 121], [759, 363], [1000, 363]],
    spots: { nuss: [151, 228], trommel: [357, 321], boeller: [630, 224], eis: [556, 257], fang: [850, 270] } },
  strand: { name: 'Bananenstrand', stufe: 'Anfänger', info: 'Langer Bohlenweg am Meer, dazu eine kleine Lagune.',
    pts: [[0, 120], [410, 120], [410, 285], [130, 285], [130, 445], [600, 445], [600, 190], [1000, 190]],
    wasser: [{ e: [1080, 400, 380, 420] }, { e: [541, 66, 78, 52] }],
    spots: { nuss: [226, 203], trommel: [505, 330], boeller: [505, 205], eis: [330, 366], fang: [690, 280] } },
  fluss: { name: 'Flussschleife', stufe: 'Fortgeschritten', info: 'Der Fluss legt sich um die Mitte. Zwei Brücken führen hinüber.',
    pts: [[0, 110], [170, 110], [170, 285], [560, 285], [560, 505], [1000, 505]],
    wasser: [{ l: [[790, -90], [765, 85], [600, 128], [392, 128], [318, 270], [360, 392], [500, 404], [700, 404], [835, 318], [905, 215], [1100, 185], [1500, 205]], w: 104 }],
    spots: { nuss: [100, 215], trommel: [470, 208], boeller: [640, 316], eis: [250, 200], fang: [870, 430] } },
  wasserfall: { name: 'Wasserfall', stufe: 'Schwer', info: 'Kurzer Weg um den See. Hier muss jeder Platz sitzen.',
    pts: [[0, 170], [255, 170], [255, 425], [770, 425], [770, 560]],
    wasser: [{ e: [560, 205, 218, 132] }, { e: [560, 78, 92, 52] }, { l: [[560, 270], [548, 420], [566, 660]], w: 92 }],
    fels: [{ e: [560, 4, 178, 52] }, { e: [905, 214, 46, 34] }, { e: [96, 476, 44, 32] }],
    spots: { nuss: [172, 256], trommel: [338, 338], boeller: [660, 508], eis: [440, 508], fang: [850, 470] } },
};
export const MAP_IDS = Object.keys(MAPS);
export const LAND = 18, SEE = 20;                // so weit müssen Landaffen vom Ufer weg bzw. Boote im Wasser sein

export function buildPath(pts, cut = 48, n = 16) {
  const P = [pts[0]], M = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1], la = Math.hypot(ax - bx, ay - by), lc = Math.hypot(cx - bx, cy - by), ca = Math.min(cut, la / 2), cc = Math.min(cut, lc / 2);
    const p = [bx + (ax - bx) / la * ca, by + (ay - by) / la * ca], q = [bx + (cx - bx) / lc * cc, by + (cy - by) / lc * cc]; M.push(P.length + n / 2);
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; P.push([u * u * p[0] + 2 * u * t * bx + t * t * q[0], u * u * p[1] + 2 * u * t * by + t * t * q[1]]); }
  }
  P.push(pts[pts.length - 1]);
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const len = L[L.length - 1], step = 2, N = Math.ceil(len / step) + 1, X = new Float64Array(N), Y = new Float64Array(N);
  for (let i = 0, k = 0; i < N; i++) { const s = Math.min(len, i * step); while (k < L.length - 2 && L[k + 1] < s) k++; const f = (s - L[k]) / (L[k + 1] - L[k] || 1); X[i] = P[k][0] + (P[k + 1][0] - P[k][0]) * f; Y[i] = P[k][1] + (P[k + 1][1] - P[k][1]) * f; }
  const at = (s, o) => { const u = Math.max(0, Math.min(len, s)) / step, i = Math.min(N - 2, u | 0), f = i === N - 2 ? (Math.min(len, Math.max(0, s)) - i * step) / (len - i * step || 1) : u - i; o.x = X[i] + (X[i + 1] - X[i]) * f; o.y = Y[i] + (Y[i + 1] - Y[i]) * f; return o; };
  // Abstand zum Weg; near liefert zusätzlich die Stelle s auf dem Weg
  const near = (x, y) => { let d = 1e9, s = 0; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))), e = Math.hypot(x - ax - vx * t, y - ay - vy * t); if (e < d) { d = e; s = L[i - 1] + (L[i] - L[i - 1]) * t; } } return [d, s]; };
  return { pts: P, len, at, near, dist: (x, y) => near(x, y)[0], bogen: M.map(i => L[i]) };   // bogen = Mitte jeder Biegung als Wegstrecke
}
// Abstand zu einer Menge von Formen: negativ = innen. Benachbarte Formen gehen weich ineinander über.
function feld(L, k = 26) {
  if (!L?.length) return () => 1e3;
  const F = L.map(o => { if (o.l) { const p = buildPath(o.l, 90, 14); o.path = p; return (x, y) => p.dist(x, y) - o.w / 2; } const [cx, cy, rx, ry] = o.e; return (x, y) => { const dx = (x - cx) / rx, dy = (y - cy) / ry, a = Math.hypot(dx, dy), b = Math.hypot(dx / rx, dy / ry); return b ? a * (a - 1) / b : -Math.min(rx, ry); }; });
  return (x, y) => { let d = F[0](x, y); for (let i = 1; i < F.length; i++) { const e = F[i](x, y), h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k / 4; } return d; };
}
for (const id of MAP_IDS) { const M = MAPS[id]; Object.assign(M, { id, w: KW, h: KH, nass: !!M.wasser, path: buildPath(M.pts), see: feld(M.wasser), stein: feld(M.fels) }); }
export const mapOf = id => MAPS[id] || MAPS.lichtung;
