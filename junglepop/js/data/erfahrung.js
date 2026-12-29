// Erfahrung (EP): Jede geschaffte Runde gibt eine feste Menge. Sie wird nach dem Geld verteilt, das gerade in den Affenarten steckt.
// Mit EP wird jede Stufe einmal freigeschaltet und bleibt es für immer. Helden sammeln nur ihre eigene Erfahrung.
import { KOST } from './kostueme.js';
import { TOWERS } from './towers.js';
import { FORMS } from './endformen.js';
import { HEROES } from './heroes.js';
import { WISSEN, KURSE, ALT_C, levelOf, lvEp, LEVEL_NUSS, RUNDE_NUSS, MAXL } from './wissen.js';
import { karteOf, fuerLevel, zieh } from './sofort.js';
import { epTeil, SOFORT_AB, SOFORT_JE } from './frei.js';
import { ZIELE, KNIFFE, FIGUREN } from './erfolge.js';
import { JOKER, JOKER_START } from './joker.js';
import { REISEN } from './expedition.js';
export const epRunde = r => r <= 20 ? 20 + 20 * r : r <= 50 ? 420 + 40 * (r - 20) : 1620 + 90 * (r - 50);
const F = [.3, .7, 1.2, 2, 2.6];   // EP je Münze des Ausbaus, Stufe 1 bis 5
// Der Titan ist sehr teuer und bekäme sonst unerreichbare Preise
export const epKosten = (ty, p, n) => Math.min(25000, Math.round(TOWERS[ty].paths[p].ups[n].c * (ty === 'titan' ? .4 : 1) * F[n] / 10) * 10);
export class Profil {
  constructor(d) { this.ep = { ...d?.ep }; this.auf = {}; for (const ty in d?.auf || {}) if (TOWERS[ty]) this.auf[ty] = [0, 1, 2].map(p => Math.min(5, Math.max(0, d.auf[ty][p] | 0)));
    // Spieler: sp = Erfahrung insgesamt, nuss = Goldnüsse, wis = Gelerntes. Stände von vor v0.10.0 bekommen das Level für alles, was sie an Affen-Erfahrung gesammelt haben.
    this.wis = new Set((d?.wis || []).filter(k => WISSEN[k])); this.nuss = d?.nuss | 0; this.med = 0; /* Medaillen, kommen aus save.won */ this.alt = !!d && d.sp == null; this.sp = d?.sp ?? this.bisher(); if (this.alt) this.nuss = LEVEL_NUSS * (this.level - 1); this.zuletzt = { sp: 0, stieg: 0, nuss: 0, sof: [] };
    // hel = freigekaufte Helden, sof = Sofort-Affen (Karte → Anzahl), frisch = noch nicht angesehen, ein = in offenen Partien aufgestellt
    this.v17 = !!d && !(d.v >= 2); this.v18 = !!d && !(d.v >= 3); this.hel = new Set((d?.hel || []).filter(k => HEROES[k])); this.sof = {}; for (const k in d?.sof || {}) if (karteOf(k) && d.sof[k] > 0) this.sof[k] = d.sof[k] | 0; this.frisch = new Set((d?.frisch || []).filter(k => this.sof[k])); this.ein = { ...d?.ein };
    this.jok = {}; for (const k in d?.jok || JOKER_START) if (JOKER[k] && (d?.jok || JOKER_START)[k] > 0) this.jok[k] = (d?.jok || JOKER_START)[k] | 0; this.jein = { ...d?.jein };   // Joker im Vorrat und die in laufenden Partien eingesetzten
    this.kos = new Set((d?.kos || []).filter(k => KOST[k])); this.an = new Set((d?.an || []).filter(k => this.kos.has(k)));
    // wahl = offene Entscheidungen aus „Qual der Wahl“: [Karte in der Sammlung, Karte zum Tauschen]
    this.wahl = (d?.wahl || []).filter(([a, b]) => this.sof[a] && karteOf(b));
    // Erfolge (js/erfolge.js): za = Zähler (fehlt bis v0.40.0), erf = abgeholte Stufen, abz = abgeholte Abzeichen, fig = Siegpunkte je Figur
    this.rei = {}; for (const k in d?.rei || {}) if (REISEN[k] && d.rei[k] > 0) this.rei[k] = d.rei[k] | 0;   // geschaffte Reisen (1 = mit, 2 = ohne zweite Chance), ewig = weiteste Etappe
    const zahl = (o, gilt) => Object.fromEntries(Object.entries(o || {}).filter(([k, n]) => gilt(k) && n > 0).map(([k, n]) => [k, n | 0])), fi = k => FIGUREN.includes(k); this.za = d?.za ? structuredClone(d.za) : null; this.erf = zahl(d?.erf, k => ZIELE[k] || KNIFFE[k]); this.abz = zahl(d?.abz, fi); this.fig = zahl(d?.fig, fi);
  }
  // ───── Kostüme: kos = gekauft, an = angezogen. Reines Aussehen, die Regeln kennen sie nicht ─────
  kostKauf(id) { const c = KOST[id]?.[1]; if (!c || this.kos.has(id) || this.nuss < c) return false; this.nuss -= c; this.kos.add(id); this.an.add(id); return true; }
  kostAn(id, an = !this.an.has(id)) { if (!this.kos.has(id)) return false; if (an) this.an.add(id); else this.an.delete(id); return true; }
  // ───── Helden ─────
  held(id) { return !HEROES[id]?.nuss || this.hel.has(id); }
  kauf(id) { const c = HEROES[id]?.nuss; if (!c || this.hel.has(id) || this.nuss < c) return false; this.nuss -= c; this.hel.add(id); return true; }
  // ───── Sofort-Affen ─────
  // ───── Joker ─────
  get joker() { let n = 0; for (const k in this.jok) n += this.jok[k]; return n; }
  jDazu(k, n = 1) { this.jok[k] = (this.jok[k] || 0) + n; }
  jKauf(k) { const c = JOKER[k]?.c; if (!c || this.nuss < c) return false; this.nuss -= c; this.jDazu(k); return true; }
  jNimm(k, map) { if (!this.jok[k]) return false; if (!--this.jok[k]) delete this.jok[k]; if (map) (this.jein[map] ||= []).push(k); return true; }
  // Wie bei den Sofort-Affen: Bricht die App mitten in der Runde ab, kommt zurück, was der gespeicherte Stand noch nicht kennt
  jGleich(map, da = []) { const L = [...da], z = (this.jein[map] || []).filter(k => { const i = L.indexOf(k); if (i < 0) return true; L.splice(i, 1); return false; }); for (const k of z) if (JOKER[k]) this.jDazu(k); if (da.length) this.jein[map] = [...da]; else delete this.jein[map]; return z.length; }
  get karten() { let n = 0; for (const k in this.sof) n += this.sof[k]; return n; }
  gib(sel, rnd) { const k = zieh(sel, this.sof, rnd); this.dazu(k); if (this.wis.has('v42')) { const b = zieh(sel, { ...this.sof, [k]: 1 }, rnd); if (b !== k) this.wahl.push([k, b]); } return k; }
  // Qual der Wahl: andere(k) = womit sich die Karte tauschen lässt, tausch(k) tauscht und liefert die neue, fertig() schließt die Wahl ab
  andere(k) { return this.wahl.find(p => p[0] === k)?.[1] || ''; }
  tausch(k) { const p = this.wahl.find(p => p[0] === k); if (!p || !this.sof[k]) return ''; const b = p[1]; if (!--this.sof[k]) { delete this.sof[k]; this.frisch.delete(k); } this.dazu(b); p[0] = b; p[1] = k; return b; }
  fertig(L) { for (const k of L) { const i = this.wahl.findIndex(p => p[0] === k); if (i >= 0) this.wahl.splice(i, 1); } }
  dazu(k) { this.sof[k] = (this.sof[k] || 0) + 1; this.frisch.add(k); }
  // Aufgestellt: Karte ist weg. Die Partie auf dieser Karte merkt sie sich, bis ihr Stand sicher gespeichert ist.
  nimm(k, map) { if (!this.sof[k]) return false; if (!--this.sof[k]) { delete this.sof[k]; this.frisch.delete(k); } while (this.wahl.filter(p => p[0] === k).length > (this.sof[k] || 0)) this.fertig([k]); if (map) (this.ein[map] ||= []).push(k); return true; }
  // Offene Partie geladen: Was dort nicht mehr steht, weil die App mitten in der Runde zuging, kommt zurück
  abgleich(map, da = []) { const L = [...da], z = (this.ein[map] || []).filter(k => { const i = L.indexOf(k); if (i < 0) return true; L.splice(i, 1); return false; }); for (const k of z) if (karteOf(k)) this.sof[k] = (this.sof[k] || 0) + 1; if (da.length) this.ein[map] = [...da]; else delete this.ein[map]; return z.length; }
  bisher() { let s = 0; for (const ty in this.ep) s += this.ep[ty]; for (const ty in this.auf) this.auf[ty].forEach((n, p) => { for (let i = 0; i < n; i++) s += epKosten(ty, p, i); }); return s; }
  get level() { return levelOf(this.sp); }
  // Weisheiten: eine je Level und eine je Medaille, jedes gelernte Feld kostet eine
  get punkte() { return Math.max(0, this.level - 1 + this.med - this.wis.size); }
  inKurs(ast, k) { let n = 0; for (const id of this.wis) if (WISSEN[id].ast === ast && WISSEN[id].kurs === k) n++; return n; }
  offen(ast, k) { return !k || this.inKurs(ast, k - 1) >= KURSE[k].ab; }
  // Seit v0.18.0 kosten die ersten beiden Felder je Kette nur noch eine Weisheit: zu viel Bezahltes zurück
  erlass() { let n = 0; for (const id of this.wis) if (!WISSEN[id].kurs && WISSEN[id].s < 2) n += ALT_C[WISSEN[id].s]; this.nuss += n; return n; }
  // Fortschritt im Level von 0 bis 1 und was noch fehlt
  weg() { const l = this.level, a = lvEp(l), b = lvEp(l + 1); return l >= MAXL ? [1, 0] : [(this.sp - a) / (b - a), b - this.sp]; }
  // '' = lernbar, sonst der Grund
  wBlock(id) { const w = WISSEN[id]; if (!w) return 'unbekannt'; if (this.wis.has(id)) return 'gelernt'; if (!this.offen(w.ast, w.kurs)) return 'kurs'; if (w.nach.some(k => !this.wis.has(k))) return 'davor'; if (this.punkte < 1) return 'punkt'; return this.nuss < w.c ? 'nuss' : ''; }
  wNeu() { return Object.keys(WISSEN).some(id => !this.wBlock(id)); }
  wLern(id) { if (this.wBlock(id)) return false; this.nuss -= WISSEN[id].c; this.wis.add(id); return true; }
  hat(ty) { return this.ep[ty] || 0; }
  stufe(ty, p) { return this.auf[ty]?.[p] || 0; }                                        // so weit ist der Pfad offen
  kosten(ty, p) { const n = this.stufe(ty, p); return n < 5 ? epKosten(ty, p, n) : 0; }   // nächste Stufe, 0 = alles offen
  kann(ty, p) { const c = this.kosten(ty, p); return c > 0 && this.hat(ty) >= c; }
  neu(ty) { return [0, 1, 2].some(p => this.kann(ty, p)); }
  lern(ty, p) { if (!TOWERS[ty] || !this.kann(ty, p)) return false; this.ep[ty] -= this.kosten(ty, p); (this.auf[ty] ||= [0, 0, 0])[p]++; return true; }
  // Runde geschafft: EP verteilen. Endformen zählen zu ihrer Art, der Held zählt nicht mit. Stehen nur Sofort-Affen da, teilen sie sich die EP.
  runde(w) {
    const EP = epRunde(w.round) * (w.fs ? epTeil(w.round) : 1), n0 = this.level, sp = Math.round(EP * (this.wis.has('v51') ? 1.1 : 1)); this.sp += sp; const stieg = this.level - n0; const nuss = stieg * LEVEL_NUSS + (RUNDE_NUSS[w.diff] || 0) + (this.wis.has('v50') ? 1 : 0), sof = []; this.nuss += nuss; for (let l = n0 + 1; l <= this.level; l++) sof.push(this.gib(fuerLevel(l))); if (w.fs && w.round >= SOFORT_AB && w.round % SOFORT_JE === 0) sof.push(this.gib(w.round > SOFORT_AB ? 'kristall' : 'gold')); this.zuletzt = { sp, stieg, nuss, sof }; const mehr = this.wis.has('vk') ? 1.1 : 1;
    const G = {}, L = {}, S = {}, nur = w.towers.every(t => t.hero || !t.paid); let sum = 0; for (const t of w.towers) if (!t.hero) { const ty = t.end ? FORMS[t.type].from : t.type, c = nur ? 1 : t.paid; sum += c; if (w.ko && t.wer !== w.ich) continue; /* zusammen: jeder nach seinem Einsatz */ G[ty] = (G[ty] || 0) + c; if (this.wis.has('f51') && w.kreis(t)[0]) S[ty] = (S[ty] || 0) + c * .1; /* Dorfschule */ }
    for (const ty in G) { const n = Math.round(EP * mehr * (G[ty] + (S[ty] || 0)) / sum); if (n) { L[ty] = n; this.ep[ty] = this.hat(ty) + n; } } return L;
  }
  // Was in einer laufenden Partie schon steht, ist offen (Stände von vor v0.5.0). Sofort-Affen schalten nichts frei.
  erbe(w) { let neu = false; const nimm = (ty, L) => { const A = this.auf[ty] ||= [0, 0, 0]; L.forEach((n, p) => { if (n > A[p]) { A[p] = n; neu = true; } }); }; for (const t of w.towers) if (t.end) nimm(FORMS[t.type].from, [5, 5, 5]); else if (!t.hero && !t.sof && Math.max(...t.tiers)) nimm(t.type, t.tiers); return neu; }
  alles() { for (const ty in TOWERS) this.auf[ty] = [5, 5, 5]; for (const k in HEROES) this.hel.add(k); return this; }
  daten() { return { v: 3, ep: this.ep, auf: this.auf, sp: this.sp, nuss: this.nuss, wis: [...this.wis], hel: [...this.hel], sof: this.sof, frisch: [...this.frisch], ein: this.ein, jok: this.jok, jein: this.jein, ...(Object.keys(this.rei).length ? { rei: this.rei } : {}), ...(this.wahl.length ? { wahl: this.wahl } : {}), ...(this.za ? { za: this.za, erf: this.erf, abz: this.abz, fig: this.fig } : {}), ...(this.kos.size ? { kos: [...this.kos], an: [...this.an] } : {}) }; }
}
