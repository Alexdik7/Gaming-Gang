// Regeln des Hofs ohne Bild: wie Felder wachsen und was zahme Tiere tun
import { S, ID, stoff } from '../data/blocks.js';
import { FELD, NAMEN } from '../data/hof.js'; import { WESEN, MAX_ZAHM } from '../data/wesen.js';
const abst = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// Wasser bis vier Felder weit, auch eine Stufe tiefer, oder ein Brunnen
export function nassBei(hol, x, y, z) { for (let a = -4; a < 5; a++) for (let b = -4; b < 5; b++) { if (S[stoff(hol(x + a, y, z + b))]?.art === 'wasser' || S[stoff(hol(x + a, y - 1, z + b))]?.art === 'wasser' || stoff(hol(x + a, y + 1, z + b)) === ID.brunnen || stoff(hol(x + a, y, z + b)) === ID.brunnen) return true; } return false; }
export function scheucheBei(hol, x, y, z) { for (let a = -6; a < 7; a++) for (let b = -6; b < 7; b++) for (let c = -1; c < 2; c++) if (stoff(hol(x + a, y + c, z + b)) === ID.scheuche_u) return true; return false; }
export const stufe = p => p >= 1 ? 3 : Math.floor(p * 3 + 1e-6);
// e = [Fortschritt 0–1, letzte Weltzeit]. Holt auch lange Abwesenheit nach, liefert die Stufe
export function waechst(e, art, zeit, nass, hilfe = false, eigen = 1) { const F = FELD[art], d = Math.max(0, zeit - e[1]), q = zeit % 1; e[1] = zeit; e[0] = Math.min(1, e[0] + d / F.tage * (nass ? 1 : .5) * (hilfe ? 1.25 : 1) * (F.nachts ? d > .1 ? 1.1 : q > .5 ? 1.7 : .5 : 1) * eigen); return stufe(e[0]); }
const SAAT = [...new Set(Object.values(FELD).map(f => f.saat))], huepft = w => { if (w.art === 'sprungohr' && w.boden && Math.hypot(w.e.x, w.e.z) > .1) { w.e.sprung = 1; w.e.satz = 3.6; } };
// Am Tier: nm = Name (Nummer in NAMEN, vorhanden heißt zahm), zz = bisher gefüttert, satt/kind/zucht = Rest in Welttagen, gut = Ertrag 0–1,
// liebe = Rest in Sekunden, sattel, reiter = Spielernummer, heim = Ort, an dem es bleibt
export const HofTiere = {
  zahme() { return this.l.filter(w => w.nm != null && !w.tot).length; },
  hofUhr(w, dt) { const g = WESEN[w.art].gibt, satt = w.satt > 0; w.satt = Math.max(0, w.satt - this.dz); w.zucht = Math.max(0, w.zucht - this.dz); w.liebe = Math.max(0, w.liebe - dt); if (w.kind) { w.kind = Math.max(0, w.kind - this.dz * (satt ? 1 : .4)); this.masse(w); } else if (g && satt) w.gut = Math.min(1, w.gut + this.dz / g[3]); },
  masse(w) { const a = WESEN[w.art], k = w.kind ? .55 : 1; w.b = a.b * k; w.hh = a.hh * k; },
  zaehme(w) { const da = new Set(this.l.map(q => q.nm)), frei = NAMEN.map((_, i) => i).filter(i => !da.has(i)); Object.assign(w, { nm: frei.length ? frei[this.r() * frei.length | 0] : this.r() * NAMEN.length | 0, satt: 1, gut: 0, kind: 0, zucht: 0, liebe: 0, heim: [w.x, w.z], wut: 0, nerv: 0, leben: WESEN[w.art].leben }); this.setz(w, 'ruht', 2); },
  // liefert, was geschah: mehr, zahm, satt, liebe, kind, voll (zu viele Tiere) oder null (will nicht)
  fuettern(w, k) {
    const a = WESEN[w.art]; if (w.tot || !a.mag?.includes(k)) return null; if (w.nm == null) { if (this.zahme() >= MAX_ZAHM) return 'voll'; w.zz = (w.zz || 0) + 1; w.wut = w.nerv = 0; if (w.zu === 'scharrt' || w.zu === 'droht' || w.zu === 'lauscht') this.setz(w, 'ruht', 2); if (w.zz < a.zahm) return 'mehr'; this.zaehme(w); return 'zahm'; }
    w.leben = Math.min(a.leben, w.leben + 5); const hungrig = w.satt < .6; if (w.kind) { w.satt = 1.2; w.kind = Math.max(.001, w.kind - .12); return 'kind'; } if (!w.zucht && !w.liebe) { if (this.zahme() < MAX_ZAHM) { w.satt = 1.2; w.liebe = 45; return 'liebe'; } if (!hungrig) return 'voll'; } if (!hungrig) return null; w.satt = 1.2; return 'satt';
  },
  hole(w) { const g = WESEN[w.art].gibt; if (w.tot || w.nm == null || w.kind || !g || w.gut < 1) return null; w.gut = 0; return [ID[g[0] === 'saat' ? SAAT[this.r() * SAAT.length | 0] : g[0]], g[1] + (this.r() * (g[2] - g[1] + 1) | 0)]; },
  // true = erledigt, sonst verhält sich das Tier nach seiner Art
  hofDenke(w, a, dt) {
    if (w.nm != null && w.zu === 'flieht') { this.flieh(w, w.vor, a.renn * .7); if (w.t < 0) { w.aus = 0; this.setz(w, 'ruht', 2); } huepft(w); return true; }
    // Futter in der Hand lockt an, zahme Tiere wie wilde
    const s = this.sp.filter(q => !q.tot && q.hand && a.mag?.includes(q.hand) && abst(q, w) < 9 && Math.abs(q.y - w.y) < 4).sort((p, q) => abst(p, w) - abst(q, w))[0]; if (s && w.zu !== 'flieht' && !(w.wut > 0)) { const d = abst(s, w); w.zu = 'folgt'; w.e.blick = [s.x - w.x, s.z - w.z]; if (d > w.b + 1.3) { w.siehtS = Math.abs(s.y - w.y) < 1.3; this.folge(w, s, Math.min(3.9, a.geh * (d > 4 ? 2.8 : 2))); w.e.blick = null; huepft(w); } if (w.nm != null) w.heim = [w.x, w.z]; return true; } if (w.zu === 'folgt') this.setz(w, 'ruht', 1.5);
    if (w.nm == null) return false;
    if (w.liebe) { const q = this.l.filter(q => q !== w && q.art === w.art && q.liebe && !q.tot && !q.kind && abst(q, w) < 12).sort((p, q) => abst(p, w) - abst(q, w))[0]; if (q) { w.zu = 'folgt'; if (abst(q, w) > w.b + q.b + .35) this.folge(w, q, a.geh * 1.5); else if (w.id < q.id) { w.liebe = q.liebe = 0; w.zucht = q.zucht = .5; const k = this.neu(w.art, (w.x + q.x) / 2, Math.max(w.y, q.y), (w.z + q.z) / 2); this.zaehme(k); k.kind = .8; k.heim = [...w.heim]; this.masse(k); this.ev.push({ t: 'hof', was: 'geburt', w: k }); } huepft(w); return true; } }
    if (this.tag < .2) { w.zu = 'schlaeft'; return true; } if (w.zu === 'schlaeft') this.setz(w, 'ruht', 1);
    if (w.kind) { const m = this.l.filter(q => q.art === w.art && !q.kind && q.nm != null && !q.tot && abst(q, w) < 14).sort((p, q) => abst(p, w) - abst(q, w))[0]; if (m && abst(m, w) > 2.8) { w.zu = 'geht'; this.folge(w, m, a.geh * 1.5); huepft(w); return true; } }
    if (Math.hypot(w.heim[0] - w.x, w.heim[1] - w.z) > 9 && w.zu !== 'geht') { this.setz(w, 'geht', 5); w.ziel = [...w.heim]; }
    if (w.nd < 2.6 && w.siehtS && w.zu !== 'geht') { w.e.blick = [w.nahS.x - w.x, w.nahS.z - w.z]; w.zu = 'schaut'; return true; } if (w.zu === 'schaut') this.setz(w, 'grast', 3);
    if (w.zu === 'geht') { this.streife(w, a.geh, 4); huepft(w); return true; } if (w.t < 0) { this.setz(w, this.r() < .6 ? 'grast' : 'geht', 3 + this.r() * 4); w.ziel = null; } return true;
  },
  glockler(w, a, dt) { this.wollhorn(w, a, dt); },
  windlaeufer(w, a, dt) { const s = w.nahS; if (w.zu !== 'flieht' && w.siehtS && w.nd < (s.leise ? 2.5 : 6)) { w.vor = { x: s.x, z: s.z }; this.setz(w, 'flieht', 1.6); } this.wollhorn(w, a, dt); },
  pluster(w, a, dt) { this.wollhorn(w, a, dt); if (w.zu === 'flieht' && w.boden && this.r() < dt * 2) { w.e.sprung = 1; w.e.satz = 5; } },
  hofSichern(w) { const r = n => Math.round(n * 1000) / 1000; return w.nm != null ? [[w.nm, r(w.satt), r(w.gut), r(w.kind), r(w.zucht), w.sattel ? 1 : 0, r(w.heim[0]), r(w.heim[1])]] : w.zz ? [w.zz] : []; },
  hofLaden(w, h) { if (!Array.isArray(h)) { if (h) w.zz = h; return; } Object.assign(w, { nm: h[0], satt: h[1], gut: h[2], kind: h[3], zucht: h[4], sattel: h[5], heim: [h[6], h[7]], liebe: 0 }); this.masse(w); },
};
