// Alles, was Abenteuer ausmacht: Leben, Hunger, Kampf, Tod, Wesen im Bild, Öfen, Kisten, Türen, Schlaf, Ziele
import * as THREE from 'three';
import { SP } from './config.js';
import { partner, S, ID, stoff, lage, pack } from './data/blocks.js';
import { I, GR } from './data/dinge.js'; import { WESEN } from './data/wesen.js'; import { GERICHTE } from './data/hof.js'; import { nameVon } from './hof.js';
import { besteWaffe, abnutzen, leibTick, fallSchaden, ofenTick, neuerOfen, nimmWeg, gib } from './sim/regeln.js';
import { strahl, passt } from './sim/koerper.js';
import { Tier } from './render/tiere.js'; import { figurMaterial } from './render/licht.js'; import { quader, zusammen } from './render/figur.js';
import { ton } from './audio.js'; import { opt } from './save.js';
const $ = s => document.querySelector(s), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), key = t => t.x + ',' + t.y + ',' + t.z, REICH = 3.7;
// Kleine Ziele für den Anfang, bis das Aufgabenbuch kommt: Kennung, Text, Hilfe, erledigt?
const hat = (...k) => s => k.some(q => s.p.tat[ID[q]]), st = n => s => [1, 2, 3, 4, 5].slice(n - 1).some(i => s.p.tat[ID['hacke' + i]]);
export const ZIELE = [
  ['Fälle einen Baum', 'Geh zu einem Baum und halte „Abbauen“ auf den Stamm. Das geht auch mit der leeren Hand.', hat(...GR['#st'])],
  ['Mach Bretter', 'Öffne unten den Beutel und wechsle oben zu „Werken“.', hat(...GR['#br'])],
  ['Baue einen Werktisch', 'Werken → Werktisch, kostet 4 Bretter. Dann unten auswählen und hinstellen.', s => s.p.tat['bau' + ID.werktisch]],
  ['Werke eine Hacke', 'Tippe den Werktisch an. Du brauchst 3 Bretter und 2 Stöcke.', st(1)],
  ['Sammle Stein', 'Mit der Hacke bekommst du Stein. Sie kommt beim Abbauen von selbst in die Hand.', hat('stein', 'tief')],
  ['Werke eine Steinhacke', 'Mit ihr kannst du Kupfer und Eisen abbauen.', st(2)],
  ['Stell einen Ofen auf', 'Acht Steine am Werktisch. Er schmilzt Erz und brät Essen.', s => s.p.tat['bau' + ID.ofen]],
  ['Mach Licht', 'Kohle und Stöcke ergeben Fackeln. Wo es hell ist, tauchen keine Nachtwesen auf.', hat('fackel')],
  ['Brate etwas', 'Fleisch oder Äpfel in den Ofen, dazu Holz oder Kohle.', hat('braten', 'bratapfel', 'pilz')],
  ['Bau dir ein Nachtlager', 'Eine Schlafmatte überspringt die Nacht. Dort wachst du auch wieder auf.', s => s.p.tat['bau' + ID.matte]],
  ['Mach einen Acker', 'Werke am Werktisch eine Feldhacke. Nimm sie in die Hand und tippe auf Wiese oder Erde, am besten nah am Wasser.', s => s.p.tat.acker],
  ['Säe etwas aus', 'Hohes Gras lässt oft Kornsaat fallen. Nimm sie in die Hand und tippe auf den Acker.', s => s.p.tat.saat],
  ['Ernte deinen Acker ab', 'Reife Pflanzen antippen. Sie wachsen danach von selbst wieder.', s => s.p.tat.ernte && s.p.tat.acker],
  ['Zähme ein Tier', 'Nimm Goldkorn oder Glutrüben in die Hand und füttere ein friedliches Tier mehrmals. Zahme Tiere geben Wolle, Milch und Eier.', s => s.p.tat.zahm],
  ['Koche ein Gericht', 'Die Kochstelle entsteht am Werktisch. Gute Gerichte machen dich eine Weile stärker, schneller oder zäher.', hat(...GERICHTE.map(g => g[0]))],
  ['Werke eine Kupferhacke', 'Rohkupfer im Ofen zu Barren schmelzen. Damit kommst du an Gold und Sonnenquarz.', st(3)],
  ['Werke eine Eisenhacke', 'Eisen liegt tiefer. Nimm Fackeln und Essen mit.', st(4)],
  ['Reite auf einem Tier', 'Zähme einen Windläufer oder Steinkeiler und lege ihm einen Sattel vom Werktisch an.', s => s.p.tat.reiten],
  ['Finde einen Weltensplitter', 'Ganz unten im Tiefenstein leuchten Splitterkristalle. Nur eine Eisenhacke löst sie.', hat('splitter_d')],
  ['Werke eine Splitterhacke', 'Drei Weltensplitter und zwei Stöcke.', st(5)],
];
const M = {
  abenteuerBau() {
    this.fm = figurMaterial(); this.tiere = new Map(); this.hiebT = this.essT = this.unv = 0; this.schuesse = []; const g = quader(.26, .26, .26, 0xff8a2c, .12, { glut: 1.4 }); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(g, this.fm); m.visible = false; this.sz.add(m); this.schuesse.push(m); }
    const sack = zusammen([quader(.5, .42, .46, 0x8a5f40, .16, { y: .2 }), quader(.2, .14, .2, 0x9b6c49, .05, { y: .46 }), quader(.24, .05, .24, 0xf0c860, .02, { y: .41 }), quader(.13, .15, .04, 0x7ff0e6, .03, { y: .22, z: -.22, glut: 1 })]); this.sackG = sack; this.saecke = new Map();
    const sg = new THREE.CylinderGeometry(.16, .3, 26, 12, 1, true); this.saeule = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; void main(){ gl_FragColor=vec4(.45,.95,.9,1.)*pow(1.-u.y,2.)*.4; }' }); this.saeuleG = sg;
  },
  raeumAuf() { this.fk = null; this.reitY = 0; for (const t of this.tiere.values()) { this.sz.remove(t.o); t.weg(); } this.tiere.clear(); for (const o of this.saecke.values()) this.sz.remove(o); this.saecke.clear(); for (const f of this.fund) if (f.o) this.sz.remove(f.o); this.fund = []; this.herde.laden([]); this.hiebT = this.essT = this.unv = this.schlafT = 0; this.zt = null; this.zi = -1; this.wkz = 0; this.grabT = 0; this.hk = ''; $('#rot').className = ''; $('#schlaf').classList.remove('an', 'warte'); $('#gegner').classList.remove('an'); this.hud && (this.hud.lk = ''); },
  // ---- Fundstücke und Farbspritzer ----
  wirf(m, n, x, y, z) { if (n > 0) this.fund.push({ m, n, p: V(x, y, z), v: V(Math.random() - .5, 2.6, Math.random() - .5), t: 0 }); },
  spritz(x, y, z, f, n = 10, kraft = 1) { const r = () => Math.random() - .5; for (let i = 0; i < n && this.teil.length < 260; i++) { const c = f[Math.random() * f.length | 0]; this.teil.push({ p: V(x + r() * .4, y + r() * .4, z + r() * .4), v: V(r() * 5 * kraft, 1 + Math.random() * 3 * kraft, r() * 5 * kraft), f: [(c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255], g: .05 + Math.random() * .07, t: .4 + Math.random() * .4, w: Math.random() * 6 }); } },
  // ---- Ziele ----
  tat(k) { if (this.frei || this.p.tat[k]) return; this.p.tat[k] = 1; },
  zieleTick() { if (this.frei || !this.w.id) { $('#ziel').style.display = 'none'; return; } const i = ZIELE.findIndex(z => !z[2](this)); if (i === this.zi) return; const war = this.zi; this.zi = i; const e = $('#ziel'); e.style.display = i < 0 ? 'none' : ''; if (i >= 0) e.textContent = ZIELE[i][0]; if (war >= 0) { ton('fertig'); e.classList.remove('neu'); void e.offsetWidth; e.classList.add('neu'); if (i >= 0 && this.w.tipp > 1) this.hud.sag('Geschafft! Als Nächstes: ' + ZIELE[i][0] + '. Tippe links darauf für Hilfe.', 5000); } },
  zielTipp() { if (this.zi >= 0) { ton('tipp'); this.hud.sag(ZIELE[this.zi][1], 8000); } },
  // ---- Kampf ----
  zielTier(z) {
    const L = this.ko?.kampf ? [...this.herde.l, ...this.ko.mit.values()] : this.herde.l; if (!L.length) return null; const d = this.richtung(z), o = this.zoom < .03 ? V(this.p.x, this.p.y + (this.p.reit ? this.reitY : 0) + SP.auge + this.blickY - (this.sl && this.p.boden ? .16 : 0), this.p.z) : this.cam.position.clone(), a = V(this.p.x, this.p.y + 1.3, this.p.z); let best = null, bd = 99;
    for (const w of L) { if (w.tot || (this.p.reit && w.id === this.p.reit && !w.mensch)) continue; const r = w.b + .2, lo = [w.x - r, w.y - .1, w.z - r], hi = [w.x + r, w.y + w.hh + .15, w.z + r], O = o.toArray(), D = d.toArray(); let n = 0, f = 99; for (let i = 0; i < 3; i++) { const p = (lo[i] - O[i]) / (D[i] || 1e-9), q = (hi[i] - O[i]) / (D[i] || 1e-9); n = Math.max(n, Math.min(p, q)); f = Math.min(f, Math.max(p, q)); } if (n <= f && n < bd && a.distanceTo(V(w.x, Math.max(w.y, Math.min(w.y + w.hh, a.y)), w.z)) - w.b < REICH) { bd = n; best = w; } }
    if (!best) return null; const t = strahl(this.welt.hol, o.toArray(), d.toArray(), bd); return t && S[stoff(t.v)].art !== 'kraut' ? null : best;
  },
  hieb(w) { if (this.hiebT > 0 || this.p.tot || this.essT) return; this.hiebT = .001; this.hz = w || null; this.traf = false; const d = this.frei ? null : besteWaffe(this.p.beutel, this.hud.wahl); this.waffe = d; this.wkz = d?.id || 0; this.grabT = .9; if (this.zh !== (this.wkz || this.hud.wahl)) this.zeigHand(); ton('schwung'); },
  hiebTick(dt, zg) {
    if (!(this.hiebT > 0)) return; this.hiebT += dt / .46; if (this.hiebT >= 1) { this.hiebT = 0; return; } if (this.traf || this.hiebT < .36) return; this.traf = true; let w = this.zielTier(zg) || this.hz; if (!w || w.tot || Math.hypot(w.x - this.p.x, w.z - this.p.z) > REICH + w.b) return;
    const d = this.waffe, n = this.frei ? 20 : Math.round((d ? d.wucht : 1) * (this.p.wirk.kraft ? 1.6 : 1) + (this.p.wirk.kraft ? 1 : 0)); if (w.nm != null && !this.sl) { ton('nein'); this.hud.sag(`${nameVon(w)} ist zahm. Nur wenn du schleichst, triffst du zahme Tiere.`); return; } this.triff(w, n); this.ruck = .5; if (d && abnutzen(this.p, d, d.wz === 'klinge' ? 1 : 2)) { ton('bruch', 'holz'); this.hud.sag(d.name + ' ist zerbrochen.'); this.wkz = 0; this.zeigHand(); } this.hud.zeig();
  },
  schaden(n, von, wucht = 0, grund = '') {
    const p = this.p; if (this.frei || p.tot || this.schlafT || (von && this.unv > 0) || n <= 0) return; if (von && p.wirk.schild) n = Math.max(1, Math.round(n * .5)); if (p.gold > 0) { const q = Math.min(p.gold, n); p.gold -= q; n -= q; } p.leben = Math.max(0, p.leben - n); p.ht = 0; p.sitz = null; if (von) { this.unv = .6; const d = Math.hypot(p.x - von[0], p.z - von[1]) || 1; p.vx = (p.x - von[0]) / d * wucht; p.vz = (p.z - von[1]) / d * wucht; p.vy = Math.max(p.vy, 4); p.boden = false; }
    ton('au'); this.ruck = 1.4; const r = $('#rot'); r.className = ''; void r.offsetWidth; r.className = 'an'; this.essT = 0; this.hud.leib(); if (p.leben <= 0) this.stirb(grund);
  },
  sturz(v) { if (!this.p.nass) this.schaden(fallSchaden(v), null, 0, 'Der Sturz war zu tief.'); },
  stirb(grund) {
    const p = this.p; p.tot = 1; p.sitz = null; this.absitzen(); p.wirk = {}; p.gold = 0; this.hilfe(null); ton('tod'); this.abbau = null; this.hiebT = 0; const d = { ...p.beutel }; if (Object.keys(d).length) { let y = Math.max(1, p.y); (this.w.buendel ||= []).push({ id: Date.now().toString(36), x: p.x, y, z: p.z, d, a: p.abnutz }); p.beutel = {}; p.abnutz = {}; } this.hud.zeig(); this.hk = ''; this.handNeu(); this.sichern();
    this.menue.fenster('tod', `<h2>Du bist gefallen</h2><p>${grund || 'Die Wesen waren stärker.'} Deine Sachen liegen in einem Bündel an dieser Stelle. Es wartet dort auf dich, ein Zeichen führt dich hin.</p><button class="gr" data-zu>Aufwachen</button>`, () => { }, () => { this.menue.zu(); this.aufwachen(); });
  },
  aufwachen() {
    const p = this.p, b = this.w.bett, t = b && (!this.welt.t.get((b[0] >> 4) + ',' + (b[2] >> 4)) || S[stoff(this.welt.hol(...b))]?.nutz === 'matte'), o = t ? [b[0] + .5, b[1] + .6, b[2] + .5] : this.w.start ? [this.w.start.x, this.w.start.y, this.w.start.z] : [p.x, 90, p.z]; if (b && !t) this.hud.sag('Dein Schlafplatz ist weg. Du wachst am Anfang auf.');
    Object.assign(p, { x: o[0], y: o[1], z: o[2], vx: 0, vy: 0, vz: 0, leben: 20, satt: Math.max(12, p.satt), luft: 1, tot: 0, landung: 0 }); this.unv = 3; if (!this.ko) this.herde.l = this.herde.l.filter(w => !WESEN[w.art].boese); this.welt.mitte(p.x, p.z); this.wacht = 1; this.hud.leib(); this.sichern();
  },
  essen() { const d = this.hud.ding, p = this.p; if (this.essT || !d?.satt) return; if (p.satt > 19 && !(d.heil && p.leben < 20)) { this.hud.sag('Du bist satt.', 1400); return; } this.essT = 1.1; this.essId = d.id; },
  // ---- Benutzen ----
  nutze(t) {
    const a = S[stoff(t.v)].nutz, k = key(t); ton('tipp'); this.baut = .6;
    if (a === 'tisch') this.fenster.werken('tisch'); else if (a === 'ofen') { (this.w.oefen ||= {})[k] ||= neuerOfen(); this.fenster.ofen(k); } else if (a === 'kiste') { (this.w.kisten ||= {})[k] ||= {}; this.fenster.kiste(k); } else if (a === 'topf') this.fenster.werken('topf');
    else if (a === 'sitz') this.setzDich(t); else if (a === 'klappe') this.klappe(t);
    else if (a === 'tuer') { const l = lage(t.v), n = l & 4 ? (l & 3) + 3 & 3 : (l & 3) + 1 & 3 | 4, v = pack(stoff(t.v), 5, n), w = partner(v); this.aendere([[t.x, t.y, t.z, v], [t.x, t.y + w[1], t.z, w[3]]]); ton('tuer'); }
    else if (a === 'matte') { this.w.bett = [t.x, t.y, t.z]; if (this.tag > .3) this.hud.sag('Hier wachst du künftig auf. Schlafen kannst du, wenn es dunkel ist.'); else if (this.herde.l.some(w => WESEN[w.art].boese && Math.hypot(w.x - t.x, w.z - t.z) < 12 && Math.abs(w.y - t.y) < 5)) this.hud.sag('Du hörst etwas in der Nähe. So kannst du nicht schlafen.'); else { this.schlafT = .001; $('#schlaf').classList.add(this.ko ? 'warte' : 'an'); } }
  },
  ausraeumen(t, wer = 0) { const k = key(t), o = this.w.oefen?.[k], c = this.w.kisten?.[k], raus = (m, n) => this.frei || this.gibAn(wer, [[+m, n]], [t.x + .5, t.y + .5, t.z + .5]); if (o) { for (const q of [o.e, o.b, o.a]) if (q) raus(...q); delete this.w.oefen[k]; } if (c) { for (const m in c) raus(m, c[m]); delete this.w.kisten[k]; } if (this.w.bett?.join() === k) this.w.bett = null; },
  oefen(dt) { for (const k in this.w.oefen || {}) { const o = this.w.oefen[k], war = o.g > 0, bv = o.b?.[1], n = ofenTick(o, dt); if (this.ko && !this.ko.gast && (n || bv !== o.b?.[1] || war !== o.g > 0)) this.lagerMeld('oefen', k); if (n && this.menue.art === 'ofen') ton('nimm'); if (!this.ko?.gast && (war !== o.g > 0 || o.neu)) { o.neu = 0; const [x, y, z] = k.split(',').map(Number), v = this.welt.hol(x, y, z), will = o.g > 0 ? ID.ofen_an : ID.ofen; if (S[stoff(v)]?.nutz === 'ofen' && v !== will) this.aendere([[x, y, z, will]]); } } if (this.menue.art === 'ofen') this.fenster.ofenTick(); },
  // ---- jeden Schritt ----
  leben(dt, w, e) {
    const p = this.p, W = this.welt; this.unv = Math.max(0, this.unv - dt); this.wirkTick(dt); this.reitTick(dt);
    if (this.wacht && W.da(p.x, p.z)) { let n = 0; while (!passt(W.hol, p.x, p.y, p.z) && n++ < 60) p.y += 1; this.wacht = 0; }
    if (!this.frei && !p.tot) { const nass = S[stoff(W.hol(Math.floor(p.x), Math.floor(p.y + 1.5), Math.floor(p.z)))]?.art === 'wasser', lf = w.lauf && !p.reit && (w.x || w.z) ? dt * SP.lauf : 0, au = leibTick(p, dt, { lauf: lf, kopfNass: nass && !p.wirk.atem }); if (au) this.schaden(au, null, 0, nass ? 'Dir ging die Luft aus.' : 'Der Hunger war zu groß.'); this.hud.leib(); }
    if (this.essT > 0) { const q = this.essT; this.essT -= dt; if ((q * 4 | 0) !== (this.essT * 4 | 0)) { ton('essen'); } if (this.essT <= 0) { this.essT = 0; const d = I(this.essId); if (nimmWeg(p.beutel, d.id, 1)) { p.satt = Math.min(20, p.satt + d.satt); p.leben = Math.min(20, p.leben + (d.heil || 0)); ton('nimm'); this.wirkAn(d); this.tat('gegessen'); this.hud.zeig(); this.hk = ''; this.handNeu(); this.hud.leib(); } } }
    if (this.schlafT) { this.schlafT += dt; if (this.schlafT > 1.5 && !this.ko) this.morgen(); }
    // Wesen
    this.laut = (e.lauf && Math.hypot(p.vx, p.vz) > 3) || !!this.abbau; if (this.ko?.gast) this.spiegeln(dt); else this.wesenTick(dt);
    for (const b of this.w.buendel || []) if (!p.tot && Math.hypot(b.x - p.x, b.z - p.z) < 1.4 && Math.abs(b.y - p.y) < 2.2) { for (const m in b.d) { gib(p.beutel, +m, b.d[m]); } for (const m in b.a) p.abnutz[m] = Math.min(p.abnutz[m] ?? 1e9, b.a[m]); this.w.buendel = this.w.buendel.filter(q => q !== b); ton('fertig'); this.hud.sag('Du hast deine Sachen wieder.'); this.hud.zeig(); this.hk = ''; this.handNeu(); this.sichern(); break; }
    if (this.tag < .3 && !p.tat.nacht && !this.frei && p.y > 34) { p.tat.nacht = 1; this.hud.sag(opt.gefahr ? 'Es wird Nacht. Im Dunkeln erwachen andere Wesen. Bleib im Licht oder bau dir einen Unterschlupf.' : 'Es wird Nacht.', 7000); }
    this.zieleTick(); const z = this.z, nu = z && !this.sl && S[stoff(z.v)].nutz, hf = this.bh || (nu && !this.zt) ? null : this.hofTat(z, this.zt); this.hud.tier(this.zt?.nm != null ? this.zt : null); this.hud.knopf(this.bh ? { drehen: 'Drehen', plan: 'Hierhin' }[this.bh.art] || 'Ecke' : hf ? hf.n : nu ? { tisch: 'Werken', ofen: 'Öffnen', kiste: 'Öffnen', topf: 'Kochen', tuer: 'Tür', matte: 'Schlafen', sitz: 'Hinsetzen', klappe: lage(z.v) & 4 ? 'Schließen' : 'Öffnen' }[nu] : this.hud.ding?.satt ? 'Essen' : 'Bauen', this.zt ? this.zt.nm != null && !this.sl ? 'Zahm' : 'Angreifen' : 'Abbauen');
  },
  morgen() { const p = this.p, war = this.schlafT; this.schlafT = 0; if (!this.ko?.gast) { this.w.zeit = Math.floor(this.w.zeit - .02) + 1.03; this.herde.l = this.herde.l.filter(q => !WESEN[q.art].boese); } if (war) { p.leben = Math.min(20, p.leben + 8); p.satt = Math.max(3, p.satt - 3); } $('#schlaf').classList.remove('an', 'warte'); this.hud.sag('Guten Morgen.'); this.sichern(); },
  aufstehen() { this.schlafT = 0; $('#schlaf').classList.remove('an', 'warte'); this.hud.sag('Du bist aufgestanden.', 1400); },
  // Wesen rechnet immer nur einer: allein du selbst, zu mehreren der Gastgeber
  wesenTick(dt) {
    const p = this.p, H = this.herde, m = this.mitLage(), L = { spieler: [{ x: p.x, y: p.y, z: p.z, vx: p.vx, vz: p.vz, hand: this.hud.ding?.k, leise: this.sl, laut: this.laut, tot: this.frei || p.tot || this.unv > 1 || !!this.schlafT }, ...m], tag: this.tag ?? 1, zeit: this.w.zeit, hoechstens: Math.min(7, 2 + 2 * Math.floor(this.w.zeit)) + m.length * 2 /* die erste Nacht ist milde */, tiere: 12 + m.length * 6 };
    H.schritt(dt, L); if ((this.auf = (this.auf || 0) - dt) < 0) { this.auf = .5; for (let i = 0; i < 3 + m.length; i++) H.auftauchen(L, opt.gefahr && !this.frei); if (!opt.gefahr) H.l = H.l.filter(q => !WESEN[q.art].boese); }
    for (const q of H.ev.splice(0)) { if (q.w) q.an = q.w.letzter || 0; const wen = q.t === 'hieb' ? L.spieler[q.wen]?.nr || 0 : -1; if (this.ko) this.koEreignis(q, wen); if (wen <= 0) this.ereignis(q); }
  },
  ereignis(e) {
    const p = this.p, d = e.w ? Math.hypot(e.w.x - p.x, e.w.z - p.z) : e.x != null ? Math.hypot(e.x - p.x, e.z - p.z) : 0, F = { wollhorn: [0xf0e4cf, 0xfbf3e2], sprungohr: [0xc08a5c, 0xd6a678], moosruecken: [0x5d8a3c, 0x85848a], steinkeiler: [0x6a5650, 0x8b9096], splitterling: [0x8f7bff, 0x7ff0e6, 0xe6fbff], hohlgaenger: [0x2b2740, 0xff8a3c], speiling: [0x3a5060, 0xffa53c], glockler: [0x7f9aa6, 0xf3ead8], pluster: [0xf6c85a, 0xfff0c0], windlaeufer: [0xcfe3ee, 0x7fb4d6] };
    if (e.t === 'hof') return this.hofEreignis(e, d);
    if (e.t === 'hieb') this.schaden(e.n, e.von, e.wucht, (e.name || WESEN[e.art].name) + ' war stärker.');
    else if (e.t === 'getroffen') { this.spritz(e.w.x, e.w.y + e.w.hh * .6, e.w.z, F[e.w.art], e.grund ? 5 : 9); if (!e.grund && d < 22) ton('treffer'); if (!e.grund && e.an === (this.ko?.nr || 0)) { this.hud.gegner(e.w, WESEN[e.w.art].name, WESEN[e.w.art].leben); } }
    else if (e.t === 'tot') { this.spritz(e.w.x, e.w.y + e.w.hh * .5, e.w.z, F[e.w.art], 22, 1.2); if (e.w.art === 'splitterling' && d < 25) ton('splitter'); if (!this.frei && e.an === (this.ko?.nr || 0)) for (const [m, n] of e.beute) this.wirf(m, n, e.w.x, e.w.y + .5, e.w.z); }
    else if (d < 22) { ton(e.t, e.art); if (e.t === 'platsch') this.spritz(e.x, e.y, e.z, [0xffa53c, 0xffe0a0], 10); if (e.t === 'rums') { if (d < 9) this.ruck = 1; this.spritz(e.x, e.y + .6, e.z, [0x8b9096, 0xa09d98], 14); } }
  },
  tiereBild(dt) {
    const H = this.herde, da = new Set(), C = this.cam, L = (x, y, z) => this.welt.licht(x, y, z); if (this.pause && this.an && !this.ko) dt = 0; if (this.an) for (const w of H.l) { da.add(w.id); let t = this.tiere.get(w.id); if (!t) { t = new Tier(w.art); this.tiere.set(w.id, t); this.sz.add(t.o); t.o.position.set(w.x, w.y, w.z); } t.o.visible = Math.hypot(w.x - C.position.x, w.z - C.position.z) < 62; if (t.o.visible && dt) t.update(dt, w, L); }
    for (const [id, t] of this.tiere) if (!da.has(id)) { this.sz.remove(t.o); t.weg(); this.tiere.delete(id); }
    this.schuesse.forEach((m, i) => { const k = H.schuss[i]; m.visible = !!k; if (k) { m.position.set(k.x, k.y, k.z); m.rotation.set(k.t * 9, k.t * 7, 0); } });
    // Bündel nach dem Tod, mit Lichtsäule und Wegzeichen
    const B = this.an && this.w.buendel || [], ids = new Set(B.map(b => b.id)); for (const b of B) { let o = this.saecke.get(b.id); if (!o) { o = new THREE.Group(); const m = new THREE.Mesh(this.sackG, this.fm), s = new THREE.Mesh(this.saeuleG, this.saeule); m.layers.enable(1); s.position.y = 13; s.renderOrder = 7; o.add(m, s); this.saecke.set(b.id, o); this.sz.add(o); } o.position.set(b.x, b.y + Math.sin(this.zeit * 2) * .05, b.z); o.rotation.y = this.zeit * .5; } for (const [id, o] of this.saecke) if (!ids.has(id)) { this.sz.remove(o); this.saecke.delete(id); }
    const mk = $('#marke'), b = B[B.length - 1]; mk.classList.toggle('an', !!b && !this.p.tot); if (b) { const v = V(b.x, b.y + .9, b.z).project(C), h = v.z > 1, [w, hh] = this.gr; let x = (h ? -v.x : v.x), y = h ? -1 : v.y; if (h) x = Math.sign(x || 1); x = Math.max(-.72, Math.min(.72, x)); y = Math.max(-.35, Math.min(.6, y)); mk.style.transform = `translate(${(x + 1) / 2 * w}px,${(1 - y) / 2 * hh}px)`; mk.lastElementChild.textContent = Math.round(Math.hypot(b.x - this.p.x, b.z - this.p.z)) + ' m'; }
  },
};
export function abenteuer(K) { for (const k in M) { if (k in K.prototype) throw Error('Name doppelt: ' + k); K.prototype[k] = M[k]; } }
