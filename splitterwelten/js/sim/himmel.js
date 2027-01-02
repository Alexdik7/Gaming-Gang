// Wesen der Himmelsinseln und ihr Sturmvogel Aurun (Mixin der Herde). Nur Rechnung, kein Bild.
// this.male = angekündigte Einschläge [{ x, y, z, r, t, n, art }]. Ein Kreis am Boden zeigt jeden vorher an.
import { S, ID, stoff, fest } from '../data/blocks.js'; import { WESEN } from '../data/wesen.js'; import { HIMMEL, weltVon } from '../data/welten.js'; import { strahl } from './koerper.js';
const B = Math.floor, abst = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const AURUN = { opfer: ['sturmperle_d', 3], halle: 22, kreis: 15, offen: 3.8, boe: 3.4, mehr: 1.1, frei: 'boeenfalke' };
export const istHimmel = w => weltVon(w.x, w.z) === 'himmel';
export const HimmelTiere = {
  himmelPanzer(w, n) {
    if (w.art === 'aurun') { if (w.zu === 'erwacht') return 0; return w.zu === 'offen' ? n : Math.max(1, Math.round(n * .35)); }
    if (w.art === 'saeulenwaechter' && w.zu !== 'taumelt') return Math.max(1, Math.round(n * .5)); return null;
  },
  // Boden unter einer Stelle (oberste feste Fläche nahe y)
  grund(x, y, z) { x = B(x); z = B(z); for (let h = B(y + 2); h > y - 16 && h >= 0; h--) if (fest(this.hol(x, h, z)) && !fest(this.hol(x, h + 1, z))) return h + 1; return null; },
  mal(w, x, y, z, { r = 1.8, d = 1.15, n = 5, art = 'blitz' } = {}) { const g = this.grund(x, y, z); if (g === null) return; (this.male ||= []).push({ x, y: g, z, r, t: d, n, art, von: w.art }); this.ev.push({ t: 'mal', x, y: g, z, r, d, art }); },
  himmelSchritt(dt) { if (!this.male?.length) return; for (const m of this.male) { if ((m.t -= dt) > 0) continue; this.ev.push({ t: 'einschlag', x: m.x, y: m.y, z: m.z, r: m.r, art: m.art }); for (const s of this.sp) if (!s.tot && Math.hypot(s.x - m.x, s.z - m.z) < m.r + .15 && Math.abs(s.y - m.y) < 2.6) this.haue({ x: m.x, z: m.z, art: m.von }, s, m.n, 5); } this.male = this.male.filter(m => m.t > 0); },
  // ---- Friedliche ----
  flauschling(w, a) { this.wollhorn(w, a); if (!w.boden && w.vy < -2) w.e.fall = -2; },
  silberschwalbe(w, a) { // zieht im Schwarm weite Bögen
    const f = this.l.find(q => q.art === w.art && !q.tot && abst(q, w) < 40) || w; if (f === w) { if (w.t < 0 || !w.ziel || abst(w, { x: w.ziel[0], z: w.ziel[1] }) < 2) { this.setz(w, 'geht', 5 + this.r() * 3); const an = this.r() * 6.28; w.heim ||= [w.x, w.z]; w.ziel = [w.heim[0] + Math.cos(an) * 14, w.heim[1] + Math.sin(an) * 14]; w.hoehe = 3 + this.r() * 4; } this.geh(w, ...w.ziel, a.geh * 1.4); return; }
    w.zu = 'geht'; const an = w.id * 2.4 + this.uhr * .5; w.hoehe = (f.hoehe || 4) + Math.sin(w.id * 1.7) * .9; const d = this.geh(w, f.x + Math.cos(an) * 2.2, f.z + Math.sin(an) * 2.2, a.geh); w.e.v = Math.min(a.renn, a.geh * (.7 + d * .4));
  },
  wolkenrochen(w, a) {
    if (w.zu === 'flieht') { w.hoehe = 7; this.flieh(w, w.vor || w, a.renn); if (w.t < 0) { w.aus = 0; this.setz(w, 'geht', 3); w.ziel = null; } return; }
    w.hoehe = 1.6 + Math.sin(this.uhr * .25 + w.los) * 1; if (w.siehtS && w.nd < 4 && w.nahS.laut) { w.vor = { x: w.nahS.x, z: w.nahS.z }; this.setz(w, 'flieht', 2); return; }
    w.heim ||= [w.x, w.z]; if (w.t < 0 || !w.ziel || w.fest > .6 || abst(w, { x: w.ziel[0], z: w.ziel[1] }) < 1.2) { w.fest = 0; const an = this.r() * 6.28, d = 5 + this.r() * 8; this.setz(w, 'geht', 7); w.ziel = [w.heim[0] + Math.cos(an) * d, w.heim[1] + Math.sin(an) * d]; } this.geh(w, ...w.ziel, a.geh);
  },
  // ---- Gefährliche ----
  boeenfalke(w, a) { // kreist, legt die Flügel an und stößt herab. Wer ausweicht, hat ihn danach am Boden
    const s = w.nahS, z = this.kennt(w);
    if (w.zu === 'sturz') { w.e.x = w.r[0]; w.e.z = w.r[1]; w.e.v = 14; w.hoehe = .2; w.e.vy = Math.max(-16, Math.min(6, (w.r[2] + .4 - w.y) * 5)); if (!w.stiess && s && w.nd < 1.7) { w.stiess = 1; this.haue(w, s, a.stoss, 10); this.setz(w, 'kreist', 1); w.hau = 3.4; return; } if (w.t < 0 || w.boden || w.fest > .1) { w.fest = 0; this.ev.push({ t: 'rums', x: w.x, y: w.y, z: w.z }); this.setz(w, 'taumelt', 2.2); w.hau = 3.2; } return; }
    if (w.zu === 'taumelt') { w.hoehe = .1; if (w.t < 0) this.setz(w, 'kreist', 1); return; } w.hoehe = a.fliegt;
    if (!z || !s) { if (w.zu !== 'geht' && w.t < 0) { this.setz(w, 'geht', 4); w.ziel = null; } if (w.zu === 'geht') this.streife(w, a.geh, 9); return; }
    const d = abst(w, s) || 1; if (w.zu === 'zielt') { w.e.blick = [s.x - w.x, s.z - w.z]; w.hoehe = a.fliegt + 1; if (w.t < 0) { const vor = d / 14 * .6, x = s.x + (s.vx || 0) * vor - w.x, q = s.z + (s.vz || 0) * vor - w.z, l = Math.hypot(x, q) || 1; w.r = [x / l, q / l, s.y]; w.stiess = 0; w.fest = 0; this.setz(w, 'sturz', Math.min(1.5, (l + 1.5) / 14)); this.ev.push({ t: 'schwung', x: w.x, y: w.y, z: w.z }); } return; }
    w.zu = 'kreist'; const an = Math.atan2(w.z - s.z, w.x - s.x) + (w.id & 1 ? .6 : -.6), r = 7.5; this.geh(w, s.x + Math.cos(an) * r, s.z + Math.sin(an) * r, d > 12 ? a.renn : a.geh * 1.3);
    if (w.hau <= 0 && w.siehtS && d < 12 && !this.angriff) { this.angriff = { w, bis: this.uhr + 2 }; this.setz(w, 'zielt', .8); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); }
  },
  gewitterling(w, a) { // kleine Gewitterwolke: erst der Kreis, dann der Blitz. Danach ist sie leergeregnet und sinkt
    const s = w.nahS, z = this.kennt(w); if (w.zu === 'duckt') { w.hoehe = .5; if (s && w.nd > 2.5) this.geh(w, s.x, s.z, a.geh * .6); if (w.t < 0) this.setz(w, 'kreist', 2); return; } w.hoehe = a.fliegt;
    if (!z || !s) { if (w.zu !== 'geht' && w.t < 0) { this.setz(w, 'geht', 5); w.ziel = null; } if (w.zu === 'geht') this.streife(w, a.geh * .7, 8); return; } const d = abst(w, s);
    if (w.zu === 'holt') { w.e.blick = [s.x - w.x, s.z - w.z]; if (w.t < 0) { if (w.mal2) { w.mal2 = 0; this.setz(w, 'duckt', 2.4); w.hau = 4.6 + this.r() * 1.5; } else { w.mal2 = 1; this.mal(w, s.x + (s.vx || 0) * .4, s.y, s.z + (s.vz || 0) * .4, { n: a.stoss }); this.setz(w, 'holt', .7); } } return; }
    w.zu = 'kreist'; if (d > 3.2) this.geh(w, s.x, s.z, d > 9 ? a.renn : a.geh); else w.e.blick = [s.x - w.x, s.z - w.z]; if (w.hau <= 0 && w.siehtS && d < 10) { w.mal2 = 1; this.setz(w, 'holt', .9); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); this.mal(w, s.x, s.y, s.z, { n: a.stoss }); }
  },
  saeulenwaechter(w, a) { // bläst in gerader Linie. Seitlich ausweichen; danach ist sein Kern offen
    const s = w.nahS, z = this.kennt(w); if (w.zu === 'taumelt') { if (w.t < 0) this.setz(w, 'jagt', 1); return; }
    if (w.zu === 'holt') { if (w.t > .45 && s) w.e.blick = [s.x - w.x, s.z - w.z]; if (w.t < 0) { const q = [-Math.sin(w.yaw), -Math.cos(w.yaw)]; this.ev.push({ t: 'boe', x: w.x, y: w.y + 1.3, z: w.z, r: [q[0], q[1]], art: w.art }); for (const k of this.sp) { const d = abst(w, k) || 1; if (!k.tot && d < 7.5 && Math.abs(k.y - w.y) < 2.4 && ((k.x - w.x) * q[0] + (k.z - w.z) * q[1]) / d > .86) this.haue(w, k, a.stoss, 14); } this.setz(w, 'taumelt', 2.4); w.hau = 3; } return; }
    if (!z) { if (w.zu !== 'geht' && w.t < 0) { this.setz(w, 'geht', 5); w.ziel = null; } if (w.zu === 'geht') this.streife(w, a.geh * .7, 5); return; } if (w.zu !== 'jagt') this.setz(w, 'jagt', 1); if (w.siehtS && w.nd < 6.5 && w.hau <= 0) { this.setz(w, 'holt', 1.15); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); return; } if (w.nd > 2.6) this.folge(w, z, w.wut ? a.renn : a.geh); else if (s) w.e.blick = [s.x - w.x, s.z - w.z];
  },
  // ---- Aurun ----
  rufAurun(x, y, z) { if (this.l.some(w => w.art === 'aurun' && !w.tot)) return null; const w = this.neu('aurun', x + 12, y + 20, z + 12), n = this.sp?.filter(s => abst(s, w) < 70).length || 1; w.voll = w.leben = Math.round(WESEN.aurun.leben * (1 + (n - 1) * AURUN.mehr)); w.heim = [x, z]; w.gy = y; w.stuf = 0; w.hau = 2; w.nr = 0; this.setz(w, 'erwacht', 4); this.ev.push({ t: 'boss', was: 'da', w }); return w; },
  aurun(w, a) {
    const G = w.gy0 ??= w.gy, L = this.sp.filter(s => !s.tot && Math.hypot(s.x - w.heim[0], s.z - w.heim[1]) < 60); if (!L.length) { w.leer = (w.leer || 0) + this.dt; w.e.vy = 0; if (w.leer > 9) { w.tot = 99; this.ev.push({ t: 'boss', was: 'geht', w }); } return; } w.leer = 0;
    const [hx, hz] = w.heim, naechst = L.sort((p, q) => abst(p, w) - abst(q, w))[0], hp = this.bossHp(w), st = hp < .34 ? 2 : hp < .67 ? 1 : 0, hoch = (h, k = 2) => w.e.vy = Math.max(-18, Math.min(9, (G + h - w.y) * k)), ruf = () => this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }), zu = s => w.e.blick = [s.x - w.x, s.z - w.z]; w.e.mutig = 1;
    if (w.zu === 'erwacht') { const u = 1 - w.t / 4, an = this.uhr * 1.1; this.geh(w, hx + Math.cos(an) * 12 * (1 - u * .5), hz + Math.sin(an) * 12 * (1 - u * .5), 11); hoch(16 - u * 8); if (w.t < 0) this.setz(w, 'segelt', 2); return; }
    if (w.zu === 'offen') { hoch(0, 6); if (w.t < 0) { this.setz(w, 'segelt', 2.4 - w.stuf * .5); this.ev.push({ t: 'satz0', x: w.x, y: w.y, z: w.z }); } return; }
    if (w.zu === 'zielt') { const s = L[w.opf % L.length]; zu(s); hoch(8.5); if (w.t > .5) w.r = [s.x + (s.vx || 0) * .3, s.z + (s.vz || 0) * .3]; else if (!w.malt) { w.malt = 1; const d = Math.hypot(w.r[0] - hx, w.r[1] - hz); if (d > AURUN.halle - 2) { w.r[0] = hx + (w.r[0] - hx) / d * (AURUN.halle - 2); w.r[1] = hz + (w.r[1] - hz) / d * (AURUN.halle - 2); } this.mal(w, w.r[0], G, w.r[1], { r: 3, d: 1.15, n: a.stoss, art: 'sturz' }); } if (w.t < 0) { w.von = [w.x, w.y, w.z]; this.setz(w, 'sturz', .65); this.ev.push({ t: 'schwung', x: w.x, y: w.y, z: w.z }); } return; }
    if (w.zu === 'sturz') { const t = Math.max(.02, w.t), d = Math.hypot(w.r[0] - w.x, w.r[1] - w.z); w.e.blick = [w.r[0] - w.x, w.r[1] - w.z]; if (d > .2) { this.geh(w, ...w.r, Math.min(34, d / t * 1.25)); } w.vx = w.e.x * (w.e.v || 0); w.vz = w.e.z * (w.e.v || 0); w.e.vy = (G - w.y) / t; w.vy = w.e.vy; if (w.t < 0) { w.vx = w.vz = 0; this.ev.push({ t: 'boss', was: 'einschlag', x: w.x, y: G, z: w.z, w }); if (--w.mal > 0) { this.setz(w, 'zielt', 1.25); w.malt = 0; w.opf++; } else { this.setz(w, 'offen', AURUN.offen); w.hau = 1.4; } } return; }
    if (w.zu === 'boe') { // steht in der Mitte und schlägt mit den Flügeln: hinter den Säulen ist man sicher
      const d = Math.hypot(w.x - hx, w.z - hz); if (d > 1) { this.geh(w, hx, hz, 10); w.t = AURUN.boe; hoch(3.5); return; } zu(naechst); hoch(2.6); if (w.t < AURUN.boe - .8 && (w.stossT = (w.stossT || 0) - this.dt) < 0) { w.stossT = .25; this.ev.push({ t: 'boe', x: w.x, y: w.y + .8, z: w.z, art: 'aurun' }); for (const s of L) { const e = abst(s, w) || 1, o = [w.x, G + 1.4, w.z], q = [s.x - o[0], s.y + 1 - o[1], s.z - o[2]], l = Math.hypot(...q) || 1, t = strahl(this.hol, o, q.map(c => c / l), l); if (t && S[stoff(t.v)].art === 'voll' && t.d < l - .3) continue; if (e < 32) this.ev.push({ t: 'schub', wen: this.sp.indexOf(s), x: (s.x - w.x) / e * (6 + w.stuf * .6), z: (s.z - w.z) / e * (6 + w.stuf * .6) }); } } if (w.t < 0) { this.setz(w, 'offen', 2.6); w.hau = 1.2; } return; }
    if (w.zu === 'blitze') { this.kreise(w, 11); hoch(10); if ((w.blT = (w.blT || 0) - this.dt) < 0 && w.t > .5) { w.blT = .62 - w.stuf * .1; const s = L[w.opf++ % L.length]; this.mal(w, s.x + (s.vx || 0) * .5, G, s.z + (s.vz || 0) * .5, { n: 5, r: 1.9 }); if (w.stuf) { const an = this.r() * 6.28, e = 4 + this.r() * 7; this.mal(w, s.x + Math.cos(an) * e, G, s.z + Math.sin(an) * e, { n: 5, r: 1.9 }); } } if (w.t < 0) this.setz(w, 'segelt', 1.2); return; }
    if (w.zu === 'ruft') { zu(naechst); hoch(7); if (w.t < .9 && !w.stiess) { w.stiess = 1; for (let i = 0; i < (this.sp.length > 1 ? 3 : 2); i++) { const an = this.r() * 6.28, q = this.neu(AURUN.frei, hx + Math.cos(an) * 14, G + 9, hz + Math.sin(an) * 14); q.wut = 9; q.hau = 2 + i * 1.6; q.zuletzt = { ...naechst, uhr: this.uhr }; } } if (w.t < 0) this.setz(w, 'segelt', 1); return; }
    // kreist über dem Horst und wählt den nächsten Angriff reihum
    w.zu = 'segelt'; this.kreise(w, AURUN.kreis); hoch(9 + Math.sin(this.uhr) * 1); if (st > w.stuf) { w.stuf = st; w.stiess = 0; this.setz(w, 'ruft', 2); ruf(); return; }
    if (w.t < 0) { const F = ['sturz', 'blitze', 'sturz', 'boe'], k = F[w.nr++ % 4]; w.opf = this.r() * 8 | 0; ruf(); if (k === 'sturz') { w.mal = 1 + w.stuf; w.malt = 0; this.setz(w, 'zielt', 1.5); } else if (k === 'blitze') { w.blT = .4; this.setz(w, 'blitze', 3.4 + w.stuf * .5); } else { w.stossT = 0; this.setz(w, 'boe', AURUN.boe); } }
  },
  kreise(w, r) { const [x, z] = w.heim, an = Math.atan2(w.z - z, w.x - x) + .5; this.geh(w, x + Math.cos(an) * r, z + Math.sin(an) * r, WESEN.aurun.geh + w.stuf * 1.2); },
  // ---- Auftauchen: nur auf gewachsenem Boden, nie am alten Tor ----
  himmelAuftauchen(L, s, gefahr) {
    const hier = this.l.filter(istHimmel), boese = hier.filter(w => WESEN[w.art].boese && !w.tot).length, tiere = hier.filter(w => !WESEN[w.art].boese && w.nm == null && !w.bw).length; let x, z, y = null;
    for (let i = 0; i < 5 && y === null; i++) { const a = this.r() * 6.28, d = 17 + this.r() * 24; x = B(s.x + Math.cos(a) * d); z = B(s.z + Math.sin(a) * d); if (!this.da(x, z) || L.spieler.some(q => Math.hypot(q.x - x, q.z - z) < 15)) continue; y = this.platz(x, z, s.y, false); } if (y === null) return; const u = S[stoff(this.hol(x, y - 1, z))], b = this.biom(x, z); if (u.hauch || u.gr !== 'natur' && u.gr !== 'stein' && !/^h(stein|saeule)/.test(u.k)) return;
    if (gefahr && b !== 'horst' && boese < Math.min(5, L.hoechstens ?? 5) && this.r() < (b === 'sturmfels' ? .8 : this.tag < .3 ? .55 : .3) && Math.hypot(x - HIMMEL.x, z - HIMMEL.z) > 30 && !this.herz?.some(h => Math.hypot(h[0] - x, h[2] - z) < 29) && !this.l.some(w => w.art === 'aurun')) { const q = this.r(), art = b === 'sturmfels' ? (q < .45 ? 'gewitterling' : q < .75 ? 'saeulenwaechter' : 'boeenfalke') : u.gr === 'bau' ? 'saeulenwaechter' : q < .55 ? 'boeenfalke' : q < .85 ? 'gewitterling' : 'saeulenwaechter', w = this.hin(art, x, y, z); if (w && WESEN[art].fliegt) w.y += 3; return; }
    if (tiere < Math.min(10, (L.tiere ?? 9))) { const k = Object.keys(WESEN).filter(q => WESEN[q].wo?.includes(b) && !(q === 'wolkenrochen' && hier.filter(w => w.art === q && w.nm == null).length > 2)); if (!k.length) return; const art = k[this.r() * k.length | 0], g = WESEN[art].gruppe; for (let i = g[0] + (this.r() * (g[1] - g[0] + 1) | 0); i > 0; i--) { const w = this.hin(art, x, y, z); if (w) { w.gy = y; if (WESEN[art].fliegt) w.y += WESEN[art].fliegt; } } }
  },
};
