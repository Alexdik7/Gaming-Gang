// Karten nach den Zeichnungen 55 bis 64: Der Boden ist das Bild selbst (assets/boden/<id>.webp, vorbereitet von tools/karten-bilder.py),
// Pflanzen am Rand stehen als 3D-Modelle davor. Rundherum liegt <id>-rand.webp, damit auf keinem Bildschirm ein Rand zu sehen ist.
// Teile des Bildes, die vor den Gelees liegen müssen (Schneckenhaus, Brücken), sind als Umriss ausgeschnitten und liegen an derselben Bildstelle näher an der Kamera.
import * as THREE from 'three';
import { Kit } from './kit.js';
const pi = Math.PI, sin = Math.sin, cos = Math.cos, X0 = -430, Y0 = -330, GW = 1860, GH = 1230, KW = 1000, KH = 560;
const HERBST = ['#c8361f', '#e8641f', '#f59a22', '#ffc53a'], ROT = ['#7a160e', '#b92c18', '#e04a22'], KUPFER = ['#a03c0e', '#dc6218', '#ff9a30'], GOLD = ['#b8660c', '#ec971c', '#ffca44'], GRUEN = ['#0f5a26', '#1f8a34', '#3fae3e', '#74cf4a'], ZW = { rosa: ['#ff9ecb', '#ffc0de', '#f57db4'], minze: ['#8fe3c8', '#b8f3de', '#6fcfb2'], lachs: ['#ffa98a', '#ffc7ad', '#f58d6e'] };
HERBST.rippe = GOLD.rippe = '#ffe08a'; ROT.rippe = '#ff8a4a'; KUPFER.rippe = '#ffc05a'; GRUEN.rippe = '#9ade5a'; const NACHT = ['#0b2b36', '#14505c', '#1d7076', '#3f9c94']; NACHT.rippe = '#d8c25a';
// tor = Eingang, laub/tief/blume = Farben des Blätterbogens, holz = Farben des Ausgangs
export const LOOK3 = {
  schnecke: { grund: '#86c81e', tor: 'laub', laub: GRUEN, tief: '#12491f' },
  zucker: { grund: '#f3cf92', tor: 'zucker', zaun: ['#ff9fc2', '#fff3ec', '#ff6f9f', '#ffd9e6'] },
  brezel: { grund: '#8f9410', tor: 'laub', laub: HERBST, tief: '#5a2410', blume: '#ffd84a' },
  weiche: { grund: '#8ccb12', tor: 'laub', laub: GRUEN, tief: '#12491f', blume: '#ff6fc0' },
  piraten: { grund: '#f2c878', tor: 'laub', laub: GRUEN, tief: '#12491f', wellen: 1 },
  maulwurf: { grund: '#1c5a34', tor: 'laub', laub: NACHT, tief: '#071c1e', blume: '#b98cff', licht: [[253, 92], [585, 220], [988, 290], [245, 412], [617, 452], [932, 582]].map(([x, y]) => [x / 1.4, y / 1.407]) },
};
// Bilder laden: einmal geholt bleiben die letzten drei im Speicher
// Wasser in der Zeichnung bewegt sich leicht: Nur blaue Stellen werden verschoben und glitzern, Sand und Schiff bleiben stehen
const wellen = (m, wt) => { m.onBeforeCompile = s => { s.uniforms.wt = wt; s.fragmentShader = 'uniform float wt;\n' + s.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP
  vec4 a0 = texture2D(map, vMapUv); vec2 q = vMapUv * vec2(1., .56) * WEIT; vec2 d = vec2(sin(q.y * 52. + wt * 1.25) + sin(q.x * 37. - wt * .9), cos(q.x * 46. + wt * 1.05) + sin(q.y * 61. + wt * .75)) * .0021 / WEIT;
  vec4 a1 = texture2D(map, vMapUv + d * smoothstep(.04, .2, a0.b - a0.r)); float n = smoothstep(.04, .2, a1.b - a1.r); diffuseColor *= mix(a0, a1, n); diffuseColor.rgb *= 1. + n * .1 * sin(q.x * 90. + sin(q.y * 70. + wt) * 2. + wt * 1.6);
#endif`.replaceAll('WEIT', m.weit.toFixed(2))); }; m.customProgramCacheKey = () => 'wellen' + m.weit; };
const DA = new Map(), LADE = new Map();
const hol = async n => { const i = new Image(); i.src = new URL(`../../assets/boden/${n}.webp`, import.meta.url).href; await i.decode(); return i; };
export const bodenDa = M => !M.bild || DA.has(M.id);
export function ladeBoden(M) {
  if (bodenDa(M)) return Promise.resolve(true); if (LADE.has(M.id)) return LADE.get(M.id);
  const p = Promise.all([hol(M.id), hol(M.id + '-rand')]).then(b => { DA.set(M.id, b); while (DA.size > 3) DA.delete(DA.keys().next().value); return true; }, () => false).finally(() => LADE.delete(M.id)); LADE.set(M.id, p); return p;
}
export function bildBoden(st, M) {
  st.nass = () => 1e3; st.bruecken = []; st.groundCanvas = null; const land = st.land, grund = new THREE.Color(LOOK3[M.id].grund), E = [[KW, KH, KW / 2, KH / 2, 0], [GW, GH, X0 + GW / 2, Y0 + GH / 2, -.6]].map(([w, h, x, y, t]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: grund, toneMapped: false })); m.rotation.x = -pi / 2; m.position.set(x, t, y); if (LOOK3[M.id].wellen) { m.material.weit = w / KW; wellen(m.material, st.wt); } land.add(m); return m; });
  const male = b => b.forEach((i, k) => { const t = new THREE.Texture(i), m = E[k].material; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; m.map = t; m.color.set('#fff'); m.needsUpdate = true; });
  E[0].material.side = THREE.DoubleSide; const T = (TEIL[M.id] || []).map(t => ausschnitt(land, E[0].material, t)); st.haus = M.mitte ? T[0] : null; st.hebel = M.hebel ? hebel(land, E[1].material, M) : null; st.lichter = LOOK3[M.id].licht || null;
  const hole = () => ladeBoden(M).then(ok => { if (st.land !== land) return; if (ok) male(DA.get(M.id)); else setTimeout(() => st.land === land && hole(), 3000); });
  if (DA.has(M.id)) male(DA.get(M.id)); else hole();   // noch nicht da: Grundfarbe zeigen und nachreichen, bei schlechtem Netz noch einmal versuchen
}
export const drin = ([x, y]) => x > 0 && y > 0 && x < KW && y < KH;
// Umrisse in Karteneinheiten (x, y, x, y, …). fuss = Bodenlinie: Was davor steht, verdeckt das Teil. Ohne fuss liegt es wie ein Deck über dem Weg
const TEIL = {
  schnecke: [{ fuss: 308, p: [507.1,318,494.6,321.6,480.4,320.2,464.3,312.7,450,298.5,441.1,280.7,439.3,264.7,442,248.7,449.1,232.7,462.5,217.6,478.6,208.8,496.4,205.2,514.3,206.1,532.1,209.3,548.2,215.9,562.5,226.5,571.4,238.1,579.3,257.3,581.4,277.2,579.3,294.9,575.7,312.7,573.6,317,565.7,310.6,565.7,302.7,562.1,292.8,555,285,544.3,280.7,533.6,282.1,522.9,289.2,517.1,298.5,515,307,514.3,313.4,510,317.7] }],
  brezel: [[255,355.3,256.4,350.9,261.6,349.1,264.3,350,278.6,334.9,300,313.6,317.9,297.6,334.8,286.4,335.7,280.7,341.1,277.7,346.4,279.8,348.6,285.2,347.3,288.7,360.7,299.4,378.2,316.6,383,315.4,388.4,318.9,390.7,325.1,389.3,332.2,383,337.6,379.5,332.2,360.7,345.6,342.9,361.5,325,380.2,311.6,395.3,312.9,402.4,304.5,408.3,298.2,404.2,296.4,397.1,282.1,383.8,266.1,369.5,260.7,368.7,256.2,363.3], [433,179.4,435.7,174.5,440.2,172.7,444.6,173.8,460.7,159.9,475.9,146.6,475.9,139.5,482.1,134.5,488.4,136.8,490.2,143,507.1,158.1,526.8,176.8,542.9,192.8,553.6,204.7,558,204,563.4,208.8,563.9,216.8,558.9,223.9,554.5,223,541.1,234.5,525,250.5,524.1,258.5,517,262.6,509.8,259.4,508,252.3,489.3,234.5,471.4,215.9,455.4,199.9,443.8,189.2,435.7,188.3], [604.5,338.5,606.2,333.1,611.6,331.3,617,332.2,635.7,320.7,660.7,308.2,683.9,297.6,700.4,291.7,701.8,287.5,706.8,285.7,712.5,288.7,713.8,295.8,714.3,299.4,725,318,733,333.1,737.5,332.8,742,336.7,743.2,342.9,741.1,350.9,733.9,354.4,730.4,349.1,707.1,357.1,683.9,367.8,666.1,377.5,651.8,387.3,651.8,392.6,641.1,398.9,633.9,394.4,633,384.6,621.4,366,610.7,348.2,607.1,346.4]].map(p => ({ p })),
};
for (const [f, ...p] of [   // Tunnel: Bodenlinie, dann der Umriss in Bildpunkten. Wo Gelees vorn hinein- oder herauslaufen, bleibt die Öffnung frei
  [178, 262, 178, 256, 145, 244, 120, 237, 96, 240, 76, 247, 64, 247, 52, 268, 48, 275, 38, 300, 28, 340, 30, 352, 42, 385, 62, 398, 82, 404, 120, 398, 150, 378, 178],
  [291, 605, 291, 600, 250, 585, 242, 568, 226, 569, 200, 580, 186, 578, 177, 600, 175, 612, 162, 635, 155, 654, 161, 652, 172, 675, 176, 695, 186, 712, 200, 728, 216, 740, 232, 744, 262, 722, 291],
  [357, 1005, 357, 1000, 318, 985, 308, 970, 295, 970, 270, 978, 260, 980, 247, 1000, 245, 1012, 237, 1022, 238, 1030, 243, 1050, 238, 1068, 246, 1080, 238, 1110, 240, 1130, 250, 1142, 270, 1150, 300, 1148, 325, 1112, 360],
  [474, 262, 474, 258, 445, 240, 435, 230, 418, 232, 395, 240, 385, 240, 372, 262, 368, 275, 355, 300, 347, 330, 350, 355, 365, 385, 380, 398, 400, 396, 440, 368, 474, 351, 472, 353, 440, 346, 420, 336, 407, 318, 400, 300, 401, 286, 410, 277, 425, 273, 445, 276, 468],
  [518, 628, 518, 626, 490, 610, 478, 601, 462, 603, 445, 610, 432, 610, 420, 635, 410, 650, 398, 675, 390, 700, 395, 725, 408, 755, 422, 768, 445, 766, 480, 735, 518, 718, 516, 723, 490, 718, 465, 706, 449, 690, 442, 672, 443, 656, 453, 646, 470, 641, 490, 645, 514],
  [652, 945, 652, 942, 620, 925, 608, 916, 590, 918, 570, 926, 560, 925, 545, 950, 540, 965, 525, 990, 516, 1015, 522, 1040, 532, 1062, 548, 1076, 570, 1074, 590, 1068, 620, 1062, 652]]) (TEIL.maulwurf ||= []).push({ fuss: f / 1.407, p: p.map((v, i) => v / (i % 2 ? 1.407 : 1.4)) });
// Weichenhebel: Stab und Knauf aus der Zeichnung (liegen im verdeckten Teil des Randbilds), drehbar um den Fuß
const STAB = [226, 262, 220, 244, 229, 214, 229, 193, 217, 187, 210, 172, 213, 156, 224, 145, 238, 143, 251, 149, 259, 163, 258, 178, 250, 189, 243, 193, 243, 214, 236, 242, 234, 258];
function hebel(land, mat, M) {
  const [fx, fy] = [230, 254], V = [], P = [], U = []; for (let i = 0; i < STAB.length; i += 2) { const x = STAB[i], y = STAB[i + 1], X = (x - fx) / 1.4, t = (fy - y) / 1.407; V.push(new THREE.Vector2(x, y)); P.push(X, t * .449, -t * .719); U.push((600 + x - 196) / 1302, 1 - (400 + y - 134) / 858); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(THREE.ShapeUtils.triangulateShape(V, []).flat()); mat.side = THREE.DoubleSide; const m = new THREE.Mesh(g, mat); m.position.set(fx / 1.4, 6, fy / 1.407 + 3.5); land.add(m); return { m, w: null, v: 0 };
}
const BLICK = new THREE.Vector3(0, .848, .53);
// soll = 0 oben herum, 1 unten herum. Der Hebel schwingt federnd um
export function stelle(H, soll, dt) { const z = soll ? -.62 : .5; if (H.w == null) H.w = z; const d = Math.min(dt, .05); H.v += ((z - H.w) * 260 - H.v * 15) * d; H.w += H.v * d; H.m.quaternion.setFromAxisAngle(BLICK, H.w); }
// Gelees werden am Tunnel kleiner, bevor sie verschwinden. 1 = normal
export const tunnel = (P, s) => { for (const [a, b] of P.tun) { const d = s <= a ? a - s : s >= b ? s - b : 0; if (d < 24) return .42 + .58 * d / 24; } return 1; };
// Wandernder Erdhaufen über einem Gelee, das gerade unter der Erde läuft
export const ERDE = { erde(k) { k.ball(0, '#7d4c28', [0, -2, 0], [21, 9, 16], { col2: '#96602f' }); k.ball(0, '#8f5a2e', [1, 2, -1], [15, 12.5, 12], { col2: '#a9733c' }); for (const [x, h, y, r] of [[-13, 4, 8, 5], [2, 4, 13, 5.6], [14, 4, 7, 4.6], [-18, 2, -2, 4], [18, 2, -3, 4], [-6, 11, 5, 4.4], [8, 10, 5, 3.8]]) k.ball(0, '#9b6535', [x, h, y], [r, r * .8, r * .9], { col2: '#b17c44' }); } };
export const NAH = [0, 34, 21];   // Versatz zur Kamera (40 Einheiten): Bild an derselben Stelle, aber vor allem, was darunter durchläuft
function ausschnitt(land, mat, { p, fuss }) {
  const V = []; for (let i = 0; i < p.length; i += 2) V.push(new THREE.Vector2(p[i], p[i + 1])); const P = [], U = []; for (const v of V) { const t = fuss ? (fuss - v.y) * .53 : 40; P.push(v.x, .2 + t * .848, v.y + t * .53); U.push(v.x / KW, 1 - v.y / KH); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(THREE.ShapeUtils.triangulateShape(V, []).flat()); const m = new THREE.Mesh(g, mat); land.add(m); return m;
}
// Höhe der Gelees auf einer Brücke an der Wegstelle s, sonst 0
export const hoch = (M, s) => { if (M.bruecke) for (const [a, w] of M.bruecke) { const d = Math.abs(s - a); if (d < w) return Math.max(.01, 8 * (1 - (d / 55) ** 2)); } return 0; };
// Zuckerwatte-Baum: geringelter Stamm, Wolke aus Kugeln
function watte({ st, k, R, add }, x, y, s, C) {
  for (let i = 0; i < 7; i++) k.cyl(0, i % 2 ? '#fff6ee' : '#ff8fb4', [x + sin(i * .5) * 1.5 * s, (3 + i * 6) * s, y], 6.4 * s, 6 * s, 6.2 * s, { seg: 12 });
  const T = new Kit(1); for (const [a, h, b, r] of [[0, 0, 0, 25], [-20, -5, 5, 17], [20, -4, 4, 18], [-11, 13, 0, 17], [12, 14, -1, 16], [0, -5, 13, 17], [2, 23, -4, 13], [-25, 6, -3, 12], [26, 7, -3, 12]]) T.ball(0, C[(a * 3 + h + r) % 3 | 0] || C[0], [a, h, b], [r, r * .88, r * .9], { col2: C[1], gloss: .12 }); st.sway.push([add(T, x, y, s, 54 * s), R() * 6, .025]);
}
const lutscher = (k, x, y, h, r, a, b) => { k.cyl(0, '#fffaf2', [x, h / 2, y], 2.2, 2.2, h, { seg: 8 }); k.cyl(0, a, [x, h + r * .7, y], r, r, 7, { rot: [pi / 2 - .5, 0, 0], seg: 26, gloss: .8 }); const L = []; for (let i = 0; i < 26; i++) { const u = i / 25, w = u * 4.2 * pi, q = r * (.94 - u * .86), X = cos(w) * q, Y = sin(w) * q; L.push([x + X, h + r * .7 + Y * cos(.5) + 1.9, y - Y * sin(.5) + 3.4]); } k.tube(0, b, L, r * .1, { seg: 48, ring: 5, gloss: .8 }); };
// Zuckerstangen-Bogen am Eingang
const busch = (k, x, h, y, r, C, n = 26, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2.4, u = (i + .5) / n, H = 1 - (o.kugel ? 2 : 1.15) * u, q = Math.sqrt(Math.max(0, 1 - H * H)), m = [cos(a) * q, H * .85, sin(a) * q]; k.leaf(0, C[Math.max(0, Math.min(C.length - 1, Math.round((H * .62 + .3 + (i * 7 % 5) * .06) * (C.length - 1))))], [x + m[0] * r * .4, h + m[1] * r * .42, y + m[2] * r * .34], [m[0], m[1] + .12, m[2]], r * (.72 + (i * 7 % 5) * .07), r * .3, { up: [0, 1, 0], bend: .38, seg: 5, ring: 6, rib: C.rippe, ...o }); } };   // dichter Busch aus breiten Blättern
// Laubbogen am Eingang: dahinter ist es dunkel, die Gelees kommen unter den Blättern hervor
function laubtor(S, O) {
  const { k, L, st } = S, d = O(64, 0); k.ball(0, L.tief, [d[0], 2, d[1]], [44, 26, 40]); const G = [[70, -34, 22, 34], [74, 34, 22, 34], [66, 0, 44, 36], [40, -40, 30, 32], [40, 40, 30, 32], [36, 0, 56, 34], [16, -54, 8, 30], [14, 56, 8, 30], [8, -40, 40, 26], [8, 40, 40, 26], [4, -18, 58, 26], [4, 18, 58, 26]]; for (const [u, v, h, r] of G) { const p = O(u, v); busch(k, p[0], h, p[1], r, L.laub === HERBST ? [GOLD, KUPFER, ROT][(v * v + h | 0) % 3] : L.laub, 15, { kugel: 1 }); } for (const [v, h] of [[-46, 30], [50, 26], [4, 74]]) { const q = O(-14, v); S.flower(q[0], q[1], h, 11, L.blume || '#ff3b57'); }
}
function zuckertor({ k }, O) {
  for (const v of [-1, 1]) { const L = []; for (let i = 0; i < 15; i++) { const u = i / 14, w = u * pi * .5; L.push(u < .62 ? [v * 44, u / .62 * 46] : [v * (44 - (1 - cos((u - .62) / .38 * pi * .5)) * 44), 46 + sin((u - .62) / .38 * pi * .5) * 26]); } for (let i = 0; i < 14; i++) { const [a, h] = L[i], [b, j] = L[i + 1], p = O(4 + a * .6, a), q = O(4 + b * .6, b); k.tube(0, i % 2 ? '#ff4f7e' : '#fffaf2', [[p[0], h, p[1]], [q[0], j, q[1]]], 6.6, { seg: 2, ring: 10, gloss: .7 }); } }
  const m = O(4, 0); k.ball(0, '#ff2f52', [m[0], 82, m[1]], 11, { gloss: .9 }); k.tube(0, '#5a8f2a', [[m[0], 91, m[1]], [m[0] + 4, 99, m[1] - 2], [m[0] + 11, 104, m[1] - 3]], 1.5, { seg: 5, ring: 5 });
}
export const TOR3 = { zucker: zuckertor, laub: laubtor };
export const BAU3 = {
  schnecke(S) {
    const { k, M } = S;
    rahmen(S, GRUEN); for (const [x, y, h, r, c] of [[-8, 520, 26, 20, '#ff3b57'], [26, 560, 24, 22, '#fff'], [70, 576, 20, 17, '#ff3b57'], [1014, 520, 26, 18, '#fff'], [1020, 70, 30, 16, '#ff3b57'], [330, -14, 22, 12, '#fff'], [860, -10, 24, 13, '#ffb52a'], [470, 582, 18, 14, '#ffb52a']]) S.flower(x, y, h, r, c);
    S.pilz(S, -22, 118, 26, 34, '#e8402f'); S.pilz(S, 10, 142, 13, 18, '#e8402f', '#fff6ea', 5); S.pilz(S, 1026, 420, 24, 32, '#e8402f'); for (const q of [[972, 12, 1], [-14, 40, .9], [1010, 330, .8]]) S.farn(...q);
  },
  zucker(S) {
    const { k, R } = S;
    for (const [x, y, s, c] of [[-46, 176, 1.1, 'lachs'], [-62, 400, 1.2, 'rosa'], [-40, 60, 1.1, 'minze'], [1050, 170, 1.1, 'rosa'], [1062, 396, 1.15, 'minze'], [1044, 40, .9, 'lachs'], [-30, 560, 1.1, 'rosa'], [1032, 566, 1, 'minze']]) watte(S, x, y, s, ZW[c]);
    for (const [x, y, h, r, a, b] of [[-28, 96, 48, 17, '#ff5a8f', '#fff'], [-24, 500, 44, 16, '#5ad0ff', '#fff'], [1026, 98, 46, 17, '#ffc83a', '#ff5a8f'], [1030, 480, 48, 17, '#9a7cff', '#fff'], [330, -12, 34, 13, '#7de0b8', '#fff'], [676, -14, 36, 14, '#ff8a4a', '#fff'], [250, 588, 34, 14, '#ffc83a', '#ff5a8f'], [742, 590, 36, 14, '#5ad0ff', '#fff']]) lutscher(k, x, y, h, r, a, b);
    for (let i = 0; i < 26; i++) { const x = (i * 137) % 1040 - 20, y = i % 2 ? -14 - R() * 22 : 572 + R() * 22; k.ball(0, ['#ff5a8f', '#5ad0ff', '#ffd23a', '#7de0b8', '#9a7cff'][i % 5], [x, 5, y], [8 + R() * 5, 8, 8 + R() * 3], { gloss: .8 }); }
  },
  brezel(S) {
    const { st, k, R, M } = S; rahmen(S, HERBST);
    for (const [x, y, s, b] of [[-34, 96, 1.2, 0], [-40, 330, 1.05, 1], [1040, 100, 1.15, 1], [1046, 330, 1.2, 0], [70, -8, .9, 1], [900, -10, .95, 0]]) herbstbaum(S, x, y, s, b);
    S.pilz(S, 1016, 224, 22, 30, '#e8402f'); S.pilz(S, 1040, 250, 13, 18, '#e8402f', '#fff6ea', 5); S.pilz(S, -20, 214, 20, 28, '#e8402f'); for (const [x, y, r, h] of [[-26, 176, 30, 34], [1030, 446, 30, 30], [420, -22, 26, 24], [452, -16, 14, 14], [560, -26, 32, 30], [-22, 470, 26, 26]]) { S.fels(x, y, r, h, ['#8d8674', '#b7b09a']); k.ball(0, '#8fa02a', [x - r * .15, h * .62, y - 2], [r * .7, h * .38, r * .5], { col2: '#b4c23c' }); }
    // Laub liegt auf der Wiese und unter den Bäumen
    for (let i = 0, n = 0; n < 60 && i < 900; i++) { const x = R() * 1040 - 20, y = R() * 600 - 20, d = Math.min(x, 1000 - x, y, 560 - y); if (S.P.dist(x, y) < 38 || (d > 90 && R() < .8)) continue; n++; const a = R() * 6; k.leaf(0, HERBST[n % 4], [x, 1.4, y], [cos(a), .12, sin(a)], 11 + R() * 6, 4.4, { up: [0, 1, 0], bend: .15, rib: '#ffe08a' }); }
  },
};
// Diese drei Zeichnungen sind bis an den Rand bewachsen: hier kommen nur kleine bewegte Dinge dazu
Object.assign(BAU3, {
  weiche() {},
  piraten({ st, R, add }) {   // Bojen schaukeln im Wasser
    for (const [x, y, c, s] of [[352, 548, '#ff4a3a', 1.35], [664, 6, '#ff4a3a', 1.25], [590, 556, '#ffb52a', 1.35], [270, 14, '#ffb52a', 1.1]]) { const T = new Kit(1); T.ball(0, c, [0, 5, 0], [12, 8, 11], { gloss: .7 }); T.cyl(0, '#fff6ea', [0, 13, 0], 7, 9.5, 7, { seg: 18 }); T.cyl(0, c, [0, 21, 0], 3.6, 6.6, 10, { seg: 16 }); T.ball(0, '#fff3a8', [0, 29, 0], 4.4, { gloss: .9 }); T.ring(0, '#ffffff', [0, 1.5, 0], 14, .9, { rot: [pi / 2, 0, 0] }); st.sway.push([add(T, x, y, s), R() * 6, .13]); }
  },
  maulwurf() {},
});
// Büsche rund um die Karte, einzeln leicht bewegt
function rahmen(S, C) { const { st, M, R } = S; for (const [x, y, r] of S.RAND) { if (S.nahTor(M, x, y) || Math.abs(y - 280) > 330) continue; const T = new Kit(1); T.ball(0, C === HERBST ? '#5c5a0c' : C === NACHT ? '#0e3a2a' : '#2f7a14', [0, .8, 4], [r * .78, 1, r * .5], { lo: 1 }); busch(T, 0, 0, 0, r * .8, C === HERBST ? [GOLD, KUPFER, ROT][R() * 3 | 0] : C, 20); st.sway.push([S.add(T, x, y), R() * 6, .03]); } }
function herbstbaum({ st, R, add, k }, x, y, s, gelb) {
  k.tube(0, '#6b4226', [[x, 0, y], [x + 3 * s, 30 * s, y - 2], [x, 62 * s, y - 4]], [11 * s, 6 * s], { seg: 8, ring: 9 }); for (const o of [-1, 1]) k.tube(0, '#6b4226', [[x + 1, 34 * s, y - 2], [x + o * 16 * s, 52 * s, y], [x + o * 24 * s, 66 * s, y]], [5 * s, 2.5 * s], { seg: 6, ring: 7 });
  const T = new Kit(1), C = gelb ? GOLD : ROT; for (let i = 0; i < 46; i++) { const a = i * 2.4, u = (i + .5) / 46, h = 1 - 2 * u, q = Math.sqrt(1 - h * h), n = [cos(a) * q, h * .8, sin(a) * q]; T.leaf(0, C[Math.max(0, Math.min(2, Math.round(h * 1.1 + 1 + (i % 3 - 1) * .3)))], [n[0] * 17, n[1] * 14, n[2] * 14], [n[0], n[1] + .15, n[2]], 27 + R() * 9, 12, { up: [0, 1, 0], bend: .35, seg: 5, ring: 6, rib: C.rippe }); } st.sway.push([add(T, x, y - 4, s, 76 * s), R() * 6, .03]);
}
