// Landschaft: Boden aus den Zeichnungen (landschaft3.js) und was darauf steht: Tore, Büsche am Rand, Hindernisse, Nebel.
import * as THREE from 'three';
import { Kit } from './kit.js';
import { wegeVon } from '../data/map.js';
import { LOOK3, BAU3, TOR3, bildBoden, drin, hindernis } from './landschaft3.js';
const pi = Math.PI, GR = ['#2f9a38', '#43b03c', '#62c742', '#8bdc4e'], rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const RAND = [[-26, 40, 54], [-30, 250, 50], [-34, 330, 58], [-26, 420, 54], [40, 582, 50], [170, 590, 46], [290, 586, 54], [420, 592, 48], [560, 588, 52], [690, 592, 46], [830, 588, 54], [1030, 40, 60], [1034, 130, 54], [1030, 230, 56], [1040, 480, 56], [120, -22, 48], [250, -26, 50], [380, -24, 48], [500, -28, 46], [800, -24, 54], [900, -20, 56]];
const nahTor = (M, x, y) => [M.pts, M.pts2].some(T => T && (Math.hypot(x - T.at(-1)[0], y - T.at(-1)[1]) < 78 || Math.hypot(x - T[0][0], y - T[0][1]) < 70));

export function boden(st, M) {
  st.haus = st.hebel = st.lichter = st.dreh = st.rad = st.band = st.luft = st.kessel = null;   // Bewegtes der vorigen Karte
  bildBoden(st, M);
}

// Schwaden aus weichem Rauschen in einer Ellipse. rauch = steigt auf, statt zu wabern
function dunst(st, x, y, h, a, b, { col = [.9, .97, .95], kraft = .84, rauch = 0, neig = 0 } = {}) {
  const U = { t: st.wt, a: { value: 1 }, c: { value: new THREE.Vector3(...col) } }, m = new THREE.Mesh(new THREE.PlaneGeometry(a * 2, b * 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 u, w; void main(){ u = uv * 2. - 1.; w = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 u, w; uniform float t, a; uniform vec3 c;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.71, 31.17))) * 4375.85); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1.)), f.x), f.y); }
void main(){ vec2 p = w * ${rauch ? '.045' : '.034'} + vec2(${x.toFixed(1)}, 3.); ${rauch ? 'p.y -= t * .55; p.x += sin(t * .4 + u.y * 2.) * .25;' : 'p += vec2(t * .09, sin(t * .13) * .3);'}
 float f = n(p) * .6 + n(p * 2.1 - vec2(t * .13, ${rauch ? 't * .4' : '0.'})) * .28 + n(p * 4.3 + t * .1) * .12; ${rauch ? 'float q = u.y * .5 + .5, r = 1. - smoothstep(.25 + q * .35, .5 + q * .5, abs(u.x + sin(q * 4. - t * .7) * .16 * q)); r *= smoothstep(0., .12, q) * (1. - smoothstep(.45, 1., q));' : 'float l = length(u) + (n(p * 1.7 + 9.) - .5) * .3, r = 1. - smoothstep(.55, 1., l);'}
 float s = r * (${rauch ? 'smoothstep(.3, .75, f)' : '.8 + .2 * smoothstep(.28, .68, f)'}); gl_FragColor = vec4(mix(c * .84, c, smoothstep(.3, .7, f)), s * a * ${kraft.toFixed(2)}); }` }));
  m.rotation.x = -pi / 2 + neig; m.position.set(x, h, y); m.renderOrder = 7; st.land.add(m); return m;
}

export function kulisse(st, M) {
  const R = rng(5), k = new Kit(1), P = M.path, T = M.pts, L = LOOK3[M.id], S = { st, k, R, P, M, RAND, nahTor, pilz, L };
  S.add = (K, x, y, s = 1, h = 0, ry = 0) => { const m = new THREE.Mesh(K.build(false), st.mat); m.position.set(x, h, y); m.scale.setScalar(s); m.rotation.y = ry; st.land.add(m); return m; };
  S.flower = (x, y, h, r, col, c2 = '#ffd23a') => { const c = [x, h, y]; for (let i = 0; i < 5; i++) { const a = i / 5 * pi * 2 + .3; k.ball(0, col, [x + Math.cos(a) * r * .62, h + Math.sin(a) * r * .5 + r * .1, y + r * .2 - Math.sin(a) * r * .35], [r * .52, r * .5, r * .16], { rot: [-.7, 0, a], gloss: .3, lo: 1 }); } k.ball(0, c2, [x, h + r * .25, y + r * .4], r * .24, { lo: 1 }); k.tube(0, c2, [c, [x, h + r * .5, y + r * .9]], r * .07, { seg: 3 }); };
  S.fels = (x, y, r, h, C = ['#8d9a92', '#c3cdbd']) => k.ball(0, C[0], [x, h * .3, y], [r, h * .75, r * .7], { col2: C[1] });
  S.farn = (x, y, s, C0 = GR) => { const C = new Kit(1); for (let i = 0; i < 8; i++) { const a = i / 8 * pi * 2; C.leaf(0, C0[1 + i % 3], [0, 0, 0], [Math.cos(a), .9, Math.sin(a) + .2], 44, 6, { up: [0, 1, 0], bend: .7 }); } st.sway.push([S.add(C, x, y, s), x + 3, .05]); };
  // Blätterdach über jedem Eingang. u = nach außen, v = quer dazu
  const WG = wegeVon(M), je = i => WG.filter((T, k) => WG.findIndex(q => Math.hypot(q.at(i)[0] - T.at(i)[0], q.at(i)[1] - T.at(i)[1]) < 40) === k), rohr = p => (M.rohr || []).some(q => Math.abs(q[1] - p[1]) < 9 && p[0] < 1);   // je Eingang und Ausgang ein Tor, auch wenn Wege sich dort treffen
  for (const T of je(0)) { if (drin(T[0]) || rohr(T[0])) continue; const [ex, ey] = T[0], [bx, by] = T[1], l = Math.hypot(ex - bx, ey - by), ox = (ex - bx) / l, oy = (ey - by) / l, qx = Math.abs(oy), qy = Math.abs(ox), O = (u, v) => [ex + ox * u + qx * v, ey + oy * u + qy * v]; TOR3[L.tor](S, O); }
  BAU3[M.id](S); st.stat = S.add(k, 0, 0); for (const h of M.hind || []) st.hind.set(h.id, hindernis(st.land, h, M.id));
  for (const { id, e: [x, y, a, b] } of M.nebel || []) st.nebel.set(id, dunst(st, x, y + 14, 44, a * 1.16, b * 1.2));
  if (drin(T.at(-1))) { st.gate = st.haus; st.bolt = new THREE.Group(); return; }   // das Ziel liegt mitten auf der Karte: Bei einem Durchbruch wackelt das Haus
  // offenes Holztor am Ausgang, gedreht in Laufrichtung
  const tore = je(-1).filter(T => !rohr(T.at(-1))).map(T => { const [ax, ay] = T.at(-2), [zx, zy] = T.at(-1), l = Math.hypot(zx - ax, zy - ay), ux = (zx - ax) / l, uy = (zy - ay) / l, tor = new THREE.Group(); tor.position.set(zx - ux * 16, 0, zy - uy * 16); tor.rotation.y = -Math.atan2(uy, ux); st.land.add(tor); return tor; });
  const G = new Kit(1), [W1, W2, W3, W4] = L.zaun || ['#b9773b', '#96592a', '#6b3f1d', '#d99a55']; for (const y of [-40, 40]) { G.cyl(0, W2, [0, 27, y], 6.5, 5.5, 54, { seg: 10 }); G.ball(0, W4, [0, 55, y], [7.5, 4.5, 7.5], { lo: 1 }); for (const h of [12, 42]) G.ring(0, W3, [0, h, y], 6.6, 1.3, { rot: [pi / 2, 0, 0] }); const s = Math.sign(y); for (let i = 0; i < 5; i++) { const x = 9 + i * 9; G.tube(0, i % 2 ? W1 : '#c98848', [[x, 1, y + s * i * 1.5], [x, 38 + Math.sin(i * 2) * 2.5, y + s * i * 1.5]], 4.4, { seg: 2, ring: 6, flat: .5, up: [0, 0, 1] }); } for (const h of [11, 29]) G.tube(0, W2, [[4, h, y - s * 2.4], [48, h, y + s * 5]], 2.4, { seg: 2, ring: 6 }); }
  st.gate = new THREE.Mesh(G.build(false), st.mat); const B = new Kit(1); B.tube(0, '#ffd23a', [[0, 0, 0], [26, 0, 0]], 3, { seg: 2, gloss: .8 }); B.ball(0, '#ffe88a', [26, 0, 0], 5, { gloss: .8 }); st.bolt = new THREE.Mesh(B.build(false), st.mat); st.bolt.position.set(4, 22, 45); tore.forEach((t, i) => t.add(i ? new THREE.Mesh(st.gate.geometry, st.mat) : st.gate, i ? new THREE.Mesh(st.bolt.geometry, st.mat).translateX(4).translateY(22).translateZ(45) : st.bolt));
}
// Riesenpilz: Stiel, Kragen, Hut mit Punkten und hellen Lamellen
function pilz({ k }, x, y, r, h, hut, fleck = '#fff6ea', n = 7) {
  k.tube(0, '#fff0dc', [[x, 0, y], [x + r * .06, h * .5, y], [x, h, y]], [r * .4, r * .26], { seg: 6, ring: 12 }); k.ring(0, '#ffe0c4', [x, h * .66, y], r * .3, r * .06, { rot: [pi / 2, 0, 0] });
  k.ball(0, '#ffd9b8', [x, h, y], [r * .94, r * .13, r * .94]); const g = new THREE.SphereGeometry(1, 22, 9, 0, pi * 2, 0, pi / 2); k.geo(0, g, k.mat([x, h - r * .04, y], [0, 0, 0], [r, r * .72, r]), hut, { gloss: .5 });
  for (let i = 0; i < n; i++) { const a = i * 2.4 + .7, u = i ? .35 + (i % 3) * .2 : 0, H = Math.sqrt(1 - u * u); k.ball(0, fleck, [x + Math.cos(a) * u * r, h - r * .04 + H * r * .72, y + Math.sin(a) * u * r], [r * (.17 - u * .05), r * .05, r * (.17 - u * .05)], { lo: 1, rot: [Math.sin(a) * u * 1.1, 0, -Math.cos(a) * u * 1.1] }); }
}
