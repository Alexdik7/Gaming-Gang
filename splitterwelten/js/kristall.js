// Kristalltiefe im Spiel: Kletterhaken, Graben mit dem Wühlbären, Klangkristalle und ihre Rätsel, Mornak, der Lauscher.
// Gelöst ist eine Klangkammer genau dann, wenn ihre Tür fehlt. Das steht in der Welt und braucht keinen eigenen Abgleich.
import * as THREE from 'three';
import { S, ID, stoff, form, fest } from './data/blocks.js'; import { WESEN } from './data/wesen.js'; import { beute } from './data/dinge.js'; import { KRISTALL, weltVon } from './data/welten.js'; import { MORNAK, grabbar } from './sim/kristall.js'; import { lied } from './world/kristall.js'; import { nimmWeg } from './sim/regeln.js'; import { passt, strahl, folgen } from './sim/koerper.js'; import { quader, zusammen } from './render/figur.js'; import { ton } from './audio.js'; import { SP } from './config.js';
const $ = s => document.querySelector(s), B = Math.floor, rot = a => Math.round(a * 100) / 100, HAKEN = { 1: { weit: 20, v: 17 }, 2: { weit: 34, v: 24 } };
export const TON = [, { n: 'Rose', f: 0xff7ab8 }, { n: 'Gold', f: 0xffcf5a }, { n: 'Türkis', f: 0x46e0d2 }, { n: 'Violett', f: 0xb07cff }];
const PRANKE = { wz: 'hacke', stufe: 4, k: 'pranke' };
const M = {
  tiefeBau() {
    this.seilG = new THREE.CylinderGeometry(.022, .022, 1, 5, 1); this.seilG.translate(0, .5, 0); const n = this.seilG.attributes.position.count, f = new Float32Array(n * 3); for (let i = 0; i < n; i++) f.set([.95, .82, .55], i * 3); this.seilG.setAttribute('farbe', new THREE.BufferAttribute(f, 3)); this.seilG.setAttribute('glut', new THREE.BufferAttribute(new Float32Array(n).fill(.25), 1)); this.seilG.deleteAttribute('uv');
    this.hakenG = zusammen([quader(.07, .2, .07, 0x9aa6b4, .02), quader(.24, .05, .05, 0xc8d2dc, .015, { y: .08 }), quader(.05, .05, .24, 0xc8d2dc, .015, { y: .08 }), quader(.05, .12, .05, 0xf0c860, .015, { y: -.1 })]); this.seile = new Map();
  },
  tiefeStart() { this.w.opferK ||= 0; this.hak = null; this.klebT = 0; this.spielL = []; this.noten = null; this.wuT = 0; for (const s of this.seile.values()) s.o.visible = false; this.seile.clear(); $('#noten').classList.remove('an'); },
  imKristall() { return !!this.p && weltVon(this.p.x, this.p.z) === 'kristall'; },
  graber() { const r = this.reitTier?.(); return !!r && !!WESEN[r.art].graeber; },
  // ---- Kletterhaken ----
  hakenArt() { return this.hud.ding?.haken || 0; },
  tiefeTat(t, w, z) { const n = this.hakenArt(); if (!n || this.p.reit || (w && (w.bw || w.nm != null)) || (t && !w && !this.sl && this.nutzVon(t.v))) return null; return { n: 'Haken', f: () => this.hakenWurf(z) }; },
  hakenWurf(z) {
    const p = this.p, A = HAKEN[this.hakenArt()]; if (!A || p.tot || (this.hakT || 0) > this.zeit) return; if (p.reit || p.fahr || p.lift || p.sitz || this.trag || this.ank) { ton('nein'); this.hud.sag(p.reit ? 'Steig erst ab.' : 'Steh erst auf.', 1800); return; }
    const b = this.blickPunkt(z, A.weit), t = b.t, o = [p.x, p.y + 1.3, p.z], P = t && [t.x + t.p[0], t.y + t.p[1], t.z + t.p[2]]; this.hakT = this.zeit + .25; this.baut = 1; ton('schwung'); if (!t || Math.hypot(P[0] - o[0], P[1] - o[1], P[2] - o[2]) > A.weit) { ton('nein'); this.hud.sag('Dort findet der Haken keinen Halt. Ziel auf eine Wand oder Decke in Reichweite.', 2400); return; }
    // die Kamera steht vielleicht hinter der Figur: gezählt wird, was die Figur wirklich trifft
    const r = P.map((a, i) => a - o[i]), l = Math.hypot(...r) || 1, q = strahl(this.welt.hol, o, r.map(a => a / l), l + .6) || t, Z = [q.x + q.p[0], q.y + q.p[1], q.z + q.p[2]], n = q.n;
    this.gl = 0; p.flug = false; this.hak = { z: Z, n, b: [q.x, q.y, q.z], v: A.v, t: 0, an: 0, fest: 0, los: 0, flug: Math.min(.16, l / 90), nah: 1e9 }; this.tat('haken'); ton('haken'); this.staub({ x: Z[0] - .5, y: Z[1] - .5, z: Z[2] - .5 }, stoff(q.v), 7, .15);
    const m = { art: 'seil', o: o.map(rot), z: Z.map(rot), nr: this.ko?.nr || 0 }; this.seil(m); this.zeigAn(m);
  },
  hakenLos(still) { const m = { art: 'seil', o: [this.p.x, this.p.y, this.p.z].map(rot), z: 0, nr: this.ko?.nr || 0 }; this.hak = null; this.seil(m); this.zeigAn(m); if (!still) ton('feder'); },
  // zieht die Figur zum Haken. Läuft statt bewege()
  hakTick(dt, e) {
    const p = this.p, H = this.hak, hol = this.welt.hol, [nx, ny, nz] = H.n; H.t += dt; p.landung = 0; p.boden = false; p.leiter = false; p.nass = false; p.vy = 0; this.sanft = 1; this.satzT = 0; if (p.tot || p.reit || p.fahr || p.sitz || p.lift) return this.hakenLos(1);
    if (!e.sprung) H.los = 1; const ab = e.ab && H.t > .15, springt = e.sprung && H.los; if (ab || springt) { const s = -Math.sin(p.yaw), c = -Math.cos(p.yaw), k = springt ? 6 : 0; Object.assign(p, { vx: s * k + nx * (springt ? 2 : 0), vz: c * k + nz * (springt ? 2 : 0), vy: springt ? (ny < 0 ? 1 : 8.2) : -.5 }); this.hakenLos(); return; }
    if (H.t < H.flug) return; if (stoff(hol(...H.b)) === 0) return this.hakenLos(); const x = H.z[0] + nx * .36, z = H.z[2] + nz * .36, y = ny < 0 ? H.z[1] - 1.82 : ny > 0 ? H.z[1] + .02 : H.z[1] - 1.25;
    if (H.an) { if (!passt(hol, p.x, p.y, p.z)) this.hakenLos(); else if (this.zeit % 1.6 < dt && Math.random() < .5) p.weg = (p.weg || 0); return; }
    const d = [x - p.x, y - p.y, z - p.z], l = Math.hypot(...d), s = Math.min(l, H.v * dt * Math.min(1, .35 + H.t * 2.2)); if (l > .02) for (let n = Math.ceil(s / .2), i = 0; i < n; i++) { const q = d.map(a => a / l * s / n); if (passt(hol, p.x + q[0], p.y + q[1], p.z + q[2])) { p.x += q[0]; p.y += q[1]; p.z += q[2]; } else { let g = 0; for (const [a, b, c] of [[0, q[1], 0], [q[0], 0, 0], [0, 0, q[2]]]) if ((a || b || c) && passt(hol, p.x + a, p.y + b, p.z + c)) { p.x += a; p.y += b; p.z += c; g = 1; } if (!g) { H.fest = 1; break; } } }
    const r = Math.hypot(x - p.x, y - p.y, z - p.z); if (r > H.nah - .004) H.steht = (H.steht || 0) + dt; else { H.steht = 0; H.nah = r; } if (r > .12 && (H.steht || 0) < .16) return;
    // angekommen: oben auf die Kante, auf den Boden oder hängen bleiben
    if (ny > 0) { p.vy = 0; return this.hakenLos(1); } const [a, b, c] = H.b; if (!ny) for (let h = 0; h < 2; h++) if (fest(hol(a, b + h, c)) && !fest(hol(a, b + h + 1, c)) && !fest(hol(a, b + h + 2, c)) && p.y > b + h - 1.6 && !fest(hol(B(p.x), B(p.y + 2.2), B(p.z)))) { Object.assign(p, { vy: Math.sqrt(2 * SP.g * (Math.max(.3, b + h + 1 - p.y) + .55)) + .6, vx: -nx * 3.4, vz: -nz * 3.4 }); this.hakZug = [-nx, -nz, this.zeit + .8]; return this.hakenLos(); }
    if (r > 1.6) return this.hakenLos(); H.an = 1; ton('landung'); if (!p.tat.hakTipp) { p.tat.hakTipp = 1; this.hud.sag('Du hängst fest und hast die Hände frei zum Bauen. Springen stößt dich ab, der Pfeil nach unten lässt los.', 7000); }
  },
  seil(m) { let s = this.seile.get(m.nr); if (!m.z) { if (s) s.o.visible = false; return; } if (!s) { const o = new THREE.Group(), a = new THREE.Mesh(this.seilG, this.fm), b = new THREE.Mesh(this.hakenG, this.fm); a.frustumCulled = b.frustumCulled = false; b.layers.enable(1); o.add(a, b); this.sz.add(o); this.seile.set(m.nr, s = { o, a, b }); } s.o.visible = true; s.z = m.z; s.t = 0; },
  // ---- Wünsche für bewege() ----
  tiefeKraefte(w, e) {
    const p = this.p; if (this.klebT > this.zeit) { w.v = Math.min(w.v || SP.geh, 1.5); w.sprung = false; w.lauf = false; if (Math.random() < .2) this.mb.auf([p.x, p.y, p.z], 'feder', 1, .7, .3); } const g = this.graber() && e.abbau; if (g) w.v = Math.min(w.v || 3.4, 3.4);
    if (this.hakZug) { if (this.zeit > this.hakZug[2] || p.boden) this.hakZug = null; else { w.x = this.hakZug[0]; w.z = this.hakZug[1]; w.v = 3.4; w.auto = 1; } }
  },
  kleben() { this.klebT = this.zeit + 2.4; ton('platsch'); this.spritz(this.p.x, this.p.y + .6, this.p.z, [0xa6fff2, 0xffffff], 14, 1); if (!this.p.tat.klebTipp) { this.p.tat.klebTipp = 1; this.hud.sag('Klebrige Fäden! Du kommst kaum voran, bis sie reißen. Dreh dich um und wehre dich.', 4500); } },
  // ---- Graben auf dem Wühlbären ----
  wuehle(dt, e) {
    const r = this.reitTier(); if (!r || !WESEN[r.art].graeber) return false; r.gr = Math.max(0, (r.gr || 0) - dt); if (!e.abbau || this.essT || this.zt && WESEN[this.zt.art]?.boese) return false; r.gr = .25; this.abbau = null; if ((this.wuT -= dt) > 0) return true; this.wuT = .26;
    const p = this.p, W = this.welt, hol = W.hol, s = -Math.sin(p.yaw), c = -Math.cos(p.yaw), quer = Math.abs(s) > Math.abs(c) ? [0, 1] : [1, 0], vor = quer[0] ? [0, Math.sign(c)] : [Math.sign(s), 0], h0 = p.pitch > .42 ? 1 : p.pitch < -.5 ? -1 : 0, X = B(p.x), Y = B(p.y + .1), Z = B(p.z), l = [], da = new Set(), raus = {}; let hart = 0; const oben = h0 > 0; // Rampe: Platz über dem Kopf, eine Stufe bleibt stehen
    for (let t = oben ? 0 : 1; t < 3 && (!l.length || oben && t < 2); t++) for (let a = -1; a < 2; a++) for (let h = oben ? t < 2 ? [2, 1][t] : 2 : h0; h < (oben ? 4 + t : 3); h++) { const q = [X + vor[0] * t + quer[0] * a, Y + h, Z + vor[1] * t + quer[1] * a], v = hol(...q); if (!v || q[1] < 2 || da.has(q.join())) continue; if (!grabbar(v) || this.gen.ruineBei(q[0], q[2])) { if (fest(v)) hart = 1; continue; } for (const f of folgen(hol, ...q)) { const k = f.slice(0, 3).join(), a2 = hol(f[0], f[1], f[2]); if (da.has(k)) continue; da.add(k); if (a2 && a2 !== f[3] && !S[stoff(a2)].nutz) { l.push(f); for (const [m, n] of beute(a2, PRANKE)) raus[m] = (raus[m] || 0) + n; } } }
    if (!l.length) { if (hart && !(this.wuN > this.zeit)) { this.wuN = this.zeit + 4; ton('prallt'); this.hud.sag('Daran kratzt er nur. Gebautes und Urfels lässt ein Wühlbär stehen.', 2600); } return true; }
    this.aendere(l, () => { if (!this.frei) this.gibAn(0, Object.entries(raus).map(([m, n]) => [+m, n])); }); ton('graben'); this.ruck = .5; for (let i = 0; i < 4 && i < l.length; i++) { const q = l[i * 2 % l.length]; this.staub({ x: q[0], y: q[1], z: q[2] }, ID.tfels, 5, .9); } this.tat('wuehlritt'); return true;
  },
  // ---- Klang ----
  // Kristall angeschlagen. o = Stelle des Blocks
  klang(t) { const n = S[stoff(t.v)].klang, m = { art: 'ton', o: [t.x + .5, t.y + .3, t.z + .5], n, nr: this.ko?.nr || 0 }; if ((this.klT || 0) > this.zeit) return; this.klT = this.zeit + .18; this.tonBild(m); this.zeigAn(m); this.klangZaehl(m, true); if (this.imDom(t.x, t.z)) this.magieBitte({ a: 'ton', n, o: m.o }); },
  imDom(x, z) { const K = this.gen.kristall.krater; return Math.hypot(x - K.x, z - K.z) < K.R + 5; },
  tonBild(m) { const d = Math.hypot(m.o[0] - this.p.x, m.o[1] - this.p.y, m.o[2] - this.p.z); if (d > 42) return; ton('klang', m.n); this.mb.ring(m.o, TON[m.n].f, m.gross ? 3.4 : 2.2, .7); this.spritz(m.o[0], m.o[1] + .5, m.o[2], [TON[m.n].f, 0xffffff], m.gross ? 12 : 7, .7); },
  kammer(x, z) { const R = this.gen.ruineBei(x, z); return R?.tiefe && R.art === 1 && R.tor ? R : null; },
  kammerZu(R) { return stoff(this.welt.hol(...R.tor[0])) === ID.klangtor; },
  klangFest(t) { const s = S[stoff(t.v)]; if (!s.klang) return false; const R = this.kammer(t.x, t.z); return !!R && this.kammerZu(R) || this.gen.kristall.toene.some(q => q.x === t.x && q.y === t.y && q.z === t.z); },
  lausche(t) {
    const R = this.kammer(t.x, t.z); ton('tipp'); if (!R) return this.hud.sag('Der Stein schweigt.', 1800); if (!this.kammerZu(R)) return this.hud.sag('Der Stein summt zufrieden. Die Kammer steht offen.', 2400); if (this.spielL.length) return;
    const L = lied(R), K = []; for (let x = -11; x < 12; x++) for (let z = -11; z < 12; z++) for (let y = 0; y < 4; y++) { const v = this.welt.hol(R.x + x, R.y + y, R.z + z), n = S[stoff(v)]?.klang; if (n) K[n] = [R.x + x + .5, R.y + y + .3, R.z + z + .5]; } this.spielL = L.map((n, i) => ({ t: .35 + i * .62, i, n, o: K[n], s: [t.x + .5, t.y + .9, t.z + .5] })); this.noten = { k: R.k, L, n: 0, hell: -1, bis: this.zeit + 90, x: R.x, z: R.z }; this.notenBild(); if (!this.p.tat.liedTipp) { this.p.tat.liedTipp = 1; this.hud.sag('Merk dir die Reihenfolge. Dann schlag die Kristalle in derselben Folge an.', 6000); }
  },
  klangZaehl(m, ich) {
    const R = this.kammer(m.o[0], m.o[2]); if (!R || this.spielL.length || !this.kammerZu(R)) return; const L = lied(R); if (this.noten?.k !== R.k) this.noten = { k: R.k, L, n: 0, hell: -1, x: R.x, z: R.z }; const N = this.noten; N.bis = this.zeit + 90; if (L[N.n] === m.n) N.n++; else { const war = N.n; N.n = L[0] === m.n ? 1 : 0; N.falsch = this.zeit; if (ich) { setTimeout(() => this.an && ton('nein'), 260); if (war || !N.n) this.hud.sag('Das war nicht der nächste Ton. Berühre den singenden Stein und hör noch einmal zu.', 3400); } } this.notenBild();
    if (N.n < L.length) return; this.noten.bis = this.zeit + 2; if (ich) this.aendere(R.tor.map(q => [...q, 0])); this.tat('klangkammer'); setTimeout(() => { if (!this.an) return; ton('kammer'); this.ruck = 1; for (const q of R.tor) this.staub({ x: q[0], y: q[1], z: q[2] }, ID.klangtor, 16, .9); this.mb.ring([R.tor[0][0] + .5, R.tor[0][1], R.tor[0][2] + .5], 0xffffff, 6, 1.1); this.hud.sag('Die Kammer hat dein Lied erkannt und öffnet sich.', 4500); }, 420);
  },
  // die Tonfolge als farbige Zeichen, damit es auch ohne Ton geht
  notenBild() { const N = this.noten, e = $('#noten'); e.classList.toggle('an', !!N); if (!N) return; const sp = this.spielL.length > 0; e.classList.toggle('falsch', N.falsch > this.zeit - .5); e.innerHTML = `<small>${sp ? 'Hör zu' : N.n >= N.L.length ? 'Geschafft' : 'Spiel nach'}</small>` + N.L.map((n, i) => { const an = sp ? i === N.hell : i < N.n; return `<i class="${an ? 'an t' + n : ''}"></i>`; }).join(''); },
  // ---- jeden Schritt ----
  tiefeTick(dt) {
    const p = this.p; for (const q of this.spielL) q.t -= dt; while (this.spielL.length && this.spielL[0].t <= 0) { const q = this.spielL.shift(); if (q.n) { if (this.noten) this.noten.hell = q.i; const m = { art: 'ton', o: q.o || q.s, n: q.n, gross: 1, vor: 1 }; this.tonBild(m); this.zeigAn(m); this.mb.ring(q.s, TON[q.n].f, 1.6, .6); if (!this.spielL.length) this.spielL.push({ t: .7, n: 0 }); } this.notenBild(); }
    const N = this.noten; if (N && (N.bis < this.zeit || Math.hypot(N.x - p.x, N.z - p.z) > 17)) { this.noten = null; this.spielL = []; this.notenBild(); } else if (N?.falsch && N.falsch < this.zeit - .5) { N.falsch = 0; this.notenBild(); }
    if (!this.imKristall()) return; if (this.teil.length < 110 && Math.random() < dt * 7) { const a = Math.random() * 6.283, d = 4 + Math.random() * 12, f = { pilzwald: 0x46e0d2, kristallgarten: 0xb07cff, wurzelhalle: 0xff9ac8, sternsee: 0x7fb4ff }[this.biomK] || 0x9ff0e0; this.teil.push({ p: new THREE.Vector3(p.x + Math.cos(a) * d, p.y + Math.random() * 6 - .5, p.z + Math.sin(a) * d), v: new THREE.Vector3((Math.random() - .5) * .4, .15 + Math.random() * .3, (Math.random() - .5) * .4), f: [(f >> 16) / 255 * 1.6, (f >> 8 & 255) / 255 * 1.6, (f & 255) / 255 * 1.6], g: .035 + Math.random() * .03, t: 2 + Math.random() * 2, l: 3, w: Math.random() * 6, steigt: 1 }); }
  },
  tiefeBild(dt) {
    for (const [nr, s] of this.seile) { if (!s.o.visible) continue; if (!this.an) { s.o.visible = false; continue; } const ich = nr === (this.ko?.nr || 0), q = ich ? null : this.ko?.mit.get(nr); if (ich ? !this.hak || (this.hak.an && this.ich) : !q || q.tot) { s.a.visible = s.b.visible = false; if (!(ich && this.hak)) s.o.visible = false; continue; } s.a.visible = s.b.visible = true; s.t += dt; const a = ich ? (this.ich ? (() => { const v = this.stabSpitze(); v[1] -= .28; return v; })() : [this.p.x, this.p.y + 1.35, this.p.z]) : [q.x, q.y + 1.35, q.z], r = s.z.map((c, i) => c - a[i]), l = Math.hypot(...r) || .01, f = Math.min(1, s.t / Math.min(.16, l / 90 + .02)), V = new THREE.Vector3(...r).divideScalar(l); s.a.position.set(...a); s.a.scale.set(1, l * f, 1); s.a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V); s.b.position.set(a[0] + r[0] * f, a[1] + r[1] * f, a[2] + r[2] * f); s.b.quaternion.copy(s.a.quaternion); }
  },
  // Zeichen von Mitspielern: Töne und Seile
  tiefeZeig(m, fremd) { if (m.art === 'seil') { if (fremd) { this.seil(m); if (m.z && Math.hypot(m.o[0] - this.p.x, m.o[2] - this.p.z) < 20) ton('haken'); } return true; } if (m.art === 'ton') { if (fremd) { this.tonBild(m); if (!m.vor) this.klangZaehl(m, false); } return true; } return false; },
  // ---- Mornak ----
  stimmgabel() {
    if (this.herde.l.some(w => w.art === 'mornak' && !w.tot)) return this.hud.sag('Die Stimmgabel zittert noch. Er ist schon da!'); const [k, n] = MORNAK.opfer, hat = this.p.beutel[ID[k]] || 0, frei = this.frei || this.w.opferK;
    this.fenster.gabel(frei, hat, n, () => { if (!frei) { if (hat < n) return; nimmWeg(this.p.beutel, ID[k], n); this.hud.zeig(); } this.menue.zu(); ton('klang', 1); this.magieBitte({ a: 'ruf', b: 'mornak', gab: frei ? 0 : 1 }); });
  },
  tiefenTun(wer, m) {
    if (m.a === 'ton') { const r = this.herde.mornakTon(m.n, m.o[0], m.o[2]); if (r === 1 && !(this.faT > this.zeit)) { this.faT = this.zeit + 12; this.sagAn(wer, 'Falsche Farbe. Der Ton lockt ihn nur an!'); } return; }
    const w = this.w, K = this.gen.kristall.krater, zur = () => this.gibAn(wer, [[ID[MORNAK.opfer[0]], MORNAK.opfer[1]]]); if (!this.herde.rufMornak(K.x + .5, K.y + 1.02, K.z + .5)) { if (m.gab) zur(); this.sagAn(wer, 'Er ist schon da.'); return; } if (w.opferK && m.gab) zur(); w.opferK = 1; this.glutMeld();
  },
  tiefenBoss(e) {
    const q = e.w; if (e.was === 'da') { this.bossV = 0; ton('boss'); this.ruck = 2; setTimeout(() => this.an && ton('ruf', 'mornak'), 900); this.hud.ort('Mornak, der Lauscher'); this.mb.ring([q.x, q.y, q.z], 0xb07cff, 9, 1.6); this.spritz(q.x, q.y + .4, q.z, [0x4c4568, 0x2a2539, 0xb07cff], 40, 3); setTimeout(() => this.an && !this.p.tot && this.hud.sag('Er ist blind und hört nur. Wer rennt, den jagt er. Schlag den Kristall an, dessen Farbe auf seinem Rücken leuchtet!', 8500), 3200); }
    else if (e.was === 'geht') this.hud.sag('Mornak rollt sich unter dem Boden zusammen. Die Stimmgabel schwingt noch, du kannst ihn jederzeit wieder rufen.', 7000);
    else if (e.was === 'farbe') { ton('klang', e.n); const t = this.gen.kristall.toene[e.n - 1]; for (const i of [0, 420, 840]) setTimeout(() => this.an && this.mb.ring([t.x + .5, t.y + .1, t.z + .5], TON[e.n].f, 3.6, .8), i); }
    else if (e.was === 'ton') { ton('kammer'); this.mb.ring([e.x, e.y + .1, e.z], TON[e.n].f, 8, 1); this.spritz(e.x, e.y + 2.2, e.z, [TON[e.n].f, 0xffffff], 26, 2); }
    else if (e.was === 'einschlag') { ton('rums'); this.ruck = Math.max(.4, 2 - Math.hypot(e.x - this.p.x, e.z - this.p.z) / 12); this.spritz(e.x, e.y + .8, e.z, [0x4c4568, 0x2a2539, 0xb07cff], 26, 2); }
  },
  tiefenTot(e) { this.w.opferK = this.ko?.gast ? this.w.opferK : 0; this.tat('mornak'); ton('kammer'); ton('fertig'); this.mb.ring([e.w.x, e.w.y + .2, e.w.z], 0xffffff, 14, 1.8); this.mb.auf([e.w.x, e.w.y + 1, e.w.z], 'feder', 50, 4, 2); if (!this.ko?.gast) this.glutMeld(); [1, 2, 3, 4, 3, 1].forEach((n, i) => setTimeout(() => this.an && ton('klang', n), 900 + i * 520)); setTimeout(() => this.an && this.hud.sag('Mornak legt den Kopf auf die Pfoten und summt ein Lied. Es ist das Lied, das Jette ihm vorgesungen hat. Dann schiebt er dir etwas zu, das er die ganze Zeit gewärmt hat.', 10500), 1500); },
};
export function kristall(K) { for (const k in M) { if (k in K.prototype) throw Error('Name doppelt: ' + k); K.prototype[k] = M[k]; } }
void KRISTALL;
