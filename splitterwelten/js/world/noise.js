// Rauschen und Zufall, immer aus dem Startwert der Welt berechnet
export function zufall(a) { a >>>= 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const misch = (s, x, z, n = 0) => { let h = s ^ Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(n, 2147483587 | 0); h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; };
export const textSaat = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const f = t => t * t * t * (t * (t * 6 - 15) + 10), g2 = (h, x, y) => { switch (h & 7) { case 0: return x + y; case 1: return x - y; case 2: return y - x; case 3: return -x - y; case 4: return 1.414 * x; case 5: return -1.414 * x; case 6: return 1.414 * y; default: return -1.414 * y; } };
const g3 = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return (h & 1 ? -u : u) + (h & 2 ? -v : v); };
export function rauschen(saat) {
  const r = zufall(saat), P = new Uint8Array(512), a = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  for (let i = 0; i < 512; i++) P[i] = a[i & 255];
  const n2 = (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y); x -= X; y -= Y; const u = f(x), v = f(y), A = P[X & 255] + (Y & 255), B = P[X + 1 & 255] + (Y & 255);
    const p = g2(P[A], x, y), q = g2(P[B], x - 1, y), s = g2(P[A + 1 & 511], x, y - 1), t = g2(P[B + 1 & 511], x - 1, y - 1);
    const m = p + (q - p) * u; return m + (s + (t - s) * u - m) * v;
  };
  const n3 = (x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z; const u = f(x), v = f(y), w = f(z), zi = Z & 255;
    const A = P[X & 255] + (Y & 255), B = P[X + 1 & 255] + (Y & 255), AA = P[A] + zi, AB = P[A + 1 & 511] + zi, BA = P[B] + zi, BB = P[B + 1 & 511] + zi;
    const L = (a, b, t) => a + (b - a) * t;
    return L(L(L(g3(P[AA], x, y, z), g3(P[BA], x - 1, y, z), u), L(g3(P[AB], x, y - 1, z), g3(P[BB], x - 1, y - 1, z), u), v),
      L(L(g3(P[AA + 1 & 511], x, y, z - 1), g3(P[BA + 1 & 511], x - 1, y, z - 1), u), L(g3(P[AB + 1 & 511], x, y - 1, z - 1), g3(P[BB + 1 & 511], x - 1, y - 1, z - 1), u), v), w);
  };
  const fbm = (x, y, o) => { let s = 0, a = 1, m = 0; for (let i = 0; i < o; i++) { s += n2(x, y) * a; m += a; a *= .5; x = x * 2 + 17.3; y = y * 2 - 9.1; } return s / m; };
  return { n2, n3, fbm };
}
