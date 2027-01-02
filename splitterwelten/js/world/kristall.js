// Die Kristalltiefe: eine einzige Höhle ohne Himmel. Gleiche Schnittstelle wie Heimat, Glutwelt und Himmelsinseln.
// Jede Säule hat einen Boden h und eine Decke d. Vom alten Tor führt ein beleuchteter Weg zum Echodom.
import { CH, H } from '../config.js';
import { ID as B, pack, S } from '../data/blocks.js'; import { KRISTALL } from '../data/welten.js';
import { rauschen, zufall, misch } from './noise.js';
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mi = (a, b, t) => a + (b - a) * t, F1 = 58, WEIT = 185, SEE = KRISTALL.see, BY = 31;
export const KRISTALLBIOME = { moosgrund: 'Schimmergrund', pilzwald: 'Leuchtpilzwald', sternsee: 'Sternensee', kristallgarten: 'Kristallgarten', wurzelhalle: 'Wurzelhalle', tropfhalle: 'Tropfsteinhalle', ktor: 'Altes Tiefentor', echodom: 'Echodom' };
const KRAUT = { moosgrund: [.13, ['tfarn', 'tfarn', 'glimmpilz', 'klangblume']], pilzwald: [.24, ['glimmpilz', 'glimmpilz', 'tfarn', 'tfarn', 'klangblume']], sternsee: [.1, ['klangblume', 'tfarn']], kristallgarten: [.05, ['klangblume']], wurzelhalle: [.16, ['tfarn', 'tfarn', 'klangblume']], ktor: [.05, ['klangblume', 'tfarn']] };
const KR = ['kr_violett', 'kr_blau', 'kr_rose'];
// [Erz, je Feld von 16 Spalten, Größe, tiefste, höchste Lage]
export const KRISTALLERZE = [['mondstein', 7, 4, 4, 80], ['echoerz', 2.6, 3, 4, 34], ['kupfer', 5, 5, 4, 80], ['eisen', 6, 4, 4, 70], ['gold', 2.4, 4, 4, 40], ['sonnenquarz', 2, 4, 4, 60], ['splitter', 1, 2, 4, 26]];
// Die Tonfolge einer Klangkammer: drei bis sechs Töne, nie dreimal derselbe hintereinander
export function lied(R) { const r = zufall(R.s ^ 0x51ed), l = []; while (l.length < R.toene) { const n = 1 + (r() * 4 | 0); if (l.length > 1 && l.at(-1) === n && l.at(-2) === n) continue; l.push(n); } return l; }
export function kristallwelt(saat) {
  saat = saat ^ 0x1b873593; const A = rauschen(saat), C = rauschen(saat ^ 0x2545f491), D = rauschen(saat + 7919), GX = KRISTALL.x, GZ = KRISTALL.z, wi = zufall(saat)() * 6.283, cw = Math.cos(wi), sw = Math.sin(wi), ph = zufall(saat ^ 5)() * 6;
  const K = { x: Math.round(GX + cw * WEIT), z: Math.round(GZ + sw * WEIT), y: BY, R: 29 }, M0 = new Map();
  const weg = u => Math.sin(u * Math.PI / WEIT) * Math.sin(u / 21 + ph) * 15, wegY = u => BY + Math.round(Math.sin(u * Math.PI / WEIT) * Math.sin(u / 26 + ph) * 3);
  function zone(x, z) { const q = A.n2(x / 120, z / 120), p = C.n2(x / 105 + 40, z / 105), b = q > .29 ? 'sternsee' : q < -.26 ? 'kristallgarten' : p > .14 ? 'pilzwald' : p < -.3 ? 'tropfhalle' : p < -.12 ? 'wurzelhalle' : 'moosgrund'; return [b, q, p]; }
  // ohne Ruinen: [Boden, Decke, Landschaft, Platz]
  function roh(x, z) {
    const dx = x - GX, dz = z - GZ, [b0, q, p] = zone(x, z); let b = b0, s = ''; const see = sm(.25, .41, q), hoch = sm(-.2, -.4, p) * (1 - see);
    let h = 29 + A.fbm(x / 46, z / 46, 3) * 11 + D.n2(x / 9, z / 9) * 1.3, d = 56 + C.fbm(x / 58, z / 58, 3) * 17 + D.n2(x / 7 + 90, z / 7) * 2.4 + hoch * 12 + see * 6; h = mi(h, SEE - 5 + D.n2(x / 15, z / 15) * 6, see);
    const r = Math.hypot(dx, dz), rk = Math.hypot(x - K.x, z - K.z), u = dx * cw + dz * sw, v = -dx * sw + dz * cw, wd = u > 0 && u < WEIT ? Math.abs(v - weg(u)) : 99;
    const wand = Math.max(sm(.2, .36, C.n2(x / 44 - 70, z / 44)), sm(.26, .4, D.n2(x / 27, z / 27 + 60)) * .9) * sm(6, 14, wd) * sm(21, 30, r) * sm(29, 38, rk) * (1 - see * .8); h += wand * 24; d -= wand * 24;
    if (wd < 11) { const k = 1 - sm(4.5, 11, wd), y = wegY(u); h = mi(h, y, k); d = Math.max(d, mi(d, y + 11 - wd * .5 + D.n2(x / 6, z / 6) * 2, k)); if (wd < 2.4) s = 'weg'; }
    if (r < 26) { const k = 1 - sm(15, 26, r); h = mi(h, BY, k); d = mi(d, BY + 19 - r * r * .022 + D.n2(x / 6, z / 6) * 2, k); b = r < 20 ? 'ktor' : b; if (r < 15) s = 'platz'; }
    if (rk < 36) { const k = 1 - sm(24, 36, rk); h = mi(h, BY, k); d = mi(d, BY + 30 - rk * rk * .017 + D.n2(x / 5, z / 5) * 2, k); b = rk < 31 ? 'echodom' : b; if (rk < 24) s = 'platz'; }
    return [h, Math.min(88, d), b, s, wd];
  }
  // ---- Alte Orte: Steigerlager und Klangkammern ----
  const tor = { k: 'k_tor', x: GX, z: GZ, y: BY, b: 'ktor', art: 9, s: 1, tiefe: 1 }, feldVon = (x, z) => [Math.floor(x / F1), Math.floor(z / F1)];
  function ruine(i, j) {
    const k = 'k' + i + ',' + j; if (M0.has(k)) return M0.get(k); const r = zufall(misch(saat, i, j, 11)), x = Math.round((i + .5) * F1 + (r() - .5) * 26), z = Math.round((j + .5) * F1 + (r() - .5) * 26), f = roh(x, z), u = (x - GX) * cw + (z - GZ) * sw; let R = null;
    const gut = f[1] - f[0] > 13 && f[0] > SEE + 2 && f[0] < 46 && f[4] > 17 && Math.hypot(x - GX, z - GZ) > 36 && Math.hypot(x - K.x, z - K.z) > 52; void u; if (gut && r() < .86) { const art = misch(saat, i, j, 13) % 5 < 3 ? 1 : 0, y = Math.round(f[0]); R = { k, x, z, y, b: f[2], art, s: misch(saat, i, j, 14), tiefe: 1 }; if (art) { R.toene = 3 + Math.min(3, Math.hypot(x - GX, z - GZ) / 130 | 0); R.stein = [x, y + 1, z + 6]; R.tor = [[x, y + 1, z + 1], [x, y + 2, z + 1]]; R.innen = [x, y + 1, z - 3]; } }
    M0.set(k, R); return R;
  }
  const nahe = (x, z, w) => { const [a, b] = feldVon(x, z); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const R = ruine(a + i, b + j); if (R && Math.hypot(R.x - x, R.z - z) < w) return R; } return null; };
  function ruineBei(x, z) { return Math.hypot(x - GX, z - GZ) < 13 ? tor : nahe(x, z, 11.5); }
  function ruineNah(x, z, kennt = {}) { if (!kennt.k_tor && Math.hypot(x - GX, z - GZ) < 60) return tor; const [a, b] = feldVon(x, z); let n = null, nd = 1e9; for (let r = 0; r < 7; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const R = ruine(a + i, b + j); if (!R || kennt[R.k]) continue; const d = Math.hypot(R.x - x, R.z - z); if (d < nd) { nd = d; n = R; } } if (n && nd < r * F1) break; } return n; }
  // Tropfsteine: je Feld von sieben Blöcken höchstens einer
  function zapfen(x, z, b) { const dicht = { tropfhalle: 74, moosgrund: 16, kristallgarten: 20, wurzelhalle: 12, sternsee: 20, pilzwald: 7 }[b]; if (!dicht) return [0, 0]; const a = Math.floor(x / 7), c = Math.floor(z / 7); let u = 0, o = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const m = misch(saat, a + i, c + j, 21); if (m % 100 >= dicht) continue; const px = (a + i) * 7 + (m >>> 8) % 7, pz = (c + j) * 7 + (m >>> 12) % 7, R = 1.3 + (m >>> 16) % 20 / 10, e = Math.hypot(x - px, z - pz) / R; if (e >= 1) continue; const L = 4 + (m >>> 20) % 12; o = Math.max(o, L * (1 - e) ** 1.25); if (m >>> 24 & 1) u = Math.max(u, L * .75 * (1 - e) ** 1.25); } return [Math.round(u), Math.round(o)]; }
  function saeule(x, z) {
    let [h, d, b, s, wd] = roh(x, z); const R = s === 'platz' ? null : nahe(x, z, 17); if (R) { const e = Math.hypot(R.x - x, R.z - z), k = 1 - sm(10.5, 17, e); h = mi(h, R.y, k); d = Math.max(d, mi(d, R.y + 13, k)); if (e < 10.5) s = 'platz'; }
    h = Math.round(h); d = Math.round(d); if (d - h < 3) { const m = h + d >> 1; h = d = m; return { h, d: h + 1, b, l: 0, s: 'wand' }; } if (!s && wd > 5) { const [u, o] = zapfen(x, z, b); if (u || o) { h += u; d -= o; if (d - h < 2) return { h, d: h + 1, b, l: 0, s: 'wand' }; if (u) s = 'zapf'; } } return { h: Math.max(6, h), d, b, l: 0, s };
  }
  function ruineBau(R, setze) {
    const r = zufall(R.s), P = (a, y, c, m) => setze(R.x + a, R.y + y, R.z + c, m);
    if (R.art === 9) {
      for (let a = -9; a <= 9; a++) for (let c = -9; c <= 9; c++) { const d = Math.hypot(a, c), q = r(); if (d > 9) continue; for (let y = 1; y < 9; y++) P(a, y, c, 0); P(a, 0, c, d < 1.5 ? B.mond_bl : d < 5.6 ? B.tfels_fl : q < .5 ? B.tfels_zi : q < .7 ? B.tfels_gl : B.tmoos); if (d > 7.6 && q > .74) P(a, 1, c, q > .9 ? B.tfels_zi : pack(B.tfels_zi, 1)); }
      for (const [a, c] of [[-3, -3], [3, -3], [3, 3], [-3, 3]]) { for (let y = 1; y <= 4; y++) P(a, y, c, y === 1 || y === 4 ? B.tfels_kr : B.tsaeule); P(a, 5, c, B.kristalllampe); } P(0, 1, 0, B.anker_alt); P(5, 0, 0, B.mond_bl); P(5, 1, 0, pack(B.pult, 0, 0)); return;
    }
    const frei = () => { for (let a = -10; a <= 10; a++) for (let c = -10; c <= 10; c++) if (Math.hypot(a, c) < 10.3) for (let y = 1; y < 10; y++) P(a, y, c, 0); };
    frei(); if (R.art === 0) { // Steigerlager: Bretterboden, zwei Unterstände, Lampen, ein angefangener Stollen
      for (let a = -6; a <= 6; a++) for (let c = -5; c <= 5; c++) if (r() < .9 - Math.hypot(a, c) * .05) P(a, 0, c, r() < .8 ? B.wurzel_br : B.tfels_zi);
      for (const [x0, z0, l] of [[-5, -4, 4], [2, -4, 3]]) { for (const [a, c] of [[0, 0], [l, 0], [0, 3], [l, 3]]) for (let y = 1; y < 4; y++) P(x0 + a, y, z0 + c, B.wurzel_st); for (let a = -1; a <= l + 1; a++) for (let c = -1; c < 5; c++) if (r() < .84) P(x0 + a, c < 2 ? 4 : 4, z0 + c, pack(B.dach_p, 1)); for (let a = 1; a < l; a++) for (let y = 1; y < 3; y++) P(x0 + a, y, z0, r() < .8 ? B.wurzel_br : 0); }
      P(-3, 1, -2, pack(B.pult, 0, 0)); P(4, 1, -3, pack(B.truhe_alt, 0, 0)); P(3, 1, -2, B.wurzel_br); for (const [a, c] of [[-1, 3], [5, 3], [-6, 2]]) { P(a, 1, c, B.wurzel_st); P(a, 2, c, B.wurzel_st); P(a, 3, c, B.kristalllampe); } P(0, 1, 0, pack(B.wurzel_br, 1)); P(1, 1, 1, pack(B.wurzel_br, 1)); P(-2, 1, 1, pack(B.wurzel_br, 1)); for (let i = 0; i < 7; i++) P(7 + (r() * 2 | 0), 1 + (i > 4 ? 1 : 0), -4 + i % 5, r() < .6 ? B.tfels : B.mondstein); return;
    }
    // Klangkammer: runde Kuppel aus stummer Wand, davor der singende Stein und vier Kristalle
    for (let a = -9; a <= 9; a++) for (let c = -9; c <= 9; c++) { const d = Math.hypot(a, c - 1); if (d < 8.6) P(a, 0, c, d > 7.6 ? B.tfels_zi : Math.abs(Math.hypot(a, c - 6) - 3) < .6 && c > 2 ? B.tfels_kr : B.tfels_gl); }
    for (let a = -5; a <= 5; a++) for (let c = -8; c <= 2; c++) for (let y = -1; y <= 6; y++) { const d = Math.hypot(a, (y - .5) * .95, c + 3); if (d < 5.1) P(a, y, c, d > 3.9 || y < 1 ? B.klangwand : 0); }
    for (let y = 1; y <= 3; y++) for (let a = -1; a <= 1; a++) { P(a, y, 1, a || y === 3 ? B.klangwand : B.klangtor); P(a, y, 2, a || y === 3 ? (y === 3 ? B.tfels_kr : B.tsaeule) : 0); } P(0, 1, 0, 0); P(0, 2, 0, 0); P(0, 1, 3, 0);
    P(0, 0, -3, B.mond_bl); P(-2, 1, -4, pack(B.pult, 0, 0)); P(2, 1, -4, pack(B.truhe_alt, 0, 0)); P(0, 1, -6, B.kristalllampe); P(0, 1, 6, B.klangstein); for (const [a, c, n] of [[-5, 5, 1], [-3, 8, 2], [3, 8, 3], [5, 5, 4]]) { P(a, 0, c, B.mond_bl); P(a, 1, c, B['klang' + n]); }
  }
  // Leuchtpilz: hoher Stiel mit breitem Hut. Auch als Setzling in jeder Welt
  function baum(setze, x, y, z, r) {
    const h = 5 + r() * 8 | 0, v = r() < .4 ? B.glimm_hutv : B.glimm_hut, R = 2.6 + h * .17 + r() * .8, dick = h > 9; for (let i = 0; i < h; i++) { setze(x, y + i, z, B.glimm_st); if (dick && i < h - 2) { setze(x + 1, y + i, z, B.glimm_st, 1); setze(x, y + i, z + 1, B.glimm_st, 1); setze(x + 1, y + i, z + 1, B.glimm_st, 1); } }
    const V = Math.ceil(R), cx = dick ? x + .5 : x, cz = dick ? z + .5 : z, T = R * .72; for (let a = -V; a <= V + 1; a++) for (let c = -V; c <= V + 1; c++) { const d = Math.hypot(x + a - cx, z + c - cz) / R; if (d > 1.03) continue; const o = Math.round(Math.sqrt(Math.max(0, 1 - d * d)) * T), u = d > .76 ? -1 : o > 1 ? o - 1 : 0; for (let j = u; j <= o; j++) setze(x + a, y + h - 1 + j, z + c, v, 1); }
  }
  // Kristallbündel: schräge Prismen aus einem Punkt. s = 1 wächst hoch, −1 hängt
  function buendel(setze, x, y, z, s, r, m, gross) { const n = 3 + r() * 4 | 0; for (let i = 0; i < n; i++) { const a = r() * 6.283, k = i ? .25 + r() * .6 : r() * .12, L = (i ? .55 + r() * .4 : 1) * gross, R = (i ? .5 : .9) + gross * .055, ux = Math.cos(a) * k, uz = Math.sin(a) * k, l = Math.hypot(ux, uz, 1); for (let t = -1; t < L; t += .5) { const q = R * (t > L - 2.5 ? Math.max(.15, (L - t) / 2.5) : 1), X = x + ux / l * t, Y = y + s * t / l, Z = z + uz / l * t, V = Math.ceil(q); for (let e = -V; e <= V; e++) for (let f = -V; f <= V; f++) if (Math.hypot(e, f) <= q) setze(Math.round(X + e), Math.round(Y), Math.round(Z + f), m, 1); } } }
  const altar = { x: Math.round(K.x - cw * 19), y: K.y + 1, z: Math.round(K.z - sw * 19) }, toene = [0, 1, 2, 3].map(i => { const a = wi + Math.PI / 4 + i * Math.PI / 2; return { x: Math.round(K.x + Math.cos(a) * 15), y: K.y + 1, z: Math.round(K.z + Math.sin(a) * 15), n: i + 1 }; });
  function stueck(cx, cz) {
    const v = new Uint16Array(CH * CH * H), farbe = new Uint8Array(CH * CH * 3).fill(140), X0 = cx * CH, Z0 = cz * CH, at = (x, y, z) => x + z * CH + y * 256; if (X0 <= GX - KRISTALL.halb || X0 + CH >= GX + KRISTALL.halb || Z0 <= GZ - KRISTALL.halb || Z0 + CH >= GZ + KRISTALL.halb) { v.fill(B.urfels); return { v, farbe }; }
    const r = zufall(misch(saat, cx, cz, 1)), L = new Array(256);
    for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
      const X = X0 + x, Z = Z0 + z, c = L[x + z * CH] = saeule(X, Z), { h, d, b, s } = c, nass = b === 'sternsee' || h < SEE, glatt = b === 'tropfhalle' || b === 'kristallgarten' || b === 'echodom' || s === 'zapf' || h < SEE, still = s === 'platz' || s === 'weg';
      for (let y = 0; y < H; y++) {
        let m; if (y < 1 || y > 92 || (y < 3 && misch(saat, X, Z, y) % 3 < 3 - y)) m = B.urfels;
        else if (y <= h || y >= d) { m = y < 12 || (b === 'echodom' || D.n3(X / 15, y / 9, Z / 15) > .26) ? B.nachtfels : B.tfels; if (y === h && !glatt) m = B.tmoos; else if (y === h && b === 'kristallgarten' && misch(saat, X, Z, 9) % 3 === 0) m = B.tmoos;
          if (y > 4 && y < 84 && !(still && y > h - 5 && y < h + 20) && !(nass && y > h - 6 && y < SEE + 4)) { const e = Math.abs(A.n3(X / 24, y / 17, Z / 24)); if (e < .055 && Math.abs(C.n3(X / 24, y / 17, Z / 24)) < .07) m = 0; } }
        else m = y <= SEE ? B.wasser : 0; v[at(x, y, z)] = m;
      }
    }
    const fels = m => m === B.tfels || m === B.nachtfels, setze = (x, y, z, m, weich) => { x -= X0; z -= Z0; if (x < 0 || z < 0 || x >= CH || z >= CH || y < 1 || y > 92) return; const a = at(x, y, z), w = v[a]; if (weich && w && S[w & 511].art !== 'kraut') return; v[a] = m; };
    for (const [k, n, g, u, o] of KRISTALLERZE) for (let i = Math.floor(n + r()); i > 0; i--) { let x = r() * CH | 0, z = r() * CH | 0, y = u + r() * (o - u) | 0; if (r() < .55) { const c = L[x + z * CH]; y = r() < .6 ? c.h - 1 - (r() * 4 | 0) : c.d + (r() * 4 | 0); if (y > o || y < u) continue; } for (let j = Math.ceil(g * (.6 + r() * .7)); j > 0; j--) { if (x >= 0 && z >= 0 && x < CH && z < CH && y > 3 && y < 92 && fels(v[at(x, y, z)])) v[at(x, y, z)] = B[k]; const q = r() * 6 | 0; if (q < 2) x += q * 2 - 1; else if (q < 4) y += q * 2 - 5; else z += q * 2 - 9; } }
    // Sterne: kleine Kristalle in der Decke
    const mb = L[136].b, sterne = { sternsee: 17, echodom: 9, ktor: 8, kristallgarten: 7, tropfhalle: 6, moosgrund: 6, pilzwald: 4, wurzelhalle: 4 }[mb]; for (let i = 0; i < sterne; i++) { const x = r() * CH | 0, z = r() * CH | 0, c = L[x + z * CH], m = B[KR[mb === 'sternsee' ? (r() < .75 ? 1 : 0) : r() * 3 | 0]]; if (c.s === 'wand') continue; v[at(x, c.d, z)] = m; if (r() < .3 && !c.s && c.d - c.h > 8) v[at(x, c.d - 1, z)] = m; }
    for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
      const { h, d, b, s } = L[x + z * CH], X = X0 + x, Z = Z0 + z, k = KRAUT[b]; if (s === 'platz' || s === 'wand') continue; if (k && s !== 'weg' && h >= SEE && v[at(x, h, z)] === B.tmoos && !v[at(x, h + 1, z)] && r() < k[0] * (.3 + 1.4 * sm(-.3, .4, D.n2(X / 10, Z / 10)))) v[at(x, h + 1, z)] = B[k[1][r() * k[1].length | 0]];
      const n = { wurzelhalle: .05, pilzwald: .03, moosgrund: .022 }[b]; if (n && d - h > 9 && r() < n * (.3 + 1.6 * sm(-.1, .5, A.n2(X / 8, Z / 8))) && fels(v[at(x, d, z)])) for (let i = 1 + r() * 6 | 0, y = d - 1; i >= 0 && !v[at(x, y, z)]; i--, y--) v[at(x, y, z)] = B.ranke;
      if (s === 'weg' && h >= SEE && misch(saat, X, Z, 8) % 5 < 3) v[at(x, h, z)] = misch(saat, X, Z, 7) % 3 ? B.tfels_zi : B.tfels_gl;
    }
    // Pilze, Kristallbündel und Wurzeln, auch aus den Nachbarstücken
    for (let nz = cz - 1; nz <= cz + 1; nz++) for (let nx = cx - 1; nx <= cx + 1; nx++) {
      const q = zufall(misch(saat, nx, nz, 2)), alt = []; for (let i = 0; i < 7; i++) {
        const x = nx * CH + (q() * CH | 0), z = nz * CH + (q() * CH | 0), p = q(), t = q(), w = zufall(q() * 1e9), c = saeule(x, z); if (c.s || c.h < SEE || c.d - c.h < 9 || roh(x, z)[4] < 6 || alt.some(a => Math.hypot(a[0] - x, a[1] - z) < 6)) continue; const R = nahe(x, z, 15); if (R || Math.hypot(x - GX, z - GZ) < 20 || Math.hypot(x - K.x, z - K.z) < 33) continue;
        const [pi, kr, wu] = { pilzwald: [.62, .05, .03], moosgrund: [.13, .1, .04], kristallgarten: [0, .62, 0], sternsee: [.1, .22, 0], wurzelhalle: [.06, .04, .5], tropfhalle: [0, .16, 0] }[c.b] || [0, 0, 0];
        if (p < pi && c.d - c.h > 12) { alt.push([x, z]); baum(setze, x, c.h + 1, z, w); } else if (p < pi + kr) { alt.push([x, z]); const o = t < .36, m = B[KR[(A.n2(x / 40, z / 40) * 4 + 9 + w() * 1.3 | 0) % 3]]; buendel(setze, x, o ? c.d : c.h, z, o ? -1 : 1, w, m, Math.min((c.d - c.h) * .55, c.b === 'kristallgarten' ? 5 + w() * 8 : 3 + w() * 3)); }
        else if (p < pi + kr + wu) { alt.push([x, z]); let X = x, Z = z, a = w() * 6.283; const R = 1 + w() * .9; for (let y = c.d + 2; y > c.h - 2; y--) { a += (w() - .5) * .9; X += Math.cos(a) * .42; Z += Math.sin(a) * .42; for (let e = -2; e < 3; e++) for (let f = -2; f < 3; f++) if (Math.hypot(e, f) <= R * (y < c.h + 3 ? 1.35 : 1)) setze(Math.round(X) + e, y, Math.round(Z) + f, B.wurzel_st, 1); if (w() < .16 && y > c.h + 5) { const s = w() * 6.283; for (let j = 1; j < 4 + w() * 3; j++) { const e = Math.round(X + Math.cos(s) * (R + j)), f = Math.round(Z + Math.sin(s) * (R + j)); setze(e, y + (j >> 1), f, B.wurzel_st, 1); if (w() < .5) for (let g = 1; g < 2 + w() * 4; g++) setze(e, y + (j >> 1) - g, f, B.ranke, 1); } } } }
      } }
    for (const k of new Set([[-11, -11], [27, -11], [-11, 27], [27, 27], [8, 8]].map(([a, b]) => feldVon(X0 + a, Z0 + b).join()))) { const R = ruine(...k.split(',').map(Number)); if (R && R.x > X0 - 12 && R.x < X0 + 28 && R.z > Z0 - 12 && R.z < Z0 + 28) ruineBau(R, setze); }
    if (Math.abs(X0 + 8 - GX) < 20 && Math.abs(Z0 + 8 - GZ) < 20) ruineBau(tor, setze);
    // Lampen am Weg
    for (let u = 20, i = 0; u < WEIT - 24; u += 15, i++) { const w = weg(u) + (i & 1 ? 3.4 : -3.4), x = Math.round(GX + cw * u - sw * w), z = Math.round(GZ + sw * u + cw * w); if (x < X0 || x >= X0 + CH || z < Z0 || z >= Z0 + CH) continue; const h = saeule(x, z).h; for (let y = 1; y < 4; y++) setze(x, h + y, z, B.tsaeule); setze(x, h + 4, z, B.kristalllampe); setze(x, h + 5, z, 0); }
    // Echodom: Boden mit Klangringen, vier Kristalle, Rippen an der Wand und die Stimmgabel
    if (Math.abs(X0 + 8 - K.x) < 42 && Math.abs(Z0 + 8 - K.z) < 42) {
      for (let a = -24; a <= 24; a++) for (let c = -24; c <= 24; c++) { const e = Math.hypot(a, c); if (e > 23.6) continue; for (let y = 1; y < 9; y++) setze(K.x + a, K.y + y, K.z + c, 0); setze(K.x + a, K.y, K.z + c, e < 2.3 ? B.mond_bl : e > 4 && Math.abs(e % 4.6 - 2.3) < .5 ? B.tfels_fl : e > 22.4 ? B.tfels_kr : B.nacht_zi); }
      for (let i = 0; i < 12; i++) { const a = wi + Math.PI + .2618 + i * .5236, h = 7 + (i * 5 + saat) % 5; for (const [e, f] of [[25, h], [26, h + 3], [27, h + 5]]) { const x = Math.round(K.x + Math.cos(a) * e), z = Math.round(K.z + Math.sin(a) * e); for (let y = 0; y <= f; y++) setze(x, K.y + y, z, B[KR[i % 3]]); } }
      for (const t of toene) { setze(t.x, t.y - 1, t.z, B.mond_bl); setze(t.x, t.y, t.z, B['klang' + t.n]); } setze(altar.x, altar.y - 1, altar.z, B.mond_bl); setze(altar.x, altar.y, altar.z, pack(B.stimmgabel, 0, Math.abs(cw) > Math.abs(sw) ? 1 : 0));
    }
    return { v, farbe };
  }
  return { saeule, stueck, ruine, ruineBei, ruineNah, feldVon, krater: K, altar, toene, baum, ankunft: { x: GX, y: BY + 1, z: GZ }, tor, weg, wi };
}
