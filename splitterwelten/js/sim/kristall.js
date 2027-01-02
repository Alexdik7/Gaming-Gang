// Wesen der Kristalltiefe und Mornak, der Lauscher (Mixin der Herde). Nur Rechnung, kein Bild.
// Hier unten zählt, was man hört: Wer schleicht, bleibt unbemerkt. s.laut und s.leise kommen vom Spieler.
import { S, ID, stoff, form, fest } from '../data/blocks.js'; import { WESEN } from '../data/wesen.js'; import { KRISTALL, weltVon } from '../data/welten.js';
const B = Math.floor, abst = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const MORNAK = { opfer: ['echo_d', 3], halle: 27, ton: 6, offen: 3, taub: 5, mehr: 1.1, frei: 'hallflatter' };
export const TIEFLICHT = .2;
export const istTiefe = w => weltVon(w.x, w.z) === 'kristall';
export const TiefenTiere = {
  tiefenPanzer(w, n, von) {
    if (w.art === 'mornak') { if (w.zu === 'erwacht') return 0; return w.zu === 'offen' ? n : Math.max(1, Math.round(n * .35)); }
    if (w.art === 'splitterkrebs' && von && w.zu !== 'taumelt') { const d = abst(w, von) || 1; if (((von.x - w.x) * -Math.sin(w.yaw) + (von.z - w.z) * -Math.cos(w.yaw)) / d > .2) return Math.max(1, Math.round(n * .3)); return n; } return null;
  },
  // hört ein Wesen jemanden? Schleichen und Stillstehen hilft
  hoert(w, weit) { let b = null, m = 0; for (const s of this.sp) { if (s.tot) continue; const d = Math.hypot(s.x - w.x, s.y - w.y, s.z - w.z), r = s.laut ? weit : s.leise ? weit * .16 : weit * .45, q = 1 - d / r; if (q > m) { m = q; b = s; } } return b; },
  decke(x, y, z) { x = B(x); z = B(z); for (let h = B(y); h < Math.min(94, y + 40); h++) if (fest(this.hol(x, h, z))) return h; return null; },
  // ---- Friedliche ----
  wuehlbaer(w, a) { if (w.zu === 'graebt') { if (w.t < 0) this.setz(w, 'ruht', 2); else if ((w.grT = (w.grT || 0) - this.dt) < 0) { w.grT = .5; this.ev.push({ t: 'scharrt', x: w.x - Math.sin(w.yaw), y: w.y, z: w.z - Math.cos(w.yaw) }); } return; } if (w.zu === 'ruht' && w.t < 0 && w.nm == null && this.r() < .25) { this.setz(w, 'graebt', 2.5); return; } this.wollhorn(w, a); },
  glimmschnecke(w, a) { this.moosruecken(w, a); },
  sternfalter(w, a) { this.funkelmotte(w, a); },
  // ---- Gefährliche ----
  hallflatter(w, a) { // hängt schlafend an der Decke und hört nur. Wird er wach, stößt er in kurzen Bögen herab
    const s = w.nahS;
    if (w.zu === 'haengt') { w.hoehe = 30; w.e.vy = 5; w.e.v = 0; const h = this.hoert(w, 19); if (w.wut || h) { w.zuletzt = { x: (h || s || w).x, y: (h || s || w).y, z: (h || s || w).z, uhr: this.uhr }; w.hoehe = 3; this.setz(w, 'kreist', 1); w.hau = 1; this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); } return; }
    if (w.zu === 'sturz') { w.e.x = w.r[0]; w.e.z = w.r[1]; w.e.v = 11; w.e.vy = Math.max(-13, Math.min(8, (w.r[2] + 1 - w.y) * 5)); if (!w.stiess && s && w.nd < 1.6) { w.stiess = 1; this.haue(w, s, a.stoss, 5); w.t = 0; } if (w.t < 0 || w.fest > .1) { w.fest = 0; this.setz(w, 'kreist', 1); w.hau = w.stiess ? 2.6 : 2; } return; }
    w.hoehe = a.fliegt; const z = this.kennt(w), h = this.hoert(w, 22); if (h) w.zuletzt = { x: h.x, y: h.y, z: h.z, uhr: this.uhr };
    if (!z || !s) { this.setz(w, 'haengt', 9); w.wut = 0; return; } const d = abst(w, s) || 1;
    if (w.zu === 'zielt') { w.e.blick = [s.x - w.x, s.z - w.z]; w.hoehe = 3.4; if (w.t < 0) { const x = s.x + (s.vx || 0) * .25 - w.x, q = s.z + (s.vz || 0) * .25 - w.z, l = Math.hypot(x, q) || 1; w.r = [x / l, q / l, s.y]; w.stiess = 0; w.fest = 0; this.setz(w, 'sturz', Math.min(1.3, (l + 2.5) / 11)); this.ev.push({ t: 'schwung', x: w.x, y: w.y, z: w.z }); } return; }
    w.zu = 'kreist'; const an = Math.atan2(w.z - s.z, w.x - s.x) + (w.id & 1 ? .8 : -.8), r = 5.5; this.geh(w, s.x + Math.cos(an) * r, s.z + Math.sin(an) * r, d > 10 ? a.renn : a.geh * 1.4); if (w.hau <= 0 && w.siehtS && d < 9 && !this.angriff) { this.angriff = { w, bis: this.uhr + 1.3 }; this.setz(w, 'zielt', .6); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); }
  },
  splitterkrebs(w, a) { // liegt als Kristallhaufen da. Vorn halten die Scheren alles ab; nach jedem Hieb steckt er kurz fest
    const s = w.nahS; if (w.zu === 'ruht') { if (s && (w.wut || w.nd < 3.4 && !s.leise || w.nd < 1.6 || s.laut && w.nd < 9)) { this.setz(w, 'droht', .7); w.zuletzt = { ...s, uhr: this.uhr }; this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); } return; }
    if (w.zu === 'taumelt') { if (w.t < 0) this.setz(w, 'jagt', 1); return; } if (w.zu === 'droht') { if (s) w.e.blick = [s.x - w.x, s.z - w.z]; if (w.t < 0) this.setz(w, 'jagt', 1); return; }
    if (w.zu === 'holt') { if (w.t > .4 && s) w.e.blick = [s.x - w.x, s.z - w.z]; if (w.t < 0) { this.ev.push({ t: 'rums', x: w.x - Math.sin(w.yaw) * 1.4, y: w.y, z: w.z - Math.cos(w.yaw) * 1.4 }); for (const q of this.sp) if (!q.tot && Math.abs(q.y - w.y) < 1.8 && Math.hypot(q.x - w.x + Math.sin(w.yaw) * 1.3, q.z - w.z + Math.cos(w.yaw) * 1.3) < 1.9) this.haue(w, q, a.stoss, 7); this.setz(w, 'taumelt', 1.9); w.hau = 2.2; } return; }
    if (w.zu === 'wurf') { if (s) w.e.blick = [s.x - w.x, s.z - w.z]; const n = w.t < .6 ? 3 - Math.ceil(w.t / .2) + 1 : 0; if (n > (w.warf || 0) && w.t > -.2) { w.warf = n; if (s && w.siehtS) this.spuck(w, s, 3, { art: w.art, v: 12, g: 7, y: .9 }); } if (w.t < 0) { this.setz(w, 'taumelt', 1.3); w.hau = 2.8; } return; }
    const z = this.kennt(w); if (!z) { if (w.t < -5) this.setz(w, 'ruht', 2); return; } if (w.siehtS && w.nd < 2.7 && w.hau <= 0) { this.setz(w, 'holt', .95); return; } if (w.siehtS && w.nd > 5 && w.nd < 12 && w.hau <= 0) { w.warf = 0; this.setz(w, 'wurf', 1.5); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); return; } w.t = 1; if (w.nd > 1.9) this.folge(w, z, w.wut ? a.renn : a.geh); else if (s) w.e.blick = [s.x - w.x, s.z - w.z];
  },
  fadenweber(w, a) { // hält Abstand und wirft klebrige Fäden; wer klebt, wird gebissen
    const s = w.nahS, z = this.kennt(w); if (!z || !s) { if (w.zu !== 'geht' && w.t < 0) { this.setz(w, 'geht', 4); w.ziel = null; } if (w.zu === 'geht') this.streife(w, a.geh * .6, 6); return; } const blick = () => w.e.blick = [s.x - w.x, s.z - w.z];
    if (w.zu === 'holt') { blick(); if (w.t < .35 && !w.stiess) { w.stiess = 1; if (w.siehtS) this.spuck(w, s, 1, { art: w.art, v: 11, g: 6, y: .6 }); } if (w.t < 0) { this.setz(w, 'jagt', 1); w.hau = 1; w.beute = this.uhr + 3.2; } return; }
    if (w.zu === 'springt') { w.e.x = w.r[0]; w.e.z = w.r[1]; w.e.v = 7; if (!w.stiess && w.nd < 1.4) { w.stiess = 1; this.haue(w, s, a.stoss, 4); } if (w.t < 0) { this.setz(w, 'weicht', 1.6); w.hau = 2.2; w.beute = 0; } return; }
    if (w.zu === 'weicht') { this.geh(w, w.x * 2 - s.x, w.z * 2 - s.z, a.geh); blick(); if (w.t < 0) this.setz(w, 'jagt', 1); return; } w.zu = 'jagt';
    if (w.hau <= 0 && w.siehtS) { if (w.nd < 3.4) { const d = abst(w, s) || 1; w.r = [(s.x - w.x) / d, (s.z - w.z) / d]; w.stiess = 0; w.e.sprung = 1; this.setz(w, 'springt', .55); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); return; } if (!(w.beute > this.uhr) && w.nd < 11) { w.stiess = 0; this.setz(w, 'holt', .9); this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z }); return; } }
    if (w.beute > this.uhr) this.folge(w, z, a.renn); else if (w.nd > 7.5) this.folge(w, z, a.geh * 1.3); else if (w.nd < 4) this.geh(w, w.x * 2 - s.x, w.z * 2 - s.z, a.geh); else blick();
  },
  // ---- Mornak ----
  rufMornak(x, y, z, heim) { if (this.l.some(w => w.art === 'mornak' && !w.tot)) return null; const w = this.neu('mornak', x, y, z), n = this.sp?.filter(s => abst(s, w) < 70).length || 1; w.voll = w.leben = Math.round(WESEN.mornak.leben * (1 + (n - 1) * MORNAK.mehr)); w.heim = heim || [x, z]; w.stuf = 0; w.hau = 2; w.nr = 0; w.farbe = 0; w.taub = 2; this.setz(w, 'erwacht', 3.6); this.ev.push({ t: 'boss', was: 'da', w }); return w; },
  // Ein Klangkristall wurde angeschlagen. Der richtige Ton wiegt ihn, jeder andere lockt ihn an
  mornakTon(n, x, z) { const w = this.l.find(q => q.art === 'mornak' && !q.tot); if (!w || w.zu === 'erwacht' || w.zu === 'offen') return 0; w.ohr = [x, z]; w.ohrT = 4; if (n !== w.farbe) return 1; w.farbe = 0; w.taub = MORNAK.ton + MORNAK.taub; this.setz(w, 'offen', MORNAK.ton); this.ev.push({ t: 'boss', was: 'ton', n, x: w.x, y: w.y, z: w.z, w }); return 2; },
  mornak(w, a) {
    const L = this.sp.filter(s => !s.tot && Math.hypot(s.x - w.heim[0], s.z - w.heim[1]) < 60); if (!L.length) { w.leer = (w.leer || 0) + this.dt; if (w.leer > 9) { w.tot = 99; this.ev.push({ t: 'boss', was: 'geht', w }); } return; } w.leer = 0; w.e.mutig = 1;
    const [hx, hz] = w.heim, R = MORNAK.halle, hp = this.bossHp(w), st = hp < .34 ? 2 : hp < .67 ? 1 : 0, ruf = () => this.ev.push({ t: 'ruf', art: w.art, x: w.x, y: w.y, z: w.z });
    // Ohren: Wer rennt oder zuschlägt, ist am lautesten. Wer schleicht, verschwindet fast ganz
    w.ohrT = (w.ohrT || 0) - this.dt; if (w.ohrT <= 0) { let b = 0; for (const s of L) { const q = (s.laut ? 3 : s.leise ? .25 : 1) * 14 / (5 + abst(s, w)); if (q > b) { b = q; w.hoert = s; } } if (b > .5 || !w.ohr) { w.ohr = [w.hoert.x, w.hoert.z]; w.horch = 0; } else w.horch = (w.horch || 0) + this.dt; }
    const [ox, oz] = w.ohr || [hx, hz], d = Math.hypot(ox - w.x, oz - w.z) || 1, blick = () => w.e.blick = [ox - w.x, oz - w.z], raus = Math.hypot(w.x - hx, w.z - hz) > R;
    if ((w.taub -= this.dt) <= 0 && !w.farbe) { do w.farbe = 1 + (this.r() * 4 | 0); while (w.farbe === w.farbeWar); w.farbeWar = w.farbe; this.ev.push({ t: 'boss', was: 'farbe', n: w.farbe, x: w.x, y: w.y, z: w.z }); }
    if (w.zu === 'erwacht') { blick(); if (w.t < 0) this.setz(w, 'jagt', 1); return; }
    if (w.zu === 'offen') { if (w.t < 0) { this.setz(w, 'jagt', 1); w.hau = 1; } return; }
    if (w.zu === 'hammer') { if (w.t > .35) blick(); if (w.t < 0) { const x = w.x - Math.sin(w.yaw) * 2.2, z = w.z - Math.cos(w.yaw) * 2.2; for (const q of L) if (Math.abs(q.y - w.y) < 2.4 && Math.hypot(q.x - x, q.z - z) < 2.5) this.haue(w, q, a.stoss, 10); this.welle(w, x, w.y, z, 4); if (--w.mal > 0) this.setz(w, 'hammer', 1); else { this.setz(w, 'lauscht', 1.6 - w.stuf * .3); w.hau = .6; } } return; }
    if (w.zu === 'scharrt') { if (w.t > .3) { blick(); w.r = [(ox - w.x) / d, (oz - w.z) / d]; w.weit = d; } if (w.t < 0) { w.stiess = 0; w.fest = 0; w.hat = new Set(); this.setz(w, 'rennt', Math.min(2.6, (w.weit + 7) / 13)); this.ev.push({ t: 'schwung', x: w.x, y: w.y, z: w.z }); } return; }
    if (w.zu === 'rennt') { w.e.x = w.r[0]; w.e.z = w.r[1]; w.e.v = 13; for (const q of L) if (!w.hat?.has(q) && Math.hypot(q.x - w.x, q.z - w.z) < w.b + .8 && Math.abs(q.y - w.y) < 2.6) { w.hat?.add(q); this.haue(w, q, a.stoss + 1, 12); } const wand = w.tempo < 3 && w.fest > .06 || w.t < 2 && Math.hypot(w.x + w.r[0] * 2 - hx, w.z + w.r[1] * 2 - hz) > R + 1 && w.r[0] * (w.x - hx) + w.r[1] * (w.z - hz) > 0; if (w.t < 0 || wand) { w.fest = 0; w.vx = w.vz = 0; if (w.hat?.size) this.setz(w, 'lauscht', 1.2); else { this.ev.push({ t: 'boss', was: 'einschlag', x: w.x + w.r[0], y: w.y, z: w.z + w.r[1], w }); this.setz(w, 'offen', MORNAK.offen); } w.hau = 1; } return; }
    if (w.zu === 'regen') { blick(); if ((w.blT = (w.blT || 0) - this.dt) < 0 && w.t > .6) { w.blT = .5 - w.stuf * .08; const s = L[w.opf++ % L.length], v = s.leise ? 3.5 : .4, an = this.r() * 6.28; this.mal(w, s.x + (s.vx || 0) * .4 + Math.cos(an) * v, w.y + 1, s.z + (s.vz || 0) * .4 + Math.sin(an) * v, { n: 5, r: 1.8, d: 1.2, art: 'kristall' }); const b2 = this.r() * 6.28, e = 4 + this.r() * 8; this.mal(w, s.x + Math.cos(b2) * e, w.y + 1, s.z + Math.sin(b2) * e, { n: 5, r: 1.8, d: 1.2, art: 'kristall' }); } if (w.t < 0) { this.setz(w, 'lauscht', 1.2); w.hau = .8; } return; }
    if (w.zu === 'ruft') { if (w.t < .9 && !w.stiess) { w.stiess = 1; for (let i = 0; i < (this.sp.length > 1 ? 3 : 2); i++) { const an = this.r() * 6.28, q = this.neu(MORNAK.frei, hx + Math.cos(an) * 12, w.y + 9, hz + Math.sin(an) * 12), s = L[i % L.length]; q.wut = 9; q.hau = 1.5 + i * 1.4; q.zu = 'kreist'; q.zuletzt = { x: s.x, y: s.y, z: s.z, uhr: this.uhr }; } } if (w.t < 0) this.setz(w, 'jagt', 1); return; }
    if (w.zu === 'lauscht') { if (w.t < 0) this.setz(w, 'jagt', 1); return; } if (w.zu !== 'jagt') this.setz(w, 'jagt', 1);
    if (st > w.stuf) { w.stuf = st; w.stiess = 0; this.setz(w, 'ruft', 1.9); ruf(); return; }
    if (w.horch > 1.5) { w.horch = 0; this.setz(w, 'lauscht', 2.2); ruf(); return; }   // niemand zu hören: er bleibt stehen und horcht
    if (w.hau <= 0) { if (d < 5) { w.mal = 1 + w.stuf; this.setz(w, 'hammer', 1.2); this.ev.push({ t: 'schwung', x: w.x, y: w.y, z: w.z }); return; } if (w.nr++ % 2) { w.opf = this.r() * 8 | 0; w.blT = .3; this.setz(w, 'regen', 3.2 + w.stuf * .5); } else this.setz(w, 'scharrt', 1.15); ruf(); return; }
    if (raus) this.geh(w, hx, hz, a.geh * 1.5); else if (d > 3) this.geh(w, ox, oz, a.geh + w.stuf * .6);
  },
  // ---- Auftauchen: nur auf gewachsenem Boden, nie am alten Tor ----
  tiefenAuftauchen(L, s, gefahr) {
    const hier = this.l.filter(istTiefe), boese = hier.filter(w => WESEN[w.art].boese && !w.tot).length, tiere = hier.filter(w => !WESEN[w.art].boese && w.nm == null && !w.bw).length; let x, z, y = null;
    for (let i = 0; i < 6 && y === null; i++) { const a = this.r() * 6.28, d = 17 + this.r() * 22; x = B(s.x + Math.cos(a) * d); z = B(s.z + Math.sin(a) * d); if (!this.da(x, z) || L.spieler.some(q => Math.hypot(q.x - x, q.z - z) < 15)) continue; y = this.platz(x, z, s.y + 3, true); } if (y === null) return; const u = S[stoff(this.hol(x, y - 1, z))], b = this.biom(x, z); if (u.gr !== 'natur' && u.gr !== 'stein') return;
    if (gefahr && b !== 'ktor' && b !== 'echodom' && boese < Math.min(5, L.hoechstens ?? 5) && this.r() < .45 && Math.hypot(x - KRISTALL.x, z - KRISTALL.z) > 30 && !this.herz?.some(h => Math.hypot(h[0] - x, h[2] - z) < 29) && !this.l.some(w => w.art === 'mornak')) { const q = this.r(), art = b === 'kristallgarten' ? (q < .65 ? 'splitterkrebs' : 'hallflatter') : b === 'wurzelhalle' ? (q < .65 ? 'fadenweber' : 'hallflatter') : b === 'tropfhalle' ? (q < .55 ? 'hallflatter' : q < .8 ? 'fadenweber' : 'splitterkrebs') : q < .4 ? 'hallflatter' : q < .7 ? 'fadenweber' : 'splitterkrebs', w = this.hin(art, x, y, z); if (w && art === 'hallflatter') { const o = this.decke(w.x, w.y + 1, w.z); if (o) w.y = o - w.hh - .05; w.zu = 'haengt'; } return; }
    if (tiere < Math.min(11, L.tiere ?? 11)) { const k = Object.keys(WESEN).filter(q => WESEN[q].wo?.includes(b)); if (!k.length) return; const art = k[this.r() * k.length | 0], g = WESEN[art].gruppe; for (let i = g[0] + (this.r() * (g[1] - g[0] + 1) | 0); i > 0; i--) { const w = this.hin(art, x, y, z); if (w && WESEN[art].fliegt) w.y += 1.5; } }
  },
};
// was der Wühlbär wegschiebt: nur Gewachsenes, nie etwas Gebautes oder Wertvolles wie Truhen
export const grabbar = v => { const s = S[stoff(v)]; return !!s && s.art !== 'wasser' && s.hart < 30 && !s.nutz && !form(v) && (s.gr === 'natur' || s.gr === 'stein' || s.gr === 'erz' || s.art === 'kraut' && !s.feld) && !/_(zi|gl|fl|kr)$|ziegel|saeule|platte|glatt/.test(s.k); };
