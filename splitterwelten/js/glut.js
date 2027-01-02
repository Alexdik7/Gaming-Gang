// Reisen in andere Welten und alles, was in der Glutwelt anders ist: Tor, Himmel, Lava, Geysire, Waran auf Lava, der letzte Schmied.
// Was die Welt betrifft, ändert nur der Gastgeber (glutTun): w.welten = offene Wege, w.opfer = 1, solange das Opfer auf dem Amboss glüht.
import * as THREE from 'three';
import { S, ID, stoff } from './data/blocks.js'; import { I } from './data/dinge.js'; import { WESEN } from './data/wesen.js';
import { GLUT, HIMMEL, KRISTALL, WELTEN, weltVon, torPruef } from './data/welten.js'; import { VULKOR } from './sim/glut.js'; import { U } from './render/licht.js'; import { nimmWeg } from './sim/regeln.js'; import { ton } from './audio.js'; import { TON } from './kristall.js';
const $ = s => document.querySelector(s), B = Math.floor;
const M = {
  glutBau() {
    const mat = f => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uZeit: U.uZeit, k: { value: 1 }, f: { value: new THREE.Color(f) } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform float uZeit,k; uniform vec3 f; void main(){ float w=.55+.45*sin(u.x*25.+u.y*9.-uZeit*6.); gl_FragColor=vec4(mix(f,vec3(1.,.9,.6),pow(1.-u.y,3.)),1.)*pow(1.-u.y,1.5)*(.35+w*.6)*k; }' });
    const rg = new THREE.CylinderGeometry(1, 1, .7, 56, 1, true); rg.translate(0, .35, 0); this.wellen = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(rg, mat(0xff6a1c)); m.visible = false; m.frustumCulled = false; m.renderOrder = 8; this.sz.add(m); return m; }); this.wl = [];
    const tg = new THREE.CylinderGeometry(.62, .42, 3.4, 20, 1, true); tg.translate(0, 2.5, 0); this.torM = new THREE.Mesh(tg, mat(0xff8a2c)); this.torM.visible = false; this.torM.renderOrder = 8; this.sz.add(this.torM); this.torT = this.bossV = 0;
  },
  glutStart() { const w = this.w; w.welten ||= {}; w.opfer ||= 0; w.opferK ||= 0; w.opferH ||= 0; this.wl = []; this.lavaT = this.brennT = this.geyT = this.torT = this.bossV = 0; this.ufer = null; this.torO = null; this.aufLava = false; },
  glutWelt() { return { welten: this.w.welten || {}, opfer: this.w.opfer || 0, opferH: this.w.opferH || 0, opferK: this.w.opferK || 0 }; },
  glutMeld() { if (this.ko) this.alle({ t: 'zb', was: 'glut', ...this.glutWelt() }); if (this.menue.art === 'anker') this.fenster.anker(); },
  glutTun(wer, m) {
    const w = this.w; if (m.a === 'offen') { if (!WELTEN[m.k] || WELTEN[m.k].zu) return; w.welten ||= {}; w.welten[m.k] = 1; this.glutMeld(); this.sagAn(wer, `Das Tor ist wach. Der Weg ${WELTEN[m.k].im} steht allen offen.`); } else if (m.b === 'aurun') this.himmelTun(wer, m); else if (m.b === 'mornak' || m.a === 'ton') this.tiefenTun(wer, m);
    else if (m.a === 'ruf') { const K = this.gen.glut.krater, da = this.herde.rufBoss(K.x + .5, K.y + 1.02, K.z + .5), zur = () => this.gibAn(wer, [[ID[VULKOR.opfer[0]], VULKOR.opfer[1]]]); if (!da) { if (m.gab) zur(); this.sagAn(wer, 'Er ist längst wach.'); return; } if (w.opfer && m.gab) zur(); w.opfer = 1; this.glutMeld(); }
  },
  imGlut() { return !!this.p && weltVon(this.p.x, this.p.z) === 'glut'; },
  // ---- Tor ----
  torDa(t) { const alt = stoff(this.welt.hol(t.x, t.y, t.z)) === ID.anker_alt; return { alt, hier: weltVon(t.x, t.z), P: alt ? { gut: true, r: 3, l: [], hoch: 4, licht: 4 } : torPruef(this.welt.hol, t.x, t.y, t.z) }; },
  weltReise(k, von) {
    const p = this.p; if (k === 'glut') { p.anker = [von.x, von.y, von.z]; const A = this.gen.glut.ankunft; this.reise([A.x, A.y, A.z].join(), GLUT.n); this.tat('glut'); setTimeout(() => { if (this.an && !this.p.tat.glutTipp) { this.p.tat.glutTipp = 1; this.hud.sag('Lava verbrennt dich. Der alte Anker hinter dir führt jederzeit nach Hause.', 8000); } }, 2600); }
    else if (k === 'himmel') { p.anker = [von.x, von.y, von.z]; const A = this.gen.himmel.ankunft; this.reise([A.x, A.y, A.z].join(), HIMMEL.n); this.tat('himmel'); setTimeout(() => { if (this.an && !this.p.tat.himmelTipp) { this.p.tat.himmelTipp = 1; this.hud.sag('Unter dir ist nichts als Wolken. Wenn du fällst, trägt dich der Wind zurück. Wer auf einer Windquelle steht, fliegt hinauf.', 9000); } }, 2600); }
    else if (k === 'kristall') { p.anker = [von.x, von.y, von.z]; const A = this.gen.kristall.ankunft; this.reise([A.x, A.y, A.z].join(), KRISTALL.n); this.tat('kristall'); setTimeout(() => { if (this.an && !this.p.tat.tiefeTipp) { this.p.tat.tiefeTipp = 1; this.hud.sag('Hier unten hört man dich, bevor man dich sieht. Wer schleicht, bleibt unbemerkt. Triff ruhig mal einen Kristall: manche klingen.', 9000); } }, 2600); }
    else { const s = this.w.start || { x: 0, y: 60, z: 0 }, o = p.anker || [B(s.x), B(s.y), B(s.z)]; this.reise(o.join(), 'Heimat'); }
  },
  // ---- Der Amboss im Krater ----
  amboss() {
    if (this.herde.l.some(w => w.art === 'vulkor' && !w.tot)) return this.hud.sag('Der Amboss glüht. Er ist schon wach!'); const [k, n] = VULKOR.opfer, hat = this.p.beutel[ID[k]] || 0, frei = this.frei || this.w.opfer;
    this.fenster.opfer(frei, hat, n, () => { if (!frei) { if (hat < n) return; nimmWeg(this.p.beutel, ID[k], n); this.hud.zeig(); } this.menue.zu(); ton('rums'); this.magieBitte({ a: 'ruf', gab: frei ? 0 : 1 }); });
  },
  bossEreignis(e) {
    if (e.w?.art === 'aurun') return this.himmelBoss(e); if (e.w?.art === 'mornak' || e.was === 'farbe') return this.tiefenBoss(e);
    if (e.was === 'da') { this.bossV = 0; ton('boss'); this.ruck = 2; this.hud.ort('Vulkor, der letzte Schmied'); const q = e.w; this.mb.ring([q.x, q.y, q.z], 0xff7a1c, 9, 1.6); for (let i = 0; i < 3; i++) this.mb.auf([q.x, q.y, q.z], 'feuer', 30, 5, 2); }
    else if (e.was === 'geht') this.hud.sag('Vulkor kehrt in die Glut zurück. Dein Opfer glüht noch auf dem Amboss, du kannst ihn jederzeit wieder rufen.', 7000);
    else if (e.was === 'welle') { const m = this.wellen.find(q => !q.visible); if (m) { m.visible = true; m.material.uniforms.f.value.set(this.imKristall() ? 0x9a5cff : 0xff6a1c); m.position.set(e.x, e.y + .03, e.z); this.wl.push({ m, r: 1 }); } const d = Math.hypot(e.x - this.p.x, e.z - this.p.z); if (d < 30) { ton('rums'); this.ruck = Math.max(.4, 2 - d / 12); } this.spritz(e.x, e.y + .3, e.z, this.imKristall() ? [0xb07cff, 0x4c4568, 0xffffff] : [0xff7a1c, 0xffd070, 0x40343a], 22, 1.5); }
  },
  bossTot(e) { if (e.w.art === 'aurun') return this.himmelTot(e); if (e.w.art === 'mornak') return this.tiefenTot(e); this.w.opfer = this.ko?.gast ? this.w.opfer : 0; this.tat('vulkor'); ton('boss'); ton('fertig'); this.ruck = 2; this.mb.ring([e.w.x, e.w.y, e.w.z], 0xffd070, 16, 1.8); this.mb.auf([e.w.x, e.w.y, e.w.z], 'feuer', 60, 6, 2); if (!this.ko?.gast) this.glutMeld(); setTimeout(() => this.an && this.hud.sag('„Fertig“, sagt Vulkor leise, und die Glut in seiner Brust wird still. Vor dir liegt das Weltenherz der Glut.', 8000), 1500); },
  // ---- jeden Schritt ----
  glutTick(dt) {
    const p = this.p, H = this.welt.hol; if (p.tot || this.ank) { this.brennT = 0; return; } const unten = S[stoff(H(B(p.x), B(p.y + .15), B(p.z)))], boden = stoff(H(B(p.x), B(p.y - .1), B(p.z))), reit = p.reit && WESEN[this.reitTier()?.art]?.lava;
    this.aufLava = !!reit; if (reit && boden === ID.lava) { this.tat('lavaritt'); if (Math.hypot(p.vx, p.vz) > 2 && Math.random() < dt * 14) this.mb.auf([p.x, p.y, p.z], 'feuer', 1, .8, 1); }
    if (p.boden && !unten?.heiss && boden !== ID.lava && boden && !p.nass) this.ufer = [p.x, p.y, p.z];
    const fest = this.frei || p.wirk.feuer; if (unten?.heiss && !reit) { this.brennT = 2.1; if (!fest && (this.lavaT -= dt) <= 0) { this.lavaT = .5; ton('knister'); this.schaden(3, null, 0, 'Die Lava war zu heiß.'); } } else { this.lavaT = 0; if (this.brennT > 0) { if (p.nass || fest) this.brennT = 0; const war = this.brennT; this.brennT -= dt; if (!fest && !p.nass && B(war) !== B(this.brennT) && this.brennT > -.5) this.schaden(1, null, 0, 'Du bist verbrannt.'); } }
    if (this.brennT > 0 && !fest && Math.random() < dt * 22) this.mb.auf([p.x, p.y, p.z], 'feuer', 1, .7, .8);
    if (p.boden && boden === ID.geysir && !p.flug) { this.geyT += dt; if (Math.random() < dt * 30) this.mb.auf([p.x, p.y, p.z], 'feder', 1, .8, 1); if (this.geyT > .35) { this.geyT = 0; p.vy = 17.5; p.boden = false; this.sanft = 1; ton('feder'); this.mb.auf([p.x, p.y, p.z], 'feder', 34, .9, 2); this.tat('geysir'); } } else this.geyT = 0;
    // Glutflocken in der Luft
    if (this.imGlut() && this.teil.length < 120 && Math.random() < dt * 9) { const a = Math.random() * 6.283, d = 4 + Math.random() * 12, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, c = this.cam.position; if (Math.hypot(x - c.x, z - c.z) > 3.5) this.mb.auf([x, p.y - 1 + Math.random() * 5, z], 'feuer', 1, .1, .7); }
  },
  glutBild(dt) {
    if (!this.an) { this.torM.visible = false; $('#boss').classList.remove('an'); return; } const p = this.p;
    this.wl = this.wl.filter(w => { w.r += VULKOR.ring * dt; w.m.scale.set(w.r, 1 - w.r / VULKOR.weit * .35, w.r); if (w.r > VULKOR.weit) { w.m.visible = false; return false; } return true; });
    // ein fertiges Tor in der Nähe wirbelt
    if ((this.torT -= dt) < 0) { this.torT = 1; this.torO = null; const X = B(p.x), Y = B(p.y), Z = B(p.z); for (let y = -3; y < 5 && !this.torO; y++) for (let a = -9; a < 10 && !this.torO; a++) for (let c = -9; c < 10; c++) if (S[stoff(this.welt.hol(X + a, Y + y, Z + c))]?.nutz === 'anker') { const t = { x: X + a, y: Y + y, z: Z + c }, T = this.torDa(t); if (T.P.gut && (T.alt || this.frei || Object.keys(this.w.welten || {}).length)) { this.torO = t; break; } } }
    const o = this.torO; this.torM.visible = !!o; if (o) { this.torM.position.set(o.x + .5, o.y, o.z + .5); this.torM.rotation.y = this.zeit * .9; this.torM.material.uniforms.k.value = Math.min(1, Math.max(0, (Math.hypot(this.cam.position.x - o.x - .5, this.cam.position.z - o.z - .5) - 1.4) / 2.6)); if (Math.random() < dt * 9) this.mb.auf([o.x + .5, o.y + .3, o.z + .5], 'feuer', 1, 1.6, .4); }
    const b = this.herde.l.find(w => WESEN[w.art].boss && !w.tot), e = $('#boss'), da = b && !b.tot && Math.hypot(b.x - p.x, b.z - p.z) < 60; e.classList.toggle('an', !!da); if (da) { this.bossV = Math.max(this.bossV, b.voll || b.leben); const v = Math.round(b.leben / this.bossV * 200) / 2, k = b.art + v + '|' + (b.zu === 'offen') + (b.farbe || 0); if (k !== this.bossK) { this.bossK = k; e.querySelector('i').style.setProperty('--v', v + '%'); e.classList.toggle('offen', b.zu === 'offen'); e.classList.toggle('luft', b.art === 'aurun'); e.classList.toggle('tief', b.art === 'mornak'); e.querySelector('b').textContent = WESEN[b.art].name; e.querySelector('small').innerHTML = b.zu !== 'offen' ? b.farbe ? `Sein Ton: <u class="t${b.farbe}"></u>${TON[b.farbe].n}` : '' : b.art === 'aurun' ? 'Er ist gelandet. Jetzt!' : b.art === 'mornak' ? 'Der Ton wiegt ihn. Jetzt!' : 'Die Brust steht offen. Jetzt!'; } }
  },
};
export function glut(K) { for (const k in M) { if (k in K.prototype) throw Error('Name doppelt: ' + k); K.prototype[k] = M[k]; } }
