// Regeln für Dorf und Bewohner ohne Bild: Taugt ein Haus? Was lässt sich kochen? Wie verhält sich ein Bewohner?
// Am Wesen: w.bw = Eintrag aus w.dorf.b der Welt { id, n: Name, beruf, bett: [x,y,z], vor: [x,y,z] vor der Tür, ruhe: Tag ohne Arbeit, st: Hinderungsgrund }.
// Was Blöcke und Kisten ändert, macht das Spiel: herde.dorf = { suche(w) → Auftrag, tu(w, Auftrag), tuer(x, y, z, auf) }
import { H } from '../config.js';
import { S, ID, stoff, form, lage, fest, RI } from '../data/blocks.js'; import { WESEN } from '../data/wesen.js'; import { REZEPTE } from '../data/dinge.js'; import { FELD } from '../data/hof.js';
import { habe, wieOft, werke } from './regeln.js';
const key = (x, y, z) => x + ',' + y + ',' + z, fl = Math.floor, NB = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], abst = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const LUFTIG = new Set([4, 6, 7, 9, 11]), nutz = v => S[stoff(v)]?.nutz;
// Wände sind volle Blöcke, Dächer, Scheiben und geschlossene Falltüren. Möbel, Zäune und Säulen machen kein Haus dicht
const wand = v => { if (!v || !fest(v)) return false; const s = S[stoff(v)]; return s.art === 'modell' ? s.k === 'falltuer' || s.k.startsWith('laden_') : !LUFTIG.has(form(v)); };
// Bett auf seine Fußhälfte zurückführen
export function bettVon(hol, [x, y, z]) { const v = hol(x, y, z), s = S[stoff(v)]; if (s?.nutz !== 'matte') return null; if (s.paar && !s.gr) { const d = RI[lage(v) & 3]; return [x + s.paar[0] * d[0], y, z + s.paar[0] * d[1]]; } return [x, y, z]; }
// Füllt den Raum ums Bett. { ok, dicht, tuer, licht, platz, vor: Platz vor der Tür }
export function hausPruef(hol, bett) {
  const r = { ok: false, bett: false, dicht: true, tuer: false, licht: false, platz: false, vor: null, n: 0 }, b = bettVon(hol, bett); if (!b) return r; r.bett = true; const da = new Set([key(...b)]), l = [b], T = [];
  for (let i = 0; i < l.length; i++) { const [x, y, z] = l[i]; if (i > 1100 || y >= H - 1 || Math.abs(x - b[0]) > 20 || Math.abs(z - b[2]) > 20) { r.dicht = false; break; } const e = hol(x, y, z); if (S[stoff(e)]?.licht >= 9) r.licht = true; if (!fest(e)) r.n++;
    for (const [a, c, d] of NB) { const X = x + a, Y = y + c, Z = z + d, k = key(X, Y, Z); if (da.has(k)) continue; da.add(k); const v = hol(X, Y, Z), s = S[stoff(v)]; if (s?.nutz === 'tuer') { T.push([X, s.oben ? Y - 1 : Y, Z]); continue; } if (wand(v)) { if (s.licht >= 9) r.licht = true; continue; } l.push([X, Y, Z]); } }
  r.tuer = T.length > 0; r.platz = r.n >= 12; if (r.dicht) for (const [x, y, z] of T) { for (const [a, d] of RI) { const k = key(x + a, y, z + d); if (!da.has(k) && !wand(hol(x + a, y, z + d))) for (const h of [0, -1, 1, -2]) if (!r.vor && fest(hol(x + a, y + h - 1, z + d)) && !fest(hol(x + a, y + h, z + d)) && !fest(hol(x + a, y + h + 1, z + d))) r.vor = [x + a, y + h, z + d]; } if (r.vor) break; }
  if (r.tuer && r.dicht && !r.vor) r.vor = [T[0][0], T[0][1], T[0][2]]; r.ok = r.dicht && r.tuer && r.licht && r.platz; return r;
}
// Lage eines Schlafenden: Füße am Bettende, Kopf am Kopfende
export function liegt(hol, b) { const v = hol(...b), s = S[stoff(v)], d = s?.paar ? RI[lage(v) & 3] : [1, 0], o = s?.paar ? .32 : .84; return { x: b[0] + .5 - d[0] * o, y: b[1] + .68, z: b[2] + .5 - d[1] * o, yaw: Math.atan2(d[0], d[1]) }; }
// ---- Kochen: erst fehlende Zutaten herstellen, dann das Gericht. Liefert die Schritte oder null. Etwas Pflanzgut bleibt immer übrig ----
const KOCH = REZEPTE.filter(r => r.ort === 'topf' && r.gr !== 'zutat'), ZUTAT = new Map(REZEPTE.filter(r => r.ort === 'topf').map(r => [r.gibt, r])), GUT = Object.values(FELD).filter(f => f.saat === f.frucht).map(f => ID[f.saat]);
function bringt(b, r, tief, l) { for (const [k, n] of r.aus) for (let i = 0; habe(b, k) < n; i++) { const z = ZUTAT.get(ID[k]); if (!z || !tief || i > 4 || !bringt(b, z, tief - 1, l)) return false; } if (wieOft(b, r) < 1) return false; werke(b, r, 1); l.push(r); return true; }
export function kochWahl(b, hoechstens = 6) {
  const grund = { ...b }; for (const k of GUT) if (grund[k]) { grund[k] -= 4; if (grund[k] <= 0) delete grund[k]; } for (const r of KOCH.filter(r => (b[r.gibt] || 0) < hoechstens).sort((p, q) => (b[p.gibt] || 0) - (b[q.gibt] || 0) || q.aus.length - p.aus.length)) { const l = []; if (bringt({ ...grund }, r, 2, l)) return l; } return null;
}
// ---- Wegenetz für Bewohner: Türen gelten als offen, Zäune sind zu hoch ----
const durch = v => nutz(v) === 'tuer' || S[stoff(v)]?.k === 'tor', offen = v => !!(lage(v) & 4);
export const wegHol = hol => (x, y, z) => { const v = hol(x, y, z); if (durch(v)) return 0; if (!v && y > 0) { const u = hol(x, y - 1, z); if (u && (form(u) === 7 || S[stoff(u)].k === 'tor')) return ID.stein; } return v; };
export const DorfLeute = {
  setzBewohner(r) { const w = this.neu('bewohner', r.x, r.y, r.z); w.bw = r; w.tueren = []; w.sucht = 1 + this.r() * 2; w.sichel = 0; return w; },
  leute() { return this.l.filter(w => w.bw && !w.tot); },
  // Liegende stehen still und werden nicht gerechnet
  bwRuht(w, dt) { if (!w.liegt) return false; const r = w.bw, nacht = this.schlafZeit(r); w.zu = 'schlaeft'; w.vx = w.vy = w.vz = w.tempo = 0; const l = liegt(this.hol, r.bett); Object.assign(w, l); if (!nacht || (this.da(r.bett[0], r.bett[2]) && !bettVon(this.hol, r.bett))) { w.liegt = 0; [w.x, w.y, w.z] = w.auf || [r.vor[0] + .5, r.vor[1], r.vor[2] + .5]; this.setz(w, 'ruht', 1); w.draussen = 0; } this.tuerenZu(w); return true; },
  schlafZeit(r) { const z = (this.zeitWar ?? 0) % 1; return r.beruf === 'wache' ? z > .03 && z < .2 : this.tag < .2; },
  feindBei(w, weit) { let b = null, d = weit; for (const q of this.l) if (WESEN[q.art].boese && !q.tot && Math.abs(q.y - w.y) < 6) { const n = abst(q, w); if (n < d) { d = n; b = q; } } return b; },
  // Zum Ziel laufen, Türen unterwegs öffnen und hinter sich schließen. Liefert die Entfernung
  gang(w, x, y, z, v, nah = .6) {
    const d = Math.hypot(x - w.x, z - w.z); if (d < nah && Math.abs(y - w.y) < 2.2) { w.pfad = null; return d; } w.pfadT = (w.pfadT || 0) - this.dt; const zk = fl(x) + ',' + fl(y) + ',' + fl(z);
    if (!w.pfad || w.pfadZ !== zk || w.pfadT < 0 || w.fest > .9) { if (w.pfad && w.pfadZ !== zk && w.pfadT > 0 && this.ziehtMit) return d; w.pfad = this.wegSuche(this.wegH ||= wegHol(this.hol), w, { x, y, z }, 2, 900); w.pfadT = 5 + this.r() * 2; w.pfadZ = zk; w.fest = 0; }
    while (w.pfad?.length && Math.hypot(w.pfad[0][0] - w.x, w.pfad[0][2] - w.z) < .3 && Math.abs(w.pfad[0][1] - w.y) < 1.2) w.pfad.shift(); const p = w.pfad?.[0]; if (!p) { if (w.pfad) w.pfadT = Math.min(w.pfadT, .8); if (d < 3) this.geh(w, x, z, v * .7); return d; }
    for (const q of w.pfad.slice(0, 2)) for (const h of [0, 1]) { const X = fl(q[0]), Y = fl(q[1]) + h, Z = fl(q[2]), t = this.hol(X, Y, Z); if (durch(t) && !S[stoff(t)].oben && !offen(t) && Math.hypot(q[0] - w.x, q[2] - w.z) < 1.7) { this.dorf?.tuer(X, Y, Z, true); w.tueren.push([X, Y, Z, this.uhr]); } }
    w.e.mutig = 1; this.geh(w, p[0], p[2], v); w.zu = v > 3 ? 'rennt' : 'geht'; return d;
  },
  tuerenZu(w) { if (!w.tueren?.length) return; w.tueren = w.tueren.filter(([x, y, z, seit]) => { if (this.uhr - seit < 1.4 && !w.liegt) return true; const nah = q => Math.hypot(q.x - x - .5, q.z - z - .5) < 1.05 && Math.abs(q.y - y) < 2; if ((!w.liegt && Math.hypot(w.x - x - .5, w.z - z - .5) < 1.25) || this.sp.some(nah) || this.l.some(q => q !== w && q.bw && !q.liegt && nah(q))) return true; const t = this.hol(x, y, z); if (durch(t) && offen(t)) this.dorf?.tuer(x, y, z, false); return false; }); },
  heim(w, v) { // ins Haus, nachts ins Bett, bei Gefahr neben das Bett
    const r = w.bw, [x, y, z] = r.bett, d = Math.hypot(x + .5 - w.x, z + .5 - w.z); w.draussen = 0; if (d < 1.75 && Math.abs(y - w.y) < 1.6) { w.pfad = null; w.heimT = 0; if (this.schlafZeit(r) && !(this.l.some(q => q !== w && q.liegt && q.bw.bett.join() === r.bett.join()))) { w.auf = [w.x, w.y, w.z]; w.liegt = 1; } else w.zu = 'versteckt'; return; }
    w.heimT = (w.heimT || 0) + this.dt; if (w.heimT > 35 && !this.sp.some(s => abst(s, w) < 9)) { [w.x, w.y, w.z] = [r.vor[0] + .5, r.vor[1], r.vor[2] + .5]; w.heimT = 25; } this.gang(w, x + .5, y, z + .5, v);
  },
  bewohner(w, a, dt) {
    const r = w.bw; if (!r) return; w.siehtS = false; this.tuerenZu(w); const tagNr = fl(this.zeitWar ?? 0), wache = r.beruf === 'wache' && r.st !== 'haus' && r.st !== 'bett', f = this.feindBei(w, wache ? 16 : 10) || (!wache && !w.draussen ? this.feindBei({ x: r.vor[0], y: r.vor[1], z: r.vor[2] }, 12) : null); if (w.y < .5) { [w.x, w.y, w.z] = [r.vor[0] + .5, r.vor[1], r.vor[2] + .5]; w.vy = 0; }
    if (f && !wache) { w.angst = 5; if (abst(f, w) < 1.7 && Math.abs(f.y - w.y) < 1.6 && w.zu !== 'versteckt' && !(r.ruhe > tagNr)) { r.ruhe = tagNr + 1; this.ev.push({ t: 'einwohner', was: 'schreck', w }); } } else w.angst = Math.max(0, (w.angst || 0) - dt);
    if (wache && this.wacht(w, a, f, dt)) return; if (w.angst > 0 && !wache) return this.heim(w, a.renn); if (this.schlafZeit(r)) { if (r.st === 'bett') { w.zu = 'ruht'; return this.bummel(w, a, 2); } return this.heim(w, a.geh); }
    if (!w.draussen) { if (this.gang(w, r.vor[0] + .5, r.vor[1], r.vor[2] + .5, a.geh) < .9 || (w.rausT = (w.rausT || 0) + dt) > 14) { w.draussen = 1; w.rausT = 0; } return; }
    if (r.beruf && r.beruf !== 'wache' && r.beruf !== 'haendler' && !(r.ruhe >= tagNr)) {
      if (!w.auftrag && (w.sucht -= dt) < 0) { w.sucht = 2.5 + this.r() * 2; w.auftrag = this.dorf?.suche(w) || null; w.wt = 0; w.at = 0; } const q = w.auftrag;
      if (q) { if (q.tier) { const t = this.l.find(k => k.id === q.tier && !k.tot); if (!t) { w.auftrag = null; return; } q.x = t.x; q.y = t.y; q.z = t.z; } if ((w.at += dt) > 26) { w.auftrag = null; w.sucht = 6; return; } const nah = q.nah || 1.6, d = Math.hypot(q.x - w.x, q.z - w.z); if (d < nah && Math.abs(q.y - w.y) < 2.2) { w.pfad = null; w.zu = 'werkt'; w.e.blick = [q.x - w.x, q.z - w.z]; if ((w.wt += dt) > (q.t || 1.1)) { this.dorf?.tu(w, q); w.auftrag = null; w.sucht = .35; } } else { w.wt = 0; this.gang(w, q.x, q.y, q.z, a.geh, nah); } return; }
    }
    this.bummel(w, a, r.beruf === 'haendler' ? 2.2 : 7);
  },
  // Ohne Arbeit: ums Haus schlendern, Leute ansehen, mit Nachbarn reden
  bummel(w, a, weit) {
    const r = w.bw, vx = r.vor[0] + .5, vz = r.vor[2] + .5; if (Math.hypot(vx - w.x, vz - w.z) > weit + 3) { this.gang(w, vx, r.vor[1], vz, a.geh, 1.2); return; } if (w.nahS && w.nd < 3.4) { w.e.blick = [w.nahS.x - w.x, w.nahS.z - w.z]; w.zu = 'schaut'; w.t = .6; return; }
    if (w.zu === 'redet') { const q = this.l.find(k => k.id === w.mit); if (!q || w.t < 0) return this.setz(w, 'ruht', 2); w.e.blick = [q.x - w.x, q.z - w.z]; return; } if (w.zu === 'geht') { this.streife(w, a.geh * .8, weit); if (Math.hypot(w.ziel?.[0] - vx, w.ziel?.[1] - vz) > weit) w.ziel = [vx + this.r() * 3 - 1.5, vz + this.r() * 3 - 1.5]; return; }
    if (w.zu !== 'ruht' && w.zu !== 'schaut') this.setz(w, 'ruht', 1 + this.r() * 2); if (w.t < 0) { const q = this.l.find(k => k !== w && k.bw && !k.liegt && ['ruht', 'redet'].includes(k.zu) && abst(k, w) < 3); if (q && this.r() < .7) { for (const [p, o] of [[w, q], [q, w]]) { this.setz(p, 'redet', 5 + this.r() * 4); p.mit = o.id; } return; } this.setz(w, 'geht', 4); w.ziel = null; }
  },
  // Die Wache: schlägt Nachtwesen in Dorfnähe, geht sonst nachts Streife
  wacht(w, a, f, dt) {
    const r = w.bw; w.hiebT = Math.max(0, (w.hiebT || 0) - dt); if (f && Math.hypot(f.x - r.vor[0], f.z - r.vor[2]) < 28) { const d = Math.hypot(f.x - w.x, f.y - w.y, f.z - w.z); w.draussen = 1; w.e.blick = null; if (d < 2.1) { w.pfad = null; w.zu = 'haut'; w.e.blick = [f.x - w.x, f.z - w.z]; if (!w.hiebT) { w.hiebT = .95; f.letzter = -1; this.ev.push({ t: 'schwung', x: w.x, y: w.y, z: w.z }); this.treffer(f, 7, { x: w.x, y: w.y, z: w.z }); } } else this.gang(w, f.x, f.y, f.z, a.renn, 1.4); return true; }
    if (this.tag > .3 || this.schlafZeit(r)) return false; if (!w.draussen) return false; const L = this.leute(), m = [L.reduce((s, q) => s + q.bw.vor[0], 0) / L.length, L.reduce((s, q) => s + q.bw.vor[2], 0) / L.length]; w.rt = (w.rt || 0) - dt;
    if (!w.runde || w.rt < 0) { w.ri = (w.ri ?? this.r() * 6.28) + .9; const R = 9 + Math.max(0, ...L.map(q => Math.hypot(q.bw.vor[0] - m[0], q.bw.vor[2] - m[1]))) * .8; let x = fl(m[0] + Math.cos(w.ri) * R), z = fl(m[1] + Math.sin(w.ri) * R), y = null; for (let i = 6; i > -8; i--) { const h = r.vor[1] + i; if (fest(this.hol(x, h - 1, z)) && !fest(this.hol(x, h, z)) && !fest(this.hol(x, h + 1, z))) { y = h; break; } } w.runde = y === null ? null : [x + .5, y, z + .5]; w.rt = 14; if (!w.runde) return true; }
    if (this.gang(w, ...w.runde, a.geh * .85, 1.3) < 1.4) { w.zu = 'ruht'; w.rt = Math.min(w.rt, 2.5); } return true;
  },
};
