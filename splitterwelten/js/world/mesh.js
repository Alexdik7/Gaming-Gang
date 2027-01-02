// Licht und Netz eines Teilstücks. Eingang: 3×3 Teilstücke, Ausgang: fertige Puffer. Ohne three.js.
import { CH, H } from '../config.js';
import { S, koerperAn, teile, arme, ecke, kennt, form, lage, EINZEL, NULL, ZEIG, ID } from '../data/blocks.js';
export const FEIN = 8; // Netze rechnen in 1/128 Block (Kästen in Sechzehnteln × FEIN), damit auch dünne Möbelteile stimmen
const W = 48, F = W * W, N = F * H; const URFELS = ID.urfels; // die Oberseite der obersten Schicht sieht nie jemand
const R = new Uint16Array(N), SL = new Uint8Array(N), BL = new Uint8Array(N), Q = new Int32Array(1 << 20);
// je Zahl: 1 dicht, 2 bekommt Licht, gibt aber keins weiter (Dächer aus Platten, Schrägen, Treppen)
const ART = new Uint8Array(65536), KOST = new Uint8Array(65536);
for (let v = 1; v < 65536; v++) { const s = S[v & 511]; if (!s) continue; const f = form(v); ART[v] = s.art === 'voll' && f === 0 ? 1 : s.art === 'voll' && (f < 4 || f === 12 || f === 14) ? 2 : 0; KOST[v] = s.art === 'wasser' ? 2 : s.art === 'laub' ? 1 : 0; }
const NB = [1, -1, W, -W, F, -F];
function fluten(L, n) {
  for (let i = 0; i < n; i++) {
    const a = Q[i], l = L[a]; if (ART[R[a]] === 2 && l < 15) continue; const x = a % W, z = (a / W | 0) % W;
    for (let d = 0; d < 6; d++) {
      if ((d === 0 && x === W - 1) || (d === 1 && x === 0) || (d === 2 && z === W - 1) || (d === 3 && z === 0)) continue;
      const b = a + NB[d]; if (b < 0 || b >= N) continue; const v = R[b]; if (ART[v] === 1) continue;
      const m = l - 1 - KOST[v]; if (m > L[b]) { L[b] = m; if (n < Q.length) Q[n++] = b; }
    }
  }
}
function licht(oben) {
  SL.fill(0, 0, oben * F); SL.fill(15, oben * F); BL.fill(0);
  let n = 0;
  for (let i = 0; i < F; i++) { let l = 15; for (let a = i + (oben - 1) * F; a >= 0; a -= F) { const v = R[a]; if (v) { if (ART[v] === 1) break; l -= KOST[v]; if (l <= 0) break; } SL[a] = l; if (ART[v] === 2) break; } }
  for (let a = 0; a < oben * F; a++) { const l = SL[a]; if (l < 2 || ART[R[a]] === 2) continue; const x = a % W, z = (a / W | 0) % W; if ((x < W - 1 && SL[a + 1] < l - 1 && ART[R[a + 1]] !== 1) || (x > 0 && SL[a - 1] < l - 1 && ART[R[a - 1]] !== 1) || (z < W - 1 && SL[a + W] < l - 1 && ART[R[a + W]] !== 1) || (z > 0 && SL[a - W] < l - 1 && ART[R[a - W]] !== 1)) Q[n++] = a; }
  fluten(SL, n); n = 0;
  for (let a = 0; a < oben * F; a++) { const v = R[a]; if (v && S[v & 511].licht) { BL[a] = S[v & 511].licht; Q[n++] = a; } }
  // Leuchtende Blöcke sind dicht, strahlen aber selbst: ersten Schritt von Hand
  if (n) fluten(BL, n);
}
export class Puffer {
  constructor(q = 4096) { this.n = 0; this.gross(q); }
  gross(q) { const neu = (A, k) => { const b = new A(q * 4 * k); return b; }; const o = this.p && [this.p, this.i, this.l, this.c]; this.q = q; this.p = neu(Int16Array, 4); this.i = neu(Uint8Array, 4); this.l = neu(Uint8Array, 4); this.c = neu(Uint8Array, 4); if (o) { this.p.set(o[0]); this.i.set(o[1]); this.l.set(o[2]); this.c.set(o[3]); } }
  // P: 4 Ecken [x,y,z,u,v] in Sechzehnteln; lic: je Ecke [Himmel, Feuer, Ecke 0–3]; wi: je Ecke Wind
  viereck(P, tex, nr, lic, farbe, glut = 0, wi = null) {
    if (this.n === this.q) this.gross(this.q * 2); let o = this.n++ * 16;
    const s = lic[0][2] + lic[2][2] < lic[1][2] + lic[3][2] ? 1 : 0;
    for (let j = 0; j < 4; j++, o += 4) { const k = j + s & 3, e = P[k], l = lic[k];
      this.p[o] = e[0] * FEIN; this.p[o + 1] = e[1] * FEIN; this.p[o + 2] = e[2] * FEIN;
      this.i[o] = tex & 255; this.i[o + 1] = nr + (tex >> 8) * 64; /* mehr als 256 Bilder: der Rest reist bei der Richtung mit */ this.i[o + 2] = l[2] * 85; this.i[o + 3] = wi ? wi[k] : 0;
      this.l[o] = l[0] * 17; this.l[o + 1] = l[1] * 17; this.l[o + 2] = e[3] * FEIN; this.l[o + 3] = e[4] * FEIN;
      this.c[o] = farbe[0]; this.c[o + 1] = farbe[1]; this.c[o + 2] = farbe[2]; this.c[o + 3] = glut; }
  }
  fertig() { const e = this.n * 16; return { n: this.n, p: this.p.slice(0, e), i: this.i.slice(0, e), l: this.l.slice(0, e), c: this.c.slice(0, e) }; }
}
// Seiten: Richtung, zwei Achsen, Ecken gegen den Uhrzeigersinn von außen; Normalen-Nummer = Reihenfolge
export const NORM = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
{ const q = Math.SQRT1_2; for (const y of [q, -q]) for (const [x, z] of [[-q, 0], [0, -q], [q, 0], [0, q]]) NORM.push([x, y, z]); // 6–9 Schräge oben, 10–13 unten
  for (const [x, z] of [[q, q], [-q, q], [-q, -q], [q, -q]]) NORM.push([x, 0, z]); const a = 1 / Math.sqrt(5); for (const [x, z] of [[-a, 0], [0, -a], [a, 0], [0, a]]) NORM.push([x, 2 * a, z]); } // 14–17 Rundsäule, 18–21 Flachschräge
const SEITE = [
  { d: [1, 0, 0], e: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] }, { d: [-1, 0, 0], e: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
  { d: [0, 1, 0], e: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] }, { d: [0, -1, 0], e: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { d: [0, 0, 1], e: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] }, { d: [0, 0, -1], e: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] }];
for (const s of SEITE) s.o = s.d[0] + s.d[2] * W + s.d[1] * F;
const uv = (f, x, y, z) => f === 0 ? [16 - z, 16 - y] : f === 1 ? [z, 16 - y] : f === 2 ? [x, z] : f === 3 ? [x, 16 - z] : f === 4 ? [x, 16 - y] : [16 - x, 16 - y];
const WEISS = [255, 255, 255], VOLL = [[15, 0, 3], [15, 0, 3], [15, 0, 3], [15, 0, 3]];
const texVon = (s, f, l = 0) => s.achse && l ? s.t[f >> 1 === (l === 1 ? 0 : 2) ? 0 : 1] : s.t[f === 2 ? 0 : f === 3 ? 2 : 1];
const uvL = (s, l, f, x, y, z) => { const w = uv(f, x, y, z); return s.achse && l && (l === 1 ? f > 1 : f < 2) ? [w[1], w[0]] : w; }; // liegende Stämme: Maserung läuft mit
// Sonderform (alles außer vollem Block). zu(f) = Seite liegt an dichtem Nachbarn, lic(ecke) = Licht
function sonder(pf, v, X, Y, Z, zu, lic, farbe, n = NULL) {
  const s = S[v & 511], f = form(v), g = s.licht ? s.glut ?? 255 : 0;
  const l = lage(v), r = f === 2 || f === 12 ? l & 3 : 0, um = f === 2 && l & 4, T = (x, y, z) => { if (um) y = 16 - y; for (let i = 0; i < r; i++) [x, z] = [16 - z, x]; return [x, y, z]; };
  const vier = (P, nr, tex, uvs) => { const Pw = P.map((p, i) => { const q = T(...p), w = uvs ? uvs[i] : uv(nr, ...q); return [X + q[0], Y + q[1], Z + q[2], w[0], w[1], q]; });
    const N = NORM[nr], a = Pw[0], b = Pw[1], c = Pw[2], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    if ((uy * vz - uz * vy) * N[0] + (uz * vx - ux * vz) * N[1] + (ux * vy - uy * vx) * N[2] < 0) Pw.reverse(); pf.viereck(Pw, tex, nr, Pw.map(p => lic(p[5][0], p[5][1], p[5][2])), farbe, g); };
  const flanke = s.gr === 'natur' ? s.t[0] : s.t[1], SN = [0, 4, 1, 5];
  if (f === 2 || f === 12) { // Dachflächen, auch um Ecken: Höhe = kleinere (außen) oder größere (innen) zweier Schrägen
    const ec = ecke(v, n), h = f === 2 ? 16 : 8, b0 = f === 12 && l & 4 ? 8 : 0, NR = f === 2 ? (um ? 10 : 6) : 18, dr = k => SN[k + r & 3], dach = s.t[um ? 2 : 0], e = ec ? ec[0] - r & 3 : -1, hz = z => e === 1 ? z : 16 - z;
    const H1 = (x, z) => b0 + (e < 0 ? x : ec[1] ? Math.max(x, hz(z)) : Math.min(x, hz(z))) / 16 * h, E = (x, z) => [x, H1(x, z), z];
    if (e < 0) vier([E(0, 0), E(0, 16), E(16, 16), E(16, 0)], NR + r, dach, [[0, 16], [16, 16], [16, 0], [0, 0]]);
    else { const z0 = e === 1 ? 0 : 16, z1 = 16 - z0, a = E(0, z0), c = E(16, z1), p = ec[1] ? E(16, z0) : E(0, z1), q = ec[1] ? E(0, z1) : E(16, z0), ua = P => P.map(w => [w[2], 16 - w[0]]), ub = P => P.map(w => [w[0], 16 - hz(w[2])]); let P = [a, c, p, p]; vier(P, NR + r, dach, ua(P)); P = [a, c, q, q]; vier(P, NR + ec[0], dach, ub(P)); }
    for (const [k, p, q] of [[0, [16, 0], [16, 16]], [1, [0, 16], [16, 16]], [2, [0, 0], [0, 16]], [3, [0, 0], [16, 0]]]) { const a = H1(...p), b = H1(...q); if (!(a || b) || zu(dr(k))) continue; vier([[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], b, q[1]], [p[0], a, p[1]]], dr(k), flanke); }
    const u = um ? 2 : 3; if (!zu(u)) vier([[0, 0, 0], [16, 0, 0], [16, 0, 16], [0, 0, 16]], u, s.t[um ? 0 : 2]); return;
  }
  if (f === 11) { // Achteck
    const O = [[5, 2], [11, 2], [14, 5], [14, 11], [11, 14], [5, 14], [2, 11], [2, 5]], um3 = (a, h, b) => l === 1 ? [h, a, b] : l === 2 ? [a, b, h] : [a, h, b];
    const nor = (a, b) => { const q = um3(a, 0, b), m = Math.hypot(...q); let best = 0, d = -9; NORM.forEach((w, i) => { const e = (w[0] * q[0] + w[1] * q[1] + w[2] * q[2]) / m; if (e > d + 1e-6) { d = e; best = i; } }); return best; }; let u = 0;
    for (let i = 0; i < 8; i++) { const [a, b] = O[i], [c, d] = O[(i + 1) % 8], w = i % 2 ? 4.24 : 6; vier([um3(a, 0, b), um3(c, 0, d), um3(c, 16, d), um3(a, 16, b)], nor((a + c) / 2 - 8, (b + d) / 2 - 8), s.t[1], [[u, 16], [u + w, 16], [u + w, 0], [u, 0]]); u = (u + w) % 11; }
    for (const h of [0, 16]) { const nr = [h ? 2 : 3, h ? 0 : 1, h ? 4 : 5][l] ?? (h ? 2 : 3); if (zu(nr)) continue; for (const [a, b, c, d] of [[0, 1, 4, 5], [1, 2, 3, 4], [5, 6, 7, 0]]) vier([O[a], O[b], O[c], O[d]].map(p => um3(p[0], h, p[1])), nr, s.t[0]); } return;
  }
  if (f === 14) { // First: verbindet sich mit Nachbarn zur Linie, sonst Spitze
    const a = arme(v, (x, z) => { const w = n(x, z); return form(w) === 14 ? w : 0; }), M = [8, 8, 8], K = [[16, 0, 0], [16, 0, 16], [0, 0, 16], [0, 0, 0]], t = s.t[0];
    for (let d = 0; d < 4; d++) { const A = K[d], B = K[(d + 1) % 4], uf = (P, k) => P.map(w => [k & 1 ? w[0] : w[2], 16 - w[1] * 1.4]); // d zeigt nach außen, die Fläche steigt nach d+2
      if (!a[d]) { const P = [A, B, M, M]; vier(P, 6 + (d + 2 & 3), t, uf(P, d)); } else { const m = [[16, 8, 8], [8, 8, 16], [0, 8, 8], [8, 8, 0]][d]; for (const [C, k] of [[A, d + 1 & 3], [B, d + 3 & 3]]) { const P = [C, m, M, M]; vier(P, 6 + k, t, uf(P, k)); } if (!kennt(n(...[[1, 0], [0, 1], [-1, 0], [0, -1]][d]))) vier([A, B, m, m], SN[d], flanke); } }
    if (!zu(3)) vier([[0, 0, 0], [16, 0, 0], [16, 0, 16], [0, 0, 16]], 3, s.t[2]); return;
  }
  const mo = !!s.modell, li = f === EINZEL ? l : 0;
  for (const b of mo ? teile(v, n) : koerperAn(v, n)) for (let i = 0; i < 6; i++) {
    const S6 = SEITE[i], ax = i >> 1 === 0 ? 0 : i >> 1 === 1 ? 1 : 2, plus = !(i & 1), rand = b[ax + (plus ? 3 : 0)]; if (rand === (plus ? 16 : 0) && zu(i)) continue;
    const P = S6.e.map(e => { const x = b[e[0] * 3], y = b[1 + e[1] * 3], z = b[2 + e[2] * 3], w = uvL(s, li, i, x, y, z); return [X + x, Y + y, Z + z, w[0], w[1], x, y, z]; });
    pf.viereck(P, mo ? b[6] : texVon(s, i, li), i, P.map(p => lic(p[5], p[6], p[7])), farbe, mo ? (b[7] ? g : 0) : g);
  }
}
const REIHEN = [[[0, 4], [16, 4]], [[0, 12], [16, 12]], [[4, 0], [4, 16]], [[12, 0], [12, 16]]]; // Feldfrüchte stehen dicht in Reihen
const kraut = (pf, v, X, Y, Z, l, farbe, hash = 0) => {
  const s = S[v & 511], o = s.starr || s.stufen ? 0 : (hash % 5) - 2, q = s.starr || s.stufen ? 0 : (hash >> 3) % 5 - 2, li = [l, l, l, l], g = s.licht ? s.glut ?? 255 : 0, w = s.starr ? null : [0, 0, 255, 255];
  const T = s.stufen ? s.stufen[lage(v) & 3] : s.t[1];
  for (const [a, b] of s.stufen ? REIHEN : [[[2, 2], [14, 14]], [[2, 14], [14, 2]]]) for (const k of [0, 1]) { const [p, r] = k ? [b, a] : [a, b]; pf.viereck([[X + p[0] + o, Y, Z + p[1] + q, 0, 16], [X + r[0] + o, Y, Z + r[1] + q, 16, 16], [X + r[0] + o, Y + 16, Z + r[1] + q, 16, 0], [X + p[0] + o, Y + 16, Z + p[1] + q, 0, 0]], T, 2, li, farbe, g, w); }
};
// Einzelner Block für Hand, Vorschau und Bildchen
export function einzel(v, farbe = [118, 168, 84], n = form(v) === 7 || form(v) === 8 ? (a, b) => b ? 0 : v : NULL) {
  const pf = new Puffer(64), s = S[v & 511]; ZEIG.an = true;
  if (s.art === 'kraut') kraut(pf, v, 0, 0, 0, [15, 0, 3], farbe);
  else sonder(pf, form(v) || s.modell ? v : s.nurForm ? v | s.nurForm << 9 : v | EINZEL << 9, 0, 0, 0, () => false, () => [15, 0, 3], farbe, n);
  ZEIG.an = false; return pf.fertig();
}
// Ganzer Bauplan als ein Netz (Vorschau, Bildchen). l: [[x, y, z, Wert]…]
export function planNetz(l, farbe = [118, 168, 84]) {
  const pf = new Puffer(1024), m = new Map(l.map(([x, y, z, v]) => [x + ',' + y + ',' + z, v])), hol = (x, y, z) => m.get(x + ',' + y + ',' + z) || 0, L = [15, 0, 3]; ZEIG.an = true;
  for (const [x, y, z, v] of l) { const s = S[v & 511]; if (!s) continue; const X = x * 16, Y = y * 16, Z = z * 16; if (s.art === 'kraut') { kraut(pf, v, X, Y, Z, L, farbe); continue; } const gl = s.art !== 'voll';
    sonder(pf, form(v) || s.modell ? v : v | EINZEL << 9, X, Y, Z, f => { const d = SEITE[f].d, w = hol(x + d[0], y + d[1], z + d[2]); return ART[w] === 1 || (gl && w === v); }, () => L, farbe, (a, b) => hol(x + a, y, z + b)); }
  ZEIG.an = false; return pf.fertig();
}
// teile: 9 Felder (z außen, x innen), farbe: Wiesenfarbe der Mitte
export function netz(nachbarn, farbe) {
  let oben = 1;
  for (let tz = 0; tz < 3; tz++) for (let tx = 0; tx < 3; tx++) { const t = nachbarn[tz * 3 + tx]; for (let y = 0; y < H; y++) for (let z = 0; z < CH; z++) { const a = z * CH + y * 256; R.set(t.subarray(a, a + CH), tx * CH + (tz * CH + z) * W + y * F); } }
  for (let a = N - 1; a >= 0; a--) if (R[a]) { oben = Math.min(H, (a / F | 0) + 2); break; }
  licht(oben);
  const hell = new Puffer(4096), dunkel = new Puffer(2048), wasser = new Puffer(256), lc = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const dichtAt = (a) => a >= 0 && a < N && ART[R[a]] === 1;
  for (let y = 0; y < oben; y++) for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
    const a = x + CH + (z + CH) * W + y * F, v = R[a]; if (!v) continue;
    const s = S[v & 511], X = x * 16, Y = y * 16, Z = z * 16, fi = (x + z * CH) * 3, fa = [farbe[fi], farbe[fi + 1], farbe[fi + 2]];
    if (s.art === 'kraut') { kraut(SL[a] ? hell : dunkel, v, X, Y, Z, [SL[a], BL[a], 3], fa, x * 7 + z * 13 + y); continue; }
    if (s.art === 'wasser') {
      const ob = a + F < N ? R[a + F] : 0, offen = (ob & 511) !== (v & 511);
      for (let f = 0; f < 6; f++) { const b = a + SEITE[f].o; if (b < 0) continue; const w = b < N ? R[b] : 0; if (w === v || (f !== 2 && w) || (f === 3)) continue; if (f === 2 && !offen) continue;
        let t = 1; while (t < 9 && a - t * F >= 0 && R[a - t * F] === v) t++;
        const P = SEITE[f].e.map(e => { const p = [e[0] * 16, e[1] * (offen ? 14 : 16), e[2] * 16]; return [X + p[0], Y + p[1], Z + p[2], p[0], p[2], e]; });
        // Schaum an Ecken, die Land berühren
        const ufer = P.map(p => { const ex = p[5][0], ez = p[5][2]; let n = 0; for (const i of [ex - 1, ex]) for (const k of [ez - 1, ez]) { const w2 = R[a + i + k * W]; if (w2 !== v && w2 !== 0) n = 1; } return n * 255; });
        wasser.viereck(P, 0, f, P.map(() => [SL[b < N ? b : a], BL[b < N ? b : a], 3]), [Math.min(255, t * 28), s.heiss ? 255 : 0, 0], 0, ufer); }
      continue;
    }
    if (form(v) || s.modell) {
      const hi = a + F < N ? a + F : a, sl = Math.max(SL[a], ART[R[hi]] === 1 ? 0 : SL[hi] - 1), bl = Math.max(BL[a], BL[hi] - 1, s.licht), L = [sl, bl, 3];
      const unten = [sl, bl, 2];
      sonder(sl ? hell : dunkel, v, X, Y, Z, f => { const b = a + SEITE[f].o; return b >= 0 && b < N && ART[R[b]] === 1; }, (ex, ey) => ey < 4 ? unten : L, fa, (p, q) => R[a + p + q * W]); continue;
    }
    for (let f = 0; f < 6; f++) {
      const S6 = SEITE[f], b = a + S6.o; if (b < 0 || (b >= N && v === URFELS)) continue; const w = b < N ? R[b] : 0; if (ART[w] === 1 || (w === v && s.art !== 'laub') || (w === v && s.art === 'laub' && f & 1)) continue;
      const P = [], n = b < N; let summe = 0;
      for (let k = 0; k < 4; k++) {
        const e = S6.e[k], t = uvL(s, lage(v), f, e[0] * 16, e[1] * 16, e[2] * 16); P.push([X + e[0] * 16, Y + e[1] * 16, Z + e[2] * 16, t[0], t[1]]);
        const ach = f < 2 ? [[1, F], [2, W]] : f < 4 ? [[0, 1], [2, W]] : [[0, 1], [1, F]], o1 = (e[ach[0][0]] ? 1 : -1) * ach[0][1], o2 = (e[ach[1][0]] ? 1 : -1) * ach[1][1];
        if (!n) { lc[k] = [15, 0, 3]; summe += 15; continue; }
        const c1 = dichtAt(b + o1), c2 = dichtAt(b + o2), c3 = (c1 && c2) || dichtAt(b + o1 + o2); let sl = SL[b], bl = BL[b], m = 1;
        for (const [c, i] of [[c1, b + o1], [c2, b + o2], [c3, b + o1 + o2]]) if (!c && i >= 0 && i < N) { sl += SL[i]; bl += BL[i]; m++; }
        lc[k] = [sl / m, Math.max(bl / m, s.licht), 3 - c1 - c2 - c3]; summe += sl;
      }
      (summe ? hell : dunkel).viereck(P, texVon(s, f, lage(v)), f, lc, fa, s.licht ? s.glut ?? 255 : 0, s.art === 'laub' ? [60, 60, 60, 60] : null);
    }
  }
  const nh = hell.n; for (let i = 0; i < dunkel.n; i++) { if (hell.n === hell.q) hell.gross(hell.q * 2); const o = hell.n++ * 16, k = i * 16; for (const t of ['p', 'i', 'l', 'c']) hell[t].set(dunkel[t].subarray(k, k + 16), o); }
  return { fest: hell.fertig(), hell: nh, wasser: wasser.fertig(), oben };
}
export const lichtProbe = (x, y, z) => { const a = x + CH + (z + CH) * W + y * F; return [SL[a], BL[a]]; }; // nur für Tests, nach netz()
