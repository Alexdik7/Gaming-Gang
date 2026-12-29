// Eine laufende Expedition: Strecke, Mannschaft, Leben, Fundsachen und Lohn. Ohne Bild und ohne Speicher, damit sie sich prüfen lässt.
// Zustand z: id, e = aktuelle Etappe ab 0, saat, held, team, leben, f = Fundsachen (Kennung → Anzahl), chance, stand = 'los' | 'lager' | 'noch' | 'aus', wahl = [[Fund, Zugabe]…], ohne = noch keine zweite Chance gebraucht, w = gespeicherte Partie
import { REISEN, FESTE, MANN, EWIG_AB, strecke, FUNDE, FUND_IDS, WIEDER, knapp, X_NUSS, ewigNuss } from './data/expedition.js';
import { TOWERS, TOWER_IDS } from './data/towers.js';
import { HEROES } from './data/heroes.js';
import { MAPS } from './data/map.js';
import { REGELN } from './data/regeln.js';
import { JOKER, JOKER_IDS } from './data/joker.js';
import { World } from './sim/world.js';
const eines = (L, rnd) => L[Math.floor(rnd() * L.length)], NUSS = 40;
export class Reise {
  constructor(z) { this.z = z; }
  static neu(id, team, held, rnd = Math.random) { const R = REISEN[id]; return new Reise({ id, e: 0, saat: R.E ? 0 : 1 + Math.floor(rnd() * 1e9), held, team: [...team], leben: R.leben, f: {}, chance: 1, stand: 'los', wahl: [], ohne: 1, w: null }); }
  // Gespeicherten Stand prüfen: Was nicht zusammenpasst, wird verworfen
  static lade(z) { return z && REISEN[z.id] && HEROES[z.held] && Array.isArray(z.team) && z.team.length && z.team.every(k => TOWERS[k]) && z.leben > 0 && ['los', 'lager', 'noch'].includes(z.stand) && new Reise(z).etappe() ? new Reise({ ...z, f: { ...z.f }, wahl: (z.wahl || []).filter(q => FUNDE[q[0]]) }) : null; }
  get R() { return REISEN[this.z.id]; }
  get zahl() { return this.R.E?.length || Infinity; }
  etappe(i = this.z.e) { const q = this.R.E ? this.R.E[i] : strecke(this.z.saat, i); return q && MAPS[q[0]] ? { map: q[0], ab: q[1], n: q[2], regel: REGELN[q[3]] ? q[3] : '' } : null; }
  // Partie für die aktuelle Etappe
  welt(P) { const z = this.z, E = this.etappe(); return new World({ map: E.map, diff: this.R.diff, regel: E.regel, held: z.held, lives: z.leben, wis: [...P.wis], x: { team: [...z.team], ab: E.ab, n: E.n, k: this.R.E ? 1 : knapp(z.e), f: { ...z.f } } }); }
  start() { this.z.stand = 'los'; this.z.w = null; }
  // Etappe gewonnen: Leben mitnehmen, Lohn ausrechnen und ins Lager oder ans Ziel. erst = diese Reise war noch nie geschafft
  geschafft(w, erst, rnd = Math.random) {
    const z = this.z, R = this.R, i = z.e; z.leben = w.lives + 8 * (z.f.tee || 0); z.w = null; const L = { nuss: R.E ? X_NUSS[R.diff] : ewigNuss(i), sel: '', ziel: false }; if (!R.E && (i + 1) % 5 === 0) L.sel = i >= 14 ? 'kristall' : i >= 9 ? 'gold' : 'silber';
    if (i + 1 >= this.zahl) { L.ziel = true; L.nuss += Math.round(R.nuss * (erst ? 1 : WIEDER) / 5) * 5; if (erst || rnd() < 1 / 3) L.sel = R.sel; z.stand = 'aus'; return L; }
    z.e++; z.stand = 'lager'; z.wahl = this.finde(rnd); return L;
  }
  // Aus jeder Gruppe eine Fundsache
  finde(rnd = Math.random) {
    const z = this.z, frei = TOWER_IDS.filter(k => !z.team.includes(k)), L = []; for (let g = 0; g < 3; g++) { const M = FUND_IDS.filter(k => FUNDE[k].g === g && !(FUNDE[k].max && (k === 'chance' ? z.chance : z.f[k] || 0) >= FUNDE[k].max) && (k !== 'freund' || frei.length)); const k = eines(M, rnd); L.push([k, k === 'freund' ? eines(frei, rnd) : k === 'joker' ? [eines(JOKER_IDS, rnd), eines(JOKER_IDS, rnd)].join() : '']); } return L;
  }
  // Fundsache nehmen. Liefert, was in die Sammlung des Spielers gehört
  nimm(i) { const z = this.z, q = z.stand === 'lager' && z.wahl[i]; if (!q) return null; const [k, x] = q, L = { k, x, nuss: 0, jok: [], sel: '' }; z.wahl = []; if (k === 'pflege') z.leben += FUNDE.pflege.leben; else if (k === 'chance') z.chance++; else if (k === 'freund') z.team.push(x); else if (k === 'joker') L.jok = x.split(','); else if (k === 'karte') L.sel = 'silber'; else if (k === 'nuesse') L.nuss = NUSS; else z.f[k] = (z.f[k] || 0) + 1; return L; }
  // Etappe verloren: noch ein Versuch oder Schluss
  verloren() { const z = this.z; z.w = null; z.stand = z.chance > 0 ? 'noch' : 'aus'; return z.stand; }
  nochmal() { const z = this.z; if (z.stand !== 'noch' || !z.chance) return false; z.chance--; z.ohne = 0; this.start(); return true; }
}
// Text einer Fundsache mit ihrer Zugabe
export const fundText = ([k, x]) => k === 'freund' ? `${TOWERS[x].name} kommt mit und gehört ab jetzt zur Mannschaft.` : k === 'joker' ? `Für deinen Vorrat: ${x.split(',').map(j => JOKER[j].n).join(' und ')}.` : k === 'nuesse' ? `${NUSS} Goldnüsse, sofort.` : FUNDE[k].d;
// Geschaffte Reisen im Profil: rei[id] = 1 geschafft, 2 ohne zweite Chance; rei.ewig = weiteste Etappe
export const reiseOffen = (id, rei) => id === 'ewig' ? FESTE.filter(k => rei[k]).length >= EWIG_AB : !FESTE.indexOf(id) || !!rei[FESTE[FESTE.indexOf(id) - 1]] || !!rei[id];
// Vorschlag für die Mannschaft: die Affen mit der meisten Erfahrung, dazu einer mit scharfen Augen
export const vorschlag = (P, alt = []) => { const L = alt.filter(k => TOWERS[k]).slice(0, MANN), Q = [...TOWER_IDS].sort((a, b) => wert(P, b) - wert(P, a)); for (const k of [...(P.sp ? [] : ['nuss', 'trommel', 'boeller', 'schatten', 'eis', 'stern']), ...Q]) if (L.length < MANN && !L.includes(k)) L.push(k); return L; };
const wert = (P, k) => (P.auf[k] || []).reduce((s, n) => s + n * n, 0) * 1e3 + (P.ep[k] || 0);
