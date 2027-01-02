// Wesen der Glutwelt und ihr letzter Schmied (Mixin der Herde). Nur Rechnung, kein Bild.
import { S, ID, stoff, fest } from '../data/blocks.js'; import { WESEN } from '../data/wesen.js'; import { GLUT, weltVon } from '../data/welten.js';
const B = Math.floor, abst = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), DAEMMER = .35;   // in der Glutwelt ist immer Dämmerung
export const VULKOR = { opfer: ['glutkristall_d', 3], halle: 19, ring: 9, weit: 14, offen: 3.6, mehr: 1.1 };
const istGlut = w => weltVon(w.x, w.z) === 'glut';
export const GlutTiere = {
  tagBei(w, tag) { return istGlut(w) ? DAEMMER : weltVon(w.x, w.z) === 'kristall' ? .2 : tag; },
  // Flieger halten ihre Höhe über dem Boden
  schwebe(w, a) { w.flug = true; let g = 0; const x = B(w.x), z = B(w.z); while (g < 14) { const v = this.hol(x, B(w.y) - g, z); if (fest(v) || S[stoff(v)]?.art === 'wasser') break; g++; } /* über dem offenen Himmel zählt die Höhe der letzten Insel */ const leer = g > 13 && w.gy != null; if (g < 14) w.gy = B(w.y) - g + 1; const ist = leer ? w.y - w.gy : w.y - B(w.y) + g - 1, soll = (w.nm != null ? .55 : w.hoehe ?? a.fliegt) + Math.sin(this.uhr * 1.7 + w.los) * .25; w.e.vy = w.e.vy ?? Math.max(-4, Math.min(4, (soll - ist) * 2)); w.e.auto = 0; w.e.sprung = 0; w.e.mutig = 1; },
  // wie viel von einem Treffer durchkommt
  panzerung(w, n, von) {
    const hp = this.himmelPanzer(w, n) ?? this.tiefenPanzer(w, n, von); if (hp !== null) return hp;
    if (w.art === 'vulkor') { if (w.zu === 'erwacht') return 0; return w.zu === 'offen' ? n : Math.max(1, Math.round(n * .35)); }
    if (w.art === 'schlackling' && w.zu === 'rennt') return Math.max(1, Math.round(n * .5));
    if (w.art === 'obsidianer' && von && w.zu !== 'taumelt') { const d = abst(w, von) || 1; if (((von.x - w.x) * -Math.sin(w.yaw) + (von.z - w.z) * -Math.cos(w.yaw)) / d > .25) return Math.max(1, Math.round(n * .2)); } return n;
  },
  schlackenwaran(w, a) { this.wollhorn(w, a); },
  funkelmotte(w, a) { if (w.zu === 'flieht') { this.flieh(w, w.vor || w, a.renn); if (w.t < 0) { w.aus = 0; this.setz(w, 'geht', 2); } return; } if (w.siehtS && w.nd < 2.6 && !w.nahS.leise) { w.vor = { x: w.nahS.x, z: w.nahS.z }; this.setz(w, 'flieht', 1.6); return; } if (w.t < 0 || !w.ziel || w.fest > .5) { const f = this.l.find(q => q !== w && q.art === w.art && !q.tot && abst(q, w) > 7 && abst(q, w) < 26); this.setz(w, 'geht', 2 + this.r() * 3); const a2 = this.r() * 6.28; w.fest = 0; w.ziel = f ? [f.x + this.r() * 4 - 2, f.z + this.r() * 4 - 2] : [w.x + Math.cos(a2) * 5, w.z + Math.sin(a2) * 5]; w.hoehe = .9 + this.r() * 2; } this.geh(w, ...w.ziel, a.geh); },
  // liegt als Schlackestein da, bis jemand zu nahe kommt oder laut ist; rollt dann los
  schlackling(w, a) {
    const s = w.nahS;
    if (w.zu === 'ruht') { if (s && (w.wut || w.nd < 4.6 && w.siehtS && !s.leise || w.nd < 2 || s.laut && w.nd < 10)) { this.setz(w, 'droht', .7); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); } return; }
    if (w.zu === 'taumelt') { if (w.t < 0) this.setz(w, 'jagt', 1); return; }
    if (w.zu === 'droht' || w.zu === 'scharrt') { if (s) w.e.blick = [s.x - w.x, s.z - w.z]; if (w.t < 0) { if (!s || w.nd > 15) return this.setz(w, 'jagt', 1); const d = abst(w, s) || 1; w.r = [(s.x - w.x) / d, (s.z - w.z) / d]; w.stiess = 0; w.fest = 0; this.setz(w, 'rennt', Math.min(1.9, (d + 4) / a.renn)); } return; }
    if (w.zu === 'rennt') { w.e.x = w.r[0]; w.e.z = w.r[1]; w.e.v = a.renn; w.e.auto = 0; if (!w.stiess && s && w.nd < w.b + .9) { w.stiess = 1; this.haue(w, s, a.stoss, 7); } if (w.tempo < 1.5 && w.fest > .08) { this.ev.push({ t: 'rums', x: w.x, y: w.y, z: w.z }); w.fest = 0; this.setz(w, 'taumelt', 2.2); return; } if (w.t < 0) this.setz(w, 'jagt', 1); return; }
    const z = this.kennt(w); if (!z) { if (w.t < -5) this.setz(w, 'ruht', 2); return; } if (w.siehtS && w.nd < 9 && w.hau <= 0) { w.hau = 2.4 + this.r(); this.setz(w, 'scharrt', .65); return; } w.t = 1; if (w.nd > 3.5) this.folge(w, z, a.geh); else if (s) w.e.blick = [s.x - w.x, s.z - w.z];
  },
  // kreist über einem, wirft drei Glutbrocken und sinkt danach müde herab: dann ist er zu treffen
  aschgeist(w, a) {
    const s = w.nahS, z = this.kennt(w); w.hoehe = a.fliegt; if (!z || !s) { if (w.zu !== 'geht' && w.t < 0) { this.setz(w, 'geht', 4); w.ziel = null; } if (w.zu === 'geht') { this.streife(w, a.geh); } return; }
    const d = abst(w, s) || 1, x = (s.x - w.x) / d, q = (s.z - w.z) / d; w.e.blick = [x, q];
    if (w.zu === 'holt') { const n = w.t < .5 ? 3 - Math.ceil(w.t / .17) + 1 : 0; if (n > (w.warf || 0) && w.t > -.2) { w.warf = n; if (w.siehtS) this.spuck(w, s, a.stoss, { art: w.art, v: 11, g: 3, y: .4 }); } if (w.t < 0) { this.setz(w, 'duckt', 2); w.hau = 4.2 + this.r() * 1.5; } return; }
    if (w.zu === 'duckt') { w.hoehe = .5; if (w.nd > 3) this.geh(w, s.x, s.z, a.geh); if (w.t < 0) this.setz(w, 'kreist', 2); return; }
    w.zu = 'kreist'; const an = Math.atan2(w.z - s.z, w.x - s.x) + (w.id & 1 ? .5 : -.5), r = 6.5; this.geh(w, s.x + Math.cos(an) * r, s.z + Math.sin(an) * r, d > 10 ? a.renn : a.geh * 1.3);
    if (w.hau <= 0 && w.siehtS && d < 12) { this.setz(w, 'holt', 1.2); w.warf = 0; this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); }
  },
  // vorn gepanzert: um ihn herumgehen oder nach dem Hieb treffen
  obsidianer(w, a) {
    const s = w.nahS, z = this.kennt(w); if (w.zu === 'taumelt') { if (w.t < 0) this.setz(w, 'jagt', 1); return; }
    if (w.zu === 'holt') { if (w.t > .45 && s) w.e.blick = [s.x - w.x, s.z - w.z]; if (w.t < 0) { this.ev.push({ t: 'rums', x: w.x - Math.sin(w.yaw) * 1.4, y: w.y, z: w.z - Math.cos(w.yaw) * 1.4 }); for (const q of this.sp) if (!q.tot && Math.abs(q.y - w.y) < 2 && Math.hypot(q.x - w.x + Math.sin(w.yaw) * 1.5, q.z - w.z + Math.cos(w.yaw) * 1.5) < 2.5) this.haue(w, q, a.stoss, 9); this.setz(w, 'taumelt', 2); w.hau = 2.6; } return; }
    if (!z) { if (w.zu !== 'geht' && w.t < 0) { this.setz(w, 'geht', 5); w.ziel = null; } if (w.zu === 'geht') this.streife(w, a.geh * .7, 5); return; } if (w.zu !== 'jagt') this.setz(w, 'jagt', 1); if (w.siehtS && w.nd < 3.2 && w.hau <= 0) { this.setz(w, 'holt', 1.1); return; } if (w.nd > 1.9) this.folge(w, z, w.wut ? a.renn : a.geh);
  },
  // ---- Vulkor ----
  rufBoss(x, y, z, heim) { if (this.l.some(w => w.art === 'vulkor' && !w.tot)) return null; const w = this.neu('vulkor', x, y, z), n = this.sp?.filter(s => abst(s, w) < 60).length || 1; w.voll = w.leben = Math.round(WESEN.vulkor.leben * (1 + (n - 1) * VULKOR.mehr)); w.heim = heim || [x, z]; w.stuf = 0; w.hau = 1; this.setz(w, 'erwacht', 3); this.ev.push({ t: 'boss', was: 'da', w }); return w; },
  bossHp(w) { return Math.max(0, w.leben) / (w.voll || WESEN[w.art].leben); },
  vulkor(w, a) {
    const L = this.sp.filter(s => !s.tot && Math.hypot(s.x - w.heim[0], s.z - w.heim[1]) < 48); if (!L.length) { w.leer = (w.leer || 0) + this.dt; if (w.leer > 8) { w.tot = 99; this.ev.push({ t: 'boss', was: 'geht', w }); } return; } w.leer = 0;
    const s = L.sort((p, q) => abst(p, w) - abst(q, w))[0], d = abst(s, w) || 1, hp = this.bossHp(w), st = hp < .34 ? 2 : hp < .67 ? 1 : 0, blick = () => w.e.blick = [s.x - w.x, s.z - w.z];
    if (w.zu === 'erwacht') { blick(); if (w.t < 0) this.setz(w, 'jagt', 1); return; }
    if (w.zu === 'offen') { if (w.t < 0) this.setz(w, 'jagt', 1); return; }
    if (w.zu === 'hammer') { if (w.t > .35) blick(); if (w.t < 0) { const hx = w.x - Math.sin(w.yaw) * 2.6, hz = w.z - Math.cos(w.yaw) * 2.6; for (const q of L) if (Math.abs(q.y - w.y) < 2.4 && Math.hypot(q.x - hx, q.z - hz) < 2.5) this.haue(w, q, a.stoss, 11); this.welle(w, hx, w.y, hz, 3); if (--w.mal > 0) this.setz(w, 'hammer', .95); else { this.setz(w, 'offen', VULKOR.offen); w.hau = .7; } } return; }
    if (w.zu === 'wurf') { blick(); const n = 1 + w.stuf + 2 - Math.ceil(Math.max(0, w.t) / .42); if (w.t < .42 * (2 + w.stuf) && n > w.warf) { w.warf = n; const q = L[n % L.length]; this.spuck(w, q, 4, { art: 'vulkor', v: 10.5, g: 9, y: 3.2 }); } if (w.t < 0) { w.hau = 1.2; this.setz(w, 'offen', 1.9); } return; }
    if (w.zu === 'ruft') { if (w.t < .8 && !w.stiess) { w.stiess = 1; for (let i = 0; i < 2 + (this.sp.length > 1 ? 1 : 0); i++) { const an = this.r() * 6.28, q = this.hin('schlackling', B(w.x + Math.cos(an) * 6), B(w.y + .1), B(w.z + Math.sin(an) * 6)); if (q) { q.wut = 9; q.hau = 1.5 + i * 1.2; this.ev.push({ t: 'funken', art: 'feuer', x: q.x, y: q.y + .6, z: q.z }); } } } if (w.t < 0) this.setz(w, 'jagt', 1); return; }
    if (st > w.stuf) { w.stuf = st; w.stiess = 0; this.setz(w, 'ruft', 1.8); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); return; }
    const raus = Math.hypot(s.x - w.heim[0], s.z - w.heim[1]) > VULKOR.halle; blick(); w.zu = 'jagt';
    if (w.hau <= 0 && (d > 6.5 || raus)) { w.warf = 0; this.setz(w, 'wurf', .42 * (2 + w.stuf) + .8); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); return; }
    if (w.hau <= 0 && d < 5) { w.mal = w.stuf === 2 ? 3 : w.stuf === 1 ? 2 : 1; this.setz(w, 'hammer', 1.25); this.ev.push({ t: 'schwung', x: w.x, y: w.y, z: w.z }); return; }
    if (!raus && d > 3.3) this.geh(w, s.x, s.z, a.geh + w.stuf * .5); else if (raus) { const e = Math.hypot(w.x - w.heim[0], w.z - w.heim[1]); if (e > 3) this.geh(w, ...w.heim, a.geh); }
  },
  // Druckwelle am Boden: wer springt, bleibt heil
  welle(w, x, y, z, n) { (this.ringe ||= []).push({ x, y, z, r: 1, n, von: w, da: new Set() }); this.ev.push({ t: 'boss', was: 'welle', x, y, z }); },
  glutSchritt(dt) { if (!this.ringe?.length) return; for (const k of this.ringe) { const r0 = k.r; k.r += VULKOR.ring * dt; for (const s of this.sp) { const d = Math.hypot(s.x - k.x, s.z - k.z); if (s.tot || k.da.has(s) || k.da.has(s.nr ?? 0) || d < r0 - .3 || d > k.r + .3) continue; if (s.y < k.y + .55 && s.y > k.y - 2) { k.da.add(s.nr ?? 0); this.ev.push({ t: 'hieb', wen: this.sp.indexOf(s), n: k.n, wucht: 7, von: [k.x, k.z], art: k.von.art }); } } } this.ringe = this.ringe.filter(k => k.r < VULKOR.weit); },
  // Auftauchen in der Glutwelt: nur auf gewachsenem Boden, nie am alten Tor, nie bei einem Herzstein
  glutAuftauchen(L, s, gefahr) {
    const hier = this.l.filter(istGlut), boese = hier.filter(w => WESEN[w.art].boese && !w.tot).length, tiere = hier.filter(w => !WESEN[w.art].boese && w.nm == null && !w.bw).length, a = this.r() * 6.28, d = 20 + this.r() * 18, x = B(s.x + Math.cos(a) * d), z = B(s.z + Math.sin(a) * d); if (!this.da(x, z) || L.spieler.some(q => Math.hypot(q.x - x, q.z - z) < 17)) return;
    const unten = this.licht(s.x, s.y + 1, s.z)[0] < .25, b = this.biom(x, z), y = this.platz(x, z, s.y, unten); if (y === null) return; const u = S[stoff(this.hol(x, y - 1, z))]; if (u.gr !== 'natur' && u.gr !== 'stein') return;
    if (gefahr && boese < Math.min(6, L.hoechstens ?? 6) && this.r() < .6 && Math.hypot(x - GLUT.x, z - GLUT.z) > 26 && !this.herz?.some(h => Math.hypot(h[0] - x, h[2] - z) < 29) && !this.l.some(w => w.art === 'vulkor')) { const q = this.r(), art = unten ? (q < .7 ? 'schlackling' : 'obsidianer') : b === 'zackig' || b === 'krater' ? (q < .6 ? 'obsidianer' : 'schlackling') : b === 'glutwald' || b === 'schwefel' ? (q < .65 ? 'aschgeist' : 'schlackling') : q < .55 ? 'schlackling' : q < .85 ? 'aschgeist' : 'obsidianer', n = art === 'schlackling' ? 1 + (this.r() * 2 | 0) : 1; for (let i = 0; i < n; i++) this.hin(art, x, y, z); return; }
    if (!unten && tiere < Math.min(8, L.tiere ?? 8)) { const k = Object.keys(WESEN).filter(q => WESEN[q].wo?.includes(b)); if (!k.length) return; const art = k[this.r() * k.length | 0], g = WESEN[art].gruppe; for (let i = g[0] + (this.r() * (g[1] - g[0] + 1) | 0); i > 0; i--) this.hin(art, x, y, z); }
  },
};
