// Bewegung, Zusammenstöße, Zielen und Bauplatz – reine Rechnung, ohne Bild
import { SP, H } from '../config.js';
import { koerperAn, griff, fest, pack, stoff, form, lage, ersetzbar, partner, S, ID } from '../data/blocks.js';
const E = 1e-4; let KB = SP.b, KH = SP.h; const mass = p => { KB = p.b || SP.b; KH = p.hh || SP.h; }; // Maße dessen, der sich gerade bewegt
function kisten(hol, x0, y0, z0, x1, y1, z1, aus) {
  aus.length = 0;
  for (let y = Math.floor(y0); y <= Math.floor(y1); y++) for (let z = Math.floor(z0); z <= Math.floor(z1); z++) for (let x = Math.floor(x0); x <= Math.floor(x1); x++) { const v = hol(x, y, z); if (fest(v)) for (const b of koerperAn(v, (a, c) => hol(x + a, y, z + c))) aus.push([x + b[0] / 16, y + b[1] / 16, z + b[2] / 16, x + b[3] / 16, y + b[4] / 16, z + b[5] / 16]); }
  return aus;
}
const tmp = [];
const trifft = (hol, x, y, z) => { const b = KB - E; for (const k of kisten(hol, x - b, y, z - b, x + b, y + KH, z + b, tmp)) if (x + b > k[0] && x - b < k[3] && y + KH > k[1] + E && y < k[4] - E && z + b > k[2] && z - b < k[5]) return true; return false; };
function schieb(hol, p, a, d) {                    // eine Achse bewegen, liefert true bei Anstoß
  const b = KB, lo = [p.x - b, p.y, p.z - b], hi = [p.x + b, p.y + KH, p.z + b], l = lo.slice(), h = hi.slice(); if (d < 0) l[a] += d; else h[a] += d;
  let w = d; for (const k of kisten(hol, ...l, ...h, tmp)) { let ok = true; for (let i = 0; i < 3; i++) if (i !== a && (hi[i] <= k[i] + E || lo[i] >= k[i + 3] - E)) { ok = false; break; } if (!ok) continue;
    if (d > 0 && k[a] >= hi[a] - E * 2) w = Math.min(w, k[a] - hi[a]); else if (d < 0 && k[a + 3] <= lo[a] + E * 2) w = Math.max(w, k[a + 3] - lo[a]); }
  p['xyz'[a]] += w; return Math.abs(w - d) > 1e-7;
}
export const passt = (hol, x, y, z, k = {}) => { mass(k); return !trifft(hol, x, y, z); };
// wer Lava als festen Boden erlebt (Schlackenwaran und sein Reiter)
export const lavaFest = hol => (x, y, z) => { const v = hol(x, y, z); return v === ID.lava ? ID.obsidian : v; };
// p: x y z vx vy vz boden, e: { x, z } Wunschrichtung (Welt), sprung, ab, flug, lauf, auto
export function bewege(hol, p, e, dt) {
  mass(p);
  const inW = S[stoff(hol(Math.floor(p.x), Math.floor(p.y + .7), Math.floor(p.z)))]?.art === 'wasser'; p.nass = inW;
  const n = Math.hypot(e.x, e.z), v = e.v ? (inW ? Math.min(e.v, 2) : e.v) : p.flug ? SP.flug * (e.lauf ? 1.7 : 1) : inW ? SP.schwimm : e.ab && p.boden ? SP.schleich : e.lauf ? SP.lauf : SP.geh;
  const zx = n ? e.x * v : 0, zz = n ? e.z * v : 0, k = 1 - Math.exp(-dt * (p.flug ? 7 : p.boden ? 14 : inW ? 5 : 4)); p.vx += (zx - p.vx) * k; p.vz += (zz - p.vz) * k;
  const lt = !p.flug && !inW && S[stoff(hol(Math.floor(p.x), Math.floor(p.y + .05), Math.floor(p.z)))]?.leiter; p.leiter = !!lt;
  if (lt) { p.vy = e.sprung || (n > .3 && p.klemm) ? 3.1 : e.ab ? 0 : n > .3 && p.boden ? 0 : Math.max(-2.6, p.vy - SP.g * dt); }
  else if (p.flug) p.vy += ((e.vy ?? (e.sprung ? 8 : e.ab ? -8 : 0)) - p.vy) * (1 - Math.exp(-dt * 9));
  else if (e.hub != null && !inW) { p.vy += (e.hub - p.vy) * (1 - Math.exp(-dt * 6)); if (e.hub > 0) p.boden = false; }
  else if (inW) { p.vy += ((e.sprung ? 3.6 : e.ab ? -3.2 : -.9) - p.vy) * (1 - Math.exp(-dt * 5)); }
  else { p.vy = Math.max(e.fall ?? -42, p.vy - SP.g * dt); if (e.sprung && p.boden) { p.vy = e.satz || SP.sprung; p.boden = false; p.sprang = 1; } }
  const war = p.boden, vy0 = p.vy, x0 = p.x, z0 = p.z, y0 = p.y;
  // Schleichen: nicht über Kanten fallen (wichtig beim Bauen)
  const kante = e.ab && war && !p.flug && !inW && e.hub == null;
  const geh = (a, d) => { if (!d) return false; const x = p.x, z = p.z, y = p.y; let an = schieb(hol, p, a, d);
    if (an && (war || inW) && !p.flug) { const q = { x, y, z }; schieb(hol, q, 1, inW ? 1.05 : SP.stufe); if (!schieb(hol, q, a, d) || Math.abs((a ? q.z - z : q.x - x)) > Math.abs(a ? p.z - z : p.x - x) + E) { schieb(hol, q, 1, -(q.y - y)); p.x = q.x; p.y = q.y; p.z = q.z; an = false; p.hoch = (p.hoch || 0) + q.y - y; } }
    if (kante && !trifft(hol, p.x, p.y - SP.stufe, p.z)) { p.x = x; p.z = z; p.y = y; } return an; };
  const ax = geh(0, p.vx * dt), az = geh(2, p.vz * dt);
  if (ax) p.vx = 0; if (az) p.vz = 0; p.klemm = ax || az;
  const st = schieb(hol, p, 1, p.vy * dt); p.boden = st && p.vy <= 0; if (st) { if (p.boden && !war && vy0 < -7) p.landung = -vy0; p.vy = 0; }
  // auf Schrägen und Stufen abwärts am Boden bleiben
  if (war && !p.boden && vy0 <= 0 && !p.flug && !inW && e.hub == null) { const q = { x: p.x, y: p.y, z: p.z }; if (schieb(hol, q, 1, -SP.stufe)) { p.hoch = (p.hoch || 0) + q.y - p.y; p.y = q.y; p.boden = true; p.vy = 0; } }
  // Auto-Sprung auf volle Blöcke
  if (e.auto && p.boden && (ax || az) && n > .3) { const dx = ax ? Math.sign(e.x) * .25 : 0, dz = az ? Math.sign(e.z) * .25 : 0; if (!trifft(hol, p.x + dx, p.y + 1.05, p.z + dz) && !trifft(hol, p.x, p.y + 1.05, p.z)) { p.vy = SP.sprung; p.boden = false; p.sprang = 1; } }
  if (p.y < -12) { p.y = H + 2; p.vy = 0; }
  p.weg = (p.weg || 0) + (p.boden ? Math.hypot(p.x - x0, p.z - z0) : 0); return p;
}
// Strahl durch die Blöcke: { x y z v n:[..] p:[0..1] d }
export function strahl(hol, o, d, max) {
  let x = Math.floor(o[0]), y = Math.floor(o[1]), z = Math.floor(o[2]); const s = d.map(Math.sign), t = [0, 1, 2].map(i => d[i] ? ((s[i] > 0 ? Math.floor(o[i]) + 1 : Math.floor(o[i])) - o[i]) / d[i] : Infinity), dt = d.map(a => a ? Math.abs(1 / a) : Infinity);
  for (let i = 0; i < 400; i++) {
    const v = hol(x, y, z);
    if (v && S[stoff(v)].art !== 'wasser') { let b = null; const c = [x, y, z];
      for (const k of griff(v, (a, b) => hol(x + a, y, z + b))) { let a = -Infinity, e = Infinity, ach = 0; for (let j = 0; j < 3; j++) { const l = c[j] + k[j] / 16, h = c[j] + k[j + 3] / 16; if (!d[j]) { if (o[j] < l || o[j] > h) a = Infinity; continue; } const p = (l - o[j]) / d[j], q = (h - o[j]) / d[j], u = Math.min(p, q); if (u > a) { a = u; ach = j; } e = Math.min(e, Math.max(p, q)); } if (a <= e && a >= 0 && a <= max && (!b || a < b.d)) { const n = [0, 0, 0]; n[ach] = -s[ach]; b = { d: a, n }; } }
      if (b) return { x, y, z, v, n: b.n, d: b.d, p: [o[0] + d[0] * b.d - x, o[1] + d[1] * b.d - y, o[2] + d[2] * b.d - z] }; }
    const a = t[0] < t[1] ? (t[0] < t[2] ? 0 : 2) : t[1] < t[2] ? 1 : 2; if (t[a] > max) return null; t[a] += dt[a]; if (a === 0) x += s[0]; else if (a === 1) y += s[1]; else z += s[2];
  }
  return null;
}
// Wohin und in welcher Lage der Block kommt. blick: 0 +x, 1 +z, 2 −x, 3 −z
export function bauplatz(hol, t, m, f, blick) {
  if (!t) return null; let { x, y, z, n, p } = t; const s = S[m]; if (!s.form) f = s.nurForm || 0; const haengt = s.an, wand = n[0] ? (n[0] > 0 ? 2 : 0) : n[2] ? (n[2] > 0 ? 3 : 1) : -1;
  if (f === 1 && s.form && stoff(t.v) === m && form(t.v) === 1 && ((n[1] === 1 && lage(t.v) === 0) || (n[1] === -1 && lage(t.v) === 1))) return { x, y, z, v: m }; // zwei Platten = voller Block
  if (!(ersetzbar(t.v) && t.v)) { x += n[0]; y += n[1]; z += n[2]; } if (y < 1 || y >= H) return null; if (!ersetzbar(hol(x, y, z))) return null;
  const q = p.map((a, i) => Math.min(.999, Math.max(0, n[i] ? (n[i] > 0 ? 0 : .999) : a))), oben = n[1] < 0 || (n[1] === 0 && q[1] > .5);
  let l = 0;
  if (f === 1) l = oben ? 1 : 0; else if (f === 2 || f === 3) l = blick | (oben ? 4 : 0); else if (f === 4) l = n[0] ? 1 : n[2] ? 2 : 0;
  else if (f === 5) { if (n[0]) l = n[0] > 0 ? 2 : 0; else if (n[2]) l = n[2] > 0 ? 3 : 1; else { const a = [1 - q[0], 1 - q[2], q[0], q[2]]; l = a.indexOf(Math.min(...a)); } }
  else if (f === 9 || f === 10 || f === 12) l = (f < 12 && wand >= 0 ? wand : blick) | ((f === 10 ? !oben && !n[1] : oben) ? 4 : 0); else if (f === 11) l = n[0] ? 1 : n[2] ? 2 : 0; else if (f === 13) l = n[1] ? (oben ? 1 : 0) : q[1] > .66 ? 1 : q[1] < .33 ? 0 : 2;
  else if (f === 0 && s.achse) l = n[0] ? 1 : n[2] ? 2 : 0;
  else if (f === 6) l = (q[0] > .5 ? 1 : 0) | (q[1] > .5 ? 2 : 0) | (q[2] > .5 ? 4 : 0);
  if ((s.art === 'kraut' || s.nurForm) && !fest(hol(x, y - 1, z))) return null; if (s.nurForm === 1) l = 0; if (s.feld) l = 3; /* nur beim freien Bauen in der Hand: gleich ausgewachsen */
  if (s.nurForm === 5) { if (y + 1 >= H || !ersetzbar(hol(x, y + 1, z))) return null; l = blick + 2 & 3; }
  if (s.modell) {
    l = s.achse === 1 ? (n[0] ? 1 : n[2] ? 2 : 0) : s.achse ? 1 + (blick & 1) : haengt === 'wand' ? (wand < 0 ? blick : wand) : blick; if (haengt === 'boden' && !fest(hol(x, y - 1, z))) return null; if (haengt === 'decke' && !fest(hol(x, y + 1, z))) return null;
    if (haengt === 'wand' && wand < 0) { const d = [[1, 0], [0, 1], [-1, 0], [0, -1]][l]; if (!fest(hol(x + d[0], y, z + d[1]))) return null; }
    const w = partner(pack(m, 0, l)); if (w && (!ersetzbar(hol(x + w[0], y + w[1], z + w[2])) || !fest(hol(x, y - 1, z)))) return null;
  }
  return { x, y, z, v: pack(m, f, l) };
}
export const imWeg = (p, b) => fest(b.v) && koerperAn(b.v, () => 0).some(k => p.x + SP.b > b.x + k[0] / 16 && p.x - SP.b < b.x + k[3] / 16 && p.z + SP.b > b.z + k[2] / 16 && p.z - SP.b < b.z + k[5] / 16 && p.y + SP.h > b.y + k[1] / 16 && p.y < b.y + k[4] / 16 - .01);
// Folgen eines Abbaus: Pflanzen darüber fallen, Wasser läuft nach
export function folgen(hol, x, y, z) {
  const l = [[x, y, z, 0]], o = hol(x, y + 1, z); if (o && S[stoff(o)].art === 'kraut') l.push([x, y + 1, z, 0]);
  const W = ID.wasser; if ([[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]].some(([a, b, c]) => hol(x + a, y + b, z + c) === W)) { l[0][3] = W; for (let i = 1; i < 40 && y - i > 0 && !hol(x, y - i, z); i++) l.push([x, y - i, z, W]); }
  return l;
}
