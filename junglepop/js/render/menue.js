// Menü in 3D: das Dorf mit dem gewählten Helden, die Heldenhalle mit allen zehn und der Laden mit dem Drehpodest. Gezeichnet wird auf der Spielfläche,
// solange keine Partie läuft. Maße in Bildschirmpunkten (y nach oben), die gemalten Bilder rechnen in ihren eigenen Punkten.
import * as THREE from 'three';
import { Monkey, lights } from './monkeys.js';
import { HERO_IDS } from '../data/heroes.js';
// Lagerfeuer in feuer.jpg (1300 × 600): Standflächen der vier Plätze, Mitte der Schilder, Glut, Funken
const PLATZ = [[345, 278, .108, .5], [652, 278, .108, -.35], [250, 353, .122, .55], [768, 353, .122, -.4]], SCHILD = [[358, 306], [653, 307], [262, 416], [763, 416]], GLUT = [505, 372];
const PODEST = [256, 387, 142]; // Mitte und halbe Breite der Standfläche in laden.jpg (1300 × 600)
const BW = 1844, BH = 853, { min, max, sin, PI, random } = Math, klemm = (v, a = 0, b = 1) => min(b, max(a, v)), aus3 = u => 1 - (1 - u) ** 3;
// Blätter: Ausschnitt in blatt.webp, Lage im Bild, Drehpunkt (Anteil), Takt in s
const BLATT = [[0, 0, 134, 139, 419, 0, .1, 1, 5.2], [138, 0, 129, 144, 330, 26, 0, .8, 4.4], [271, 0, 90, 77, 1299, 0, .9, 1, 5.8]];
// Augen der drei Gelees im Bild: Mitte und Halbmesser, Farbe des Lids
const AUGE = [['#e02222', '#b01016', [1437, 481, 17, 17, -.25], [1485.5, 468.5, 20, 18, -.2]], ['#9ad71c', '#6fae0c', [1566, 414, 17.5, 18, -.1], [1616.5, 411.5, 21, 19, .15]], ['#9c30dd', '#7a17b8', [1701.500, 387, 17, 16, .3], [1754, 373, 22, 18.5, -.35]]];
// Podeste der Halle: x als Anteil der freien Breite, y als Anteil der Höhe, Größe, Reihe
const POD = [[.085, .80, 1, 1], [.205, .93, 1, 1], [.055, .53, .86, 0], [.165, .60, .86, 0], [.275, .55, .86, 0], [.725, .55, .86, 0], [.835, .60, .86, 0], [.945, .53, .86, 0], [.795, .93, 1, 1], [.915, .80, 1, 1]];
export const HOEHE = { pippop: 1.04, mambo: .8, echo: .86, kiko: 1.06 };   // breite und hohe Helden etwas kleiner, damit alle aufs Podest passen

export class Menue {
  constructor(st) {
    this.st = st; const s = this.sc = new THREE.Scene(); s.background = new THREE.Color('#1f6b34'); lights(s); this.cam = new THREE.OrthographicCamera(0, 1, 1, 0, -2000, 2000); this.t = 0; this.art = ''; this.n = 0;
    this.dunkel = new THREE.MeshBasicMaterial({ color: '#3b2210' }); this.G = { dorf: new THREE.Group(), halle: new THREE.Group(), laden: new THREE.Group(), feuer: new THREE.Group() }; this.traegt = () => false; for (const k in this.G) { this.G[k].visible = false; s.add(this.G[k]); }
    const L = new THREE.TextureLoader(), T = n => new Promise((ja, nein) => L.load(`assets/${n}`, t => { t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; ja(t); }, undefined, nein));
    this.lade = { dorf: () => Promise.all([T('dorf.jpg'), T('blatt.webp')]).then(t => this.dorf(...t)), halle: () => Promise.all([T('halle.jpg'), T('podest.webp'), T('podest2.webp')]).then(t => this.halle(...t)), laden: () => T('laden.jpg').then(t => this.laden(t)), feuer: () => T('feuer.jpg').then(t => this.feuer(t)) }; this.da = {};
  }
  // Bereit, sobald die Bilder geladen sind. Schlägt es fehl, bleibt das gemalte Bild im Hintergrund stehen und der nächste Versuch lädt neu
  bereit(k) { return this.da[k] ||= this.lade[k]().then(() => { this.G[k].fertig = true; this.lage(); return true; }, () => { this.da[k] = null; return false; }); }
  flach(tex, w, h, z, o = {}) { const g = new THREE.PlaneGeometry(1, 1); if (o.aus) { const [x, y, b, c] = o.aus, W = tex.image.width, H = tex.image.height, u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (x + u.getX(i) * b) / W, 1 - (y + (1 - u.getY(i)) * c) / H); } if (o.dreh) g.translate(.5 - o.dreh[0], .5 - o.dreh[1], 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: !o.voll, depthWrite: false, toneMapped: false })); m.scale.set(w, h, 1); m.position.z = z; m.renderOrder = o.voll ? -9 : z; return m; }
  schatten() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(60,34,8,.62)'); r.addColorStop(.6, 'rgba(60,34,8,.4)'); r.addColorStop(1, 'rgba(60,34,8,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  figur(id, ko = this.traegt(id)) { const m = new Monkey(id, [0, 0, 0], this.st.mat, 0, ko), g = new THREE.Group(); g.add(m.g); g.rotation.x = .2; return { id, m, g, jub: 0, k: HOEHE[id] || 1 }; }
  dorf(bild, blatt) {
    const G = this.G.dorf; this.bg = this.flach(bild, BW, BH, -1500, { voll: 1 }); G.add(this.bg); this.sch = this.flach(this.sT ||= this.schatten(), 1, 1, -300); G.add(this.sch);
    this.bl = BLATT.map(([x, y, w, h, X, Y, px, py, T], i) => { const m = this.flach(blatt, w, h, 300 + i, { aus: [x, y, w, h], dreh: [px, py] }); m.b = [X + w * px, Y + h * (1 - py), w, h, T]; G.add(m); return m; });
    this.lid = AUGE.map(([c, d, ...E], i) => { const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'); g.fillStyle = c; g.beginPath(); g.ellipse(32, 32, 31, 31, 0, 0, 7); g.fill(); g.strokeStyle = d; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(32, 25, 31, .55, PI - .55); g.stroke(); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; const L = E.map(([x, y, a, b, r]) => { const m = this.flach(t, 1, 1, -1400, { dreh: [.5, 1] }); m.e = [x + sin(-r) * -b * 1.12, y - b * 1.12, a * 2.26, b * 2.26, r]; m.visible = false; G.add(m); return m; }); return { L, t: 1 + i * 1.7 + random() * 2 }; });
  }
  halle(bild, gross, klein) {
    const G = this.G.halle; this.hg = this.flach(bild, 1300, 601, -1500, { voll: 1 }); G.add(this.hg); this.pg = this.flach(gross, 1, 1, -200); G.add(this.pg); this.pk = POD.map(p => { const m = this.flach(klein, 1, 1, p[3] ? -500 : -900); G.add(m); return m; });
  }
  // Die zehn Figuren stehen nur da, solange man im Menü ist: vor der Partie wird ihr Speicher frei
  auf() { if (this.H || !this.pk) return; this.wahl = -1; this.H = HERO_IDS.map((id, i) => { const f = this.figur(id); f.i = i; f.s = this.flach(this.sT ||= this.schatten(), 1, 1, -450); f.m.ph = i * 1.3; this.G.halle.add(f.g, f.s); return f; }); }
  frei() { if (this.fF?.some(Boolean)) this.runde([]); for (const f of this.H || []) { this.G.halle.remove(f.g, f.s); f.m.dispose(); f.s.geometry.dispose(); f.s.material.dispose(); } this.H = null; }
  // Nach einem Besuch im Laden tragen die Figuren in Dorf und Halle, was jetzt angezogen ist
  kleide() { for (const f of [this.hd, ...this.H || []]) if (f && !!f.m.ko !== this.traegt(f.id)) { f.m.ko = this.traegt(f.id); f.m.set(f.m.tiers); } }
  // ───── Laden: die gewählte Figur steht auf dem Drehpodest, der Finger dreht sie ─────
  laden(bild) { this.lg = this.flach(bild, 1300, 600, -1500, { voll: 1 }); this.ls = this.flach(this.sT ||= this.schatten(), 1, 1, -300); this.G.laden.add(this.lg, this.ls); }
  zeige(id, tiers = [0, 0, 0], ko = true) {
    const w = this.lf?.id === id ? this.lf.w : .35; this.raeume(); const f = this.lf = this.figur(id, ko); f.w = w; f.v = 0; f.ruh = 1.2; if (tiers.some(Boolean)) f.m.set(tiers); const g = f.m.m.geometry; g.computeBoundingBox(); const b = g.boundingBox; f.k = min(1.22, 2.7 / b.max.y, 3.3 / max(b.max.x - b.min.x, (b.max.z - b.min.z) * .9)); this.G.laden.add(f.g); this.lage();
  }
  raeume() { const f = this.lf; if (f) { this.G.laden.remove(f.g); f.m.dispose(); this.lf = null; } }
  dreh(dx, los) { const f = this.lf; if (!f) return; if (los) { f.hand = 0; f.ruh = 1.6; return; } f.hand = 1; f.w += dx * .012; f.v = f.v * .6 + dx * .012 * 24; }
  // ───── Lagerfeuer: bis zu vier Helden auf ihren Stümpfen, dazwischen flackert das Feuer ─────
  feuer(bild) {
    const G = this.G.feuer, licht = (h, m, a) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, h); r.addColorStop(.35, m); r.addColorStop(1, a); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }, plus = (t, z) => { const m = this.flach(t, 1, 1, z); m.material.blending = THREE.AdditiveBlending; G.add(m); return m; };
    this.fg = this.flach(bild, 1300, 600, -1500, { voll: 1 }); G.add(this.fg); const w = licht('rgba(255,196,96,.62)', 'rgba(255,140,40,.26)', 'rgba(255,110,20,0)'), f = licht('rgba(255,250,200,1)', 'rgba(255,170,60,.8)', 'rgba(255,120,20,0)'); this.fw = plus(w, -1300); this.fk = Array.from({ length: 9 }, (_, i) => { const m = plus(f, 320); m.a = i / 9; m.x = random(); return m; }); this.fF = [];
  }
  // L = Helden je Platz oder null. Nur wer wechselt, wird neu gebaut
  runde(L) { const G = this.G.feuer; for (let i = 0; i < 4; i++) { const a = this.fF[i], id = L[i] || ''; if ((a?.id || '') === id) continue; if (a) { G.remove(a.g, a.s); a.m.dispose(); a.s.geometry.dispose(); a.s.material.dispose(); } this.fF[i] = null; if (!id) continue; const f = this.fF[i] = this.figur(id, i === this.fi && this.traegt(id)); f.i = i; f.jub = -.15; f.m.ph = i * 1.7; f.s = this.flach(this.sT ||= this.schatten(), 1, 1, -300); G.add(f.g, f.s); } this.lage(); }
  // Schilder und Plätze für die Knöpfe darüber (von oben gemessen)
  sitze() { const q = this.fq; return q && SCHILD.map(([x, y], i) => ({ x: q.x + x * q.s, y: q.y + y * q.s, b: 128 * q.s, h: 34 * q.s, fx: q.x + PLATZ[i][0] * q.s, fy: q.y + PLATZ[i][1] * q.s, fh: this.h * PLATZ[i][2] * 2.6 })); }
  // ───── Dorf ─────
  held(id, look = 0) { if (this.hd?.id === id && this.hd.look === look) return; if (this.hd) { this.G.dorf.remove(this.hd.g); this.hd.m.dispose(); } this.hd = this.figur(id); this.hd.look = look; if (look) this.hd.m.set([look, 0, 0]); this.G.dorf.add(this.hd.g); this.lage(); }
  jubel() { const f = this.art === 'laden' ? this.lf : this.art === 'halle' ? this.H?.[this.wahl] : this.hd; if (f) { f.jub = 1.1; f.m.bounce('up'); } }
  // Wo steht der Held im Dorf? (fürs Antippen)
  ort() { const q = this.q; return q && this.hd ? { x: q.x, y: q.y, h: q.s * 2.5 } : null; }
  // ───── Halle ─────
  waehle(i, sofort) {
    if (this.wahl === i) return; const alt = this.H[this.wahl]; this.wahl = i; for (const f of [alt, this.H[i]]) if (f) { const o = f.p; f.von = o ? { ...o } : null; f.zu = this.platz(f); f.tt = sofort || !o ? 9 : 0; if (f.i !== i && f.look) { f.look = 0; f.m.set([0, 0, 0]); } } this.stoff(); if (!sofort) this.H[i].jub = -.3;
  }
  stufe(l) { const f = this.H[this.wahl]; if (f.look === l) return; f.look = l; f.m.set([l, 0, 0]); f.m.bounce('up'); this.stoff(); }
  gesperrt(S) { this.zu = S; this.stoff(); }
  stoff() { for (const f of this.H || []) f.m.m.material = this.zu?.has(f.id) && f.i !== this.wahl ? this.dunkel : this.st.mat; }
  platz(f) { return f.i === this.wahl ? this.mitte : this.pl[f.i]; }
  // Maße der Halle für die Knöpfe darüber (von oben gemessen)
  orte() { return this.pl ? { pl: this.pl.map(p => ({ x: p.x, y: this.h - p.y, s: p.s, b: p.b })), mitte: { x: this.mitte.x, y: this.h - this.mitte.y, s: this.mitte.s, b: this.mitte.b } } : null; }
  // rand = {l, r}: was links und rechts für Knöpfe und Tafel frei bleiben muss
  lage(W = this.w, H = this.h, rand = this.rand || { l: 0, r: 0, t: 0, b: 0 }) {
    if (!W) return; this.w = W; this.h = H; this.rand = rand; const c = this.cam; c.right = W; c.top = H; c.updateProjectionMatrix();
    if (this.bl) {
      const k = this.k = max(W / BW, H / BH), ox = this.ox = (W - BW * k) * .5, oy = this.oy = (H - BH * k) * .55, X = x => ox + x * k, Y = y => H - oy - y * k; this.bg.position.set(W / 2, H - oy - BH * k / 2, -1500); this.bg.scale.set(BW * k, BH * k, 1);
      for (const m of this.bl) { const [x, y, w, h] = m.b; m.position.x = X(x); m.position.y = Y(y); m.scale.set(w * k, h * k, 1); } for (const { L } of this.lid) for (const m of L) { const [x, y, w, h, r] = m.e; m.position.x = X(x); m.position.y = Y(y); m.scale.set(w * k, h * k, 1); m.rotation.z = r; m.h = h * k; }
      if (this.hd) { const s = min(H * .205, W * .1) * this.hd.k, x = X(470), y = max(Y(606), H * .285), q = this.q = { x: max(x, rand.l + s * 1.25), y, s }; this.hd.g.position.set(q.x, y, 0); this.hd.g.scale.setScalar(s); this.sch.position.set(q.x, y, -300); this.sch.scale.set(s * 2.1, s * .62, 1); }
    }
    if (this.fg) {
      const s = max(W / 1300, H / 600), x = klemm(rand.l + 8 - 128 * s, W - 1300 * s, 0), y = -(600 * s - H) * .6; this.fq = { x, y, s }; this.fg.scale.set(1300 * s, 600 * s, 1); this.fg.position.set(x + 650 * s, H - y - 300 * s, -1500); this.fw.position.set(x + GLUT[0] * s, H - y - 330 * s, -1300);
      for (const f of this.fF) if (f) { const P = PLATZ[f.i], g = H * P[2] * f.k, X = x + P[0] * s, Y = H - y - P[1] * s, z = f.i > 1 ? 100 : 0; f.g.position.set(X, Y, z); f.g.scale.setScalar(g); f.s.position.set(X, Y, z - 45); f.s.renderOrder = z - 45; f.s.scale.set(g * 1.9, g * .5, 1); }
    }
    // Laden: Das gemalte Regal rechts liegt immer unter dem Regal aus Knöpfen (rand.x), das Podest in der freien Breite links davon
    if (this.lg) {
      const s = max(W / 1300, H / 600), ox = klemm((rand.x ?? 450 * s) - 452 * s, W - 1300 * s, 0), px = ox + PODEST[0] * s, py = (600 - PODEST[1]) * s; this.lg.scale.set(1300 * s, 600 * s, 1); this.lg.position.set(ox + 650 * s, 300 * s, -1500); this.podest = { x: px, y: H - py, b: PODEST[2] * 2 * s };
      const f = this.lf, g = min((H - rand.t - py) / 2.72, PODEST[2] * s * .74); this.ls.position.set(px, py, -300); this.ls.scale.set(g * 2.2, g * .62, 1); if (f) { f.g.position.set(px, py, 0); f.g.scale.setScalar(g * f.k); f.s = g * f.k; }
    }
    if (this.pk) {
      const A = W - rand.l - rand.r, mx = rand.l + A / 2, bw = min(A * .5, H * .74), bh = bw * 191 / 560, by = rand.b + H * .05; this.pg.scale.set(bw, bh, 1); this.pg.position.set(mx, by + bh / 2, -200); this.mitte = { x: mx, y: by + bh * .79, s: min(H * .222, A * .16), z: 0, b: bw };
      const kb = klemm(A * .135, 54, 96), fr = H - rand.t; this.pl = POD.map(([x, y, g, v]) => { const b = kb * g; return { x: rand.l + x * A, y: rand.b * .6 + fr * (1 - y) + b * .22, s: b * .43, z: v ? -400 : -800, b }; }); this.pk.forEach((m, i) => { const p = this.pl[i]; m.scale.set(p.b, p.b * .48, 1); m.position.set(p.x, p.y - p.b * .1, m.position.z); });
      const s = max(W / 1300, H / 601), w = 1300 * s, h = 601 * s; this.hg.scale.set(w, h, 1); this.hg.position.set(klemm(mx - .38 * w, W - w, 0) + w / 2, h / 2 - (h - H) * .3, -1500); for (const f of this.H || []) { f.p = f.von = null; f.zu = this.platz(f); f.tt = 9; }
    }
  }
  zeig(k) { if (this.art !== k) { if (this.art === 'laden') this.raeume(); this.kleide(); this.art = k; for (const g in this.G) this.G[g].visible = g === k; this.ruh = 0; } }
  frame(dt, still) {
    const G = this.G[this.art]; if (!G?.fertig) return false; const t = this.t += dt; if (still) dt = 0;
    if (this.art === 'dorf') {
      const f = this.hd; if (f) { this.leben(f, still ? 1.2 : t, dt); f.m.lean.rotation.y = .36 + sin(t * .5) * (still ? 0 : .05); }
      for (const m of this.bl) m.rotation.z = still ? 0 : sin(t * 2 * PI / m.b[4] + m.b[4]) * .044;
      for (const e of this.lid) { e.t -= dt; const u = -e.t, z = u < 0 ? 0 : u < .06 ? u / .06 : u < .09 ? 1 : 1 - (u - .09) / .09; for (const m of e.L) { m.visible = z > .03; m.scale.y = m.h * max(.03, z); } if (u > .18) e.t = 3 + random() * 4; }
    } else if (this.art === 'feuer') {
      const q = this.fq; if (q) { const u = still ? .5 : .5 + sin(t * 9) * .22 + sin(t * 23.7) * .16 + sin(t * 5.3) * .12; this.fw.scale.setScalar((470 + u * 90) * q.s); this.fw.material.opacity = .55 + u * .4; for (const m of this.fk) { m.a += dt * .42; if (m.a > 1) { m.a -= 1; m.x = random(); } const a = m.a; m.visible = !still; m.position.x = q.x + (GLUT[0] + (m.x - .5) * 70 + sin(t * 2.4 + m.x * 9) * 22 * a) * q.s; m.position.y = this.h - q.y - (GLUT[1] - 60 - a * 230) * q.s; m.scale.setScalar((13 - a * 7) * q.s); m.material.opacity = min(1, a * 6) * (1 - a); } }
      for (const f of this.fF) if (f) { f.m.lean.rotation.y = PLATZ[f.i][3] + (still ? 0 : sin(t * .6 + f.i) * .08); this.leben(f, still ? 1.2 : t, dt); }
    } else if (this.art === 'laden') {
      const f = this.lf; if (f) { if (!f.hand) { f.w += f.v * dt; f.v *= Math.exp(-dt * 4); if ((f.ruh -= dt) < 0 && !still) f.w += .55 * dt * min(1, -f.ruh); } this.leben(f, still ? 1.2 : t, dt); f.m.lean.rotation.y = f.w; }
    } else for (const f of this.H || []) {
      const Z = f.zu, o = f.von; let p = Z, sy = 1; if (f.tt < .3 && o) { const u = f.tt += dt; if (u < .05) { p = o; sy = 1 - u / .05 * .16; } else if (u < .25) { const e = (u - .05) / .2, w = e * e * (3 - 2 * e); p = { x: o.x + (Z.x - o.x) * w, y: o.y + (Z.y - o.y) * w + sin(e * PI) * this.h * .08, s: o.s + (Z.s - o.s) * w, z: 200, b: Z.b }; sy = 1.07; } else sy = 1 - sin((u - .25) / .05 * PI) * .12; }
      f.p = p; const s = p.s * f.k; f.g.position.set(p.x, p.y, p.z); f.g.scale.set(s * (2 - sy) ** .5, s * sy, s); f.s.position.set(p.x, (p === Z || p === o ? p : Z).y, p.z - 45); f.s.scale.set(s * 1.9, s * .56, 1); f.s.renderOrder = f.s.position.z; f.m.lean.rotation.y = f.i === this.wahl ? .3 : (Z.x < this.mitte.x ? .5 : -.2); this.leben(f, still ? 1.2 : t, dt, f.i === this.wahl);
    }
    this.st.r.render(this.sc, this.cam); return true;
  }
  leben(f, t, dt, viel = true) { if (f.jub > 0) f.jub -= dt; else if (f.jub < 0) f.jub = min(0, f.jub + dt) || 1; const h = viel ? klemm(min(f.jub * 2.4, (1.1 - f.jub) * 8)) : 0; f.m.pose(t, viel ? dt : dt, 0, h); }
}
