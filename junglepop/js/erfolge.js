// Zählt mit, was in den Partien passiert, und gibt den Lohn dafür. Läuft neben der Simulation her und ändert dort nie etwas, deshalb bleibt das Zusammenspiel im Gleichtakt.
// Im Profil: za = Zähler, erf = abgeholte Stufen je Ziel, abz = abgeholte Abzeichen je Figur, fig = Siegpunkte je Figur
import { ZIELE, ZIEL_IDS, KNIFFE, KNIFF_IDS, KNIFF_POKAL, LOHN_E, SEL_E, ABZ, PUNKT, AB_STUFE, AB_LEVEL, FIGUREN, RAENGE, rangVon } from './data/erfolge.js';
import { DIFF } from './config.js';
import { MAP_IDS } from './data/map.js';
import { REGELN, REGEL_IDS, medaille } from './data/regeln.js';
import { FORMS } from './data/endformen.js';
import { GELS } from './data/gels.js';
import { HEROES } from './data/heroes.js';
import { FESTE } from './data/expedition.js';
const ZETTEL = () => ({ leak: 0, ab: 0, sell: 0, max: 0, held: 0, arten: [] }), D3 = Object.keys(DIFF);
export class Erfolge {
  // won(id) = geschaffte Schwierigkeiten und Medaillen einer Karte
  constructor(P, won) { this.P = P; this.won = won; this.t = ZETTEL(); this.gez = 0; if (!P.za) this.anfang(); this.bekannt = new Set(this.reif().map(k => k.join())); this.abgeholt(); }
  // Stände von vor v0.41.0: Siege und Runden, die sich aus Sternen und Medaillen sicher ergeben. Alles andere zählt ab jetzt
  anfang() { const Z = this.P.za = {}; for (const id of MAP_IDS) { const W = this.won(id); for (const z of ['', 'zu_']) { for (const d of D3) if (W[z + d]) { Z.siege = (Z.siege || 0) + 1; Z.rd = (Z.rd || 0) + DIFF[d].rounds; if (z) Z.koop = (Z.koop || 0) + 1; } for (const r of REGEL_IDS) if (W[z + medaille(r)]) { Z.siege = (Z.siege || 0) + 1; if (z) Z.koop = (Z.koop || 0) + 1; } } } this.neuDabei = !!this.P.sp; }
  plus(k, n = 1) { this.P.za[k] = (this.P.za[k] || 0) + n; }
  dazu(k, v) { const L = this.P.za[k] ||= []; if (!L.includes(v)) L.push(v); }
  hoch(k, n) { if (n > (this.P.za[k] || 0)) this.P.za[k] = n; }
  // ───── Zählen ─────
  // d = geladener Stand. Ohne Merkzettel lassen sich Kniffe nicht mehr prüfen, die gibt es dann erst in der nächsten Partie
  beginn(w, d) { this.gez = w.popped; this.t = d?.zet ? { ...ZETTEL(), ...d.zet, arten: [...(d.zet.arten || [])] } : { ...ZETTEL(), ...(d ? { luecke: 1 } : {}) }; }
  ev(e, w) {
    const k = e.k, t = this.t; if (k === 'hit') return; const mein = o => !w.ko || o.wer === w.ich;
    if (k === 'burst') { if (GELS[e.c].big) this.plus('big'); } else if (k === 'leak') t.leak += e.n;
    else if (k === 'abil') { t.ab++; if (mein(e.t)) this.plus('ab'); }
    else if (k === 'build') { t.max = Math.max(t.max, w.towers.length); if (HEROES[e.t.type]) t.held = 1; else if (!t.arten.includes(e.t.type)) t.arten.push(e.t.type); if (mein(e.t)) { this.plus('bau'); if (e.sof) this.plus('sof'); } }
    else if (k === 'up') { if (mein(e.t) && e.n === 5) { this.plus('s5'); this.dazu('pf', e.t.type + e.path); } }
    else if (k === 'joker') { t.jok = (t.jok || 0) + 1; if (!w.ko || e.wer === w.ich) this.plus('jok'); }
    else if (k === 'sell') t.sell++;
    else if (k === 'fuse') { if (mein(e.t)) this.dazu('ef', e.t.type); }
    else if (k === 'gabe') { if (e.von === w.ich) this.plus('gabe', e.m); }
    else if (k === 'end') this.runde(w); else if (k === 'won') { if (!w.x) this.sieg(w); } else if (k === 'lost') { this.schicht(w); this.kniffe(w, 'lost'); }
  }
  schicht(w) { const n = w.popped - this.gez; if (n > 0) this.plus('pop', n); this.gez = w.popped; }
  runde(w) { this.schicht(w); this.plus('rd'); for (const t of w.towers) if (!w.ko || t.wer === w.ich) { if (t.hero && t.lvl >= 20) this.dazu('h20', t.type); if (t.end) this.hoch('grad', t.grad); } this.kniffe(w, 'end'); }
  // Ganze Expedition geschafft: Siegpunkte für die Figuren der letzten Etappe
  reise(w) { this.plus('xr'); this.punkten(w); }
  sieg(w) { this.plus('siege'); if (w.ko) this.plus('koop'); this.punkten(w); this.kniffe(w, 'won'); }
  punkten(w) {
    const n = PUNKT[w.diff] + (w.regel ? 1 : 0), G = new Set(); this.punkte = n;
    for (const t of w.towers) if ((!w.ko || t.wer === w.ich) && (t.end || (t.hero ? t.lvl >= AB_LEVEL : Math.max(...t.tiers) >= AB_STUFE))) G.add(t.end ? FORMS[t.type].from : t.type);
    for (const k of G) this.P.fig[k] = (this.P.fig[k] || 0) + n;
  }
  kniffe(w, wann) { if (w.ko || w.x || this.t.luecke || this.t.jok) return; for (const k of KNIFF_IDS) if (KNIFFE[k].wann === wann && !this.P.za.kn?.includes(k) && KNIFFE[k].f(w, this.t)) this.dazu('kn', k); }
  // ───── Stand ─────
  werte() {
    const P = this.P, Z = P.za, W = MAP_IDS.map(id => this.won(id)), S = f => W.reduce((s, w) => s + f(w), 0), da = (w, d) => w[d] || w['zu_' + d];
    return { pop: Z.pop || 0, rd: Z.rd || 0, big: Z.big || 0, ab: Z.ab || 0, frei: Math.max(0, ...W.flatMap(w => Object.keys(w).filter(k => k.startsWith('f_')).map(k => w[k]))),
      sterne: S(w => D3.filter(d => w[d]).length), med: S(w => REGEL_IDS.filter(r => w[medaille(r)]).length), reise: S(w => D3.some(d => da(w, d)) || REGEL_IDS.some(r => da(w, medaille(r))) ? 1 : 0), schwer: S(w => da(w, 'schwer') || REGEL_IDS.some(r => REGELN[r].diff === 'schwer' && da(w, medaille(r))) ? 1 : 0), siege: Z.siege || 0, koop: Z.koop || 0, gabe: Z.gabe || 0,
      bau: Z.bau || 0, s5: Z.s5 || 0, pfad: Z.pf?.length || 0, end: Z.ef?.length || 0, grad: Z.grad || 0, saga: Z.h20?.length || 0, abz: FIGUREN.reduce((s, k) => s + (P.abz[k] || 0), 0),
      lvl: P.level, held: P.hel.size, akad: P.wis.size, kost: P.kos.size, sof: Z.sof || 0, jok: Z.jok || 0, xr: Z.xr || 0, xs: FESTE.filter(k => P.rei[k] > 1).length, xe: P.rei.ewig || 0 };
  }
  hatKniff(k) { return !!this.P.za.kn?.includes(k); }
  // Stufe eines Ziels: abgeholt und erreicht
  weg(id, V = this.werte()) { const L = ZIELE[id][4], v = V[id], da = this.P.erf[id] || 0; let n = 0; while (n < L.length && v >= L[n]) n++; return { v, da, n: Math.max(n, da), von: L.length, ziel: L[Math.min(da, L.length - 1)] }; }
  figur(k) { const p = this.P.fig[k] || 0, da = this.P.abz[k] || 0; let n = 0; while (n < ABZ.length && p >= ABZ[n].p) n++; return { p, da, n: Math.max(n, da), ziel: ABZ[Math.min(da, ABZ.length - 1)].p }; }
  // Alles, was zum Abholen bereitliegt: ['z', id, Stufe], ['k', id, 0], ['a', Figur, Stufe]
  reif() {
    const V = this.werte(), L = []; for (const id of ZIEL_IDS) { const q = this.weg(id, V); for (let i = q.da; i < q.n; i++) L.push(['z', id, i]); }
    for (const k of KNIFF_IDS) if (this.hatKniff(k) && !this.P.erf[k]) L.push(['k', k, 0]); for (const k of FIGUREN) { const q = this.figur(k); for (let i = q.da; i < q.n; i++) L.push(['a', k, i]); } return L;
  }
  // Was seit der letzten Frage neu dazukam
  neu() { const L = this.reif().filter(k => !this.bekannt.has(k.join())); for (const k of L) this.bekannt.add(k.join()); return L; }
  // ───── Lohn ─────
  lohn(art, k, i) { return art === 'z' ? { nuss: LOHN_E[i], pok: i + 1, sel: SEL_E[i] } : art === 'k' ? { nuss: KNIFFE[k].c, pok: KNIFF_POKAL, sel: '' } : { nuss: ABZ[i].c, pok: i + 1, sel: '' }; }
  // Eine Stufe abholen, immer die nächste. Liefert null, wenn es nichts gibt
  hol(art, k, rnd) {
    const q = art === 'z' ? this.weg(k) : art === 'a' ? this.figur(k) : { da: this.P.erf[k] || 0, n: this.hatKniff(k) ? 1 : 0 }; if (q.da >= q.n) return null; const r0 = this.rang, L = this.lohn(art, k, q.da), sof = [];
    (art === 'a' ? this.P.abz : this.P.erf)[k] = q.da + 1; this.P.nuss += L.nuss; if (L.sel) sof.push(this.P.gib(L.sel, rnd)); this.abgeholt(); for (let r = r0 + 1; r <= this.rang; r++) sof.push(this.P.gib(RAENGE[r][2], rnd)); return { nuss: L.nuss, pok: L.pok, sof, rang: this.rang > r0 ? this.rang : 0, stufe: q.da };
  }
  alles(rnd) { const S = { nuss: 0, pok: 0, sof: [], rang: 0, zahl: 0 }; for (let L = this.reif(); L.length && S.zahl < 999; L = this.reif()) for (const [a, k] of L) { const r = this.hol(a, k, rnd); if (!r) continue; S.zahl++; S.nuss += r.nuss; S.pok += r.pok; S.sof.push(...r.sof); S.rang = r.rang || S.rang; } return S; }
  // Pokale entstehen nur aus Abgeholtem und werden deshalb nie eigens gespeichert
  abgeholt() { const P = this.P; let n = 0; for (const id of ZIEL_IDS) { const d = P.erf[id] || 0; n += d * (d + 1) / 2; } for (const k of KNIFF_IDS) if (P.erf[k]) n += KNIFF_POKAL; for (const k of FIGUREN) { const d = P.abz[k] || 0; n += d * (d + 1) / 2; } this.pokale = n; this.rang = rangVon(n); }
}
export const POKALE_MAX = ZIEL_IDS.reduce((s, id) => s + ZIELE[id][4].length * (ZIELE[id][4].length + 1) / 2, 0) + KNIFF_IDS.length * KNIFF_POKAL + FIGUREN.length * 10;
