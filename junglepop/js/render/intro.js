// Vorspann: Zeichnung 04 als lebendiges Gemälde. Ein feines Netz über dem Bild verschiebt nur die Bildstellen (uv), dadurch atmen Affen, wabbeln Gelees und
// wiegen sich Blätter, ohne dass irgendwo ein Loch entsteht. Alles rechnet in Punkten des Gemäldes (1672 × 941, y nach unten), die Kamera ist ein Ausschnitt davon.
import * as THREE from 'three';
const BW = 1672, BH = 941, NX = 104, NY = 58, { min, max, sin, cos, PI, random, exp } = Math, klemm = (v, a = 0, b = 1) => min(b, max(a, v)), weich = u => (u = klemm(u)) * u * (3 - 2 * u), aus = u => 1 - (1 - klemm(u)) ** 3;
// Bewegte Teile: Mitte, Halbmesser, Drehpunkt, Art, Takt in s, Versatz, Tiefe (1 = ganz vorn)
const TEILE = [
  ['nuss', 385, 560, 250, 330, 360, 880, 'affe', 2.1, 0, .75], ['zwille', 740, 760, 200, 170, 760, 890, 'affe', 1.7, .4, .85], ['trommel', 112, 470, 125, 190, 110, 620, 'trommel', .5, 0, .5], ['boeller', 535, 390, 135, 150, 545, 520, 'affe', 1.9, .7, .4], ['eis', 725, 490, 135, 130, 705, 610, 'affe', 2.3, .2, .45],
  ['gruen', 1465, 705, 190, 180, 1470, 850, 'gel', 1.5, 0, .75], ['rot', 935, 575, 90, 85, 935, 628, 'gel', 1.15, .3, .5], ['blau', 1205, 530, 100, 90, 1205, 597, 'gel', 1.25, .1, .45], ['orange', 1340, 445, 95, 85, 1340, 502, 'gel', 1.1, .6, .35], ['gelb', 1453, 502, 105, 90, 1453, 567, 'gel', 1.2, .85, .4], ['lila', 1612, 460, 80, 85, 1612, 520, 'gel', 1.3, .45, .4], ['mini1', 1065, 485, 34, 32, 1065, 503, 'gel', .8, 0, .25], ['mini2', 1118, 479, 36, 34, 1118, 500, 'gel', .85, .5, .25], ['mini3', 1525, 437, 44, 42, 1525, 466, 'gel', .9, .2, .3],
  ['boss', 1440, 205, 270, 250, 1440, 400, 'boss', 3.4, 0, .15],
  ['palmeL', 400, 75, 150, 130, 215, 20, 'blatt', 4.6, 0, .9], ['blattL', 90, 270, 150, 120, 0, 200, 'blatt', 5.4, .3, .9], ['palmeR', 1400, 50, 190, 110, 1600, 5, 'blatt', 5, .6, .9], ['blattR', 1610, 260, 110, 150, 1672, 330, 'blatt', 4.3, .1, .7], ['bluete', 85, 830, 150, 130, 40, 941, 'blatt', 3.8, .5, 1.2], ['blueteR', 1580, 850, 160, 120, 1620, 941, 'blatt', 4.1, .8, 1.2], ['schal', 575, 705, 75, 55, 660, 715, 'tuch', .9, 0, .8], ['schwanz', 185, 650, 80, 95, 235, 700, 'blatt', 2.4, .2, .7],
];
// Kamerafahrt: Zeit, Mitte, Breite des Ausschnitts, danach: 'ziel' = sanft hin, 'riss' = Schwenk mit Schwung
const FAHRT = [[0, 1400, 235, 860], [1.05, 1425, 215, 760], [1.4, 1330, 500, 800, 'riss'], [2.1, 1230, 505, 800], [2.45, 400, 480, 860, 'riss'], [3.05, 430, 470, 780], [3.7, 836, 511, 1672, 'riss']];
export const SCHLAG = 3.7;   // hier kracht das Logo hinein
const WURF = 2.95, HAND = [652, 330], FLUG = .75, TROPF = 20, STAUB = 26, FARBE = { orange: ['#ffb648', '#ff7a12', '#b94a00'], rot: ['#ff6a5a', '#ee1c24', '#9a0a18'], gruen: ['#d6ff5a', '#8be01c', '#4c9a00'], blau: ['#6cc4ff', '#1e7df0', '#0a48b0'], gelb: ['#fff07a', '#ffd010', '#c78a00'] };

export class Vorspann {
  constructor(st) { this.st = st; this.t = 0; this.beben = 0; this.stoss = {}; this.sc = new THREE.Scene(); this.sc.background = new THREE.Color('#5fd4f0'); this.cam = new THREE.OrthographicCamera(0, 1, 0, -1, -50, 50); this.wurf = WURF; }
  async bereit() {
    const L = new THREE.TextureLoader(), T = n => L.loadAsync(`assets/${n}`).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t; }), [bild, k] = await Promise.all([T('intro.jpg'), T('kirsche.webp')]); this.netz(bild);
    const S = (map, w, h, z, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, ...o })); m.scale.set(w, h, 1); m.renderOrder = z; this.sc.add(m); return m; };
    this.kirsche = S(k, 46, 46 * k.image.height / k.image.width, 4); this.kirsche.visible = false; this.strahl = S(this.strahlen(), 1150, 1150, 1, { blending: THREE.AdditiveBlending, opacity: .3 }); this.strahl.position.set(165, -60, 0);
    const viele = (map, n, z, add) => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }), n), M = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) { m.setMatrixAt(i, M); m.setColorAt(i, new THREE.Color('#fff')); } m.frustumCulled = false; m.renderOrder = z; this.sc.add(m); return m; };
    this.T = {}; for (const f in FARBE) this.T[f] = { m: viele(this.tropfen(FARBE[f]), TROPF, 5), L: Array.from({ length: TROPF }, () => ({ l: 0 })) }; this.st2 = viele(this.funkel(), STAUB, 3, 1); this.S = Array.from({ length: STAUB }, () => ({ x: random() * BW, y: random() * BH, g: 7 + random() * 15, v: .5 + random(), p: random() * 9 })); return true;
  }
  // Netz mit den Gewichten je Teil: innen voll, außen weich auf null
  netz(tex) {
    const g = this.geo = new THREE.PlaneGeometry(BW, BH, NX, NY); g.translate(BW / 2, -BH / 2, 0); const n = g.attributes.position.count, u = g.attributes.uv; u.setUsage(THREE.DynamicDrawUsage); this.uv0 = u.array.slice(); this.dx = new Float32Array(n); this.dy = new Float32Array(n); this.tief = new Float32Array(n);
    const X = i => this.uv0[i * 2] * BW, Y = i => (1 - this.uv0[i * 2 + 1]) * BH; for (let i = 0; i < n; i++) this.tief[i] = weich((Y(i) - 360) / 640) * .8;
    this.R = TEILE.map(([id, x, y, rx, ry, ax, ay, art, per, ver, z]) => { const I = [], G = [], V = []; for (let i = 0; i < n; i++) { const r = Math.hypot((X(i) - x) / rx, (Y(i) - y) / ry); if (r < 1) { const w = weich((1 - r) / .5); I.push(i); G.push(w); V.push(X(i) - ax, Y(i) - ay); this.tief[i] += (z - this.tief[i]) * w; } } return { id, x, y, rx, ry, ax, ay, art, per, ver, I, G, V }; });
    this.sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, depthWrite: false }))); this.fp = (id, t) => { const q = this.stoss[id]; if (!q) return 0; const d = t - q[0]; return d < 0 || d > 1.2 ? 0 : q[1] * exp(-d * 4.5) * cos(d * 17); };
  }
  strahlen() { return this.leinwand(256, 256, g => { g.translate(128, 128); for (let i = 0; i < 11; i++) { const a = i * PI * 2 / 11 + (i % 3) * .12, b = .07 + (i % 4) * .035, q = g.createRadialGradient(0, 0, 6, 0, 0, 126); q.addColorStop(0, 'rgba(255,236,160,.75)'); q.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 128, a - b, a + b); g.fill(); } }); }
  leinwand(b, h, mal) { const c = document.createElement('canvas'); c.width = b; c.height = h; mal(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  funkel() { return this.leinwand(64, 64, g => { const q = g.createRadialGradient(32, 32, 1, 32, 32, 30); q.addColorStop(0, 'rgba(255,240,170,.9)'); q.addColorStop(.25, 'rgba(255,226,120,.4)'); q.addColorStop(1, 'rgba(255,220,110,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }); }
  // Geleetropfen: Kopf vorn (rechts), Schweif hinten, mit Glanzpunkt
  tropfen([hell, mitte, rand]) { return this.leinwand(96, 64, g => { g.beginPath(); g.moveTo(3, 32); g.bezierCurveTo(26, 29, 38, 5, 64, 5); g.arc(64, 32, 27, -PI / 2, PI / 2); g.bezierCurveTo(38, 59, 26, 35, 3, 32); const q = g.createRadialGradient(60, 26, 3, 62, 32, 34); q.addColorStop(0, hell); q.addColorStop(.55, mitte); q.addColorStop(1, rand); g.fillStyle = q; g.fill(); g.fillStyle = '#ffffffd0'; g.beginPath(); g.ellipse(58, 19, 11, 6, -.35, 0, 7); g.fill(); g.fillStyle = '#ffffff66'; g.beginPath(); g.ellipse(76, 45, 6, 3.5, -.8, 0, 7); g.fill(); }); }
  // Ausschnitt zur Zeit t: Mitte und Breite, nie über den Rand des Gemäldes hinaus
  wo(t) { const F = FAHRT; let i = 1; while (i < F.length - 1 && t > F[i][0]) i++; const a = F[i - 1], b = F[i]; let u = klemm((t - a[0]) / (b[0] - a[0])); u = b[4] ? (i === F.length - 1 ? u * u * (2.2 - 1.2 * u) : weich(u)) : u; return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * u); }
  ende() { if (this.t < SCHLAG - .02) { this.t = SCHLAG - .001; this.wurf = SCHLAG + 1.4; this.kirsche.visible = false; } }   // Rest überspringen
  spritz(x, y, farbe, n, kraft, k = 1) { for (const q of this.T[farbe].L) { if (q.l > 0) continue; if (n-- <= 0) break; const a = -PI / 2 + (random() - .5) * 2.7, v = kraft * (.35 + random() * .9); Object.assign(q, { x, y, vx: cos(a) * v, vy: sin(a) * v, g: (9 + random() * 20) * k, l: .55 + random() * .5 }); q.d = q.l; } }
  // Ein Bild. still = weniger Bewegung gewünscht
  frame(dt, W, H, still) {
    const alt = this.t, t = this.t += dt; let schlag = false; if (alt < SCHLAG && t >= SCHLAG) { schlag = true; this.beben = still ? 0 : 1; if (!still) { for (const [id, x, y, s] of [['gruen', 1345, 690, .1], ['rot', 935, 560, .22], ['orange', 1340, 430, .22], ['blau', 1205, 520, .2]]) { this.spritz(x, y, id, 13, 780, 1.35); this.stoss[id] = [t, s]; } } }
    if (!still) this.wirf(alt, t);
    // Kamera: am Ende das ganze Bild, dazu ein ruhiges Schweben und das Beben nach dem Einschlag
    let [x, y, b] = this.wo(still ? 99 : t); this.beben *= exp(-dt * 6.5); const B = this.beben, ruhe = weich((t - SCHLAG) / 2) * (still ? 0 : 1); b = min(b, BW, BH * W / H) * (1 - .022 * ruhe - .03 * B); const h = b * H / W; x += sin(t * .42) * 15 * ruhe + sin(t * 71) * 11 * B; y += sin(t * .31) * 6 * ruhe + cos(t * 83) * 9 * B; x = klemm(x, b / 2, BW - b / 2); y = klemm(y, h / 2, BH - h / 2);
    const c = this.cam; c.left = x - b / 2; c.right = x + b / 2; c.top = -(y - h / 2); c.bottom = -(y + h / 2); c.updateProjectionMatrix(); if (!still) this.leben(t, (x - BW / 2) * .045 + sin(t * .42) * 9 * ruhe, (y - BH / 2) * .03);
    for (const f in this.T) { const { m, L } = this.T[f]; let neu = 0; for (let i = 0; i < TROPF; i++) { const q = L[i]; if (!(q.l > 0) && !q.an) continue; q.l -= dt; q.an = q.l > 0; q.vy += 1500 * dt; q.x += q.vx * dt; q.y += q.vy * dt; const s = q.an ? q.g * min(1, q.l / q.d * 2.2) : 0, w = Math.atan2(-q.vy, q.vx), l = 1 + min(.45, Math.hypot(q.vx, q.vy) / 1600); this.setz(m, i, q.x, q.y, s * l * 1.35, s / l ** .5, w); neu = 1; } if (neu) m.instanceMatrix.needsUpdate = true; }
    for (let i = 0; i < STAUB; i++) { const q = this.S[i], s = still ? 0 : q.g * (.55 + .45 * sin(t * q.v * 1.7 + q.p)); this.setz(this.st2, i, (q.x + sin(t * .3 * q.v + q.p) * 40 + t * 9 * q.v) % BW, (q.y - t * 14 * q.v % BH + BH) % BH, s, s, 0); } this.st2.instanceMatrix.needsUpdate = true;
    this.strahl.rotation.z = -t * .035; this.strahl.material.opacity = .26 + sin(t * .8) * .06; this.st.r.render(this.sc, this.cam); return schlag;
  }
  setz(m, i, x, y, w, h, r) { const c = cos(r), s = sin(r); (this.M ||= new THREE.Matrix4()).set(c * w, -s * h, 0, x, s * w, c * h, 0, -y, 0, 0, 1, 0, 0, 0, 0, 1); m.setMatrixAt(i, this.M); }
  // Der Böller-Affe wirft: Die Kirsche fliegt im Bogen und zerplatzt auf dem orangen oder dem gelben Gelee
  wirf(alt, t) {
    const K = this.kirsche, d = t - this.wurf; if (d < 0) { K.visible = false; if (d > -.2 && !this.stoss.hol) { this.stoss.hol = 1; this.stoss.boeller = [t, -.09]; } return; } const Z = (this.nr || 0) % 2 ? [1453, 488, 'gelb'] : [1340, 430, 'orange'], u = d / FLUG;
    if (u < 1) { K.visible = true; K.position.set(HAND[0] + (Z[0] - HAND[0]) * u, -(HAND[1] + (Z[1] - HAND[1]) * u - sin(u * PI) * 150), 0); K.rotation.z = -d * 13; if (alt < this.wurf + .02) this.stoss.boeller = [t, .13]; return; }
    K.visible = false; this.spritz(Z[0], Z[1], Z[2], 14, 560); this.stoss[Z[2]] = [t, .24]; this.stoss.hol = 0; this.nr = (this.nr || 0) + 1; this.wurf = t + 2.6;
  }
  // Verschiebung je Netzpunkt aufsummieren und als uv eintragen. px, py: Blickversatz, nahe Teile wandern stärker
  leben(t, px, py) {
    const { dx, dy, tief } = this, uv = this.geo.attributes.uv, a = uv.array, o = this.uv0, n = dx.length; for (let i = 0; i < n; i++) { dx[i] = -px * tief[i]; dy[i] = -py * tief[i]; }
    for (const R of this.R) {
      const w = (t / R.per + R.ver) * 2 * PI, s = sin(w), q = this.fp(R.id, t), { I, G, V } = R; let r = 0, sx = 0, sy = 0, hx = 0, hy = 0;   // Drehung, Streckung, Versatz
      if (R.art === 'affe') { r = s * .016 + q; sy = sin(w * 2 + 1) * .012 + Math.abs(q) * .1; sx = -sy * .6; } else if (R.art === 'trommel') { sy = -Math.abs(s) * .035 + .012; sx = -sy * .7; r = sin(w * .5) * .03; }
      else if (R.art === 'gel') { const huepf = max(0, s), e = t > 1.1 && t < 2.5 ? 1.9 : 1; hy = -huepf * R.ry * .17 * e; sy = (s < 0 ? s * .075 : s * .05) * e - q; sx = -sy * .8; r = sin(w * .5) * .03; }
      else if (R.art === 'boss') { const l = t < 1.3 ? 1 : max(0, sin(t * .7) - .55) * 1.6; sy = s * .012 + sin(t * 21) * .014 * l; sx = -sy; hy = -Math.abs(sin(t * 10.5)) * 7 * l; } else if (R.art === 'tuch') { r = s * .09; sy = sin(w * 1.7) * .08; } else r = s * .032;
      const cr = cos(r) - 1, sr = sin(r); for (let j = 0; j < I.length; j++) { const i = I[j], g = G[j], x = V[j * 2], y = V[j * 2 + 1]; dx[i] += g * (x * cr - y * sr + x * sx + hx); dy[i] += g * (x * sr + y * cr + y * sy + hy); }
    }
    for (let i = 0; i < n; i++) { a[i * 2] = o[i * 2] - dx[i] / BW; a[i * 2 + 1] = o[i * 2 + 1] + dy[i] / BH; } uv.needsUpdate = true;
  }
  frei() { this.sc.traverse(m => { m.geometry?.dispose(); if (m.material) { m.material.map?.dispose(); m.material.dispose(); } m.dispose?.(); }); this.sc.clear(); }
}
