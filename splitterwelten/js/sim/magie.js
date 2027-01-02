// Magie ohne Bild: Magiekraft, Runen im Stab, Verzauberungen, Flug der Geschosse, Wirkung auf Wesen und Blöcke
import { S, ID, pack, stoff, form, lage, fest } from '../data/blocks.js'; import { I, SCHMELZ } from '../data/dinge.js'; import { RUNEN, STAEBE, ZAUBER, HOECHST, BRAND, FROST, SCHADEN } from '../data/magie.js'; import { nimmWeg, gib } from './regeln.js'; import { WESEN } from '../data/wesen.js';
const B = Math.floor, abst = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const stabVon = id => STAEBE[I(id)?.k] || null;
// bester Stab im Beutel bestimmt, wie viel Magiekraft man hat; ohne Stab bleibt sie stehen
export const besterStab = b => { let s = null; for (const k in STAEBE) if (b[ID[k]] > 0 && (!s || STAEBE[k].kraft > s.kraft)) s = STAEBE[k]; return s; };
export function ladeMagie(p, dt, frei) { const s = besterStab(p.beutel), m = p.magie; if (frei) { m.m = m.v = 110; return; } if (!s) { m.v = 0; return; } m.v = s.kraft; m.m = Math.min(s.kraft, m.m + s.lade * dt); }
export const runenIm = (p, id, frei) => frei ? Object.keys(RUNEN) : p.magie.st[id] || [];
export function runeRein(p, id, k) { const s = stabVon(id), l = p.magie.st[id] ||= []; if (!s || !RUNEN[k] || l.includes(k) || l.length >= s.plaetze || !nimmWeg(p.beutel, ID['r_' + k], 1)) return false; l.push(k); p.magie.i = k; return true; }
export function runeRaus(p, id, k) { const l = p.magie.st[id] || [], i = l.indexOf(k); if (i < 0) return false; l.splice(i, 1); gib(p.beutel, ID['r_' + k], 1); return true; }
// ---- Verzaubern ----
export const stufeVon = (p, id, k) => p.magie?.wz[id]?.[k] || 0;
export const wertVon = (p, d, k) => { const n = d ? stufeVon(p, d.id, k) : 0; return n ? ZAUBER[k].st[n - 1] : 0; };
// was fehlt zum nächsten Schritt? '' = geht
export function zauberBlock(p, id, k, frei) { const d = I(id), z = ZAUBER[k], n = stufeVon(p, id, k); if (!z.an.includes(d?.wz)) return 'passt nicht'; if (n >= z.st.length) return 'fertig'; if (!n && Object.keys(p.magie.wz[id] || {}).length >= HOECHST) return 'voll'; if (!frei && z.preis[n].some(([q, m]) => (p.beutel[ID[q]] || 0) < m)) return 'zutaten'; return ''; }
export function verzaubere(p, id, k, frei) { if (zauberBlock(p, id, k, frei)) return false; const n = stufeVon(p, id, k); if (!frei) for (const [q, m] of ZAUBER[k].preis[n]) nimmWeg(p.beutel, ID[q], m); (p.magie.wz[id] ||= {})[k] = n + 1; return true; }
// Beute mit Glückshand und Glutkern
export function beutePlus(p, d, s, l, r = Math.random) { if (!d) return l; if (s.gr === 'erz') { const g = wertVon(p, d, 'glueck'); if (g && l[0] && r() < g) l = [[l[0][0], l[0][1] + 1], ...l.slice(1)]; if (wertVon(p, d, 'glut')) l = l.map(([m, n]) => [/^(kupfer|eisen|gold)_d$/.test(I(m).k) ? SCHMELZ[m] : m, n]); } return l; }
// Breitschlag: die acht Nachbarn in der getroffenen Fläche, nur was ähnlich leicht abgeht
export function breite(hol, t, gut) { const a = t.n[0] ? 0 : t.n[1] ? 1 : 2, [u, v] = [[1, 2], [0, 2], [0, 1]][a], l = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (i || j) { const c = [t.x, t.y, t.z]; c[u] += i; c[v] += j; const w = hol(...c); if (w && gut(w)) l.push(c); } return l; }
// Baumfäller: zusammenhängender Stamm ab hier aufwärts
export function stamm(hol, x, y, z, natur, max = 90) { const m = stoff(hol(x, y, z)), l = [], da = new Set([x + ',' + y + ',' + z]), q = [[x, y, z]]; while (q.length && l.length < max) { const c = q.shift(); if (c[1] !== y || c[0] !== x || c[2] !== z) l.push(c); for (let h = 0; h < 2; h++) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const n = [c[0] + a, c[1] + h, c[2] + b], k = n.join(); if (da.has(k) || Math.hypot(n[0] - x, n[2] - z) > 6) continue; da.add(k); if (stoff(hol(...n)) === m && natur(...n)) q.push(n); } } return l; }
// Stofftausch: dieselbe Fläche, gleicher Stoff, zusammenhängend. Liefert [x, y, z, neuer Wert], nächste zuerst
export const tauschbar = s => !!s && s.art !== 'kraut' && s.art !== 'wasser' && s.art !== 'modell' && !s.nutz && !s.tk && !s.modell && !s.paar && s.hart < 1e9;
export function wand(hol, t, neu, max = 120) {
  const m = stoff(t.v), N = S[neu]; if (!tauschbar(S[m]) || !tauschbar(N) || m === neu) return []; const a = t.n[0] ? 0 : t.n[1] ? 1 : 2, [u, v] = [[1, 2], [0, 2], [0, 1]][a], l = [], da = new Set([[t.x, t.y, t.z].join()]), q = [[t.x, t.y, t.z]];
  while (q.length && l.length < max) { const c = q.shift(), w = hol(...c), f = form(w); if (!f || N.form) l.push([...c, pack(neu, f, lage(w))]); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [...c]; n[u] += i; n[v] += j; const k = n.join(); if (da.has(k) || Math.abs(n[u] - [t.x, t.y, t.z][u]) > 12 || Math.abs(n[v] - [t.x, t.y, t.z][v]) > 12) continue; da.add(k); if (stoff(hol(...n)) === m) q.push(n); } } return l;
}
// Ortswechsel: weitester freier Platz auf dem Strahl. passt(x, y, z) sagt, ob man dort stehen kann
export function blinkZiel(passt, o, d, weit, t) { const max = t ? Math.min(weit, t.d + .2) : weit; for (let w = max; w > 1.4; w -= .35) { const x = o[0] + d[0] * w, y = o[1] + d[1] * w, z = o[2] + d[2] * w; for (const h of [-1.5, -1, -.5, .05, .6, 1.1]) if (passt(x, y + h, z) && Math.abs(h) < 1.6) { let q = y + h; if (d[1] < .25) for (let i = 0; i < 12 && passt(x, q - .25, z); i++) q -= .25; return [x, q, z]; } } return null; }
// Ein Geschoss einen Schritt weiter: '' fliegt noch, sonst { wo, v?, w? }
export function flieg(hol, k, dt, wesen) { for (let r = dt; r > 1e-5; r -= 1 / 90) { const q = Math.min(r, 1 / 90); k.x += k.vx * q; k.y += k.vy * q; k.z += k.vz * q; k.t += q; for (const w of wesen) if (!w.tot && Math.hypot(k.x - w.x, k.z - w.z) < (w.b || .3) + .28 && k.y > w.y - .2 && k.y < w.y + (w.hh || 1.7) + .25) return { w }; const c = [B(k.x), B(k.y), B(k.z)], v = hol(...c); if (v && (fest(v) || (k.art === 'frost' && S[stoff(v)].art === 'wasser'))) return { v, c }; if (k.t > 2.2) return { aus: 1 }; } return ''; }
// Wasserfläche, die zu Eis wird
export function eis(hol, [x, y, z]) { const l = []; while (S[stoff(hol(x, y + 1, z))]?.art === 'wasser') y++; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (a * a + b * b < 6 && S[stoff(hol(x + a, y, z + b))]?.art === 'wasser' && !hol(x + a, y + 1, z + b)) l.push([x + a, y, z + b, S[stoff(hol(x + a, y, z + b))].heiss ? ID.obsidian : ID.eis]); return l; }
// Wer bekommt den Blitz ab? Der Getroffene und die zwei nächsten in seiner Nähe
export function kette(l, w) { const k = [w]; for (let i = 0; i < 2; i++) { const a = k[k.length - 1], n = l.filter(q => !q.tot && !q.bw && q.nm == null && !k.includes(q) && abst(q, a) < 6 && Math.abs(q.y - a.y) < 4).sort((p, q) => abst(p, a) - abst(q, a))[0]; if (!n) break; k.push(n); } return k; }
// ---- Teil der Herde (Mixin) ----
export const MagieTiere = {
  // ein Zauber trifft ein Wesen. von = Ort des Zaubernden, macht = Faktor des Stabs
  zauberTrifft(w, art, macht, von) { if (w.tot || w.bw) return; const gl = WESEN[w.art].glut, heiss = gl && (art === 'feuer' || art === 'flamme'); let n = 0; if (heiss) macht *= .3; if (gl && art === 'frost') macht *= 1.8; if (SCHADEN[art]) n = this.treffer(w, Math.max(1, Math.round(SCHADEN[art] * macht)), von); if (w.tot) return n; if (art === 'feuer' || art === 'flamme') { if (w.zu !== 'panzer' && !heiss) { w.brand = [BRAND.mal, BRAND.takt, Math.max(1, Math.round(BRAND.n * macht))]; w.frost = 0; } } if (art === 'frost') { w.frost = FROST; w.brand = null; } return n; },
  // läuft vor dem Denken; liefert die Zeit, die für dieses Wesen vergeht
  zauberZeit(w, dt) {
    if (w.brand) { if (stoff(this.hol(B(w.x), B(w.y + .3), B(w.z))) === ID.wasser) w.brand = null; else if ((w.brand[1] -= dt) <= 0) { const n = w.brand[2]; w.brand[1] += BRAND.takt; if (--w.brand[0] <= 0) w.brand = null; this.ev.push({ t: 'funken', art: 'feuer', x: w.x, y: w.y + w.hh * .6, z: w.z }); this.treffer(w, n, null, 'feuer'); if (w.tot) return dt; } }
    if (w.frost > 0) { w.frost -= dt; if ((w.fe = (w.fe || 0) - dt) < 0) { w.fe = .45; this.ev.push({ t: 'funken', art: 'frost', x: w.x, y: w.y + w.hh * .5, z: w.z }); } return dt * (WESEN[w.art].boss ? .8 : .3); } return dt;
  },
  ruft(p, weit, dauer) { let n = 0; for (const w of this.l) { if (w.tot || w.bw || w.reiter != null || !w.lockt && !this.friedlich(w) || Math.hypot(w.x - p.x, w.z - p.z) > weit) continue; w.lockt = { x: p.x + (this.r() - .5) * 3, y: p.y, z: p.z + (this.r() - .5) * 3, t: dauer }; if (w.zu === 'flieht' || w.zu === 'panzer') this.setz(w, 'ruht', 1); n++; } return n; },
  lockDenke(w, a, dt) { const L = w.lockt; if (!L) return false; if ((L.t -= dt) < 0 || w.wut > 0 || w.zu === 'flieht') { w.lockt = null; if (w.zu === 'folgt') this.setz(w, 'ruht', 2); return false; } w.zu = 'folgt'; if (abst(w, L) > 1.8) { w.siehtS = false; this.folge(w, L, Math.min(4.4, a.geh * 3)); } else if (w.nahS) w.e.blick = [w.nahS.x - w.x, w.nahS.z - w.z]; if (w.nm != null) w.heim = [w.x, w.z]; return true; },
};
