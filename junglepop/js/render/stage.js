// Bühne: Kamera, gemalter Boden, Dschungelrand. Kartenpunkte (x, y) liegen in der Welt bei (x, 0, y).
import * as THREE from 'three';
import { MAP, PATH } from '../data/map.js';
import { Kit, figureMaterial } from './kit.js';
import { lights } from './monkeys.js';
export const TILT = 58 * Math.PI / 180, ST = Math.sin(TILT), CT = Math.cos(TILT);
const pi = Math.PI, X0 = -430, Y0 = -330, GW = 1860, GH = 1230;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

export class Stage {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false }); r.outputColorSpace = THREE.SRGBColorSpace; this.pr = Math.min(1.5, devicePixelRatio || 1);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#2c7f35'); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000); lights(this.scene); this.mat = figureMaterial(); this.t = 0; this.gk = 0; this.sway = []; this.deco = true;
    this.ground(); this.jungle();
  }
  // ins = belegte Ränder in px: die Karte passt immer vollständig in den freien Bereich
  fit(W, H, ins) {
    this.W = W; this.H = H; const aw = W - ins.l - ins.r, ah = H - ins.t - ins.b, z = this.z = Math.min(aw / (MAP.w + 6), ah / (MAP.h * ST + 4)), c = this.cam; this.cx = MAP.w / 2 - (ins.l + aw / 2 - W / 2) / z; this.cy = MAP.h / 2 - (ins.t + ah / 2 - H / 2) / z / ST;
    this.r.setPixelRatio(this.pr); this.r.setSize(W, H, false); c.left = -W / 2 / z; c.right = W / 2 / z; c.top = H / 2 / z; c.bottom = -H / 2 / z; c.position.set(this.cx, ST * 1800, this.cy + CT * 1800); c.lookAt(this.cx, 0, this.cy); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  toMap(px, py) { return [this.cx + (px - this.W / 2) / this.z, this.cy + (py - this.H / 2) / this.z / ST]; }
  toPx(x, y, h = 0) { return [this.W / 2 + (x - this.cx) * this.z, this.H / 2 + ((y - this.cy) * ST - h * CT) * this.z]; }

  ground() {
    const K = 1.12, c = document.createElement('canvas'), g = c.getContext('2d'), R = rng(77); c.width = GW * K; c.height = GH * K; g.scale(K, K); g.translate(-X0, -Y0);
    const lg = g.createRadialGradient(300, 120, 60, 500, 280, 900); lg.addColorStop(0, '#b6ea62'); lg.addColorStop(.45, '#94d94c'); lg.addColorStop(.8, '#74c43f'); lg.addColorStop(1, '#4fa336'); g.fillStyle = lg; g.fillRect(X0, Y0, GW, GH);
    const blob = (x, y, r, col, a, q = .6) => { g.save(); g.translate(x, y); g.scale(1, q); const f = g.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, col + a + ')'); f.addColorStop(1, col + '0)'); g.fillStyle = f; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
    for (let i = 0; i < 230; i++) blob(X0 + R() * GW, Y0 + R() * GH, 40 + R() * 120, R() < .5 ? 'rgba(214,248,120,' : 'rgba(58,150,48,', .1 + R() * .14);
    const tuft = (x, y, s, col) => { g.strokeStyle = col; g.lineCap = 'round'; for (let k = -1; k < 2; k++) { g.lineWidth = s * .26; g.beginPath(); g.moveTo(x + k * s * .22, y); g.quadraticCurveTo(x + k * s * .4, y - s * .6, x + k * s * .75, y - s * (1 - Math.abs(k) * .25)); g.stroke(); } };
    const G1 = ['rgba(70,160,46,.55)', 'rgba(200,245,110,.6)', 'rgba(88,178,52,.6)', 'rgba(170,228,84,.6)'];
    for (let i = 0; i < 1500; i++) { const x = R() * 1120 - 60, y = R() * 680 - 60; if (PATH.dist(x, y) < 40) continue; tuft(x, y, 5 + R() * 5, G1[R() * 4 | 0]); }
    // Weg
    const pts = [[-440, 145], ...PATH.pts, [1440, 363]], line = (w, col, dx = 0, dy = 0) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)); g.stroke(); };
    for (let i = 0; i < 5; i++) line(86 - i * 4, 'rgba(38,104,30,.09)', 1, 3); const sand = () => { line(70, '#8f6232', 0, 1); line(67, '#b8803f', 0, 1); line(62, '#dba862', 0, 2); line(57, '#edc27c', 0, 2.5); line(44, 'rgba(249,219,158,.75)', 0, 2); line(24, 'rgba(255,233,184,.5)', 0, 1); }; sand();
    const q = {}, q2 = {}, along = (n, f) => { for (let i = 0; i < n; i++) { const s = R() * (PATH.len + 560) - 280, e = Math.max(0, Math.min(PATH.len, s)); PATH.at(e, q); PATH.at(Math.min(PATH.len, e + 3), q2); let dx = q2.x - q.x, dy = q2.y - q.y; if (!dx && !dy) dx = 1; const l = Math.hypot(dx, dy); f(q.x + (s - e), q.y, -dy / l, dx / l, dx / l, dy / l); } };
    along(520, (x, y, nx, ny) => { const o = (R() - .5) * 52; g.fillStyle = R() < .5 ? 'rgba(176,120,58,.28)' : 'rgba(255,240,205,.5)'; g.beginPath(); g.ellipse(x + nx * o, y + ny * o, 1 + R() * 2.4, .8 + R() * 1.4, 0, 0, 7); g.fill(); });
    along(46, (x, y, nx, ny) => { const o = (R() < .5 ? -1 : 1) * (22 + R() * 9), r = 2.5 + R() * 4; const X = x + nx * o, Y = y + ny * o; g.fillStyle = 'rgba(110,70,30,.35)'; g.beginPath(); g.ellipse(X + 1.5, Y + 2, r * 1.1, r * .8, 0, 0, 7); g.fill(); g.fillStyle = '#c9b48e'; g.beginPath(); g.ellipse(X, Y, r, r * .72, 0, 0, 7); g.fill(); g.fillStyle = '#efe3c6'; g.beginPath(); g.ellipse(X - r * .25, Y - r * .22, r * .5, r * .3, 0, 0, 7); g.fill(); });
    for (let s = -400; s < PATH.len + 400; s += 4.2) for (const o of [-1, 1]) { const e = Math.max(0, Math.min(PATH.len, s)); PATH.at(e, q); PATH.at(Math.min(PATH.len, e + 3), q2); let dx = q2.x - q.x, dy = q2.y - q.y; if (!dx && !dy) dx = 1; const l = Math.hypot(dx, dy), k = o * (33.5 + R() * 4), X = q.x + (s - e) - dy / l * k, Y = q.y + dx / l * k; tuft(X, Y + 3, 5 + R() * 5, ['#6cbc3c', '#86d048', '#a6e25a', '#5aa835'][R() * 4 | 0]); }
    // kleine Blumen auf der Wiese
    for (let i = 0; i < 90; i++) { const x = 20 + R() * 960, y = 20 + R() * 520; if (PATH.dist(x, y) < 46) continue; const col = ['#ffffff', '#ffe04a', '#ff9fc4', '#ffffff'][R() * 4 | 0], r = 1.5 + R() * 1.1; g.fillStyle = 'rgba(50,120,36,.35)'; g.beginPath(); g.ellipse(x, y + 2.4, r * 2.2, r * 1.1, 0, 0, 7); g.fill(); g.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * 2 * pi; g.beginPath(); g.arc(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r, r, 0, 7); g.fill(); } g.fillStyle = col === '#ffe04a' ? '#f08a1a' : '#ffc928'; g.beginPath(); g.arc(x, y, r * .8, 0, 7); g.fill(); }
    // Dschungelrand: viele gemalte Blätter von dunkel nach hell
    const inside = (x, y, m) => x > m && x < 1000 - m && y > m && y < 560 - m, road = (x, y) => (x < 60 && Math.abs(y - 145) < 44) || (x > 940 && Math.abs(y - 363) < 44);
    const leaf = (x, y, a, l, w, c1, c2) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c1; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .3, -w, l * .75, -w * .8, l, 0); g.bezierCurveTo(l * .75, w * .8, l * .3, w, 0, 0); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .3, -w, l * .75, -w * .8, l, 0); g.quadraticCurveTo(l * .5, -w * .1, 0, 0); g.fill(); g.strokeStyle = 'rgba(214,250,130,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(l * .92, 0); g.stroke(); g.restore(); };
    const ring = (n, m, L, pal) => { for (let i = 0; i < n; i++) { const x = X0 + R() * GW, y = Y0 + R() * GH; if (inside(x, y, m)) continue; const l = L * (.7 + R() * .6), cxx = Math.max(60, Math.min(940, x)), cyy = Math.max(60, Math.min(500, y)), base = Math.atan2(cyy - y, cxx - x) + (R() - .5) * 2.6, ex = x + Math.cos(base) * l, ey = y + Math.sin(base) * l; if (road(x, y) || road(ex, ey) || inside(ex, ey, 16)) continue; const p = pal[R() * pal.length | 0]; leaf(x, y, base, l, l * (.2 + R() * .1), p[0], p[1]); } };
    g.save(); g.beginPath(); g.rect(X0, Y0, GW, GH); g.fillStyle = 'rgba(24,92,36,.2)'; for (const m of [-6, 0, 6, 12]) { g.beginPath(); g.rect(X0, Y0, GW, GH); g.roundRect ? g.roundRect(m, m, 1000 - 2 * m, 560 - 2 * m, 30) : g.rect(m, m, 1000 - 2 * m, 560 - 2 * m); g.fill('evenodd'); } g.restore();
    g.save(); g.beginPath(); g.rect(X0, Y0, -X0 + 13, GH); g.rect(987, Y0, 500, GH); g.clip(); sand(); g.restore();
    ring(2600, -4, 54, [['#1f7a34', '#2a8a3a'], ['#25813a', '#349a40']]); ring(2000, 0, 46, [['#2f9438', '#43ab40'], ['#3aa03a', '#55bb42']]); ring(1100, 3, 38, [['#4bb23c', '#6acb48'], ['#5cc040', '#86dd52'], ['#3da343', '#5cc14c']]);
    // Kante: Blätter ragen vom Rand in die Wiese
    for (const [P1, step] of [[[['#2a8a3a', '#349a40'], ['#25813a', '#3aa03a']], 6], [[['#43ab40', '#62c348'], ['#4fb53f', '#7ad44e'], ['#38a03c', '#56bd46']], 8]]) for (let d = 0; d < 3120; d += step * (.6 + R() * .8)) { let x, y, a; if (d < 1000) { x = d; y = -9; a = pi / 2; } else if (d < 1560) { x = 1009; y = d - 1000; a = pi; } else if (d < 2560) { x = d - 1560; y = 569; a = -pi / 2; } else { x = -9; y = d - 2560; a = 0; } if (road(x, y)) continue; const p = P1[R() * P1.length | 0], l = 24 + R() * 15; leaf(x, y, a + (R() - .5) * 1.7, l, l * .27, p[0], p[1]); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(GW, GH), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.rotation.x = -pi / 2; m.position.set(X0 + GW / 2, 0, Y0 + GH / 2); this.scene.add(m); this.groundCanvas = c;
  }

  jungle() {
    const R = rng(5), k = new Kit(1), GR = ['#2f9a38', '#43b03c', '#62c742', '#8bdc4e'];
    const add = (K, x, y, s = 1, h = 0) => { const m = new THREE.Mesh(K.build(false), this.mat); m.position.set(x, h, y); m.scale.setScalar(s); this.scene.add(m); return m; };
    const bush = (x, y, r) => { for (let i = 0; i < 9; i++) { const a = i / 9 * pi * 2 + R(), e = .5 + R() * .9; k.leaf(0, GR[(R() * 4) | 0], [x, 2, y], [Math.cos(a), e, Math.sin(a) + .25], r * (.8 + R() * .4), r * .24, { up: [0, 1, 0], bend: .45 }); } };
    const flower = (x, y, h, r, col, c2 = '#ffd23a') => { const c = [x, h, y]; for (let i = 0; i < 5; i++) { const a = i / 5 * pi * 2 + .3; k.ball(0, col, [x + Math.cos(a) * r * .62, h + Math.sin(a) * r * .5 + r * .1, y + r * .2 - Math.sin(a) * r * .35], [r * .52, r * .5, r * .16], { rot: [-.7, 0, a], gloss: .3, lo: 1 }); } k.ball(0, c2, [x, h + r * .25, y + r * .4], r * .24, { lo: 1 }); k.tube(0, c2, [c, [x, h + r * .5, y + r * .9]], r * .07, { seg: 3 }); };
    // Randbüsche
    for (const [x, y, r] of [[-26, 40, 54], [-30, 250, 50], [-34, 330, 58], [-26, 420, 54], [40, 582, 50], [170, 590, 46], [290, 586, 54], [420, 592, 48], [560, 588, 52], [690, 592, 46], [830, 588, 54], [1030, 40, 60], [1034, 130, 54], [1030, 230, 56], [1040, 480, 56], [120, -22, 48], [250, -26, 50], [380, -24, 48], [500, -28, 46], [800, -24, 54], [900, -20, 56]]) bush(x, y, r);
    // rote Blüten unten links, Farne oben rechts
    for (const [x, y, h, r] of [[-8, 520, 26, 22], [26, 556, 24, 26], [70, 572, 20, 20], [-20, 470, 24, 17], [1014, 520, 26, 18], [1020, 70, 30, 16]]) flower(x, y, h, r, '#ff3b57'); for (const [x, y, h, r, c] of [[200, 578, 18, 13, '#ff9fd0'], [470, 580, 18, 14, '#ffb52a'], [740, 580, 18, 13, '#ff9fd0'], [330, -14, 22, 12, '#ffb52a'], [860, -10, 24, 13, '#ff9fd0']]) flower(x, y, h, r, c);
    // Blätterdach über dem Eingang links
    k.ball(0, '#145026', [-46, 2, 145], [60, 40, 46]); for (let i = 0; i < 46; i++) { const a = R() * pi, u = R(), y = 145 + Math.cos(a) * 58, h = 22 + Math.sin(a) * 40, x = -66 + u * 62; k.leaf(0, GR[(u * 3.4 + R() * .6) | 0], [x, h, y], [.75 + R() * .3, .1 - R() * .55, Math.cos(a) * .5 + (R() - .5) * .5], 34 + R() * 16, 9 + R() * 3, { up: [.3, 1, 0], bend: .4 }); } for (const [y, h] of [[96, 24], [200, 22], [145, 62]]) flower(2, y, h, 12, '#ff3b57');
    // Felsen für den Wasserfall oben
    for (const [x, y, r, h] of [[598, -20, 34, 52], [704, -22, 38, 60], [650, -46, 60, 74], [574, -6, 18, 20], [728, -4, 20, 22], [626, -2, 9, 7], [682, 0, 10, 8]]) { k.ball(0, '#8d9a92', [x, h * .3, y], [r, h * .75, r * .7], { col2: '#c3cdbd' }); } for (const x of [586, 612, 694, 716]) for (let i = 0; i < 4; i++) k.leaf(0, GR[1 + (R() * 3 | 0)], [x, 44, -14], [(R() - .5) * 1.6, .5, .8], 26, 7, { up: [0, 1, 0], bend: .6 });
    this.stat = add(k, 0, 0);
    // Wasser
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(58, 62, 1, 1), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform float t; void main(){ float x = u.x * 9.; float s = sin(x * 2.1 + sin(u.y * 5. + t * 3.) * .5) * .5 + .5; float f = fract(u.y * 1.6 + t * .9 + sin(floor(x) * 12.9) * .5); vec3 c = mix(vec3(.36,.78,.96), vec3(.78,.96,1.), s * .55 + step(.72, f) * .3); float g = 1. - smoothstep(.0, .1, abs(u.x - fract(t / 7.) * 7. + .2)); c += g * .25; c = mix(vec3(.95,1.,1.), c, smoothstep(.0, .2, u.y)); gl_FragColor = vec4(c, 1.); }' })); this.water.position.set(650, 34, -4); this.water.rotation.x = -.35; this.scene.add(this.water);
    // Palmen: Stamm starr, Krone wiegt sich
    for (const [x, y, s, bx] of [[48, 40, 1, 14], [952, 512, 1, -14]]) { const T = new Kit(1); T.tube(0, '#a87442', [[0, 0, 0], [bx * .4, 40, -6], [bx, 84, -14]], [10, 7], { seg: 12, ring: 8 }); for (let i = 1; i < 9; i++) { const u = i / 9; T.ring(0, '#7d5230', [bx * u * u * .6 + bx * .4 * u, 84 * u, -14 * u], 9.6 - u * 3, 1.3, { rot: [pi / 2, 0, 0] }); } add(T, x, y, s);
      const C = new Kit(1); for (let i = 0; i < 9; i++) { const a = i / 9 * pi * 2 + .2; C.leaf(0, GR[i % 4], [0, 0, 0], [Math.cos(a), .5, Math.sin(a)], 62, 11, { up: [0, 1, 0], bend: .62 }); } for (const a of [.6, 2.2, 1.4]) C.ball(0, '#7a4a26', [Math.cos(a) * 8, -5, Math.sin(a) * 8], 6, { lo: 1 }); const c = add(C, x + bx * s, y - 14 * s, s, 84 * s); this.sway.push([c, x, .05]); }
    for (const [x, y, s] of [[972, 18, 1], [936, -6, .85], [1004, 60, .9], [14, 470, .8]]) { const C = new Kit(1); for (let i = 0; i < 8; i++) { const a = i / 8 * pi * 2; C.leaf(0, GR[1 + i % 3], [0, 0, 0], [Math.cos(a), .9, Math.sin(a) + .2], 44, 6, { up: [0, 1, 0], bend: .7 }); } this.sway.push([add(C, x, y, s), x + 3, .05]); }
    // offenes Holztor am Ausgang
    const G = new Kit(1), W1 = '#b9773b', W2 = '#96592a'; for (const y of [-40, 40]) { G.cyl(0, W2, [0, 27, y], 6.5, 5.5, 54, { seg: 10 }); G.ball(0, '#d99a55', [0, 55, y], [7.5, 4.5, 7.5], { lo: 1 }); for (const h of [12, 42]) G.ring(0, '#6b3f1d', [0, h, y], 6.6, 1.3, { rot: [pi / 2, 0, 0] }); const s = Math.sign(y); for (let i = 0; i < 5; i++) { const x = 9 + i * 9; G.tube(0, i % 2 ? W1 : '#c98848', [[x, 1, y + s * i * 1.5], [x, 38 + Math.sin(i * 2) * 2.5, y + s * i * 1.5]], 4.4, { seg: 2, ring: 6, flat: .5, up: [0, 0, 1] }); } for (const h of [11, 29]) G.tube(0, W2, [[4, h, y - s * 2.4], [48, h, y + s * 5]], 2.4, { seg: 2, ring: 6 }); } const g = this.gate = add(G, 984, 363);
    const B = new Kit(1); B.tube(0, '#ffd23a', [[0, 0, 0], [26, 0, 0]], 3, { seg: 2, gloss: .8 }); B.ball(0, '#ffe88a', [26, 0, 0], 5, { gloss: .8 }); this.bolt = add(B, 988, 408, 1, 22);
    // Schmetterling
    const bf = this.fly = new THREE.Group(); for (const s of [-1, 1]) { const w = new Kit(1); w.ball(0, '#ff8fd0', [s * 5, 0, -2], [5, .5, 5]); w.ball(0, '#ffd23a', [s * 4, 0, 4], [3.6, .5, 3.6]); const m = new THREE.Mesh(w.build(false), this.mat); m.side = s; bf.add(m); } bf.visible = false; this.scene.add(bf);
  }
  leak() { this.gk = .3; }
  update(dt) {
    const t = this.t += dt; if (this.gk > 0) { this.gk -= dt; const e = Math.sin(this.gk * 70) * 3 * Math.max(0, this.gk / .3); this.bolt.position.z = 408 + e; this.bolt.rotation.z = e * .05; this.gate.position.z = 363 + e * .5; }
    if (!this.deco) { this.fly.visible = false; return; } for (const [m, p, a] of this.sway) { m.rotation.z = Math.sin(t * 1.309 + p) * a; m.rotation.x = Math.cos(t * 1.1 + p) * a * .6; } this.water.material.uniforms.t.value = t;
    const f = t % 16, b = this.fly; b.visible = f < 2.6; if (b.visible) { const u = f / 2.6, n = Math.floor(t / 16) % 2; b.position.set(n ? 930 - u * 130 : 60 + u * 140, 46 + Math.sin(u * 14) * 8, n ? 512 + Math.sin(u * 5) * 14 : 40 + Math.sin(u * 5) * 16); b.rotation.set(-.6, n ? 1.4 : -1.4, 0); for (const m of b.children) m.rotation.z = m.side * (.2 + Math.sin(t * 24) * .8); }
  }
  render() { if (!this.skip) this.r.render(this.scene, this.cam); }
}
