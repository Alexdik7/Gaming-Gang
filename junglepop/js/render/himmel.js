// Endform Himmelsweber nach docs/vorlagen/06-Himmelsweber.webp: fünf Aussehen (Grad 1, 21, 41, 61, 81), dazu sein Sternenrochen.
import * as THREE from 'three';
import { Kit } from './kit.js';
import { star } from './monkeys2.js';
const { sin, cos, PI: pi, abs, max, min } = Math, GOLD = '#ffc52e', LINE = '#fff3c4';
// Zusätzliche Gelenke: Flügel rechts/links und Gewand. Der Sternenkranz (aux) dreht sich um den Kopf.
export const BONES = { himmel: { piv: { 6: [-.8, 1.2, .3], 9: [0, 1.42, -.42] }, add: [[[-.12, .95, -.3], 1], [[.12, .95, -.3], 1], [[0, .72, 0], 1]] } };
const wR = 10, wL = 11, rock = 12;

// Dünnes Tuch aus einer Formel f(u, v) mit Vorder- und Rückseite
export function sheet(k, j, col, nu, nv, f, o = {}) {
  if (k.lod) { nu = Math.round(nu * .7); nv = max(2, Math.round(nv * .75)); } const P = [], I = [], n = (nu + 1) * (nv + 1), t = o.th ?? .012;
  for (let i = 0; i <= nu; i++) for (let q = 0; q <= nv; q++) P.push(...f(i / nu, q / nv)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  for (let i = 0; i < nu; i++) for (let q = 0; q < nv; q++) { const a = i * (nv + 1) + q, b = a + nv + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } if (o.flip) I.reverse(); g.setIndex(I); g.computeVertexNormals();
  const uv = o.mix && Array.from({ length: n }, (_, i) => o.mix(Math.floor(i / (nv + 1)) / nu, (i % (nv + 1)) / nv)); let c = 0; const M = new THREE.Matrix4(); k.geo(j, g, M, col, { ...o, mix: uv ? () => uv[c++] : o.mix });
  const N = g.attributes.normal, g2 = new THREE.BufferGeometry(), P2 = P.slice(), N2 = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { P2[i] -= N.array[i] * t; N2[i] = -N.array[i]; } g2.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); g2.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3)); g2.setIndex(I.slice().reverse()); c = 0; return k.geo(j, g2, M, o.in || col, { ...o, col2: o.in2 || o.in || o.col2, mix: uv ? () => uv[c++] : o.mix });
}
// Sternbild: Punkte und Verbindungslinien auf einem Tuch
function bild(k, j, f, L, r = .024, o = {}) { const at = q => f(q[0], q[1]); L.forEach((q, i) => { const p = at(q); star(k, j, '#ffffff', p, r * (i % 3 ? 1.5 : 2.3), { n: 4, q: .4, d: .8, glow: 1, rot: o.rot || [0, 0, 0] }); if (i) k.tube(j, o.c || LINE, [0, .5, 1].map(t => at([L[i - 1][0] + (q[0] - L[i - 1][0]) * t, L[i - 1][1] + (q[1] - L[i - 1][1]) * t])), r * .36, { seg: 4, ring: 4, glow: .9 }); }); }

export function himmelMaker({ J, face }) {
  const { root, body, head, armR, armL, tail, tool, eyes, aux } = J;
  return (k, l, licht) => {
    const hell = licht, G = hell ? .2 : l >= 4 ? .22 : .1, p = hell ? { fur: '#6f97ff', fur2: '#bcd4ff', mask: '#fff0dc', muzzle: '#ffe6cf', belly: '#cfe0ff', ear: '#ffc4d8', hand: '#ffe2d2', nose: '#f0a090', iris: '#28d0ff', brow: '#5a78e0' } : { fur: '#3a3880', fur2: '#5450a6', mask: '#ffe0bd', muzzle: '#ffd0ab', belly: '#b9a99a', ear: '#ff9f98', hand: '#ffb092', nose: '#e58a78', iris: '#d0851c', brow: '#1b1744' };
    Object.assign(p, { frech: 1, tilt: .02, mw: .17, mh: .15 }); face(k, p);
    const R = hell ? ['#4f86ff', '#c9dcff', '#8fb2ff'] : l >= 4 ? ['#3b36c8', '#b48cff', '#6a45e0'] : l >= 2 ? ['#2b2aa8', '#8a34f0', '#5a1fc0'] : ['#1f35b4', '#5a35e8', '#3420a0'], T = hell ? '#ffe28a' : l >= 4 ? '#ffe9ac' : GOLD, tg = hell ? .4 : l >= 4 ? .75 : .12;
    // schwebender Körper, Beine hängen locker
    k.ball(body, p.fur, [0, .68, 0], [.3, .34, .26], { glow: G * .5 }); k.ball(body, p.belly, [0, .72, .07], [.2, .24, .2]);
    for (const s of [-1, 1]) { k.limb(root, p.fur, [[s * .12, .46, 0], [s * .15, .22, .04], [s * .13, .04, -.02]], .13, .085, { glow: G * .5 }); k.ball(root, p.hand, [s * .135, -.07, .03], [.09, .15, .085], { rot: [.35, 0, s * .06] }); for (let i = -1; i < 2; i++) k.ball(root, p.hand, [s * .135 + i * .055, -.2 + abs(i) * .015, .075], [.036, .05, .038]); }
    k.tube(tail, p.fur, [[0, .5, -.2], [-.2, .3, -.44], [-.52, .24, -.46], [-.74, .44, -.4], [-.64, .68, -.38], [-.46, .58, -.4], [-.54, .46, -.41]], u => .072 - u * .022, { seg: 22, ring: 8, glow: G * .5 });
    // Haartolle
    const hc = hell ? ['#6a8fff', '#c2d5ff'] : ['#8474e0', '#c9bcff']; for (const [q, w] of [[[[.0, 1.76, .16], [.05, 2.06, .14], [-.12, 2.36, .02], [-.5, 2.44, -.1]], .24], [[[-.06, 1.78, .1], [-.18, 2.02, .1], [-.4, 2.17, .02], [-.7, 2.12, -.08]], .23], [[[.08, 1.78, .06], [.2, 2.08, 0], [.12, 2.4, -.1], [-.16, 2.58, -.2]], .21], [[[-.12, 1.74, .02], [-.32, 1.9, 0], [-.54, 1.93, -.06], [-.76, 1.8, -.1]], .19]]) k.tuft(head, hc[0], q, w, { col2: hc[1], glow: hell ? .12 : .04 });
    // Gewand: Oberteil, weit schwingender Saum mit Wellen, goldene Kanten, Sternbilder
    k.shell(body, R[0], [0, .72, 0], [.37, .38, .33], .9, [.12, .84], { gloss: .35, col2: R[1], glow: G });
    const Lg = [.5, .52, .66, .68, .72][l], W = [.78, .8, .86, .9, .94][l], op = .2, f = (u, v) => { const w = pi / 2 + op + u * (2 * pi - 2 * op), s = abs(cos(w)), r = .27 + (W - .27) * v ** 1.15 * (.72 + .34 * s * s), q = 1 + .13 * v * sin(w * 5 + .6); return [cos(w) * r * q, .74 - Lg * v + .085 * v * v * sin(w * 5 + 2) + .1 * v * v * s ** 3, sin(w) * r * q * .82]; }, out = (u, v) => { const a = f(u, v), d = Math.hypot(a[0], a[2]) || 1; return [a[0] + a[0] / d * .022, a[1] + .012, a[2] + a[2] / d * .022]; };
    sheet(k, rock, R[0], 52, 7, f, { col2: R[1], mix: (u, v) => v * v, gloss: .35, glow: G, in: R[2], in2: R[2], flip: 1 });
    k.tube(rock, T, Array.from({ length: 41 }, (_, i) => f(i / 40, 1)), .034, { seg: 84, ring: 6, gloss: 1, glow: tg }); for (const u of [0, 1]) k.tube(rock, T, [.02, .25, .5, .75, 1].map(v => out(u, v)), .03, { seg: 12, ring: 6, gloss: 1, glow: tg });
    const S1 = [[.05, .34], [.075, .62], [.12, .5], [.16, .74], [.215, .6], [.25, .82]]; bild(k, rock, out, S1); bild(k, rock, out, S1.map(([u, v]) => [1 - u, 1.12 - v])); bild(k, rock, out, [[.36, .5], [.42, .75], [.5, .55], [.57, .8], [.64, .52]], .022); if (l >= 2) bild(k, rock, out, [[.3, .55], [.33, .88], [.4, .92]], .022); for (let i = 0; i < 26; i++) k.ball(rock, i % 3 ? '#cfe4ff' : '#ffe9a0', out((i * .3819) % 1, .3 + (i * .271 % .62)), .008 + (i % 4) * .003, { glow: 1.1, lo: 1 });
    // Kragen, Gürtelstern, Ärmel und leuchtende Armringe
    for (const s of [-1, 1]) { k.tube(body, T, [[s * .02, .74, .345], [s * .12, .86, .31], [s * .24, 1.0, .17], [s * .22, 1.05, -.04], [0, 1.06, -.17]], .042, { seg: 14, ring: 7, gloss: 1, glow: tg }); k.tuft(body, R[1], [[s * .06, .84, .3], [s * .24, 1.02, .2], [s * .44, 1.02, .02]], .12, { gloss: .4, flat: .5, col2: R[0], glow: G }); }
    star(k, body, T, [0, .68, .4], .2, { n: 4, q: .44, d: .34, glow: .25 }); star(k, body, '#46f0e0', [0, .68, .45], .11, { n: 4, q: .5, d: .5, glow: .7 });
    for (const [j, s] of [[armL, 1], [armR, -1]]) { const A = [[s * .25, .92, .02], [s * .5, .86, .1], [s * .8, 1.02, .27]]; k.limb(j, p.fur, A, .09, .078, { glow: G * .5 }); const h = [s * .88, 1.06, .31]; k.ball(j, p.hand, h, [.12, .07, .11], { rot: [.3, 0, s * .35] }); for (let i = 0; i < 4; i++) { const a = -.5 + i * .42; k.limb(j, p.hand, [[h[0] + s * cos(a) * .07, h[1] + .01, h[2] + sin(a) * .07], [h[0] + s * cos(a) * .16, h[1] + .05, h[2] + sin(a) * .13]], .03, .024); }
      k.tube(j, R[0], [[s * .25, .92, .02], [s * .42, .86, .07], [s * .54, .86, .12]], [.12, .165], { seg: 6, ring: 10, col2: R[1], gloss: .35, glow: G }); k.ball(j, T, [s * .545, .86, .12], [.055, .175, .165], { gloss: 1, rot: [0, s * -.35, s * .22], glow: tg }); k.ring(j, '#ffe9a0', [s * .68, .945, .2], .165, .036, { rot: [0, pi / 2 - s * .45, s * .4], glow: .9, gloss: 1 }); if (l >= 2) k.ring(j, '#ffffff', [s * .6, .9, .155], .15, .018, { rot: [0, pi / 2 - s * .4, s * .3], glow: 1 }); }
    // Stirnreif mit Stern, später die Krone aus vier Kristallsternen
    k.ring(head, T, [0, 1.62, 0], .478, .04, { rot: [pi / 2 - .12, 0, 0], s: [1, .92, 1], gloss: 1, glow: tg }); star(k, head, T, [0, 1.73, .45], .16, { n: 4, q: .46, d: .4, glow: .3, rot: [-.15, 0, 0] }); star(k, head, '#46f0e0', [0, 1.735, .49], .085, { n: 4, q: .5, d: .5, glow: .8, rot: [-.15, 0, 0] });
    if (l >= 3) for (const [x, r] of [[-.4, .17], [-.17, .22], [.17, .22], [.4, .17]]) { const y = 2.02 + r * .6 - abs(x) * .3, z = .34 - abs(x) * .32; k.spike(head, T, [x * .9, 1.66, z + .06], [x * .5, 1, 0], .05, y - 1.7, { gloss: 1 }); star(k, head, '#bff6ff', [x, y, z], r, { n: 4, q: .42, d: .5, glow: .75, rot: [0, 0, -x * .5] }); star(k, head, '#ffffff', [x, y, z + .05], r * .5, { n: 4, q: .42, d: .6, glow: 1, rot: [0, 0, -x * .5] }); }
    // Sternenstaub über der Hand
    star(k, tool, '#ffe27a', [-.92, 1.36, .34], .15, { n: 4, q: .36, d: .5, glow: .9 }); star(k, tool, '#ffffff', [-.92, 1.36, .37], .08, { n: 4, q: .36, d: .7, glow: 1.1 }); for (const [x, y, r] of [[-1.1, 1.5, .05], [-.78, 1.54, .045], [-1.04, 1.24, .035]]) star(k, tool, '#fff0b0', [x, y, .32], r, { n: 4, q: .4, d: .5, glow: 1 });
    // Sternenkranz hinter dem Kopf, auf Grad 81 dreht sich dort eine Galaxie
    const C = [0, 1.42, -.42]; if (l >= 1 && l < 4) { k.ring(aux, '#ffe9a0', C, .74, .018, { glow: .9 }); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * pi; star(k, aux, i % 2 ? '#ffd23a' : '#fff3c0', [cos(a) * .76, C[1] + sin(a) * .76, C[2]], i % 2 ? .1 : .15, { d: .5, glow: .75, rot: [0, 0, a - pi / 2] }); } }
    if (l >= 4) { k.ball(aux, '#fff3cf', C, [.13, .13, .08], { glow: 1.1 }); k.ball(aux, '#ffc98a', C, [.24, .24, .04], { glow: .7 }); k.ball(aux, '#4a2fc0', C, [.63, .63, .018], { glow: .3 }); for (let m = 0; m < 4; m++) { const Q = Array.from({ length: 9 }, (_, i) => { const u = i / 8, a = m * pi / 2 + u * 3.9, r = .12 + u * .6; return [cos(a) * r, C[1] + sin(a) * r, C[2]]; }); k.tube(aux, m % 2 ? '#8f6cff' : '#c79bff', Q, u => .052 * (1 - u) ** .5 + .012, { seg: 18, ring: 6, flat: .5, up: [0, 0, 1], glow: .75 }); for (let i = 1; i < 9; i++) for (const z of [-.04, .04]) star(k, aux, i % 2 ? '#ffffff' : '#ffe27a', [Q[i][0] * (1.02 + (i % 3) * .06), C[1] + (Q[i][1] - C[1]) * (1.02 + (i % 3) * .06), C[2] + z], .022 + (i * 7 % 4) * .011, { n: 4, q: .4, d: .6, glow: 1.2 }); } }
    // Flügel nach Bild 10: geschwungener Bug, daran drei Lagen Federn mit hellem Rand, darauf ein Sternbild
    if (l >= 3) for (const [j, s] of [[wR, -1], [wL, 1]]) {
      const Z = -.5, g4 = l >= 4 || hell, c = hell ? ['#5f93ff', '#b9d4ff'] : g4 ? ['#4338cc', '#8f7bff'] : ['#262aa4', '#6450dc'], RD = g4 ? '#ffe9ac' : '#b9a6ff', B = [[.14, .94], [.44, 1.14], [.7, 1.42], [.9, 1.78], [1.0, 2.1]], at = u => { const q = u * 4, i = min(3, q | 0), f = q - i; return [B[i][0] + (B[i + 1][0] - B[i][0]) * f, B[i][1] + (B[i + 1][1] - B[i][1]) * f]; };
      const feder = (u, w, L, br, z, x2) => { const [x, y] = at(u), dx = cos(w), dy = sin(w), P = [[x, y], [x + dx * L * .4, y + dy * L * .4 + .02], [x + dx * L * .8, y + dy * L * .8 + .02], [x + dx * L, y + dy * L + .06]]; k.tuft(j, RD, P.map(q => [s * q[0], q[1], z - .02]), br * 1.16, { up: [0, 0, 1], flat: .1, glow: g4 ? .8 : .45 }); k.tuft(j, c[0], P.map((q, i) => [s * (q[0] - dx * L * .03), q[1] - dy * L * .03, z + .02]), br, { up: [0, 0, 1], flat: .14, col2: x2 || c[1], glow: g4 ? .3 : .2, gloss: .4 }); };
      for (let i = 0; i < 8; i++) feder(1 - i * .12, 1.3 - i * .27, [.66, .82, .92, .94, .9, .82, .7, .56][i], .19, Z - .05 - i * .006); for (let i = 0; i < 6; i++) feder(.94 - i * .15, 1.0 - i * .26, [.4, .5, .54, .5, .44, .36][i], .15, Z + .02, hell ? '#7fa8ff' : '#4a44cc');
      k.tube(j, RD, [0, .2, .4, .6, .8, 1].map(u => { const q = at(u); return [s * q[0], q[1], Z + .06]; }), u => .075 * (1 - u * .7), { seg: 14, ring: 7, glow: g4 ? .8 : .4, gloss: .6 });
      const N = [[.36, 1.06], [.78, 1.2], [1.24, 1.34], [1.02, 1.74], [1.46, 1.96], [1.12, 2.24], [1.2, 2.62]]; N.forEach(([x, y], i) => { star(k, j, i % 2 ? '#fff3c0' : '#ffffff', [s * x, y, Z + .14], i % 3 === 2 ? .13 : .09, { n: 4, q: .4, d: .6, glow: 1.1 }); if (i) k.tube(j, LINE, [N[i - 1], [(x + N[i - 1][0]) / 2, (y + N[i - 1][1]) / 2], [x, y]].map(q => [s * q[0], q[1], Z + .13]), .013, { seg: 3, ring: 4, glow: 1 }); });
    }
  };
}
// Bewegung: schwebt, Gewand wiegt sich, Flügel schlagen langsam, bei Würfen stoßen beide Hände nach vorn. ernte 0…1 hebt die Arme zum Strahl.
export function himmelPose(B, t, u, s, hit, wind, ernte, l = 0) {
  const y = .34 + s(u * 1.7) * .055; B[0].position.y = y; B[0].rotation.z = s(u * 1.1) * .025; B[1].rotation.x = .05 + hit * .16 - ernte * .05; B[1].rotation.y = s(u * .8) * .06 - hit * .1;
  B[3].rotation.set(hit * -.7 - ernte * .55, hit * .5 + ernte * .5, s(u * 1.6) * .08 - ernte * .15); B[4].rotation.set(hit * -.7 - ernte * .3, hit * -.5 - ernte * .15, -s(u * 1.6) * .08); B[6].rotation.z = s(u * 1.3) * .3; B[6].position.y += s(u * 2.3) * .04; B[6].scale.setScalar(1 + ernte * .35 + hit * .5);
  B[9].rotation.set(l >= 4 ? -1.28 : 0, l >= 4 ? .1 : 0, t * .5); if (l >= 4) B[9].position.set(0, 2.72 + s(u * .9) * .04, -.2); B[10].rotation.y = s(u * 1.9) * .2 - .08 + hit * .2; B[11].rotation.y = -B[10].rotation.y; B[10].rotation.z = s(u * 1.9) * .05; B[11].rotation.z = -B[10].rotation.z; B[12].rotation.set(s(u * 1.5) * .07 - hit * .12, s(u * 1.05) * .1, s(u * 1.25 + 1) * .06); B[12].scale.set(1 + s(u * 2.1) * .03, 1 + s(u * 2.1 + 1) * .03, 1 + s(u * 2.1) * .03);
}

// ───── Sternenrochen ───── Blick nach +z, fliegt flach. Gelenke: Leib, Flügel innen/außen je Seite, zwei Schwanzstücke
const RP = [[0, 0, 0], [-.2, 0, 0], [-.78, 0, -.06], [.2, 0, 0], [.78, 0, -.06], [0, 0, -.42], [0, 0, -1.0]], RQ = [-1, 0, 1, 0, 3, 0, 5], RG = {};
function rochenGeo(l) {
  return RG[l] ||= (() => {
    const k = new Kit(1), w = l >= 4, c = w ? ['#fff4d6', '#ffbf2e', '#ffe9b0'] : ['#1e4af0', '#3fdcff', '#7ff0ff'], g = w ? .2 : .42, lead = u => .5 - .1 * u - .56 * u * u, trail = u => -.6 + .42 * u + .16 * sin(pi * u) * (1 - u * .4);
    k.ball(0, c[0], [0, .03, .02], [.27, .15, .5], { glow: g, gloss: .8, col2: c[1], mix: (x, y, z) => max(0, y * .3 + z * .5) }); k.ball(0, w ? '#ffffff' : '#c4f6ff', [0, -.05, .1], [.22, .1, .4], { glow: g });
    for (const s of [-1, 1]) {
      const pt = (u, v) => { const x = s * (.12 + u * 1.32), z = trail(u) + (lead(u) - trail(u)) * v; return [x, .1 * (1 - u) * sin(pi * v) + .02 + u * u * .1, z]; }, mix = (a, b) => (u, v) => { const q = a + (b - a) * u, e = min(v, 1 - v) * 2; return min(1, max(0, 1 - e * 1.7) + max(0, q - .72) * 2.6); };
      for (const [j, a, b] of [[s < 0 ? 1 : 3, 0, .52], [s < 0 ? 2 : 4, .48, 1]]) { sheet(k, j, c[0], 9, 6, (u, v) => pt(a + (b - a) * u, v), { col2: c[1], mix: mix(a, b), glow: g, gloss: .8, th: .05, in: c[2], in2: c[2], flip: s > 0 }); }
      const up = (u, v) => { const a = pt(u, v); return [a[0], a[1] + .02, a[2]]; }; bild(k, s < 0 ? 1 : 3, up, s < 0 ? [[.1, .3], [.22, .62], [.38, .4], [.46, .66]] : [[.12, .66], [.24, .34], [.36, .6], [.46, .38]], .026, { c: w ? '#ffc52e' : '#ffffff', rot: [-pi / 2, 0, 0] }); bild(k, s < 0 ? 2 : 4, up, [[.56, .5], [.68, .36], [.8, .56]], .02, { c: w ? '#ffc52e' : '#ffffff', rot: [-pi / 2, 0, 0] });
      if (l >= 1) k.tuft(s < 0 ? 2 : 4, w ? '#ffb91e' : '#ffc52e', [up(.76, .5), up(.88, .5), [s * 1.56, .13, -.22]], .13, { up: [0, 1, 0], flat: .4, glow: .55, gloss: 1 });
      // Kopflappen und Augen, von oben gut zu sehen
      k.tube(0, c[1], [[s * .2, .1, .3], [s * .33, .26, .42], [s * .34, .42, .4], [s * .24, .49, .36], [s * .2, .42, .38]], [.085, .04], { seg: 9, ring: 7, glow: g, gloss: .8 }); k.ball(0, '#ffffff', [s * .15, .14, .33], [.095, .085, .1], { gloss: 1, glow: .3 }); k.ball(0, '#c9781c', [s * .148, .2, .365], [.058, .045, .062], { gloss: 1 }); k.ball(0, '#1c0f0a', [s * .146, .226, .378], [.036, .026, .04], { gloss: 1 }); k.ball(0, '#ffffff', [s * .146 - .02, .245, .37], .014, { glow: 1 });
    }
    k.smile(0, [0, .02, .3], [.2, .13, .3], .05, .1, .07, { teeth: 0 }); k.tube(5, c[1], [[0, .02, -.4], [0, .02, -.7], [0, .02, -1.02]], [.075, .04], { seg: 7, ring: 7, glow: g }); k.tube(6, c[1], [[0, .02, -1.0], [.03, .02, -1.35], [-.04, .02, -1.75]], [.04, .008], { seg: 8, ring: 6, glow: g }); star(k, 6, w ? '#ffc52e' : '#ffffff', [-.04, .03, -1.78], .09, { n: 4, q: .4, d: .5, glow: 1, rot: [-pi / 2, 0, 0] });
    const q = k.build(); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3); return q;
  })();
}
export class Rochen {
  constructor(l, mat) { this.g = new THREE.Group(); this.bones = RP.map((p, i) => { const b = new THREE.Bone(), q = RQ[i] < 0 ? [0, 0, 0] : RP[RQ[i]]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); return b; }); RQ.forEach((q, i) => { if (q >= 0) this.bones[q].add(this.bones[i]); }); this.bones[0].updateMatrixWorld(true); this.skel = new THREE.Skeleton(this.bones); this.mat = mat; this.l = -1; this.ph = Math.random() * 6; this.set(l); }
  set(l) { if (l === this.l) return; this.l = l; if (this.m) this.g.remove(this.m); const m = this.m = new THREE.SkinnedMesh(rochenGeo(l), this.mat); m.frustumCulled = false; m.add(this.bones[0]); m.bind(this.skel, new THREE.Matrix4()); this.g.add(m); }
  pose(t, v = 1) { const B = this.bones, u = t * (2.6 + v * 3) + this.ph, a = sin(u) * (.3 + v * .16), b = sin(u - .8) * (.34 + v * .2); B[1].rotation.z = -a; B[2].rotation.z = -b; B[3].rotation.z = a; B[4].rotation.z = b; B[0].position.y = -sin(u) * .05; B[5].rotation.y = sin(u * .5) * .3; B[6].rotation.y = sin(u * .5 - .9) * .5; }
  dispose() { this.skel.dispose(); }
}
