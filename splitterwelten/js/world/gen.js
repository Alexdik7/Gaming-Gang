// Weltgenerator: gleicher Startwert = gleiche Welt. Ohne Grafik, läuft im Worker und im Test.
import { CH, H, SEE } from '../config.js';
import { ID, pack, S } from '../data/blocks.js'; import { WILD } from '../data/hof.js';
import { rauschen, zufall, misch } from './noise.js'; import { glutwelt, GLUTBIOME } from './glut.js'; import { himmelswelt, HIMMELBIOME } from './himmel.js'; import { kristallwelt, KRISTALLBIOME } from './kristall.js'; import { weltVon } from '../data/welten.js';
const B = ID, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mi = (a, b, t) => a + (b - a) * t;
export const BIOME = {
  wiese: 'Lichtwiesen', linde: 'Lindenhain', bernstein: 'Bernsteinwald', tann: 'Blautann', firn: 'Firnfelder', duene: 'Dünenmeer',
  bluete: 'Blütenhain', moor: 'Pilzmoor', zacken: 'Felszacken', strand: 'Küste', see: 'Gewässer', ...GLUTBIOME, ...HIMMELBIOME, ...KRISTALLBIOME,
};
const BAUM = { wiese: [.25, 'linde'], linde: [4.5, 'linde'], bernstein: [4.5, 'bernstein'], tann: [5, 'tanne'], firn: [.6, 'tanne'], duene: [.35, 'palme'], bluete: [3, 'bluete'], moor: [2, 'pilz'] };
const KRAUT = { wiese: [.34, ['halm', 'halm', 'halm', 'mohn', 'stern', 'glocke']], linde: [.2, ['halm', 'halm', 'farn', 'glocke']], bernstein: [.16, ['halm', 'farn', 'mohn']], tann: [.12, ['farn', 'farn', 'halm']], firn: [.01, ['dorn']], duene: [.015, ['dorn']], bluete: [.3, ['halm', 'halm', 'stern', 'stern', 'mohn']], moor: [.22, ['halm', 'schilf', 'kappe', 'farn']] };
export const ERZE = [ // Stoff, Adern je Teilstück, tiefste/höchste Lage, Größe
  ['kohle', 9, 6, 72, 9], ['kupfer', 7, 4, 52, 7], ['eisen', 6, 3, 40, 6], ['gold', 2.4, 3, 20, 5], ['sonnenquarz', 2.2, 4, 30, 4], ['azur', 1.6, 2, 16, 5], ['splitter', .7, 2, 12, 3]];

const RG = 8; // je Feld aus 8 × 8 Teilstücken höchstens eine Ruine
export function generator(saat, ohne = []) {
  const A = rauschen(saat), C = rauschen(saat ^ 0x5bd1e995), D = rauschen(saat + 77123);
  function saeule(x, z) {                          // Klima und Höhe einer Spalte
    const t = C.fbm(x / 380, z / 380, 3) * 2.1, f = C.fbm(x / 330 + 400, z / 330, 3) * 2.1;
    const k = A.fbm(x / 430, z / 430, 3) * 2, e = A.fbm(x / 120, z / 120, 4) * 1.6, berg = sm(.12, .6, A.fbm(x / 520 + 90, z / 520, 2) * 2);
    const grat = 1 - Math.abs(A.n2(x / 95, z / 95 + 50)) * 1.5, moor = sm(.3, .5, f) * sm(-.3, -.1, t) * (1 - sm(.35, .5, t));
    let h = 42 + k * 11 + e * mi(7, 2, moor) + berg * (8 + Math.max(0, grat) ** 2 * 30);
    h = mi(h, SEE + 2 + e * 2, moor * .85);
    const fl = Math.abs(D.fbm(x / 260, z / 260, 2)), fluss = (1 - sm(.015, .07, fl)) * (1 - sm(50, 62, h));
    h = mi(h, SEE - 3.5, fluss);
    h = Math.max(6, Math.min(H - 14, Math.round(h)));
    let b;
    if (h < SEE) b = 'see'; else if (h <= SEE + 1 && moor < .3 && t > -.4) b = 'strand';
    else if (h > 66) b = 'zacken';
    else if (t < -.38) b = f > -.05 ? 'tann' : 'firn';
    else if (t > .36) b = f < .12 ? 'duene' : 'bluete';
    else if (moor > .5) b = 'moor';
    else { const w = D.fbm(x / 210 + 30, z / 210, 2) * 2; b = w > .2 ? 'bernstein' : w > -.2 ? 'linde' : 'wiese'; }
    return { h, b, t, f };
  }
  const deck = (b, h) => b === 'duene' || b === 'strand' ? B.sand : b === 'firn' ? B.schnee : b === 'zacken' ? (h > 72 ? B.schnee : B.stein) : b === 'moor' ? B.moor : b === 'see' ? (h > SEE - 4 ? B.sand : B.kies) : B.gras;
  const wiesenfarbe = (t, f) => { // stufenlos statt harter Grenzen
    const w = sm(-.5, .5, t), n = sm(-.5, .5, f);
    return [mi(mi(108, 168, w), mi(74, 104, w), n), mi(mi(158, 176, w), mi(150, 178, w), n), mi(mi(118, 84, w), mi(84, 70, w), n)];
  };
  const hohl = (x, y, z) => {
    const a = A.n3(x / 34, y / 24, z / 34), b = C.n3(x / 34, y / 24, z / 34);
    if (a * a + b * b < .0085) return true;
    return y < 30 && D.n3(x / 46, y / 22, z / 46) > mi(.34, .5, y / 30);
  };
  function baum(art, setze, x, y, z, r) {
    const st = B[art + '_st'], la = B[art + '_la'], L = (a, b, c) => setze(a, b, c, la, 1), Q = (a, b, c) => setze(a, b, c, st);
    const ball = (cx, cy, cz, rx, ry) => { const R = Math.ceil(rx), V = Math.ceil(ry); for (let i = -R; i <= R; i++) for (let j = -V; j <= V; j++) for (let k = -R; k <= R; k++) { const d = (i * i + k * k) / (rx * rx) + j * j / (ry * ry); if (d < 1 && (d < .7 || r() < .8)) L(cx + i, cy + j, cz + k); } };
    if (art === 'pilz') {
      const h = 4 + r() * 5 | 0, R = 2 + r() * 1.6; for (let i = 0; i < h; i++) Q(x, y + i, z);
      const V = Math.ceil(R); for (let i = -V; i <= V; i++) for (let k = -V; k <= V; k++) { const d = Math.hypot(i, k); if (d < R + .3) setze(x + i, y + h - (d > R - .8 ? 1 : 0), z + k, B.pilz_hut, 1); }
    } else if (art === 'tanne') {
      const h = 9 + r() * 7 | 0; for (let i = 0; i < h; i++) Q(x, y + i, z);
      for (let i = 2; i <= h; i++) { const R = (1 - (i - 2) / (h - 1)) * 3.3 * ((i & 1) ? 1 : .62); const V = Math.ceil(R); for (let a = -V; a <= V; a++) for (let c = -V; c <= V; c++) if (a * a + c * c <= R * R + .3) L(x + a, y + i, z + c); }
      L(x, y + h + 1, z);
    } else if (art === 'palme') {
      const h = 6 + r() * 4 | 0, dx = r() < .5 ? 1 : -1; let px = x; for (let i = 0; i < h; i++) { if (i === (h / 2 | 0) || i === h - 2) { Q(px, y + i, z); px += dx; } Q(px, y + i, z); }
      for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const n = a && c ? 2 : 4; for (let i = 0; i <= n; i++) L(px + a * i, y + h - (i > 2 ? 1 : 0), z + c * i); }
    } else if (art === 'bluete') {
      const h = 4 + r() * 2 | 0; for (let i = 0; i < h; i++) Q(x, y + i, z);
      for (let n = 0; n < 4; n++) { const a = n * 1.57 + r(), l = 2 + r() * 1.5, ex = Math.round(Math.cos(a) * l), ez = Math.round(Math.sin(a) * l); Q(x + Math.round(ex / 2), y + h, z + Math.round(ez / 2)); ball(x + ex, y + h + 1, z + ez, 2.3, 1.5); }
      ball(x, y + h + 2, z, 2.6, 1.7);
    } else {
      const h = (art === 'bernstein' ? 6 : 4) + r() * 3 | 0; for (let i = 0; i < h + 1; i++) Q(x, y + i, z);
      if (art === 'bernstein') { ball(x, y + h, z, 2.4, 2.6); ball(x, y + h + 3, z, 1.7, 2.2); }
      else { ball(x, y + h + 1, z, 2.9, 2.2); ball(x + (r() < .5 ? 1 : -1), y + h, z + (r() < .5 ? 1 : -1), 2.3, 1.7); }
    }
  }
  function splitterinsel(cx, cz) {                 // seltene schwebende Bruchstücke der alten Welt
    const r = zufall(misch(saat, cx, cz, 9)); if (r() > .022) return null;
    const x = cx * CH + 8, z = cz * CH + 8, c = saeule(x, z); if (c.h > 56) return null;
    return { x, z, y: Math.max(66, c.h + 20), R: 4.5 + r() * 3.5, b: c.b };
  }
  // ---- Ruinen der alten Stadt. ohne = Felder, in denen schon gebaut wurde (Welten von vor v0.6) ----
  const RM = new Map(), nie = new Set(ohne); let anfang;
  function ruine(gx, gz) {
    const k = gx + ',' + gz; if (RM.has(k)) return RM.get(k); let R = null; anfang ||= start(); if (!nie.has(k)) for (let i = 0; i < 5 && !R; i++) {
      const r = zufall(misch(saat, gx, gz, 31 + i)), x = (gx * RG + 1) * CH + (r() * (RG - 2) * CH | 0), z = (gz * RG + 1) * CH + (r() * (RG - 2) * CH | 0), c = saeule(x, z); if (c.h <= SEE + 1 || c.h > 62 || Math.hypot(x - anfang.x, z - anfang.z) < 52) continue;
      const E = [[-6, -6], [6, -6], [-6, 6], [6, 6], [0, 6], [0, -6], [6, 0], [-6, 0]].map(([a, b]) => saeule(x + a, z + b).h); if (Math.max(...E, c.h) - Math.min(...E, c.h) > 5 || Math.min(...E) <= SEE) continue; R = { k, x, z, y: [...E, c.h].sort((a, b) => a - b)[5], b: c.b, art: r() * 4 | 0, s: r() * 1e9 | 0, R: 7 };
    } RM.set(k, R); return R;
  }
  const feldVon = (x, z) => [Math.floor(x / CH / RG), Math.floor(z / CH / RG)];
  function ruineBei(x, z) { const R = ruine(...feldVon(x, z)); return R && Math.hypot(R.x - x, R.z - z) < 13 ? R : null; }
  // nächste Ruine, die nicht in der Liste steht
  function ruineNah(x, z, kennt = {}) { const [a, b] = feldVon(x, z); let n = null, nd = 1e9; for (let r = 0; r < 5; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const R = ruine(a + i, b + j); if (!R || kennt[R.k]) continue; const d = Math.hypot(R.x - x, R.z - z); if (d < nd) { nd = d; n = R; } } if (n && nd < r * RG * CH) break; } return n; }
  function ruineBau(R, setze) {
    const r = zufall(R.s), { x: X, y: Y, z: Z } = R, heiss = R.b === 'duene' || R.b === 'strand', W = () => { const q = r(); return heiss ? (q < .7 ? B.sandstein : B.rissziegel) : q < .4 ? B.moosziegel : q < .75 ? B.rissziegel : B.ziegel; }, P = (a, y, c, m) => setze(X + a, Y + y, Z + c, m), innen = (a, c) => a * a + c * c <= 49;
    for (let a = -7; a <= 7; a++) for (let c = -7; c <= 7; c++) if (innen(a, c)) { for (let y = 1; y < 10; y++) P(a, y, c, 0); const h = saeule(X + a, Z + c).h; for (let y = Math.min(h, Y) - (h < Y ? 0 : 1); y < Y; y++) P(a, y - Y, c, B.stein); const q = r(); P(a, 0, c, a * a + c * c > 36 && q < .5 ? deck(R.b, 50) : q < .55 ? B.pflaster : q < .7 ? B.moosziegel : q < .85 ? (heiss ? B.sand : B.gras) : B.kies); }
    const streu = n => { for (let i = 0; i < n; i++) { const a = (r() * 13 | 0) - 6, c = (r() * 13 | 0) - 6, q = r(), f = r() * 4 | 0, m = W(); if (innen(a, c) && Math.hypot(a, c) > 4.6) P(a, 1, c, q < .4 ? m : q < .6 ? pack(m, 1) : q < .8 ? pack(m, 3, f) : B.farn); } }; let pu, tr;
    if (R.art === 0) {                             // Rundturm, aufgebrochen
      streu(9); const o = r() * 6; for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) { const d = Math.hypot(a, c), u = r(), m = W(); if (d > 4.4 || d < 3.4) continue; const h = a === 4 && Math.abs(c) < 1 ? 0 : Math.round(3.5 + 3 * Math.sin(Math.atan2(c, a) + o) + u * 1.6); for (let y = 1; y <= h; y++) P(a, y, c, y === 3 && Math.abs(a * c) < 1 ? pack(m, 8) : m); if (u < .2 && h > 1) P(a, h + 1, c, pack(m, 3, r() * 4 | 0)); } pu = [-2, 1, 0]; tr = [0, 1, -2]; P(0, 1, 2, B.leucht);
    } else if (R.art === 1) {                      // Halle mit Säulen
      for (let a = -5; a <= 5; a++) for (let c = -4; c <= 4; c++) { const m = W(), u = r(), rand = Math.abs(a) === 5 || Math.abs(c) === 4; if (!rand) { P(a, 0, c, (a + c) & 1 ? B.kalk : B.glatt); continue; } const h = a === 5 && Math.abs(c) < 2 ? 0 : 1 + Math.round(u * 1.4 + (Math.abs(a) === 5 && Math.abs(c) === 4 ? 4 : (5 - a) * .32)); for (let y = 1; y <= h; y++) P(a, y, c, m); }
      for (const a of [-2, 1, 3]) for (const c of [-2, 2]) { const h = 1 + (r() * 5 | 0); for (let y = 1; y <= h; y++) P(a, y, c, pack(B.kannelur, 11)); if (h > 4) P(a, h + 1, c, B.kassette); } for (let c = -1; c < 2; c++) P(-4, 1, c, pack(B.glatt, 1)); pu = [-3, 1, 0]; tr = [-4, 1, 3]; P(-4, 2, 0, B.leucht);
    } else if (R.art === 2) {                      // Steinkreis um einen Splitter
      streu(5); for (let i = 0; i < 8; i++) { const a = Math.round(Math.cos(i * .785) * 5), c = Math.round(Math.sin(i * .785) * 5), h = i % 3 ? 4 : 2 + (r() * 2 | 0); for (let y = 1; y <= h; y++) P(a, y, c, W()); if (h === 4) P(a, 5, c, B.zier); } for (const [a, c] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) P(a, 0, c, B.glatt); P(0, 1, 0, B.glatt); P(0, 2, 0, B.splitter); pu = [2, 1, 0]; tr = [-2, 1, 2];
    } else {                                       // Haus mit Keller
      for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) { const m = W(), u = r(); if (Math.max(Math.abs(a), Math.abs(c)) < 4) { P(a, 0, c, B.mooreiche); continue; } const h = c === 4 && Math.abs(a) < 1 ? 0 : 1 + Math.round(u * 2 + (a < 0 ? 2 : 0)); for (let y = 1; y <= h; y++) P(a, y, c, m); }
      for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) for (let y = -6; y < 0; y++) { const rand = Math.max(Math.abs(a), Math.abs(c)) === 4 || y === -6 || y === -1; P(a, y, c, rand ? W() : 0); } for (let i = 0; i < 6; i++) { P(-3 + i, -i, 3, pack(B.glatt, 3, 2)); for (let y = 1; y < 4 && y - i <= 0; y++) P(-3 + i, y - i, 3, 0); if (i) for (let y = -i - 1; y > -6; y--) P(-3 + i, y, 3, B.ziegel); }
      P(-3, 0, 3, pack(B.glatt, 3, 2)); for (const [a, c] of [[-3, -3], [3, -3], [0, -3]]) P(a, -5, c, B.leucht); pu = [0, -5, -2]; tr = [3, -5, -1]; P(3, 1, -3, B.laterne);
    }
    for (const [q, v] of [[pu, pack(B.pult, 0, 0)], [tr, pack(B.truhe_alt, 0, 0)]]) { if (!fest(q)) P(q[0], q[1] - 1, q[2], B.glatt); P(...q, v); }
    function fest(q) { return R.art === 1 || q[1] < 0; }
  }
  function stueck(cx, cz) {
    const v = new Uint16Array(CH * CH * H), farbe = new Uint8Array(CH * CH * 3), X0 = cx * CH, Z0 = cz * CH, at = (x, y, z) => x + z * CH + y * 256;
    const K = [], sp = (x, z) => K[x + 1 + (z + 1) * 18]; for (let z = -1; z <= CH; z++) for (let x = -1; x <= CH; x++) K.push(saeule(X0 + x, Z0 + z));
    for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
      const { h, b, t, f } = sp(x, z), d = deck(b, h), nass = h <= SEE + 1, wf = wiesenfarbe(t, f); for (let i = 0; i < 3; i++) farbe[(x + z * CH) * 3 + i] = wf[i];
      for (let y = 0; y <= h; y++) {
        let m = y < 1 || (y < 3 && misch(saat, X0 + x, Z0 + z, y) % 3 < 3 - y) ? B.urfels : y < 18 + ((X0 + x ^ Z0 + z) & 1) ? B.tief : B.stein;
        if (y === h) m = d; else if (y > h - 4 && d !== B.stein) m = d === B.sand ? (y > h - 3 ? B.sand : B.sandstein) : d === B.kies ? B.kies : d === B.moor ? B.moor : B.erde;
        if (m !== B.urfels && y > 2 && (!nass || y < h - 6) && hohl(X0 + x, y, Z0 + z)) m = 0;
        v[at(x, y, z)] = m;
      }
      if (nass && misch(saat, (X0 + x) >> 2, (Z0 + z) >> 2, 5) % 17 === 0 && h < SEE) v[at(x, h, z)] = B.ton;
      for (let y = h + 1; y <= SEE; y++) v[at(x, y, z)] = y === SEE && t < -.5 ? B.eis : B.wasser;
      if (h > SEE && v[at(x, h, z)]) {             // sanfte Hänge: Schräge, wo genau ein Nachbar eine Stufe höher liegt
        const n = [sp(x + 1, z), sp(x, z + 1), sp(x - 1, z), sp(x, z - 1)], hoch = n.map(k => k.h > h);
        for (let i = 0; i < 4; i++) if (n[i].h === h + 1 && !hoch[i + 2 & 3] && !(hoch[i + 1 & 3] && hoch[i + 3 & 3])) { v[at(x, h + 1, z)] = pack(deck(n[i].b, n[i].h), 2, i); break; }
      }
    }
    const r = zufall(misch(saat, cx, cz, 1));
    for (const [k, n, y0, y1, g] of ERZE) for (let i = Math.floor(n + r()); i > 0; i--) {
      let x = r() * CH | 0, y = y0 + r() * (y1 - y0) | 0, z = r() * CH | 0;
      for (let j = Math.ceil(g * (.5 + r() * .7)); j > 0; j--) {
        if (x >= 0 && z >= 0 && x < CH && z < CH && y > 1) { const a = at(x, y, z); if (v[a] === B.stein || v[a] === B.tief) v[a] = B[k]; }
        const q = r() * 6 | 0; if (q < 2) x += q * 2 - 1; else if (q < 4) y += q * 2 - 5; else z += q * 2 - 9;
      }
    }
    for (let i = 0; i < 26; i++) {                 // Leuchtkraut und Kristalle in Höhlen
      const x = r() * CH | 0, z = r() * CH | 0; let y = 4 + r() * 36 | 0; if (y > sp(x, z).h - 6 || v[at(x, y, z)]) continue;
      while (y > 3 && !v[at(x, y - 1, z)]) y--; const u = v[at(x, y - 1, z)];
      if (u === B.stein || u === B.tief) v[at(x, y, z)] = r() < .8 ? B.leucht : B.splitter;
    }
    for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
      const { h, b } = sp(x, z), k = KRAUT[b]; if (!k || v[at(x, h + 1, z)] || v[at(x, h, z)] !== deck(b, h)) continue;
      const dichte = k[0] * (.4 + 1.2 * sm(-.3, .4, D.n2((X0 + x) / 11, (Z0 + z) / 11)));
      if (r() < dichte) { let m = B[k[1][r() * k[1].length | 0]]; const q = WILD[b], w = q && misch(saat, X0 + x, Z0 + z, 12); if (q && w % q[0] === 0) m = pack(B['f_' + q[1][(w >>> 9) % q[1].length]], 0, 3); v[at(x, h + 1, z)] = m; } // manche Pflanze ist eine wilde Feldfrucht
    }
    const setze = (x, y, z, m, weich) => { x -= X0; z -= Z0; if (x < 0 || z < 0 || x >= CH || z >= CH || y < 1 || y >= H) return; const a = at(x, y, z), w = v[a]; if (weich && w && S[w & 511].art !== 'kraut') return; v[a] = m; };
    for (let nz = cz - 1; nz <= cz + 1; nz++) for (let nx = cx - 1; nx <= cx + 1; nx++) {
      const q = zufall(misch(saat, nx, nz, 2)), alt = [];
      for (let i = 0; i < 7; i++) {
        const x = nx * CH + (q() * CH | 0), z = nz * CH + (q() * CH | 0), p = q(), s = zufall(q() * 1e9), c = saeule(x, z), d = BAUM[c.b];
        if (!d || p * 7 > d[0] || c.h > 64 || c.h <= SEE || alt.some(a => Math.hypot(a[0] - x, a[1] - z) < 4)) continue;
        if (hohl(x, c.h, z)) continue; const R = ruineBei(x, z); if (R && Math.hypot(R.x - x, R.z - z) < 10.5) continue;
        alt.push([x, z]); baum(d[1], setze, x, c.h + 1, z, s);
      }
      const I = splitterinsel(nx, nz);
      if (I) { const R = Math.ceil(I.R), D2 = deck(I.b === 'see' ? 'wiese' : I.b, 50); for (let a = -R; a <= R; a++) for (let c = -R; c <= R; c++) {
        const d = Math.hypot(a, c) + A.n2((I.x + a) / 3, (I.z + c) / 3) * 1.6; if (d > I.R) continue;
        const tief = Math.ceil((1 - d / I.R) * I.R * 1.5) + 1; for (let y = 0; y < tief; y++) setze(I.x + a, I.y - y, I.z + c, y === 0 ? D2 : y < 3 ? B.erde : d < 1.6 && y > tief - 4 ? B.splitter : B.stein);
      } const s = zufall(misch(saat, nx, nz, 3)); baum(BAUM[I.b]?.[1] || 'linde', setze, I.x, I.y + 1, I.z, s); }
    }
    for (const k of new Set([[-8, -8], [24, -8], [-8, 24], [24, 24]].map(([a, b]) => feldVon(X0 + a, Z0 + b).join()))) { const R = ruine(...k.split(',').map(Number)); if (R && R.x > X0 - 8 && R.x < X0 + 24 && R.z > Z0 - 8 && R.z < Z0 + 24) ruineBau(R, setze); }
    return { v, farbe };
  }
  function start() {                               // schöner Startplatz: trocken, flach, grün
    for (let i = 0; i < 4000; i++) { const a = i * .7, d = 4 * Math.sqrt(i), x = Math.round(Math.cos(a) * d), z = Math.round(Math.sin(a) * d), c = saeule(x, z); if (c.h > SEE + 2 && c.h < 54 && (c.b === 'wiese' || i > 1500) && !hohl(x, c.h, z)) return { x: x + .5, y: c.h + 2, z: z + .5 }; }
    return { x: .5, y: H - 4, z: .5 };
  }
  // jede Welt hat ihren eigenen Generator; wer fragt, merkt davon nichts
  const E = { baum: setzBaum, saeule, stueck, ruineBei, ruineNah }, glut = glutwelt(saat), himmel = himmelswelt(saat), kristall = kristallwelt(saat), G = { glut, himmel, kristall }, W = (x, z) => G[weltVon(x, z)] || E; function setzBaum(art, setze, x, y, z, r) { art === 'weide' ? himmel.baum(setze, x, y, z, r) : art === 'glimm' ? kristall.baum(setze, x, y, z, r) : baum(art, setze, x, y, z, r); }
  return { baum: setzBaum, start, ruine, feldVon, glut, himmel, kristall, anders: G, saeule: (x, z) => W(x, z).saeule(x, z), stueck: (cx, cz) => W(cx * CH, cz * CH).stueck(cx, cz), ruineBei: (x, z) => W(x, z).ruineBei(x, z), ruineNah: (x, z, k) => W(x, z).ruineNah(x, z, k) };
}
