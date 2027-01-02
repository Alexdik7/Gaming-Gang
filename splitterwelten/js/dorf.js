// Das Dorf im Spiel: Betten freigeben, Einzug, Berufe, Arbeit in Kisten und auf Feldern, Handel. Dazu Ruinen, Seiten und das Aufgabenbuch.
// w.dorf = { b: Bewohner[], p: freigegebene Betten { o: [x,y,z], z: ab wann }, nr, tat: es wurde schon gearbeitet }. Ändern darf nur der Gastgeber (dorfTun), Gäste bekommen jeden neuen Stand.
import { S, ID, stoff, lage, pack, partner } from './data/blocks.js'; import { I } from './data/dinge.js'; import { WESEN } from './data/wesen.js'; import { FELD, GERICHTE } from './data/hof.js'; import { PLAENE } from './data/plaene.js';
import { LEUTE, BERUFE, SPRUCH, MAX_BEWOHNER, angebote, fund } from './data/dorf.js'; import { AUFGABEN, AUFGABE, KAPITEL, SEITEN, GLUTSEITEN, HIMMELSEITEN } from './data/buch.js'; import { weltVon, GLUTFUNDE, HIMMELFUNDE } from './data/welten.js';
import { hausPruef, bettVon, kochWahl } from './sim/dorf.js'; import { steht } from './sim/wesen.js'; import { nimmWeg, gib, werke, habe } from './sim/regeln.js'; import { ton } from './audio.js';
import * as THREE from 'three';
const $ = s => document.querySelector(s), key = (x, y, z) => x + ',' + y + ',' + z, von = k => k.split(',').map(Number), fl = Math.floor, r01 = Math.random, gleich = (a, b) => !!a && !!b && a.join() === b.join(), istAcker = v => { const m = stoff(v); return m === ID.acker || m === ID.acker_n; };
export const leuteName = r => LEUTE[r.n % LEUTE.length];
const M = {
  // ---- Anfang ----
  // In Welten von vor v0.6 bleiben Ruinen aus Gegenden heraus, in denen schon gebaut wurde
  ohneRuinen(w, e) { if (w.ohneR) return; const s = new Set(); for (const [k] of e) { const [a, b] = k.split(',').map(Number), x = a * 16 + 8, z = b * 16 + 8; for (const i of [-20, 20]) for (const j of [-20, 20]) { const f = this.gen.feldVon(x + i, z + j), R = this.gen.ruine(...f); if (R && Math.abs(R.x - x) < 20 && Math.abs(R.z - z) < 20) s.add(f.join()); } } w.ohneR = [...s]; },
  dorfStart() {
    const D = this.w.dorf ||= { b: [], p: [], nr: 0 }, H = this.herde; this.w.herz ||= []; H.herz = this.w.herz; this.dt1 = 1; this.di = 0; if (this.ko?.gast || !this.w.id) return; for (const r of D.b) { r.x ??= r.vor[0] + .5; r.y ??= r.vor[1]; r.z ??= r.vor[2] + .5; H.setzBewohner(r); }
    H.dorf = { suche: w => this.arbeitSuche(w), tu: (w, q) => this.arbeitTun(w, q), tuer: (x, y, z, auf) => this.dorfTuer(x, y, z, auf) };
  },
  dorfMeld() { if (this.ko && !this.ko.gast) this.alle({ t: 'dorf', d: this.w.dorf }); this.dorfBild(); },
  dorfBild() { if (this.menue.art === 'bewohner') this.fenster.bewohner(); else if (this.menue.art === 'bett') this.fenster.bett(); else if (this.menue.art === 'buch' && this.fenster.bs === 'dorf') this.fenster.buch(); },
  // Herzsteine merken; sie halten Nachtwesen fern
  dorfMerk(l) { const h = this.w.herz ||= []; for (const [x, y, z, v] of l) { const i = h.findIndex(q => q[0] === x && q[1] === y && q[2] === z), ja = stoff(v) === ID.herzstein; if (ja && i < 0) h.push([x, y, z]); else if (!ja && i >= 0) h.splice(i, 1); } this.herde.herz = h; },
  dorfTuer(x, y, z, auf) { const v = this.welt.hol(x, y, z), k = S[stoff(v)]; if (!k || !!(lage(v) & 4) === auf) return; if (k.nutz === 'tuer') { const l = lage(v), n = pack(stoff(v), 5, auf ? (l & 3) + 1 & 3 | 4 : (l & 3) + 3 & 3), w = partner(n); this.setzKern(0, [[x, y, z, n], [x, y + w[1], z, w[3]]]); } else this.setzKern(0, [[x, y, z, v ^ 4 << 13]]); if (Math.hypot(x - this.p.x, z - this.p.z) < 16) ton('tuer'); },
  // ---- Betten ----
  bettGast(b) { return this.w.dorf?.b.find(r => gleich(r.bett, b)) || null; },
  bettFrei(b) { return !!this.w.dorf?.p.some(q => gleich(q.o, b)); },
  // true = erledigt, sonst normal schlafen
  bettTipp(t) {
    const b = bettVon(this.welt.hol, [t.x, t.y, t.z]), r = this.bettGast(b), mein = this.w.bett && bettVon(this.welt.hol, this.w.bett); if (r) { this.hud.sag(`Hier schläft ${leuteName(r)}.`); return true; } if (this.bettFrei(b) || (this.tag > .3 && this.w.bett && !gleich(mein, b))) { this.fenster.bett(b); return true; } return false;
  },
  dorf(m) { if (this.ko?.gast) this.anWirt({ t: 'dorf', m }); else this.dorfTun(0, m); },
  dorfTun(wer, m) {
    const D = this.w.dorf, r = D.b.find(q => q.id === m.id), w = r && this.herde.l.find(q => q.bw === r), zur = () => { if (m.f?.length) this.gibAn(wer, m.f); };
    if (m.a === 'bett') { const P = [this.w.bett, ...Object.values(this.w.gaeste || {}).map(g => g.bett)].map((b, i) => i && b ? bettVon(this.welt.hol, b) || b : null); if (P.some(b => gleich(b, m.o)) || (wer && this.w.bett && gleich(bettVon(this.welt.hol, this.w.bett), m.o))) return this.sagAn(wer, 'In diesem Bett schläft schon einer von euch.'); if (D.b.length + D.p.length >= MAX_BEWOHNER) return this.sagAn(wer, `Mehr als ${MAX_BEWOHNER} Bewohner kann ein Dorf nicht versorgen.`); if (!this.bettFrei(m.o) && !this.bettGast(m.o)) { D.p.push({ o: m.o, z: this.w.zeit + .03 }); this.sagAn(wer, 'Das Bett ist frei. Am Tag kommt bald jemand vorbei.'); } }
    else if (m.a === 'zu') D.p = D.p.filter(q => !gleich(q.o, m.o));
    else if (m.a === 'beruf' && r && (BERUFE[m.b] || m.b === '')) { r.beruf = m.b; r.st = ''; if (w) { w.auftrag = null; w.sucht = .5; w.pfad = null; } this.hausSchau(r, w); }
    else if (m.a === 'aus' && r) { D.b = D.b.filter(q => q !== r); this.herde.l = this.herde.l.filter(q => q !== w); this.sagAn(wer, `${leuteName(r)} zieht weiter.`); this.sichern(); }
    else if (m.a === 'tausch') { const a = r?.beruf === 'haendler' && m.tag === fl(this.w.zeit) ? angebote(r.id, m.tag)[m.i] : null, v = r && (r.v?.tag === m.tag ? r.v : r.v = { tag: m.tag, n: {} }); if (!a || (v.n[m.i] || 0) >= a.mal) { zur(); return this.sagAn(wer, 'Das ist für heute weg.'); } if (!a.plan) v.n[m.i] = (v.n[m.i] || 0) + 1; if (a.plan) wer ? this.sendAn(wer, { t: 'plan', k: a.plan }) : this.planDa(a.plan); else this.gibAn(wer, [[a.id, a.n]]); }
    this.dorfMeld();
  },
  planDa(k) { this.p.tat['plan' + k] = 1; ton('fertig'); this.hud.sag(`Neuer Bauplan: ${PLAENE.find(p => p.id === k).name}. Du findest ihn im Zirkel oben unter „Baupläne“.`, 6000); this.dorfBild(); },
  // ---- Jeden Schritt beim Gastgeber ----
  dorfTick(dt) {
    if (this.ko?.gast || !this.w.dorf || (this.dt1 -= dt) > 0) return; this.dt1 = .8; const D = this.w.dorf, W = this.welt, H = this.herde; if (D.b.length) { const r = D.b[this.di++ % D.b.length], w = H.l.find(q => q.bw === r); if (w) { r.x = w.liegt ? w.auf?.[0] ?? w.x : w.x; r.y = w.liegt ? w.auf?.[1] ?? w.y : w.y; r.z = w.liegt ? w.auf?.[2] ?? w.z : w.z; if (W.da(r.bett[0], r.bett[2])) this.hausSchau(r, w); } }
    for (const q of D.p) { if (this.w.zeit < q.z || this.tag < .45 || !W.da(q.o[0], q.o[2])) continue; const h = hausPruef(W.hol, q.o); if (!h.bett) { D.p = D.p.filter(a => a !== q); this.dorfMeld(); break; } if (!h.ok) { q.z = this.w.zeit + .01; continue; }
      D.p = D.p.filter(a => a !== q); const frei = LEUTE.map((_, i) => i).filter(i => !D.b.some(r => r.n === i)); let o = null; for (let i = 0; i < 14 && !o; i++) { const a = r01() * 6.28, d = 11 + r01() * 5, x = fl(h.vor[0] + Math.cos(a) * d), z = fl(h.vor[2] + Math.sin(a) * d); for (let y = h.vor[1] + 4; y > h.vor[1] - 5 && !o; y--) if (W.da(x, z) && steht(W.hol, x, y, z, 2) && W.licht(x, y, z)[0] > .5) o = [x + .5, y, z + .5]; } o ||= [h.vor[0] + .5, h.vor[1], h.vor[2] + .5];
      const r = { id: ++D.nr, n: frei[r01() * frei.length | 0], s: r01() * 2 ** 31 | 0, beruf: '', bett: q.o, vor: h.vor, st: '', x: o[0], y: o[1], z: o[2] }; D.b.push(r); const w = H.setzBewohner(r); this.dorfMeld(); this.sichern(); H.ev.push({ t: 'einwohner', was: 'neu', w }); break; }
  },
  // Haus, Kiste, Kochstelle und Acker eines Bewohners neu ansehen
  hausSchau(r, w) {
    const W = this.welt, h = hausPruef(W.hol, r.bett), war = r.st; if (h.vor) r.vor = h.vor; let st = !h.bett ? 'bett' : !h.ok ? 'haus' : ''; if (st === 'bett') { const D = this.w.dorf, q = D.p.find(a => hausPruef(W.hol, a.o).ok); if (q) { D.p = D.p.filter(a => a !== q); r.bett = q.o; st = ''; this.dorfMeld(); } }
    if (w) { w.kiste = w.herd = null; w.acker = 0; let kd = 99, hd = 99; const [bx, by, bz] = r.bett; for (let x = -11; x < 12; x++) for (let z = -11; z < 12; z++) for (let y = -4; y < 5; y++) { const s = S[stoff(W.hol(bx + x, by + y, bz + z))], n = s?.nutz; if (n !== 'kiste' && n !== 'topf') continue; const d = Math.hypot(x, z) + Math.abs(y) * 2, o = [bx + x, by + y, bz + z]; if (n === 'topf') { if (d < hd) { hd = d; w.herd = o; } } else if (s.k !== 'truhe_alt' && s.k !== 'trog' && d < kd) { kd = d; w.kiste = key(...o); } } }
    if (!st && w && r.beruf && r.beruf !== 'haendler' && r.beruf !== 'wache') { if (!w.kiste) st = 'kiste'; else if (r.beruf === 'koch' && !w.herd) st = 'herd'; else if (['saat', 'feld', 'tier', 'zutat'].includes(war)) st = war; } r.st = st; if (st !== war) this.dorfMeld();
  },
  grund(r, st) { if (r.st !== st && !['haus', 'bett', 'kiste', 'herd'].includes(r.st)) { r.st = st; this.dorfMeld(); } },
  inKiste(k, l) { const c = (this.w.kisten ||= {})[k] ||= {}; for (const [m, n] of l) if (n > 0) gib(c, m, n); this.lagerMeld('kisten', k); this.lagerBild('kisten', k); if (!this.w.dorf.tat && l.length) { this.w.dorf.tat = 1; this.dorfMeld(); } },
  // ---- Arbeit: suchen und tun ----
  arbeitSuche(w) {
    const r = w.bw, W = this.welt, [vx, vy, vz] = r.vor; if (['haus', 'bett', 'kiste', 'herd'].includes(r.st) || !w.kiste) return null; const c = (this.w.kisten ||= {})[w.kiste] ||= {}, belegt = (x, y, z) => this.herde.l.some(q => q !== w && q.auftrag?.o?.join() === [x, y, z].join());
    if (r.beruf === 'bauer') {
      let b = null, bd = 1e9; for (const k in this.w.felder || {}) { const [x, y, z] = von(k), d = Math.hypot(x + .5 - w.x, z + .5 - w.z); if (d >= bd || Math.hypot(x - vx, z - vz) > 18 || Math.abs(y - vy) > 5) continue; const v = W.hol(x, y, z); if (S[stoff(v)]?.feld && (lage(v) & 3) === 3 && !belegt(x, y, z)) { bd = d; b = { art: 'ernte', o: [x, y, z], x: x + .5, y, z: z + .5, t: 1 }; } } if (b) { this.grund(r, ''); return b; }
      const saat = Object.keys(c).map(Number).filter(m => I(m)?.saat && c[m] > 0); let acker = 0; bd = 1e9; for (let x = vx - 18; x <= vx + 18; x++) for (let z = vz - 18; z <= vz + 18; z++) for (let y = vy - 4; y < vy + 4; y++) { if (!istAcker(W.hol(x, y, z))) continue; acker++; const o = W.hol(x, y + 1, z), d = Math.hypot(x + .5 - w.x, z + .5 - w.z); if (o && (S[stoff(o)].art !== 'kraut' || S[stoff(o)].feld)) continue; if (d < bd && !belegt(x, y + 1, z)) { bd = d; b = { art: 'saat', o: [x, y + 1, z], x: x + .5, y: y + 1, z: z + .5, t: .8 }; } } this.grund(r, !acker ? 'feld' : b && !saat.length ? 'saat' : ''); return saat.length ? b : null;
    }
    if (r.beruf === 'hirte') { const T = this.herde.l.filter(q => q.nm != null && !q.tot && Math.hypot(q.x - vx, q.z - vz) < 24 && Math.abs(q.y - vy) < 6); this.grund(r, T.length ? '' : 'tier'); const g = T.filter(q => (q.gut >= 1 && !q.kind && WESEN[q.art].gibt) || (q.satt <= .15 && WESEN[q.art].mag.some(k => c[ID[k]] > 0))).sort((p, q) => Math.hypot(p.x - w.x, p.z - w.z) - Math.hypot(q.x - w.x, q.z - w.z))[0]; return g ? { art: 'tier', tier: g.id, x: g.x, y: g.y, z: g.z, nah: 1.9, t: 1.4 } : null; }
    if (r.beruf === 'koch' && w.herd) { if ((w.kochT || 0) > this.zeit) return null; const b = {}; for (const k of this.dorfKisten(w)) for (const m in this.w.kisten[k] || {}) b[m] = (b[m] || 0) + this.w.kisten[k][m]; const l = kochWahl(b); this.grund(r, l || Object.keys(b).some(m => I(+m).wirk) ? '' : 'zutat'); if (!l) { w.kochT = this.zeit + 6; return null; } const [x, y, z] = w.herd; return { art: 'koch', x: x + .5, y, z: z + .5, nah: 1.7, t: 5 }; } return null;
  },
  // Der Koch nimmt aus allen Kisten, aus denen Bewohner arbeiten, seine eigene zuerst
  dorfKisten(w) { return [...new Set([w.kiste, ...this.herde.l.filter(q => q.bw && q.kiste && Math.hypot(q.x - w.x, q.z - w.z) < 90).map(q => q.kiste)])].filter(k => k && this.w.kisten?.[k]); },
  arbeitTun(w, q) {
    const W = this.welt, c = w.kiste && this.w.kisten?.[w.kiste], nah = Math.hypot(w.x - this.p.x, w.z - this.p.z) < 18; if (!c) return;
    if (q.art === 'ernte') { const [x, y, z] = q.o, v = W.hol(x, y, z), F = FELD[S[stoff(v)]?.feld]; if (!F || (lage(v) & 3) !== 3) return; this.setzKern(0, [[x, y, z, pack(stoff(v), 0, F.wieder || 0)]]); const l = [[ID[F.frucht], F.n[0] + (r01() * (F.n[1] - F.n[0] + 1) | 0)]]; if (F.saat !== F.frucht && r01() < .4) l.push([ID[F.saat], 1]); this.inKiste(w.kiste, l); if (nah) { ton('ernte'); this.staub({ x, y, z }, stoff(v), 7, .8); } }
    else if (q.art === 'saat') { const [x, y, z] = q.o, o = W.hol(x, y, z), m = Object.keys(c).map(Number).filter(k => I(k)?.saat && c[k] > 0).sort((a, b) => c[b] - c[a])[0]; if (!m || !istAcker(W.hol(x, y - 1, z)) || (o && S[stoff(o)].feld)) return; nimmWeg(c, m, 1); this.setzKern(0, [[x, y, z, pack(ID['f_' + I(m).saat], 0, 0)]]); this.inKiste(w.kiste, []); if (nah) ton('saat'); }
    else if (q.art === 'tier') { const t = this.herde.l.find(k => k.id === q.tier && !k.tot); if (!t || t.nm == null) return; if (t.satt <= .15) { const m = WESEN[t.art].mag.map(k => ID[k]).find(k => c[k] > 0); if (m) { nimmWeg(c, m, 1); t.satt = 1.2; this.herde.ev.push({ t: 'hof', was: 'satt', w: t, wer: -1 }); this.inKiste(w.kiste, []); } } const g = this.herde.hole(t); if (g) { this.herde.ev.push({ t: 'hof', was: 'hol', w: t, wer: -1 }); this.inKiste(w.kiste, [g]); } }
    else if (q.art === 'koch') { const K = this.dorfKisten(w), b = {}; for (const k of K) for (const m in this.w.kisten[k]) b[m] = (b[m] || 0) + this.w.kisten[k][m]; const l = kochWahl(b); if (!l) return; const vor = { ...b }; for (const r of l) werke(b, r, 1); const e = l[l.length - 1].gibt; for (const m in vor) { let n = vor[m] - (b[m] || 0); for (const k of K) if (n > 0) { const g = nimmWeg(this.w.kisten[k], +m, n); n -= g; if (g) { this.lagerMeld('kisten', k); this.lagerBild('kisten', k); } } } const neu = []; for (const m in b) if (b[m] > (vor[m] || 0)) neu.push([+m, b[m] - (vor[m] || 0)]); this.inKiste(w.kiste, neu); void e; w.kochT = this.zeit + 18; if (nah) ton('koch'); }
  },
  wacheBeute(e) { const L = this.herde.leute().filter(q => q.bw.beruf === 'wache' && q.kiste).sort((p, q) => Math.hypot(p.x - e.w.x, p.z - e.w.z) - Math.hypot(q.x - e.w.x, q.z - e.w.z)); if (L[0] && e.beute?.length) this.inKiste(L[0].kiste, e.beute); },
  dorfEreignis(e, nah) { const r = e.w.bw || this.w.dorf?.b.find(q => q.id === e.w.bwid); if (!r) return; if (e.was === 'neu') { ton('fertig'); this.hud.sag(`${leuteName(r)} zieht bei euch ein. Tippe ${leuteName(r)} an, um Arbeit zu vergeben.`, 6500); } else if (e.was === 'schreck' && nah < 40) this.hud.sag(`${leuteName(r)} hat sich erschreckt und bleibt morgen beim Haus.`, 3800); },
  // ---- Ansprechen ----
  reden(w) { if (this.redT > this.zeit) return; this.redT = this.zeit + .5; ton('tipp'); this.fenster.bewohner(w.bw.id); },
  spruch(r) { const w = this.herde.l.find(q => q.bw?.id === r.id), z = w?.zu, k = z === 'versteckt' ? 'angst' : r.st || (r.ruhe >= fl(this.w.zeit) ? 'ruhe' : this.tag < .2 && r.beruf !== 'wache' ? 'nacht' : r.beruf || 'neu'), l = SPRUCH[k]; return l[(r.id + fl(this.w.zeit * 3)) % l.length]; },
  leuteZeile(r) { const w = this.herde.l.find(q => q.bw?.id === r.id), z = w?.zu, g = { haus: 'Haus nicht in Ordnung', bett: 'kein Bett', kiste: 'braucht eine Kiste', herd: 'braucht eine Kochstelle', zutat: 'wartet auf Zutaten', feld: 'braucht Acker', saat: 'braucht Saat', tier: 'keine Tiere da' }[r.st]; return (r.beruf ? BERUFE[r.beruf][0] : 'Noch ohne Arbeit') + ' · ' + (z === 'schlaeft' ? 'schläft' : z === 'versteckt' ? 'versteckt sich' : z === 'haut' ? 'kämpft' : g || (r.ruhe >= fl(this.w.zeit) ? 'ruht sich aus' : z === 'werkt' ? 'arbeitet' : 'unterwegs')); },
  tauschen(r, i) {
    const tag = fl(this.w.zeit), a = angebote(r.id, tag)[i], b = this.p.beutel; if (!a || (!this.frei && a.f.some(([m, n]) => (b[m] || 0) < n))) { ton('nein'); return; } if (a.plan && this.p.tat['plan' + a.plan]) return; if (!this.frei) for (const [m, n] of a.f) nimmWeg(b, m, n); ton('nimm'); this.tat('handel'); this.hud.zeig(); this.hk = ''; this.handNeu(); this.dorf({ a: 'tausch', id: r.id, i, tag, f: this.frei ? [] : a.f }); this.zieleTick();
  },
  // ---- Ruinen und Seiten ----
  seiteLesen(t) {
    const B = this.p.buch, R = this.gen.ruineBei(t.x, t.z), k = R?.k || key(t.x, t.y, t.z); if (B.r[k]) { this.fenster.buch('seiten', B.r[k] - 1); return; } if (R?.glut) { B.g ||= 0; if (B.g >= GLUTSEITEN.length) { B.r[k] = 1; this.hud.sag('Auf diesem Pult liegt nur noch Asche.', 3000); return; } B.r[k] = SEITEN.length + ++B.g; ton('seite'); this.fenster.buch('seiten', B.r[k] - 1); this.zieleTick(); return; } if (R?.himmel) { B.h ||= 0; const vor = SEITEN.length + GLUTSEITEN.length; if (B.h >= HIMMELSEITEN.length) { B.r[k] = vor + HIMMELSEITEN.length; this.hud.sag('Diese Seite hat der Wind leer geblasen. Mehr hat sie nicht aufgeschrieben.', 4000); return; } B.r[k] = vor + ++B.h; ton('seite'); this.fenster.buch('seiten', B.r[k] - 1); this.zieleTick(); return; } if (B.n >= SEITEN.length) { B.r[k] = SEITEN.length; this.hud.sag('Diese Seite hat der Regen leer gewaschen. Du kennst schon alles, was sie aufgeschrieben haben.', 5000); return; }
    B.r[k] = ++B.n; ton('seite'); this.fenster.buch('seiten', B.n - 1); this.zieleTick();
  },
  altTruhe(k, sicher) { const K = this.w.kisten ||= {}; if (K[k] || (!sicher && stoff(this.welt.wert(...von(k)) ?? 0) !== ID.truhe_alt)) return; K[k] = weltVon(von(k)[0], von(k)[2]) === 'glut' ? fund(Math.random, GLUTFUNDE) : weltVon(von(k)[0], von(k)[2]) === 'himmel' ? fund(Math.random, HIMMELFUNDE) : fund(); },
  // ---- Aufgabenbuch ----
  zieleTick() {
    const e = $('#ziel'); if (this.frei || !this.w.id) { e.style.display = 'none'; return; } const B = this.p.buch, still = !B.t; if (still && GERICHTE.some(g => this.p.tat[ID[g[0]]])) this.p.tat.gekocht = 1; B.t ||= {}; const neu = []; for (const a of AUFGABEN) if (!B.t[a.k] && a.f(this)) { B.t[a.k] = 1; if (!still) neu.push(a); }
    for (const a of neu) for (const [k, n] of a.l || []) this.hud.nimm(ID[k], n); if (B.z && B.t[B.z]) B.z = null; const a = AUFGABE[B.z] || AUFGABEN.find(a => !B.t[a.k]), zt = a?.z?.(this), txt = a ? a.t + (zt ? ` ${zt[0]}/${zt[1]}` : '') : 'Aufgabenbuch'; if (txt !== this.zx) { this.zx = txt; e.textContent = txt; e.style.display = ''; } this.zi = a?.k || null;
    if (neu.length) { ton('fertig'); e.classList.remove('neu'); void e.offsetWidth; e.classList.add('neu'); const L = neu.flatMap(q => q.l || []), kap = neu.find(q => KAPITEL[q.kap].a.every(x => B.t[x.k])); if (this.w.tipp > 1 || L.length) this.hud.sag(`Geschafft: ${neu[neu.length - 1].t}.` + (L.length ? ` Dafür bekommst du ${L.map(([k, n]) => (n > 1 ? n + ' × ' : '') + I(ID[k]).name).join(', ')}.` : '') + (kap && KAPITEL[kap.kap + 1] ? ` Im Buch beginnt ein neues Kapitel: „${KAPITEL[kap.kap + 1].n}“.` : ''), 6000); if (this.menue.art === 'buch') this.fenster.buch(); }
  },
  zielTipp() { ton('tipp'); this.fenster.buch(AUFGABE[this.zi]?.kap ?? 0); },
  // Zeichen am Bildrand, das zu einem Ort führt
  zeiger(mk, o, an) { mk.classList.toggle('an', !!o && an); if (!o || !an) return; const v = new THREE.Vector3(o.x, o.y + .9, o.z).project(this.cam), h = v.z > 1, [w, hh] = this.gr; let x = h ? -v.x : v.x, y = h ? -1 : v.y; if (h) x = Math.sign(x || 1); x = Math.max(-.72, Math.min(.72, x)); y = Math.max(-.35, Math.min(x < -.4 ? .32 : .6, y)); mk.style.transform = `translate(${(x + 1) / 2 * w}px,${(1 - y) / 2 * hh}px)`; mk.lastElementChild.textContent = Math.round(Math.hypot(o.x - this.p.x, o.z - this.p.z)) + ' m'; },
  wegBild(dt) { const p = this.p, an = this.an && !this.frei && !p.tot && !!AUFGABE[this.zi]?.weg; if (an && (this.wegT = (this.wegT || 0) - dt) < 0) { this.wegT = 1.5; const R = this.gen.ruineNah(p.x, p.z, p.buch.r); this.wegO = R && { x: R.x, y: R.y + 2, z: R.z }; } this.zeiger($('#weg'), this.wegO, an && Math.hypot((this.wegO?.x ?? 0) - p.x, (this.wegO?.z ?? 0) - p.z) > 9); },
};
void habe;
export function dorf(K) { for (const k in M) { if (k in K.prototype) throw Error('Name doppelt: ' + k); K.prototype[k] = M[k]; } }
