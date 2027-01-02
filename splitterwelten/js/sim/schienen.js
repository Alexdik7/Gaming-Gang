// Loren auf Schienen, ohne Bild. Lore: { x, y, z Schiene, r Fahrtrichtung beim Hineinfahren, a Ausfahrt (Richtung), p 0..1 auf dem Stück, v Tempo }
import { S, stoff, lage, RI, schienenArme } from '../data/blocks.js';
const art = v => S[stoff(v)]?.k, rampe = v => art(v) === 'schiene_s', gerade = v => art(v) === 'schiene';
export const istSchiene = v => S[stoff(v)]?.tk === 'schiene';
// Nachbar in Richtung d von einer Höhe y aus: [x, y, z] oder null
export function weiter(hol, x, y, z, d) { const X = x + RI[d][0], Z = z + RI[d][1], v = hol(X, y, Z); if (gerade(v)) return [X, y, Z]; if (rampe(v) && (lage(v) & 3) === d) return [X, y, Z]; const u = hol(X, y - 1, Z); if (rampe(u) && (lage(u) & 3) === (d ^ 2)) return [X, y - 1, Z]; return null; }
// Ausfahrt aus einem flachen Stück: Wunschrichtung an Kreuzungen, sonst geradeaus, sonst um die Kurve
export function ausfahrt(hol, x, y, z, r, wunsch = -1) { const v = hol(x, y, z); if (rampe(v)) return r; const geht = d => d !== (r ^ 2) && weiter(hol, x, y, z, d); if (wunsch >= 0 && geht(wunsch)) return wunsch; if (geht(r)) return r; for (const d of [r + 1 & 3, r + 3 & 3]) if (geht(d)) return d; return r; }
// Ort auf dem Stück, Blickwinkel w und Neigung n
export function lagePunkt(hol, L) {
  const v = hol(L.x, L.y, L.z), [a, b] = RI[L.r], p = L.p; if (rampe(v)) { const auf = (lage(v) & 3) === L.r; return { x: L.x + .5 + a * (p - .5), y: L.y + .12 + (auf ? p : 1 - p), z: L.z + .5 + b * (p - .5), dx: a, dz: b, n: auf ? 1 : -1 }; }
  if (L.a === L.r) return { x: L.x + .5 + a * (p - .5), y: L.y + .12, z: L.z + .5 + b * (p - .5), dx: a, dz: b, n: 0 }; const [c, d] = RI[L.a], w = p * Math.PI / 2, s = Math.sin(w) * .5, k = (1 - Math.cos(w)) * .5; return { x: L.x + .5 + a * (s - .5) + c * k, y: L.y + .12, z: L.z + .5 + b * (s - .5) + d * k, dx: a * Math.cos(w) + c * Math.sin(w), dz: b * Math.cos(w) + d * Math.sin(w), n: 0 };
}
export const neueLore = (hol, x, y, z, r) => { const v = hol(x, y, z); if (rampe(v)) { if (((lage(v) & 3) ^ r) & 1) r = lage(v) & 3; } else { const A = schienenArme((a, b) => hol(x + a, y, z + b)).map((q, d) => q || !!weiter(hol, x, y, z, d)), l = [0, 1, 2, 3].filter(d => A[d]); if (l.length ? !A[r] && !A[r ^ 2] : lage(v) && ((r & 1) !== (lage(v) === 2 ? 1 : 0))) r = l[0] ?? (lage(v) === 2 ? 1 : 0); } return { x, y, z, r, a: ausfahrt(hol, x, y, z, r), p: .5, v: 0 }; };
// kehrt die Fahrtrichtung um, ohne den Ort zu ändern
export function wende(L) { const r = L.a ^ 2, a = L.r ^ 2; L.r = r; L.a = a; L.p = 1 - L.p; L.v = Math.abs(L.v); }
// gas −1..1 entlang der Fahrtrichtung, blick = [dx, dz] wohin der Fahrer schaut. Liefert 'halt', wenn die Strecke endet
export function fahre(hol, L, dt, gas = 0, blick = null) {
  if (!istSchiene(hol(L.x, L.y, L.z))) return 'weg'; const P = lagePunkt(hol, L); if (Math.abs(L.v) < .05 && gas > 0 && blick && blick[0] * P.dx + blick[1] * P.dz < -.1) { wende(L); }
  if (L.v < 0) wende(L); L.v += gas * (gas < 0 ? 9 : 5) * dt - P.n * 3.2 * dt; L.v -= L.v * (gas > 0 ? .1 : .45) * dt; if (gas < 0 && L.v < 0) L.v = 0; if (!gas && !P.n && Math.abs(L.v) < .25) L.v = 0; L.v = Math.max(-9, Math.min(10, L.v)); if (L.v < 0) wende(L);
  let w = L.v * dt; for (let i = 0; i < 9 && w > 0; i++) { const lang = L.a === L.r ? 1 : .785, rest = (1 - L.p) * lang; if (w < rest) { L.p += w / lang; return ''; } w -= rest; const v = hol(L.x, L.y, L.z), y = L.y + (rampe(v) && (lage(v) & 3) === L.r ? 1 : 0), n = weiter(hol, L.x, y, L.z, L.a); if (!n) { L.p = 1; L.v = 0; return 'halt'; } const r = L.a; [L.x, L.y, L.z] = n; L.r = r; L.p = 0; let wu = -1; if (blick) { let b = .55; for (let d = 0; d < 4; d++) { const q = RI[d][0] * blick[0] + RI[d][1] * blick[1]; if (q > b) { b = q; wu = d; } } } L.a = ausfahrt(hol, L.x, L.y, L.z, r, wu); } return '';
}
