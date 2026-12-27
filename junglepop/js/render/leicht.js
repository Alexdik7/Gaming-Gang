// Macht Figuren für die Karte leicht. Dort ist ein Affe rund 80 Bildpunkte hoch, viele Dreiecke des Modells sind kleiner als ein Punkt.
// Eckpunkte, die in derselben kleinen Zelle liegen und gleich aussehen (Gelenk, Richtung, Farbe, Glanz), werden einer. Danach wandern alle Werte in kleinere Zahlentypen.
import * as THREE from 'three';
export const LEICHT = { zelle: .034, bogen: .014 };   // Kantenlänge der Zelle und erlaubte Abweichung einer Rundung, beides in Affengrößen (1 Bildpunkt = rund .03)
const mal = (v, m) => Math.max(0, Math.min(m, Math.round(v * m))), rich = v => v > .38 ? 2 : v < -.38 ? 0 : 1;
export function leicht(P, N, C, G, J, I, zelle = LEICHT.zelle) {
  const n = P.length / 3, an = new Uint32Array(n), K = new Map(), S = []; let z = 0;
  for (let i = 0; i < n; i++) {
    const a = i * 3, b = i * 2; let k = i;
    if (zelle) { k = Math.floor(P[a] / zelle + 512) * 1048576 + Math.floor(P[a + 1] / zelle + 512) * 1024 + Math.floor(P[a + 2] / zelle + 512); k = k * 32 + J[i * 4]; k += '|' + (rich(N[a]) * 9 + rich(N[a + 1]) * 3 + rich(N[a + 2])) + '|' + (mal(Math.sqrt(C[a]), 6) * 49 + mal(Math.sqrt(C[a + 1]), 6) * 7 + mal(Math.sqrt(C[a + 2]), 6)) + '|' + (mal(G[b], 2) * 8 + mal(G[b + 1], 3)); }
    let q = K.get(k); if (q === undefined) { K.set(k, q = z++); S.push(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, J[i * 4]); }
    an[i] = q; q *= 13; S[q]++; for (let j = 0; j < 3; j++) { S[q + 1 + j] += P[a + j]; S[q + 4 + j] += N[a + j]; S[q + 7 + j] += C[a + j]; } S[q + 10] += G[b]; S[q + 11] += G[b + 1];
  }
  const p = new Float32Array(z * 3), nn = new Int8Array(z * 4), c = new Uint16Array(z * 4), m = new Float32Array(z * 2), si = new Uint8Array(z * 4), sw = new Uint8Array(z * 4), ix = [], da = new Set();
  for (let i = 0; i < z; i++) { const s = i * 13, w = S[s], l = Math.hypot(S[s + 4], S[s + 5], S[s + 6]) || 1; for (let j = 0; j < 3; j++) { p[i * 3 + j] = S[s + 1 + j] / w; nn[i * 4 + j] = Math.round(S[s + 4 + j] / l * 127); c[i * 4 + j] = mal(S[s + 7 + j] / w, 65535); } c[i * 4 + 3] = 65535; m[i * 2] = S[s + 10] / w; m[i * 2 + 1] = S[s + 11] / w; si[i * 4] = S[s + 12]; sw[i * 4] = 255; }
  for (let i = 0; i < I.length; i += 3) { let a = an[I[i]], b = an[I[i + 1]], d = an[I[i + 2]]; if (a === b || b === d || a === d) continue; while (a > b || a > d) [a, b, d] = [b, d, a]; const k = (a * z + b) * z + d; if (da.has(k)) continue; da.add(k); ix.push(a, b, d); }
  const g = new THREE.BufferGeometry(), A = (k, f, q, o) => g.setAttribute(k, new THREE.BufferAttribute(f, q, o)); A('position', p, 3); A('normal', nn, 4, true); A('color', c, 4, true); A('aM', m, 2); A('skinIndex', si, 4); A('skinWeight', sw, 4, true); g.setIndex(new THREE.BufferAttribute(z > 65535 ? new Uint32Array(ix) : new Uint16Array(ix), 1)); return g;
}
