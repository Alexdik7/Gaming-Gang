// Bauhilfe im Spiel: Zeichnen, Kopieren, Baupläne, Spiegelbau, Rückgängig, Drehen, Aufnehmen, Hinsetzen
// this.bh = aktive Hilfe oder null: { art: form | plan | kopie | raeumen | drehen, a, b = Ecken, h = Höhe, k = Zeichenhilfe, p = Plan, o = Platz des Plans }
import * as THREE from 'three'; import { H, SP } from './config.js'; import { S, ID, pack, stoff, form, lage, ersetzbar, partner, RI } from './data/blocks.js'; import { I } from './data/dinge.js';
import { imWeg, passt } from './sim/koerper.js'; import { nimmWeg } from './sim/regeln.js'; import { HILFEN, GROSS, VIEL, zeichne, kopiere, drehP, spiegelP, kostet, bedarf, offen, bilder, mitBildern, naechste } from './sim/bauplan.js';
import { planNetz } from './world/mesh.js'; import { netzGeo } from './world/welt.js'; import { blockMaterial } from './render/licht.js'; import { ton } from './audio.js';
const $ = s => document.querySelector(s), K = c => c[0] + ',' + c[1] + ',' + c[2];
const M = {
  bh: null, bq: null,
  bauStart() {
    this.sp = { art: '', x: 0, z: 0 }; this.zur = []; const m = blockMaterial(this.tex); m.transparent = true; m.uniforms.uDeck.value = .62; m.uniforms.uEigen.value.set(1, .3); this.planG = new THREE.Mesh(new THREE.BufferGeometry(), m); this.planG.scale.setScalar(1 / 128); this.planG.frustumCulled = false; this.planG.renderOrder = 6; this.planG.visible = false; this.sz.add(this.planG);
    this.kasten = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0x6fe3d6, transparent: true, depthTest: false })); this.kasten.visible = false; this.kasten.renderOrder = 7; this.sz.add(this.kasten);
    const g = new THREE.PlaneGeometry(40, 24), sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 u; void main(){ u=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; void main(){ vec2 g=abs(fract(u)-.5); float l=smoothstep(.46,.5,max(g.x,g.y)),r=1.-smoothstep(6.,19.,length(u*vec2(1.,1.5))); gl_FragColor=vec4(.43,.89,.84,(.1+l*.3)*r); }' }); this.spE = [0, 1].map(i => { const q = new THREE.Mesh(g, sm); q.rotation.y = i ? 0 : Math.PI / 2; q.visible = false; q.renderOrder = 6; this.sz.add(q); return q; });
    $('#leiste').addEventListener('click', e => { const b = e.target.closest('[data-b]')?.dataset.b; if (b) { ton('tipp'); this.leisteTipp(b); } }); $('#kHilfe').onclick = () => this.bauhilfe.auf();
  },
  bauWeg() { this.bh = null; this.bq = null; this.zur = []; this.sp.art = ''; this.p.sitz = null; this.leiste(); },
  // ---- Bauhilfe an, aus, Antippen ----
  hilfe(art, o = {}) { this.bh = art ? { art, h: 1, a: null, b: null, dy: 0, ...o } : null; if (this.bh) this.abbau = null; this.leiste(); },
  hilfeZiel(z) {
    const B = this.bh, t = this.ziel(z, 30); if (t) { const c = [t.x, t.y, t.z]; if (B.art === 'drehen') return c; if (!ersetzbar(t.v) && (B.art === 'form' || B.art === 'plan' || t.n[1] > 0)) for (let i = 0; i < 3; i++) c[i] += t.n[i]; return c[1] > 0 && c[1] < H ? c : null; }
    if (!B.a || B.b) return null; const d = this.richtung(z), o = this.cam.position, q = (B.a[1] + .5 - o.y) / d.y; return q > 0 && q < 40 ? [Math.floor(o.x + d.x * q), B.a[1], Math.floor(o.z + d.z * q)] : null; // in die Luft gezielt: auf Höhe der ersten Ecke
  },
  eng(a, b) { return b.map((v, i) => i === 1 ? v : Math.max(a[i] - GROSS + 1, Math.min(a[i] + GROSS - 1, v))); },
  hilfeTipp(z) {
    const B = this.bh, c = this.hilfeZiel(z); if (!c) { if (!z) ton('nein'); return; } ton('tipp'); this.baut = .6;
    if (B.art === 'drehen') { const v = this.welt.hol(...c), n = naechste(v); if (n === null) { ton('nein'); this.hud.sag(S[stoff(v)]?.paar ? 'Türen und Betten drehst du, indem du sie neu hinstellst.' : 'Dieser Block sieht von allen Seiten gleich aus.', 1800); return; } if (Math.hypot(c[0] + .5 - this.p.x, c[1] - this.p.y - 1, c[2] + .5 - this.p.z) > SP.weite + 1.5) { this.hud.sag('Geh näher heran.', 1400); return; } if (imWeg(this.p, { x: c[0], y: c[1], z: c[2], v: n })) { ton('nein'); return; } this.merke([[...c, v, n]]); this.aendere([[...c, n]]); ton('setz', S[stoff(v)].ton); return; }
    if (B.art === 'plan') { B.o = this.planOrt(c); }
    else if (!B.a || B.b) { if (B.art === 'form' && !this.formWert()) return; B.a = c; B.b = null; }
    else { B.b = this.eng(B.a, c); if (B.art === 'kopie' || B.art === 'raeumen') B.h = this.hoeheVon(B); }
    this.leiste();
  },
  planOrt(c) { const g = this.bh.p.gr; return [c[0] - (g[0] >> 1), c[1] + this.bh.dy, c[2] - (g[2] >> 1)]; },
  // Höhe des Höchsten, was in der Fläche steht
  hoeheVon(B) { const y0 = Math.min(B.a[1], B.b[1]); let h = 1; for (let x = Math.min(B.a[0], B.b[0]); x <= Math.max(B.a[0], B.b[0]); x++) for (let z = Math.min(B.a[2], B.b[2]); z <= Math.max(B.a[2], B.b[2]); z++) for (let y = Math.min(H - 1, y0 + 31); y > y0 + h - 1; y--) { const s = S[stoff(this.welt.hol(x, y, z))]; if (s && s.art !== 'wasser') { h = y - y0 + 1; break; } } return h; },
  // Stoff für Zeichenhilfen: was in der Hand liegt
  formWert() { const m = this.hud.stoff, s = S[m], B = this.bh, dach = B.k === 'sattel' || B.k === 'walm'; if (!m || !this.hud.menge(m)) { this.hud.sag('Wähle unten zuerst einen Baustoff aus.', 2200); return 0; } if (s.paar || s.art === 'kraut' || s.nurForm || (dach && !s.form)) { this.hud.sag('Das geht mit ' + s.name + ' nicht. Nimm einen Baustoff.', 2200); return 0; } return pack(m, s.form ? this.hud.form : 0, B.l || 0); },
  ecken() { const B = this.bh; if (!B?.a) return null; const b = B.b || B.c || B.a, y = Math.min(B.a[1], B.art === 'form' ? B.a[1] : b[1]) + B.dy; return [[B.a[0], y, B.a[2]], [b[0], y, b[2]]]; },
  zellen() { const B = this.bh, e = this.ecken(); if (B.art === 'plan') { const o = B.o || B.c; return o ? B.p.l.map(([x, y, z, v]) => [x + o[0], y + o[1], z + o[2], v]) : []; } if (!e) return []; if (B.art === 'form') { const v = this.hud.stoff && !S[this.hud.stoff].paar ? pack(this.hud.stoff, S[this.hud.stoff].form ? this.hud.form : 0, B.l || 0) : 0; return v ? zeichne(B.k, e[0], e[1], B.h, v) : []; } return []; },
  leisteTipp(b) {
    const B = this.bh; if (b === 'zu') { if (this.bq) { this.bq.aus = 1; return; } this.hilfe(null); } else if (b === 'zur') this.zurueck(); else if (!B) return;
    else if (b === 'mehr' || b === 'weniger') { B.h = Math.max(1, Math.min(40, B.h + (b === 'mehr' ? 1 : -1))); } else if (b === 'hoch' || b === 'tief') { const d = b === 'hoch' ? 1 : -1; B.dy += d; if (B.o) B.o = [B.o[0], B.o[1] + d, B.o[2]]; else if (B.art !== 'plan') B.h = Math.max(1, B.h - d); }
    else if (b === 'dreh') this.planNeu(drehP(B.p)); else if (b === 'spiegel') this.planNeu(spiegelP(B.p)); else if (b === 'lage') { B.l = (B.l || 0) + 1 & 7; } else if (b === 'merken') { this.bauhilfe.merken(); return; } else if (b === 'bedarf') { this.bauhilfe.liste(B.p); return; } else if (b === 'los') this.hilfeLos();
    this.leiste();
  },
  planNeu(p) { const B = this.bh, o = B.o, g = B.p.gr; B.p = p; if (o) B.o = [o[0] + (g[0] >> 1) - (p.gr[0] >> 1), o[1], o[2] + (g[2] >> 1) - (p.gr[2] >> 1)]; },
  hilfeLos() {
    const B = this.bh, e = this.ecken(); if (this.bq) return;
    if (B.art === 'plan') { const o = B.o || B.c; if (!o) { ton('nein'); this.hud.sag('Tippe auf die Stelle, an der es stehen soll.', 2000); return; } B.o = o; this.setzeListe(mitBildern(this.zellen(), this.sp)); return; }
    if (!B.b) { ton('nein'); this.hud.sag(B.a ? 'Tippe jetzt auf die zweite Ecke.' : 'Tippe auf die erste Ecke.', 1800); return; }
    if (B.art === 'form') { if (!this.formWert()) return; if (this.setzeListe(mitBildern(this.zellen(), this.sp))) B.a = B.b = null; }
    else if (B.art === 'kopie') { const p = kopiere(this.welt.hol, ...e, B.h); if (!p) { ton('nein'); this.hud.sag('Hier steht nichts zum Kopieren.', 1800); return; } if (p.l.length > VIEL * 2) { this.hud.sag('Das ist zu groß. Nimm einen kleineren Bereich.', 2400); return; } ton('fertig'); this.hilfe('plan', { p, o: [Math.min(e[0][0], e[1][0]), e[0][1], Math.min(e[0][2], e[1][2])], neu: 1 }); this.bh.o = null; this.hud.sag(`${p.l.length} Blöcke gemerkt. Tippe dorthin, wo die Kopie stehen soll.`, 3600); }
    else if (B.art === 'raeumen' && this.frei) { const l = []; for (let x = Math.min(e[0][0], e[1][0]); x <= Math.max(e[0][0], e[1][0]); x++) for (let z = Math.min(e[0][2], e[1][2]); z <= Math.max(e[0][2], e[1][2]); z++) for (let y = Math.min(H - 1, e[0][1] + B.h - 1); y >= Math.max(1, e[0][1]); y--) if (stoff(this.welt.hol(x, y, z)) && l.length < VIEL * 2) l.push([x, y, z, 0]); if (this.setzeListe(mitBildern(l, this.sp), 1)) B.a = B.b = null; }
  },
  // ---- Ein ganzer Auftrag wächst Schicht für Schicht ----
  setzeListe(l, weg) {
    if (this.bq) return false; const W = this.welt; l = l.filter(c => W.da(c[0], c[2])); if (l.length > VIEL * 4) { ton('nein'); this.hud.sag('Das ist zu groß auf einmal.', 2000); return false; } const [auf, zu] = offen(W.hol, l, this.frei), da = new Map(auf.map(c => [K(c), c])), weise = [], fehlt = new Map(), rest = { ...this.p.beutel };
    for (const c of auf.sort((a, b) => weg ? b[1] - a[1] : a[1] - b[1] || a[0] + a[2] - b[0] - b[2])) { if (!da.delete(K(c))) continue; const u = [c], w = partner(c[3]), q = w && da.get((c[0] + w[0]) + ',' + (c[1] + w[1]) + ',' + (c[2] + w[2])); if (q) { da.delete(K(q)); u.push(q); } if (!this.frei) { const m = kostet(c[3]) || (q && kostet(q[3])); if (m && !(rest[m] > 0)) { fehlt.set(m, (fehlt.get(m) || 0) + 1); continue; } if (m) rest[m]--; } weise.push(u); }
    if (!weise.length) { ton('nein'); this.hud.sag(fehlt.size ? 'Dir fehlt: ' + this.nenne(fehlt) : zu.length ? 'Dort ist kein Platz. Räum die Stelle zuerst frei.' : 'Das steht hier schon.', 3200); return false; }
    this.bq = { l: weise, i: 0, t: 0, n: Math.max(5, Math.ceil(weise.length / 26)), op: [], fehlt, zu: zu.length, weg, im: 0 }; this.leiste(); return true;
  },
  nenne(m) { const l = [...m].sort((a, b) => b[1] - a[1]); return l.slice(0, 3).map(([k, n]) => `${n} × ${I(k).name}`).join(', ') + (l.length > 3 ? ` und ${l.length - 3} weitere Sorten` : ''); },
  bauTick(dt) {
    const q = this.bq; if (!q || (q.t -= dt) > 0) return; q.t = .085; const l = [], W = this.welt, zahl = {};
    if (!q.aus) for (const u of q.l.slice(q.i, q.i += q.n)) { if (!q.weg && u.some(c => { const b = { x: c[0], y: c[1], z: c[2], v: c[3] }; return imWeg(this.p, b) || this.mitIm(b); })) { q.im++; continue; } if (!this.frei) { let fehl = 0; for (const c of u) { const m = kostet(c[3]); if (m) { if (!nimmWeg(this.p.beutel, m, 1)) fehl = 1; else zahl[m] = (zahl[m] || 0) + 1; } } if (fehl) continue; } for (const c of u) { q.op.push([c[0], c[1], c[2], W.hol(c[0], c[1], c[2]), c[3]]); l.push(c); } }
    if (l.length) { const war = l.map(c => W.hol(c[0], c[1], c[2])); this.aendere(l, null, () => { for (const m in zahl) this.hud.nimm(+m, zahl[m]); }); const i = l.length >> 1, c = l[i], m = stoff(c[3]) || stoff(war[i]); if (m) { ton(q.weg ? 'bruch' : 'setz', S[m].ton); for (const j of [0, i]) { const d = l[j], v = stoff(d[3]) || stoff(war[j]); if (v && S[v].art !== 'wasser') this.staub({ x: d[0], y: d[1], z: d[2] }, v, 7, 1); } } this.baut = 1; if (!this.frei) { this.hud.zeig(); this.hk = ''; this.handNeu(); } }
    if (q.i >= q.l.length || q.aus) { this.bq = null; const n = q.op.length; if (n) this.merke(q.op); for (const m of new Set(q.op.map(c => kostet(c[4])))) if (m) this.tat('bau' + m); ton('fertig'); const T = []; if (q.fehlt.size) T.push('Dir fehlt noch: ' + this.nenne(q.fehlt) + '.'); if (q.zu) T.push(`${q.zu} Stellen waren belegt.`); if (q.im) T.push(`${q.im} Blöcke sind offen, weil jemand im Weg steht.`); this.hud.sag(q.aus ? 'Angehalten.' : q.weg ? 'Geräumt.' : T.length ? T.join(' ') : `Fertig, ${n} Blöcke.`, T.length ? 5200 : 1800); this.leiste(); }
  },
  // ---- Rückgängig: merkt sich, was vorher da war ----
  merke(op) { this.zur.push(op); if (this.zur.length > 60) this.zur.shift(); },
  zurueck() {
    if (this.bq) { this.bq.aus = 1; return; } const op = this.zur.pop(); if (!op) { ton('nein'); this.hud.sag('Es gibt nichts zurückzunehmen.', 1600); return; } const W = this.welt, l = op.filter(c => W.hol(c[0], c[1], c[2]) === c[4] && !(imWeg(this.p, { x: c[0], y: c[1], z: c[2], v: c[3] }) || this.mitIm({ x: c[0], y: c[1], z: c[2], v: c[3] }))).reverse();
    if (!l.length) { this.hud.sag('Dort hat sich inzwischen etwas geändert.', 2000); return; } for (let i = 0; i < l.length; i += 300) { const t = l.slice(i, i + 300); this.aendere(t.map(c => [c[0], c[1], c[2], c[3]]), () => { if (!this.frei) for (const c of t) { const m = kostet(c[4]), v = kostet(c[3]); if (m && (m !== v || form(c[3]) !== form(c[4]))) { this.hud.nimm(m, 1); } } }); } ton('bruch', S[stoff(l[0][4])]?.ton || 'stein'); this.hud.sag('Zurückgenommen.', 1200); this.leiste();
  },
  // ---- Spiegelbau ----
  spiegelBau(art) { this.sp = { art, x: Math.round(this.p.x * 2) / 2, z: Math.round(this.p.z * 2) / 2 }; if (art === 'dreh' && (this.sp.x + this.sp.z) % 1) this.sp.z = Math.floor(this.p.z) + this.sp.x % 1; this.gv = -1; this.leiste(); },
  kopien(l) { return this.sp.art ? bilder(l, this.sp).filter(b => b.every(c => c[1] > 0 && c[1] < H && ersetzbar(this.welt.hol(c[0], c[1], c[2])) && !imWeg(this.p, { x: c[0], y: c[1], z: c[2], v: c[3] }) && !this.mitIm({ x: c[0], y: c[1], z: c[2], v: c[3] }))) : []; },
  aufnehmen() { const z = this.z || this.ziel(null, 8); if (!z) { this.hud.sag('Sieh einen Block an und versuch es noch einmal.', 2000); return; } const m = kostet(z.v) || ID[S[stoff(z.v)].gibt]; if (!m || !this.hud.menge(m)) { ton('nein'); this.hud.sag(`${S[stoff(z.v)].name}: Davon hast du nichts im Beutel.`, 2000); return; } if (S[m].form) this.hud.form = form(z.v); this.hud.greif(m); },
  // ---- Hinsetzen ----
  setzDich(t) { const p = this.p, l = lage(t.v) & 3, v = RI[l + 2 & 3]; p.sitz = [t.x, t.y, t.z, stoff(t.v)]; Object.assign(p, { x: t.x + .5 + v[0] * .05, y: t.y - .24, z: t.z + .5 + v[1] * .05, vx: 0, vy: 0, vz: 0, boden: true, flug: false, yaw: Math.atan2(-v[0], -v[1]) }); this.hud.sag('Zum Aufstehen einfach loslaufen.', 1800); },
  sitzTick(e) { const p = this.p, s = p.sitz, l = lage(this.welt.hol(s[0], s[1], s[2])) & 3; p.boden = true; p.vx = p.vy = p.vz = 0; if (!(e.x || e.z || e.sprung || e.ab) && stoff(this.welt.hol(s[0], s[1], s[2])) === s[3]) return; p.sitz = null; for (const [x, y, z] of [[RI[l + 2 & 3][0], 0, RI[l + 2 & 3][1]], [RI[l + 1 & 3][0], 0, RI[l + 1 & 3][1]], [RI[l + 3 & 3][0], 0, RI[l + 3 & 3][1]], [0, 1, 0], [0, .6, 0]]) if (passt(this.welt.hol, s[0] + .5 + x, s[1] + y + .01, s[2] + .5 + z)) { p.x = s[0] + .5 + x; p.y = s[1] + y + .01; p.z = s[2] + .5 + z; return; } p.y = s[1] + .6; },
  klappe(t) { const k = S[stoff(t.v)].k, v = t.v ^ 4 << 13, l = [[t.x, t.y, t.z, v]]; if (/^(laden|vorhang)/.test(k)) for (const d of [1, -1]) for (let y = t.y + d; this.welt.hol(t.x, y, t.z) === t.v; y += d) l.push([t.x, y, t.z, v]); this.aendere(l); ton(/^vorhang/.test(k) ? 'tritt' : 'tuer', 'laub'); },
  // ---- Bild: Vorschau, Rahmen, Spiegelebene ----
  bauBild(z) {
    const B = this.bh, da = this.an && !this.pause; this.planG.visible = this.kasten.visible = false; const s = this.sp; this.spE.forEach((e, i) => { e.visible = da && !!s.art && (s.art === 'xz' || s.art === 'dreh' || s.art === (i ? 'z' : 'x')); e.position.set(i ? this.p.x : s.x, this.p.y + 3, i ? s.z : this.p.z); }); if (!B || !da) return;
    if (!this.bq) { const c = this.hilfeZiel(null); B.c = B.art === 'plan' ? c && this.planOrt(c) : c && B.a && !B.b ? this.eng(B.a, c) : c; } if (B.art === 'drehen') return; if (B.art === 'form' && !this.hud.stoff) return;
    const e = this.ecken(), frei = !B.a && B.art !== 'plan', o = B.art === 'plan' ? B.o || B.c : frei ? B.c : [Math.min(e[0][0], e[1][0]), e[0][1], Math.min(e[0][2], e[1][2])]; if (!o) return; const g = B.art === 'plan' ? B.p.gr : frei ? [1, 1, 1] : [Math.abs(e[0][0] - e[1][0]) + 1, Math.max(1, B.h), Math.abs(e[0][2] - e[1][2]) + 1];
    if (!this.bq && (B.art === 'plan' || (B.art === 'form' && B.a))) { const sp = this.sp.art, k = B.art === 'plan' ? sp + (sp ? o.join() : '') : [B.k, B.h, this.hud.stoff, this.hud.form, B.l, ...e.flat(), sp].join(); if (k !== this.pk || B.p !== this.pp) { this.pk = k; this.pp = B.p; const l = mitBildern(this.zellen(), this.sp); this.planG.geometry.dispose(); this.planG.geometry = netzGeo(planNetz(l.map(c => [c[0] - o[0], c[1] - o[1], c[2] - o[2], c[3]]))); B.n = l.length; this.leisteText(); } this.planG.visible = B.n > 0; this.planG.position.set(o[0] + .002, o[1] + .002, o[2] + .002); }
    this.kasten.visible = true; this.kasten.position.set(o[0] + g[0] / 2, o[1] + g[1] / 2, o[2] + g[2] / 2); this.kasten.scale.set(g[0] + .03, g[1] + .03, g[2] + .03); this.kasten.material.color.set(B.art === 'raeumen' ? 0xff7a5a : 0x6fe3d6); this.rahmen.visible = false; void z;
  },
  // ---- Leiste unten ----
  leisteText() {
    const t = $('#leiste small'), B = this.bh; if (!t || !B) return; let s = this.bq ? (this.bq.weg ? 'Wird geräumt …' : 'Wird gebaut …') : '';
    if (!s) { const n = B.n ? ` · ${B.n} Blöcke` : '', w = HILFEN.find(q => q[0] === B.k)?.[1]; if (B.art === 'plan') { const f = this.frei || !B.p ? 0 : bedarf(B.p.l).reduce((a, [k, m]) => a + Math.max(0, m - (this.p.beutel[k] || 0)), 0); s = (B.p.name || 'Kopie') + n + (f ? ` · es fehlen ${f}` : '') + (B.o ? '' : ' · Antippen stellt es ab'); } else if (B.art === 'drehen') s = 'Tippe auf einen Block, um ihn zu drehen'; else s = `${B.art === 'form' ? w : B.art === 'kopie' ? 'Kopieren' : 'Räumen'} · ${!B.a ? 'Tippe auf die erste Ecke' : !B.b ? 'Tippe auf die zweite Ecke' : B.art === 'form' ? 'Passt das?' : 'Höhe anpassen'}${B.a && B.art === 'form' ? n : ''}`; } if (t.textContent !== s) t.textContent = s;
  },
  leiste() {
    const e = $('#leiste'), B = this.bh, K = (k, n, svg, an = '') => `<button data-b="${k}" class="${an}" aria-label="${n}">${svg[0] === '<' ? `<svg viewBox="0 0 24 24">${svg}</svg>` : svg}</button>`; document.body.classList.toggle('hda', !!B); document.body.classList.toggle('hilfe', !!B && B.art !== 'form' && B.art !== 'drehen'); $('#kHilfe').classList.toggle('an', !!B || !!this.sp.art); e.classList.toggle('an', !!B); if (!B) { this.pp = this.pk = null; return; }
    const zu = K('zu', 'Beenden', '✕'), zur = K('zur', 'Rückgängig', '<path d="M4 10h10a5 5 0 0 1 0 10H9M8 6l-4 4 4 4"/>'), ohne = B.k === 'kuppel' || B.k === 'sattel' || B.k === 'walm', h = ohne ? '' : K('weniger', 'Niedriger', '−') + `<b aria-label="Höhe">${B.h}</b>` + K('mehr', 'Höher', '+'), auf = K('tief', 'Tiefer setzen', '<path d="M12 5v13M6 12l6 6 6-6"/>') + K('hoch', 'Höher setzen', '<path d="M12 19V6M6 12l6-6 6 6"/>');
    const los = (n, da) => `<button data-b="los" class="gr${da ? '' : ' matt'}">${n}</button>`, l = this.hud.form && S[this.hud.stoff]?.form && !ohne && B.art === 'form' ? K('lage', 'Lage', '<path d="M19 12a7 7 0 1 1-2-5M17 3v4h-4"/>') : '';
    e.innerHTML = `<small></small><div>${B.art === 'drehen' ? zur + zu : B.art === 'plan' ? K('dreh', 'Drehen', '<path d="M19 12a7 7 0 1 1-2-5M17 3v4h-4"/>') + K('spiegel', 'Spiegeln', '<path d="M12 3v18M9 7 3 17h6zM15 7l6 10h-6z"/>') + auf + los('Bauen', 1) + (B.p.fest ? '' : K('merken', 'Als Bauplan speichern', '<path d="M6 3h12v18l-6-5-6 5z"/>')) + (this.frei ? '' : K('bedarf', 'Was gebraucht wird', '<path d="M8 6h12M8 12h12M8 18h12M4 6h0M4 12h0M4 18h0"/>')) + zur + zu : B.art === 'form' ? h + l + los('Bauen', B.b) + zur + zu : auf + h + los(B.art === 'kopie' ? 'Kopieren' : 'Räumen', B.b) + (B.art === 'raeumen' ? zur : '') + zu}</div>`; this.leisteText();
  },
};
export function bauen(C) { for (const k in M) { if (k in C.prototype) throw Error('Name doppelt: ' + k); C.prototype[k] = M[k]; } }
