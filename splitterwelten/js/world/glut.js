// Die Glutwelt: eigener Generator, gleiche Schnittstelle wie die Heimat (saeule, stueck, ruineBei, ruineNah)
import { CH, H } from '../config.js';
import { ID as B, pack, S } from '../data/blocks.js'; import { GLUT } from '../data/welten.js';
import { rauschen, zufall, misch } from './noise.js';
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mi = (a, b, t) => a + (b - a) * t, SL = GLUT.lava, RG = 6;
export const GLUTBIOME = { asche: 'Ascheebene', saeulen: 'Basaltsäulen', glutwald: 'Glutwald', schwefel: 'Schwefelfelder', zackig: 'Obsidianzacken', lavasee: 'Lavasee', tor: 'Altes Tor', krater: 'Krater der Schmiede' };
export const GLUTERZE = [['gluteisen', 5, 4, 40, 6], ['schwefel', 5, 5, 52, 6], ['glutkristall', 1.6, 3, 24, 3], ['magma', 5, 4, 44, 9]];
const KRAUT = { asche: [.035, ['glutgras', 'glutgras', 'glutgras', 'feuerblume']], glutwald: [.2, ['glutgras', 'glutgras', 'glutgras', 'glutgras', 'glutgras', 'feuerblume']], schwefel: [.05, ['schwefelkr']], saeulen: [.02, ['glutgras']] };
export function glutwelt(saat) {
  saat = saat ^ 0x61c88647; const A = rauschen(saat), C = rauschen(saat ^ 0x5bd1e995), D = rauschen(saat + 77123), GX = GLUT.x, GZ = GLUT.z;
  const wi = zufall(saat)() * 6.283, cw = Math.cos(wi), sw = Math.sin(wi), WEIT = 190, K = { x: Math.round(GX + cw * WEIT), z: Math.round(GZ + sw * WEIT), y: 40 };
  function saeule(x, z) {
    const dx = x - GX, dz = z - GZ, k = A.fbm(x / 260, z / 260, 3) * 2, e = A.fbm(x / 80, z / 80, 3) * 1.6, w1 = C.fbm(x / 230, z / 230, 2) * 2, w2 = C.fbm(x / 250 + 300, z / 250, 2) * 2;
    let b = w1 > .36 ? 'zackig' : w1 < -.34 ? 'schwefel' : w2 > .2 ? 'glutwald' : w2 < -.26 ? 'saeulen' : 'asche', h = 39 + k * 12 + e * 5, l = SL;
    if (b === 'saeulen') { const cz = Math.floor(z / 3), cx = Math.floor((x + (cz & 1) * 1.5) / 3), q = misch(saat, cx, cz, 4) % 1000 / 1000, t = sm(.26, .5, -w2); h = Math.round(A.fbm(cx * 3 / 260, cz * 3 / 260, 3) * 24 + 40) + q * q * 13 * t; }
    if (b === 'zackig') { const g = Math.max(0, 1 - Math.abs(A.n2(x / 21, z / 21)) * 2.6), g2 = Math.max(0, 1 - Math.abs(D.n2(x / 9, z / 9)) * 2.2); h += (g ** 3 * 20 + g * g2 * 7) * sm(.36, .6, w1); }
    if (b === 'schwefel') h = mi(h, Math.round(h / 3) * 3, sm(.34, .5, -w1));
    const fl = Math.abs(D.fbm(x / 190, z / 190, 2)); h = mi(h, SL - 3, (1 - sm(.012, .055, fl)) * (1 - sm(52, 62, h)));
    // Platz am alten Tor, Straße und Krater sind immer begehbar
    const u = dx * cw + dz * sw, w = -dx * sw + dz * cw, da = Math.hypot(dx, dz), dk = Math.hypot(x - K.x, z - K.z); let s = '';
    if (u > 0 && u < WEIT) { const t = Math.abs(w + Math.sin(u / 23) * 5 * sm(8, 30, u) * (1 - sm(WEIT - 55, WEIT - 32, u))), r = 1 - sm(3, 13, t); if (r > 0) { h = mi(h, mi(44, 40, u / WEIT), r); if (t < 2.4) s = 'weg'; else if (Math.abs(t - 4) < .5) s = 'rand'; } }
    if (da < 26) { h = mi(44, h, sm(11, 25, da)); if (da < 15) b = 'tor'; }
    if (dk < 52) {
      const uk = (x - K.x) * cw + (z - K.z) * sw, wk = -(x - K.x) * sw + (z - K.z) * cw, gasse = (Math.abs(uk) < 3.2 || Math.abs(wk) < 3.2); b = 'krater'; const rand = 50 + e * 2 + D.n2(x / 5, z / 5) * 4;
      if (dk < 20.5) { h = 40; s = 'halle'; } else if (dk < 24.5) { if (gasse) { h = 40; s = 'halle'; } else { h = 36; l = 39; } } else if (dk < 28) { h = 40; s = gasse ? 'weg' : ''; }
      else { h = gasse ? mi(40, h, sm(36, 50, dk)) : dk < 33 ? mi(40, rand, sm(28, 31, dk)) : mi(rand, h, sm(33, 51, dk)); s = gasse && dk < 44 ? 'weg' : ''; if (dk > 44) s = s || ''; }
    }
    h = Math.max(6, Math.min(H - 14, Math.round(h))); if (h < l) b = l === SL ? 'lavasee' : 'krater'; return { h, b, l, s };
  }
  const deck = (c, x, z) => { if (c.s === 'halle') return B.obsidian_fl; if (c.s === 'weg') { const q = misch(saat, x, z, 8) % 10; return q < 5 ? B.aschziegel : q < 8 ? B.bsaeule : B.asche; } if (c.h < c.l) return B.magma; switch (c.b) { case 'saeulen': return B.bsaeule; case 'zackig': return B.obsidian; case 'schwefel': return B.schwefelst; case 'glutwald': return B.kohlerde; case 'krater': return B.bsaeule; } return c.h <= SL + 1 && misch(saat, x, z, 9) % 3 === 0 ? B.magma : B.asche; };
  const ruhig = (x, z) => Math.hypot(x - GX, z - GZ) < 22 || Math.hypot(x - K.x, z - K.z) < 46;
  const hohl = (x, y, z) => { const a = A.n3(x / 30, y / 20, z / 30), b = C.n3(x / 30, y / 20, z / 30); if (a * a + b * b < .01) return true; return y < 28 && D.n3(x / 44, y / 20, z / 44) > mi(.32, .5, y / 28); };
  // verkohlter Baum: krummer Stamm, kahle Äste, oben glühendes Laub
  function baum(art, setze, x, y, z, r) {
    const h = 5 + r() * 5 | 0; let px = x, pz = z; for (let i = 0; i < h; i++) { setze(px, y + i, pz, B.kohl_st); if (i > 2 && r() < .25) { if (r() < .5) px += r() < .5 ? 1 : -1; else pz += r() < .5 ? 1 : -1; setze(px, y + i, pz, B.kohl_st); } }
    const ball = (cx, cy, cz, R) => { const V = Math.ceil(R); for (let i = -V; i <= V; i++) for (let j = -2; j <= 2; j++) for (let k = -V; k <= V; k++) { const d = (i * i + k * k) / R / R + j * j / 2.6; if (d < 1 && r() < .8) setze(cx + i, cy + j, cz + k, B.kohl_la, 1); } };
    for (let n = 0; n < 3; n++) { const a = n * 2.1 + r() * 1.4, l = 2 + r() * 2; let ex = px, ez = pz; for (let i = 1; i <= l; i++) { ex = px + Math.round(Math.cos(a) * i); ez = pz + Math.round(Math.sin(a) * i); setze(ex, y + h - 2 + (i >> 1), ez, B.kohl_st); } if (art !== 'tot') ball(ex, y + h, ez, 1.9 + r() * .6); } if (art !== 'tot') ball(px, y + h + 1, pz, 2.3);
  }
  // ---- Ruinen: alte Schmieden. Die erste steht gleich am Tor ----
  const RM = new Map(), tor = { k: 'g_tor', x: GX, z: GZ, y: 44, b: 'tor', art: 9, s: 1, glut: 1 };
  const feldVon = (x, z) => [Math.floor(x / CH / RG), Math.floor(z / CH / RG)];
  function ruine(gx, gz) {
    const k = 'g' + gx + ',' + gz; if (RM.has(k)) return RM.get(k); let R = null;
    for (let i = 0; i < 6 && !R; i++) { const r = zufall(misch(saat, gx, gz, 31 + i)), x = (gx * RG + 1) * CH + (r() * (RG - 2) * CH | 0), z = (gz * RG + 1) * CH + (r() * (RG - 2) * CH | 0), c = saeule(x, z); if (c.h <= SL + 1 || c.h > 58 || c.b === 'zackig' || c.s || Math.hypot(x - GX, z - GZ) < 48 || Math.hypot(x - K.x, z - K.z) < 70) continue;
      const E = [[-6, -5], [6, -5], [-6, 5], [6, 5], [0, 6], [0, -6]].map(([a, b]) => saeule(x + a, z + b).h); if (Math.max(...E, c.h) - Math.min(...E, c.h) > 6 || Math.min(...E) <= SL) continue; R = { k, x, z, y: [...E, c.h].sort((a, b) => a - b)[3], b: c.b, art: r() * 2 | 0, s: r() * 1e9 | 0, glut: 1 }; }
    RM.set(k, R); return R;
  }
  function ruineBei(x, z) { if (Math.hypot(x - GX, z - GZ) < 13) return tor; const R = ruine(...feldVon(x, z)); return R && Math.hypot(R.x - x, R.z - z) < 13 ? R : null; }
  function ruineNah(x, z, kennt = {}) { if (!kennt.g_tor && Math.hypot(x - GX, z - GZ) < 60) return tor; const [a, b] = feldVon(x, z); let n = null, nd = 1e9; for (let r = 0; r < 5; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const R = ruine(a + i, b + j); if (!R || kennt[R.k]) continue; const d = Math.hypot(R.x - x, R.z - z); if (d < nd) { nd = d; n = R; } } if (n && nd < r * RG * CH) break; } return n; }
  function ruineBau(R, setze) {
    const r = zufall(R.s), P = (a, y, c, m) => setze(R.x + a, R.y + y, R.z + c, m), W = () => { const q = r(); return q < .62 ? B.aschziegel : q < .8 ? B.obsidian_zi : q < .88 ? B.glutziegel : B.bsaeule; };
    if (R.art === 9) {
      for (let a = -9; a <= 9; a++) for (let c = -9; c <= 9; c++) { const d = Math.hypot(a, c), q = r(); if (d > 9) continue; for (let y = 1; y < 9; y++) P(a, y, c, 0); P(a, 0, c, d < 1.5 ? B.obsidian_gl : d < 5.6 ? (q < .84 ? B.obsidian_zi : B.magma) : q < .5 ? B.aschziegel : q < .75 ? B.obsidian_zi : B.asche); if (d > 7.6 && q > .62) P(a, 1, c, q > .85 ? W() : pack(B.aschziegel, 1)); }
      for (const [a, c] of [[-3, -3], [3, -3], [3, 3], [-3, 3]]) { const h = 4; for (let y = 1; y <= h; y++) P(a, y, c, y === 1 || y === h ? B.obsidian_gl : B.obsidian_zi); P(a, h + 1, c, B.magmalampe); } for (const a of [-3, 3]) for (const c of [-2, 2]) P(a, 5, c, pack(B.obsidian_zi, 1)); P(0, 1, 0, B.anker_alt); P(5, 0, 0, B.obsidian_gl); P(5, 1, 0, pack(B.pult, 0, 0)); return;
    }
    for (let a = -6; a <= 6; a++) for (let c = -5; c <= 5; c++) { for (let y = 1; y < 9; y++) P(a, y, c, 0); const h = saeule(R.x + a, R.z + c).h; for (let y = Math.min(h, R.y) - 1; y < R.y; y++) P(a, y - R.y, c, B.glutstein); P(a, 0, c, r() < .8 ? B.obsidian_zi : B.asche); }
    for (let a = -6; a <= 6; a++) for (let c = -5; c <= 5; c++) { const rand = Math.abs(a) === 6 || Math.abs(c) === 5, u = r(); if (!rand) continue; const h = (c === 5 && Math.abs(a) < 2) ? 0 : Math.abs(a) === 6 && Math.abs(c) === 5 ? 5 + (u * 3 | 0) : 1 + Math.round(u * 2 + (c < 0 ? 2.4 : .3)); for (let y = 1; y <= h; y++) P(a, y, c, y === 3 && u < .3 ? pack(B.aschziegel, 8) : W()); }
    // Esse mit Lavabecken, darüber ein Schlot
    for (let a = -2; a <= 2; a++) for (let y = 1; y < 3; y++) P(a, y, -4, B.obsidian_zi); for (let a = -1; a < 2; a++) { P(a, 2, -4, 0); P(a, 1, -4, B.lava); P(a, 1, -3, pack(B.obsidian_zi, 1)); } for (let y = 3; y < 8; y++) { P(-1, y, -4, W()); P(1, y, -4, W()); P(0, y, -4, y > 3 ? 0 : B.glutziegel); P(0, y, -5, W()); } P(-4, 1, -4, B.magmalampe); P(4, 1, -4, B.magmalampe);
    if (R.art === 0) { P(1, 1, 0, B.eisen_bl); P(2, 1, 0, pack(B.eisen_bl, 1)); P(-3, 1, 2, B.ofen); P(-4, 1, 2, B.aschziegel); } else { for (const a of [-3, 3]) for (let y = 1; y < 4; y++) P(a, y, 1, pack(B.obsidian_zi, 11)); P(0, 0, 1, B.magma); P(0, 0, 2, B.magma); P(1, 0, 1, B.magma); }
    P(-4, 1, 0, pack(B.pult, 0, 0)); P(4, 1, 1, pack(B.truhe_alt, 0, 0));
  }
  function stueck(cx, cz) {
    const v = new Uint16Array(CH * CH * H), farbe = new Uint8Array(CH * CH * 3).fill(120), X0 = cx * CH, Z0 = cz * CH, at = (x, y, z) => x + z * CH + y * 256;
    const q0 = (GX - GLUT.halb) / CH, q1 = (GX + GLUT.halb) / CH - 1, q2 = (GZ - GLUT.halb) / CH, q3 = (GZ + GLUT.halb) / CH - 1; if (cx <= q0 || cx >= q1 || cz <= q2 || cz >= q3) { v.fill(B.urfels, 0, 256 * (H - 2)); return { v, farbe }; } // Rand der Welt
    const S0 = [], sp = (x, z) => S0[x + 1 + (z + 1) * 18]; for (let z = -1; z <= CH; z++) for (let x = -1; x <= CH; x++) S0.push(saeule(X0 + x, Z0 + z));
    for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
      const c = sp(x, z), X = X0 + x, Z = Z0 + z, d = deck(c, X, Z), h = c.h, still = ruhig(X, Z) || c.s;
      for (let y = 0; y <= h; y++) {
        let m = y < 1 || (y < 3 && misch(saat, X, Z, y) % 3 < 3 - y) ? B.urfels : c.b === 'zackig' && y > h - 9 ? B.obsidian : c.b === 'saeulen' && y > h - 12 ? B.bsaeule : B.glutstein; if (y === h) m = d; else if (y > h - 4 && (d === B.asche || d === B.kohlerde || d === B.schwefelst)) m = d;
        if (m !== B.urfels && y > 2 && y < (h < c.l + 2 ? h - 5 : still ? h - 9 : h + 1) && hohl(X, y, Z)) m = y < 11 ? B.lava : 0; v[at(x, y, z)] = m;
      }
      for (let y = h + 1; y <= c.l; y++) v[at(x, y, z)] = B.lava;
      if (h > SL && !c.s && (d === B.asche || d === B.kohlerde || d === B.schwefelst) && v[at(x, h, z)]) { const n = [sp(x + 1, z), sp(x, z + 1), sp(x - 1, z), sp(x, z - 1)], hoch = n.map(k => k.h > h); for (let i = 0; i < 4; i++) if (n[i].h === h + 1 && !hoch[i + 2 & 3] && !(hoch[i + 1 & 3] && hoch[i + 3 & 3])) { v[at(x, h + 1, z)] = pack(d, 2, i); break; } }
    }
    const r = zufall(misch(saat, cx, cz, 1));
    for (const [k, n, y0, y1, g] of GLUTERZE) for (let i = Math.floor(n + r()); i > 0; i--) { let x = r() * CH | 0, y = y0 + r() * (y1 - y0) | 0, z = r() * CH | 0; for (let j = Math.ceil(g * (.5 + r() * .7)); j > 0; j--) { if (x >= 0 && z >= 0 && x < CH && z < CH && y > 1) { const a = at(x, y, z); if (v[a] === B.glutstein) v[a] = B[k]; } const q = r() * 6 | 0; if (q < 2) x += q * 2 - 1; else if (q < 4) y += q * 2 - 5; else z += q * 2 - 9; } }
    for (let i = 0; i < 22; i++) { const x = r() * CH | 0, z = r() * CH | 0; let y = 12 + r() * 32 | 0; if (y > sp(x, z).h - 6 || v[at(x, y, z)]) continue; while (y > 3 && !v[at(x, y - 1, z)]) y--; if (v[at(x, y - 1, z)] === B.glutstein) v[at(x, y, z)] = r() < .7 ? B.feuerblume : B.glutkristall; }
    for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
      const c = sp(x, z), k = KRAUT[c.b]; if (!k || c.s || c.h <= c.l || v[at(x, c.h + 1, z)] || !v[at(x, c.h, z)]) continue; if (c.b === 'schwefel' && misch(saat, X0 + x, Z0 + z, 13) % 210 === 0) { v[at(x, c.h, z)] = B.geysir; continue; }
      if (r() < k[0] * (.4 + 1.2 * sm(-.3, .4, D.n2((X0 + x) / 11, (Z0 + z) / 11)))) v[at(x, c.h + 1, z)] = B[k[1][r() * k[1].length | 0]];
    }
    const setze = (x, y, z, m, weich) => { x -= X0; z -= Z0; if (x < 0 || z < 0 || x >= CH || z >= CH || y < 1 || y >= H) return; const a = at(x, y, z), w = v[a]; if (weich && w && S[w & 511].art !== 'kraut') return; v[a] = m; };
    for (let nz = cz - 1; nz <= cz + 1; nz++) for (let nx = cx - 1; nx <= cx + 1; nx++) { const q = zufall(misch(saat, nx, nz, 2)), alt = [];
      for (let i = 0; i < 6; i++) { const x = nx * CH + (q() * CH | 0), z = nz * CH + (q() * CH | 0), p = q(), s = zufall(q() * 1e9), c = saeule(x, z), d = c.b === 'glutwald' ? 4.2 : c.b === 'asche' ? .5 : 0; if (!d || c.s || p * 6 > d || c.h <= SL + 1 || alt.some(a => Math.hypot(a[0] - x, a[1] - z) < 4) || hohl(x, c.h, z)) continue; const R = ruineBei(x, z); if (R && Math.hypot(R.x - x, R.z - z) < 12) continue; alt.push([x, z]); baum(c.b === 'asche' || q() < .2 ? 'tot' : 'kohl', setze, x, c.h + 1, z, s); } }
    // Laternen an der Straße
    for (let u = 20; u < WEIT - 46; u += 24) for (const s of [-1, 1]) { const m = Math.sin(u / 23) * 5 * sm(8, 30, u) * (1 - sm(WEIT - 55, WEIT - 32, u)), w = -m + s * 4.4, x = Math.round(GX + cw * u - sw * w), z = Math.round(GZ + sw * u + cw * w); if (x < X0 - 1 || x > X0 + CH || z < Z0 - 1 || z > Z0 + CH) continue; const h = saeule(x, z).h; for (let y = 1; y < 3; y++) setze(x, h + y, z, B.bsaeule); setze(x, h + 3, z, B.magmalampe); }
    for (const k of new Set([[-8, -8], [24, -8], [-8, 24], [24, 24]].map(([a, b]) => feldVon(X0 + a, Z0 + b).join()))) { const R = ruine(...k.split(',').map(Number)); if (R && R.x > X0 - 8 && R.x < X0 + 24 && R.z > Z0 - 8 && R.z < Z0 + 24) ruineBau(R, setze); }
    if (Math.abs(X0 + 8 - GX) < 20 && Math.abs(Z0 + 8 - GZ) < 20) ruineBau(tor, setze);
    if (Math.abs(X0 + 8 - K.x) < 60 && Math.abs(Z0 + 8 - K.z) < 60) { for (let a = -20; a <= 20; a++) for (let c = -20; c <= 20; c++) { const d = Math.hypot(a, c); if (d > 15.4 && d < 16.5) setze(K.x + a, K.y, K.z + c, B.glutziegel); else if (d < 2.5) setze(K.x + a, K.y, K.z + c, d < 1.2 ? B.magma : B.obsidian_gl); } const A0 = altar(); setze(A0.x, A0.y - 1, A0.z, B.obsidian_gl); setze(A0.x, A0.y, A0.z, pack(B.altar, 0, 0)); for (let i = 0; i < 8; i++) { const a = wi + .3927 + i * .7854, x = Math.round(K.x + Math.cos(a) * 26), z = Math.round(K.z + Math.sin(a) * 26); for (let y = 1; y < 6; y++) setze(x, K.y + y, z, y === 1 || y === 5 ? B.obsidian_gl : B.obsidian_zi); setze(x, K.y + 6, z, B.magmalampe); } }
    return { v, farbe };
  }
  const altar = () => ({ x: Math.round(K.x - cw * 18), y: K.y + 1, z: Math.round(K.z - sw * 18) });
  return { saeule, stueck, ruine, ruineBei, ruineNah, feldVon, krater: K, altar: altar(), ankunft: { x: GX, y: 45, z: GZ }, tor };
}
