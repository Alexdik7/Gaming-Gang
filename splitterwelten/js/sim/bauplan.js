// Baupläne und Zeichenhilfen – reine Rechnung, ohne Bild. Zellen sind [x, y, z, Wert], Pläne { name, gr: [b, h, t], l: Zellen ab 0 }
import { H } from '../config.js';
import { S, ID, pack, stoff, lage, ersetzbar, drehV, spiegelV, partner } from '../data/blocks.js';
export const GROSS = 48, VIEL = 6000;
// ---- Zeichenhilfen: zwei Ecken, eine Höhe ----
export const HILFEN = [['wand', 'Wand', 3], ['boden', 'Fläche', 1], ['raum', 'Vier Wände', 4], ['quader', 'Voller Quader', 3], ['turm', 'Runde Wand', 5], ['scheibe', 'Runde Fläche', 1], ['kuppel', 'Kuppel', 0], ['sattel', 'Satteldach', 0], ['walm', 'Walmdach', 0]];
const rund = (x, z, b, t) => { const u = (x + .5 - b / 2) / (b / 2), w = (z + .5 - t / 2) / (t / 2); return u * u + w * w; };
const innen = (x, z, b, t) => x >= 0 && z >= 0 && x < b && z < t && rund(x, z, b, t) <= 1.02;
export function zeichne(art, a, b, h, v) {
  const l = [], x0 = Math.min(a[0], b[0]), z0 = Math.min(a[2], b[2]), B = Math.abs(a[0] - b[0]) + 1, T = Math.abs(a[2] - b[2]) + 1, y0 = a[1], m = stoff(v), P = (x, y, z, w = v) => { if (y0 + y > 0 && y0 + y < H) l.push([x0 + x, y0 + y, z0 + z, w]); };
  if (art === 'wand') { const n = Math.max(B, T) - 1, da = new Set(); for (let i = 0; i <= n; i++) { const x = Math.round(a[0] + (b[0] - a[0]) * i / (n || 1)), z = Math.round(a[2] + (b[2] - a[2]) * i / (n || 1)), k = x + ',' + z; if (da.has(k)) continue; da.add(k); for (let y = 0; y < h; y++) P(x - x0, y, z - z0); } }
  else if (art === 'sattel') { const q = B <= T, n = q ? B : T, L = q ? T : B; for (let i = 0; i * 2 < n; i++) for (let j = 0; j < L; j++) { const o = n - 1 - i, s = (k, w) => q ? P(k, i, j, w) : P(j, i, k, w); if (o === i) s(i, pack(m, 14)); else { s(i, pack(m, 2, q ? 0 : 1)); s(o, pack(m, 2, q ? 2 : 3)); } } }
  else if (art === 'walm') { for (let i = 0; i * 2 < Math.min(B, T); i++) { const X = B - 1 - i, Z = T - 1 - i; for (let x = i; x <= X; x++) for (let z = i; z <= Z; z++) { if (x > i && x < X && z > i && z < Z) continue; P(x, i, z, X === i || Z === i ? pack(m, 14) : pack(m, 2, x === i ? 0 : x === X ? 2 : z === i ? 1 : 3)); } } }
  else if (art === 'kuppel') { const R = Math.min(B, T) / 2, hh = Math.ceil(R), voll = (x, y, z) => { if (y < 0 || R < 1.5) return x >= 0 && z >= 0 && x < B && z < T && y < hh; const u = (x + .5 - B / 2) / (B / 2), w = (z + .5 - T / 2) / (T / 2), k = (y + .5) / R; return u * u + w * w + k * k <= .96; }; for (let y = 0; y < hh; y++) for (let x = 0; x < B; x++) for (let z = 0; z < T; z++) if (voll(x, y, z) && !(voll(x + 1, y, z) && voll(x - 1, y, z) && voll(x, y, z + 1) && voll(x, y, z - 1) && voll(x, y + 1, z))) P(x, y, z); }
  else for (let x = 0; x < B; x++) for (let z = 0; z < T; z++) {
    const rand = !x || !z || x === B - 1 || z === T - 1; if (art === 'raum' && !rand) continue; if ((art === 'turm' || art === 'scheibe') && !innen(x, z, B, T)) continue;
    if (art === 'turm' && innen(x + 1, z, B, T) && innen(x - 1, z, B, T) && innen(x, z + 1, B, T) && innen(x, z - 1, B, T)) continue; for (let y = 0; y < h; y++) P(x, y, z);
  }
  return l;
}
// ---- Pläne ----
const masse = l => [0, 1, 2].map(i => 1 + l.reduce((m, c) => Math.max(m, c[i]), 0));
export const plan = (name, l) => { const m = [0, 1, 2].map(i => l.reduce((a, c) => Math.min(a, c[i]), 1e9)); l = l.map(([x, y, z, v]) => [x - m[0], y - m[1], z - m[2], v]); return { name, gr: masse(l), l }; };
// Wasser, Luft und halbe Türen oder Betten bleiben draußen
export function kopiere(hol, a, b, h) {
  const l = []; for (let x = Math.min(a[0], b[0]); x <= Math.max(a[0], b[0]); x++) for (let z = Math.min(a[2], b[2]); z <= Math.max(a[2], b[2]); z++) for (let y = a[1]; y < Math.min(H, a[1] + h); y++) { const v = hol(x, y, z), s = S[stoff(v)]; if (s && s.art !== 'wasser' && s.hart !== Infinity && !s.feld) l.push([x, y, z, s.k === 'ofen_an' ? pack(ID.ofen, 0, lage(v)) : s.gibt === 'erde' ? ID.erde : v]); }
  const da = new Map(l.map(c => [c[0] + ',' + c[1] + ',' + c[2], c[3]])), g = l.filter(c => { const w = partner(c[3]); return !w || stoff(da.get((c[0] + w[0]) + ',' + (c[1] + w[1]) + ',' + (c[2] + w[2])) || 0) === stoff(w[3]); }); return g.length ? plan('', g) : null;
}
export const drehP = p => ({ ...p, gr: [p.gr[2], p.gr[1], p.gr[0]], l: p.l.map(([x, y, z, v]) => [p.gr[2] - 1 - z, y, x, drehV(v, 1)]) });
export const spiegelP = p => ({ ...p, l: p.l.map(([x, y, z, v]) => [p.gr[0] - 1 - x, y, z, spiegelV(v, 'x')]) });
// Was eine Zelle im Abenteuer kostet: Nummer oder 0 (zweite Hälfte von Tür und Bett ist schon bezahlt)
export const kostet = v => { const s = S[stoff(v)]; return !s ? 0 : s.paar && !s.gr ? 0 : s.feld ? 0 : s.gibt === 'erde' ? ID.erde : s.k === 'ofen_an' ? ID.ofen : s.id; };
export const bedarf = l => { const m = new Map(); for (const c of l) { const k = kostet(c[3]); if (k) m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]); };
// Was an der Stelle wirklich noch zu tun ist. frei: ersetzt auch Festes
export function offen(hol, l, frei) { const aus = [], zu = []; for (const c of l) { const a = hol(c[0], c[1], c[2]); if (a === c[3] || c[1] < 1 || c[1] >= H || (stoff(a) === ID.gras && c[3] === ID.erde)) continue; if (S[stoff(a)]?.hart === Infinity || !(frei || ersetzbar(a))) { zu.push(c); continue; } aus.push(c); } return [aus, zu]; }
// ---- Spiegelbau: X, Z = Lage der Spiegelebene in halben Blöcken. Liefert alle Bilder außer dem Urbild ----
export function bilder(l, sp, alles) {
  if (!sp?.art) return []; const X = sp.x * 2 - 1, Z = sp.z * 2 - 1, mx = l => l.map(([x, y, z, v]) => [X - x, y, z, spiegelV(v, 'x')]), mz = l => l.map(([x, y, z, v]) => [x, y, Z - z, spiegelV(v, 'z')]), dr = l => l.map(([x, y, z, v]) => [(X + Z) / 2 - z, y, (Z - X) / 2 + x, drehV(v, 1)]);
  let B = sp.art === 'x' ? [mx(l)] : sp.art === 'z' ? [mz(l)] : sp.art === 'xz' ? [mx(l), mz(l), mz(mx(l))] : [dr(l), dr(dr(l)), dr(dr(dr(l)))];
  const da = new Set(l.map(c => c.slice(0, 3).join())); B = B.filter(b => b.every(c => Number.isInteger(c[0]) && Number.isInteger(c[2]))); if (alles) return B; return B.filter(b => { if (b.some(c => da.has(c.slice(0, 3).join()))) return false; for (const c of b) da.add(c.slice(0, 3).join()); return true; });
}
// Ganze Flächen spiegeln: alles in einer Liste, doppelte Felder nur einmal
export function mitBildern(l, sp) { if (!sp?.art) return l; const da = new Map(l.map(c => [c[0] + ',' + c[1] + ',' + c[2], c])); for (const b of bilder(l, sp, true)) for (const c of b) { const k = c[0] + ',' + c[1] + ',' + c[2]; if (!da.has(k)) da.set(k, c); } return [...da.values()]; }
// Nächste Lage beim Drehen eines gesetzten Blocks, null = dreht sich nicht
export function naechste(v) { const s = S[stoff(v)], f = v >> 9 & 15, l = lage(v); if (!s || s.paar) return null; const n = s.modell && s.achse ? (s.achse === 1 ? (l + 1) % 3 : 3 - (l || 1)) : s.modell ? l & 4 | (l + 1 & 3) : [2, 3, 6, 9, 10, 12].includes(f) ? l + 1 & 7 : f === 1 ? l ^ 1 : f === 5 ? l + 1 & 3 : f === 4 || f === 11 || f === 13 || (!f && s.achse) ? (l + 1) % 3 : -1; return n < 0 ? null : v & 8191 | n << 13; }
