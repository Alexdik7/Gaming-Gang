import { WEGE } from './wege.js';
// Karten: je 1000 × 560 Kartenpunkte, Ursprung links oben. pts = Weg, wasser/fels = Formen, spots = gute Plätze für Hinweise.
// pts2 = zweiter Weg. mauer = versperrt die Sicht. hind = lässt sich gegen Münzen wegräumen (id, Form, Preis c, Name n, art fürs Bild, mauer: 1 = versperrt auch die Sicht).
// lava = wie Wasser, aber dort baut niemand. nebel = Schwaden { id, e }: Gelees darin gelten als getarnt. hind mit nebel: id = räumt diese Schwade mit weg. sagt = eigene Worte für Fels und Mauer.
// bild = Boden aus der Zeichnung (assets/boden/<id>.webp), der Weg steht dann in wege.js. mitte: 1 = das Ziel liegt mitten auf der Karte, dort steht das Haus der Karte. bruecke = Stellen [s, w]: dort läuft der Weg auf einer Brücke über sich selbst (s = Wegstrecke, w = halbe Länge samt Auslauf).
// Form: { e: [x, y, rx, ry] } Ellipse, { r: [x0, y0, x1, y1] } Rechteck oder { l: [[x, y], …], w } Band mit runden Biegungen. Aussehen in js/render/landschaft.js über id.
export const KW = 1000, KH = 560;
export const MAPS = {
  lichtung: { name: 'Lichtung', stufe: 'Anfänger', info: 'Wiese im Dschungel, viel Platz auf beiden Seiten.',
    pts: [[0, 145], [245, 145], [245, 393], [469, 393], [469, 121], [759, 121], [759, 363], [1000, 363]],
    spots: { nuss: [151, 228], trommel: [357, 321], boeller: [630, 224], eis: [556, 257], fang: [850, 270] } },
  strand: { name: 'Bananenstrand', stufe: 'Anfänger', info: 'Langer Bohlenweg am Meer, dazu eine kleine Lagune.',
    pts: [[0, 120], [410, 120], [410, 285], [130, 285], [130, 445], [600, 445], [600, 190], [1000, 190]],
    wasser: [{ e: [1080, 400, 380, 420] }, { e: [541, 66, 78, 52] }],
    spots: { nuss: [226, 203], trommel: [505, 330], boeller: [505, 205], eis: [330, 366], fang: [690, 280] } },
  dorf: { name: 'Baumhausdorf', stufe: 'Anfänger', sagt: { fels: 'Hier steht ein Baumhaus' }, info: 'Langer Weg durchs Dorf. Baumstämme und Steine kannst du gegen Münzen wegräumen.',
    pts: [[0, 330], [165, 330], [165, 110], [395, 110], [395, 440], [625, 440], [625, 165], [845, 165], [845, 400], [1000, 400]],
    fels: [{ e: [58, 138, 50, 40] }, { e: [735, 392, 50, 40] }, { e: [246, 494, 54, 40] }, { e: [520, 60, 50, 38] }],
    hind: [{ id: 1, e: [282, 236, 62, 30], c: 200, n: 'Baumstamm', art: 'stamm' }, { id: 2, e: [510, 306, 50, 42], c: 450, n: 'Felsen', art: 'stein' }, { id: 3, e: [735, 268, 52, 32], c: 350, n: 'Baumstamm', art: 'stamm' }, { id: 4, e: [76, 442, 48, 32], c: 150, n: 'Gestrüpp', art: 'busch' }],
    spots: { nuss: [280, 180], trommel: [500, 370], boeller: [510, 230], eis: [320, 350], fang: [920, 270] } },
  schnecke: { name: 'Schneckenhaus', stufe: 'Anfänger', info: 'Der Weg dreht sich in einer langen Spirale bis ins Schneckenhaus.', sagt: { fels: 'Hier liegt das Schneckenhaus' }, bild: 1, mitte: 1, gap: 60, tempo: 1.15,
    pts: WEGE.schnecke[0], fels: [{ e: [512, 252, 74, 52] }], spots: { nuss: [298, 226], trommel: [760, 274], boeller: [610, 304], eis: [160, 340], fang: [730, 388] } },
  zucker: { name: 'Zuckerbäckerei', stufe: 'Anfänger', info: 'Erst eine große Runde, dann links und rechts an der Torte vorbei.', sagt: { fels: 'Hier steht die Torte' }, bild: 1, gap: 60, tempo: 1.15, tipp: 'Vor der Torte teilt sich der Weg. Die Gelees laufen abwechselnd oben und unten herum.',
    pts: WEGE.zucker[0], pts2: WEGE.zucker[1], kreuz: [796, 279], fels: [{ e: [500, 306, 92, 62] }], spots: { nuss: [46, 178], trommel: [274, 274], boeller: [724, 274], eis: [952, 184], fang: [40, 370] } },
  fluss: { name: 'Flussschleife', stufe: 'Fortgeschritten', info: 'Der Fluss legt sich um die Mitte. Zwei Brücken führen hinüber.',
    pts: [[0, 110], [170, 110], [170, 285], [560, 285], [560, 505], [1000, 505]],
    wasser: [{ l: [[790, -90], [765, 85], [600, 128], [392, 128], [318, 270], [360, 392], [500, 404], [700, 404], [835, 318], [905, 215], [1100, 185], [1500, 205]], w: 104 }],
    spots: { nuss: [100, 215], trommel: [470, 208], boeller: [640, 316], eis: [250, 200], fang: [870, 430] } },
  tempel: { name: 'Alter Tempel', stufe: 'Fortgeschritten', info: 'Mauern versperren die Sicht. Nur wer freie Bahn hat, trifft.',
    pts: [[0, 452], [215, 452], [215, 108], [785, 108], [785, 452], [1000, 452]],
    mauer: [{ r: [362, 208, 638, 356] }, { r: [84, 196, 112, 352] }, { r: [888, 196, 916, 352] }, { e: [350, 470, 19, 19] }, { e: [650, 470, 19, 19] }],
    hind: [{ id: 1, r: [446, 436, 554, 466], c: 700, n: 'Mauerstück', art: 'mauer', mauer: 1 }, { id: 2, e: [90, 66, 46, 34], c: 250, n: 'Steinhaufen', art: 'stein' }, { id: 3, e: [908, 66, 46, 34], c: 250, n: 'Steinhaufen', art: 'stein' }],
    spots: { nuss: [146, 372], trommel: [296, 188], boeller: [704, 188], eis: [296, 330], fang: [704, 330] } },
  pilz: { name: 'Pilzwald', stufe: 'Fortgeschritten', sagt: { fels: 'Hier wächst ein Pilz' }, info: 'Zwei Wege kreuzen sich. Die Gelees kommen abwechselnd auf beiden.',
    pts: [[0, 446], [98, 446], [98, 112], [258, 112], [258, 432], [614, 432], [614, 236], [1000, 236]],
    kreuz: [258, 292], pts2: [[0, 292], [440, 292], [440, 104], [794, 104], [794, 446], [936, 446], [936, 112], [1000, 112]],
    fels: [{ e: [180, 506, 60, 36] }, { e: [866, 44, 50, 32] }, { e: [708, 508, 50, 32] }, { e: [350, 40, 48, 30] }],
    spots: { nuss: [170, 220], trommel: [360, 360], boeller: [690, 170], eis: [560, 210], fang: [720, 320] } },
  brezel: { name: 'Brezelbahn', stufe: 'Fortgeschritten', info: 'Ein Weg wie eine Brezel. Auf drei Brücken läuft er über sich selbst.', bild: 1, gap: 60, tempo: 1.15, bruecke: [[288, 72], [1210, 72], [2348, 72]],
    pts: WEGE.brezel[0], spots: { nuss: [484, 322], trommel: [286, 208], boeller: [700, 202], eis: [400, 196], fang: [664, 424] } },
  wasserfall: { name: 'Wasserfall', stufe: 'Schwer', info: 'Kurzer Weg um den See. Hier muss jeder Platz sitzen.',
    pts: [[0, 170], [255, 170], [255, 425], [770, 425], [770, 560]],
    wasser: [{ e: [560, 205, 218, 132] }, { e: [560, 78, 92, 52] }, { l: [[560, 270], [548, 420], [566, 660]], w: 92 }],
    fels: [{ e: [560, 4, 178, 52] }, { e: [905, 214, 46, 34] }, { e: [96, 476, 44, 32] }],
    spots: { nuss: [172, 256], trommel: [338, 338], boeller: [660, 508], eis: [440, 508], fang: [850, 470] } },
  vulkan: { name: 'Vulkanhang', stufe: 'Schwer', info: 'Der Vulkan versperrt die Sicht. Lavaströme teilen den Platz auf.', sagt: { mauer: 'Hier ist der Vulkan', sicht: 'Durch den Vulkan' },
    pts: [[0, 250], [205, 250], [205, 420], [800, 420], [800, 250], [1000, 250]],
    mauer: [{ e: [500, 112, 152, 92] }],
    lava: [{ l: [[456, 150], [428, 250], [398, 330], [388, 430], [356, 660]], w: 50 }, { l: [[556, 150], [604, 262], [622, 350], [628, 430], [668, 660]], w: 42 }],
    hind: [{ id: 1, e: [512, 318, 44, 32], c: 600, n: 'Lavafels', art: 'glutstein' }, { id: 2, e: [84, 122, 52, 38], c: 250, n: 'Felsen', art: 'glutstein' }, { id: 3, e: [916, 122, 52, 38], c: 250, n: 'Felsen', art: 'glutstein' }],
    spots: { nuss: [136, 336], trommel: [306, 322], boeller: [704, 322], eis: [510, 492], fang: [870, 340] } },
  sumpf: { name: 'Nebelsumpf', stufe: 'Schwer', info: 'Im Nebel sind alle Gelees getarnt. Nebelblumen kannst du wegräumen.',
    pts: [[0, 400], [300, 400], [300, 150], [690, 150], [690, 560]],
    wasser: [{ e: [530, 336, 92, 88] }, { e: [884, 354, 132, 152] }, { e: [104, 178, 124, 98] }],
    nebel: [{ id: 1, e: [304, 246, 124, 112] }, { id: 2, e: [676, 238, 118, 122] }],
    hind: [{ id: 1, e: [394, 344, 30, 24], c: 850, n: 'Nebelblume', art: 'nebelblume', nebel: 1 }, { id: 2, e: [800, 140, 32, 24], c: 850, n: 'Nebelblume', art: 'nebelblume', nebel: 2 }, { id: 3, e: [176, 496, 58, 28], c: 300, n: 'Baumstamm', art: 'stamm' }],
    spots: { nuss: [226, 332], trommel: [372, 224], boeller: [618, 482], eis: [560, 222], fang: [764, 528] } },
  hoehle: { name: 'Kristallhöhle', stufe: 'Experte', info: 'Gelees kommen von beiden Seiten. Ein großer Kristall versperrt die Sicht.', sagt: { mauer: 'Hier steht ein Kristall', sicht: 'Durch große Kristalle' },
    pts: [[0, 140], [620, 140], [620, 560]], kreuz: [380, 140], pts2: [[1000, 420], [380, 420], [380, 0]],
    wasser: [{ e: [868, 168, 156, 126] }],
    mauer: [{ e: [172, 292, 54, 30] }, { e: [262, 480, 36, 24] }, { e: [806, 506, 46, 22] }],
    hind: [{ id: 1, e: [500, 280, 40, 32], c: 1200, n: 'Großer Kristall', art: 'kristall', mauer: 1 }, { id: 2, e: [104, 52, 46, 26], c: 250, n: 'Geröll', art: 'geroell' }, { id: 3, e: [486, 510, 42, 26], c: 450, n: 'Geröll', art: 'geroell' }],
    spots: { nuss: [300, 212], trommel: [448, 208], boeller: [552, 352], eis: [300, 356], fang: [692, 352] } },
};
export const MAP_IDS = Object.keys(MAPS);
export const LAND = 18, SEE = 20;                // so weit müssen Landaffen von Ufer und Lava weg bzw. Boote im Wasser sein

export function buildPath(pts, cut = 48, n = pts.length > 30 ? 4 : 16) {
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
export function feld(L, k = 26) {
  if (!L?.length) return () => 1e3;
  const F = L.map(o => { if (o.l) { const p = buildPath(o.l, 90, 14); o.path = p; return (x, y) => p.dist(x, y) - o.w / 2; } if (o.r) { const [x0, y0, x1, y1] = o.r; return (x, y) => { const dx = Math.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2, dy = Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2; return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0); }; } const [cx, cy, rx, ry] = o.e; return (x, y) => { const dx = (x - cx) / rx, dy = (y - cy) / ry, a = Math.hypot(dx, dy), b = Math.hypot(dx / rx, dy / ry); return b ? a * (a - 1) / b : -Math.min(rx, ry); }; });
  return (x, y) => { let d = F[0](x, y); for (let i = 1; i < F.length; i++) { const e = F[i](x, y), h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k / 4; } return d; };
}
// Mehrere Wege teilen sich eine Zahlenlinie: Weg w liegt bei w × BAHN. Alle enden bei „+ len“, der kürzere fängt entsprechend später an.
// So bleibt „wer ist am weitesten?“ ein einfacher Vergleich (vor), und Fallen, Netze oder Rollnüsse gehören von selbst nur zu ihrem Weg.
export const BAHN = 4096, vor = g => g.s % BAHN;
function bahn(L) {
  const T = L.map(p => buildPath(p)), len = Math.max(...T.map(p => p.len)), ab = T.map((p, w) => w * BAHN + len - p.len), n = T.length;
  const schritte = (a, b, d) => { const o = []; for (let w = 0; w < n; w++) for (let s = ab[w] + a; s < w * BAHN + len - b; s += d) o.push(s); return o; };   // Stellen auf allen Wegen
  if (n === 1) return Object.assign(T[0], { n, ab, teile: T, schritte, von: () => 0, bis: () => len, kan: s => s, auf: s => s, aus: ab });
  const at = (s, o) => { const w = Math.min(n - 1, s / BAHN | 0); return T[w].at(s - ab[w], o); }, near = (x, y) => { let b = [1e9, 0]; T.forEach((p, w) => { const [d, s] = p.near(x, y); if (d < b[0]) b = [d, s + ab[w]]; }); return b; };
  // Gemeinsame Stücke: je Paar, wie weit zwei Wege vom Anfang an und bis zum Ende gleich verlaufen. kan = Stelle auf dem ersten Weg, der hier entlangführt, auf = Stelle a, gemessen auf dem Weg von b (weit weg, wenn der dort nicht läuft)
  const gl = (v, w) => { const p = {}, q = {}, D = f => { let u = 0; for (; u < Math.min(T[v].len, T[w].len); u += 4) { T[v].at(f ? T[v].len - u : u, p); T[w].at(f ? T[w].len - u : u, q); if (Math.hypot(p.x - q.x, p.y - q.y) > 1.5) break; } return Math.max(0, u - 4); }; return [D(0), D(1)]; }, G = T.map((_, v) => T.map((_, w) => v === w ? null : gl(Math.min(v, w), Math.max(v, w)))), gem = G.some(L => L.some(g => g && g[0] + g[1] > 0));
  const nach = (s, v, w) => { if (v === w) return s; const [a, e] = G[v][w], u = s - ab[v]; return u <= a ? ab[w] + u : s % BAHN >= len - e ? w * BAHN + s % BAHN : -1e6; };
  const kan = gem ? s => { const v = s / BAHN | 0; for (let w = 0; w < v; w++) { const z = nach(s, v, w); if (z >= 0) return z; } return s; } : s => s, auf = gem ? (a, b) => nach(a, a / BAHN | 0, b / BAHN | 0) : (a, b) => a, aus = ab.filter((a, w) => kan(w * BAHN + len) === w * BAHN + len);
  return { n, ab, teile: T, schritte, gem, kan, auf, aus, pts: T[0].pts, len, at, near, dist: (x, y) => near(x, y)[0], bogen: T.flatMap((p, w) => p.bogen.map(s => s + ab[w])), von: s => ab[s / BAHN | 0], bis: s => (s / BAHN | 0) * BAHN + len };
}
const weg = M => bahn(M.pts2 ? [M.pts, M.pts2] : [M.pts]);
for (const id of MAP_IDS) { const M = MAPS[id]; for (const h of M.hind || []) h.f = feld([h]); Object.assign(M, { id, w: KW, h: KH, nass: !!M.wasser, path: weg(M), see: feld(M.wasser), glut: feld(M.lava), tief: feld([...(M.wasser || []), ...(M.lava || [])]), stein: feld(M.fels), wand: feld(M.mauer, 1) }); }
const RUECK = {};
// rueck = die Gelees laufen andersherum
export const mapOf = (id, rueck) => { const M = MAPS[id] || MAPS.lichtung; if (!rueck) return M; return RUECK[M.id] ||= (() => { const R = { ...M, rueck: 1, pts: [...M.pts].reverse(), ...(M.pts2 ? { pts2: [...M.pts2].reverse() } : {}) }; R.path = weg(R); if (M.bruecke) R.bruecke = M.bruecke.map(([s, w]) => [R.path.len - s, w]); return R; })(); };
