// Spieler-Level, Goldnüsse und Wissensbaum. Alles bleibt für immer und wird nur erspielt.
// Jede geschaffte Runde gibt Spieler-Erfahrung, jedes Level einen Wissenspunkt. Goldnüsse gibt es für Siege und Level.
import { tk } from '../config.js';
import { TECHNIK } from './towers.js';
export const MAXL = 100, LEVEL_NUSS = 50, RUNDE_NUSS = { leicht: 1, mittel: 2, schwer: 3 };   // Goldnüsse je Level und je geschaffter Runde
export const lvEp = l => 1500 * (l - 1) + 450 * (l - 1) * (l - 2);   // Erfahrung insgesamt für Level l
export const levelOf = sp => { let l = 1; while (l < MAXL && sp >= lvEp(l + 1)) l++; return l; };
// Goldnüsse für einen Sieg: beim ersten Mal voll, danach ein Viertel. Schwerere Karten zahlen mehr.
const LOHN = { leicht: 100, mittel: 200, schwer: 300 }, STUFE = { Anfänger: 1, Fortgeschritten: 1.5, Schwer: 2, Experte: 2.5 };
export const lohn = (M, diff, erst) => Math.round((LOHN[diff] || 0) * (STUFE[M.stufe] || 1) * (erst ? 1 : .25) / 5) * 5;
export const DSCHUNGEL = new Set(['nuss', 'trommel', 'boeller', 'eis', 'zwille', 'honig']);
export const AESTE = {
  dschungel: { name: 'Dschungel', info: 'Nüsse, Kiesel, Trommeln, Böller, Eis, Honig', col: '#58c93c' },
  technik: { name: 'Technik', info: 'Maschinen, Boote und Angler', col: '#2fb4ff' },
  magie: { name: 'Magie', info: 'Zauber, Blitze, Tränke, Ranken und Schatten', col: '#b05cff' },
  helfer: { name: 'Helfer', info: 'Obst, Dorf, Fallen und Geschütze', col: '#ff8a2a' },
  helden: { name: 'Helden', info: 'Gilt für jeden deiner Helden', col: '#ff5a4a' },
  vorrat: { name: 'Vorrat', info: 'Münzen, Leben und Erfahrung', col: '#ffb81e' },
};
const C = [20, 60, 120, 250];
// Je Ast zwei Ketten mit drei Feldern (r = Reihe 0/1, s = Spalte 0–2) und eine Krone, die beide Enden braucht.
// b = wessen Bild auf dem Feld steht ('held' = gewählter Held), z = Zeichen daneben
const ast = (k, A, B, K) => [...[A, B].flatMap((L, r) => L.map(([n, b, z, d], s) => [`${k}${r}${s}`, { r, s, n, b, z, d, c: C[s], nach: s ? [`${k}${r}${s - 1}`] : [] }])), [`${k}k`, { r: .5, s: 3, n: K[0], b: K[1], z: K[2], d: K[3], c: C[3], nach: [`${k}02`, `${k}12`] }]];
const BAUM = {
  dschungel: ast('d', [['Langer Arm', 'nuss', 'weit', 'Nusswerfer, Trommler und Zwillenschützen reichen etwas weiter.'], ['Harte Schale', 'nuss', 'hart', 'Nüsse treffen große Brocken eine Stufe härter.'], ['Taktgefühl', 'trommel', 'mehr', 'Jeder Trommelschlag trifft 3 Gelees mehr.']],
    [['Mehr Pulver', 'boeller', 'gross', 'Böller explodieren größer.'], ['Tiefkühler', 'eis', 'lang', 'Gelees bleiben etwas länger gefroren. Honig hält 0,5 Sekunden länger.'], ['Kurze Lunte', 'boeller', 'schnell', 'Böllerwerfer werfen 8 % schneller.']],
    ['Dschungelrabatt', '', 'billig', 'Dschungel-Affen und alle ihre Ausbauten kosten 5 % weniger.']),
  technik: ast('t', [['Geölte Rohre', 'blasrohr', 'schnell', 'Blasrohrschütze und Mörseraffe schießen 6 % schneller.'], ['Großes Kaliber', 'moerser', 'gross', 'Mörser-Treffer sind 10 % größer.'], ['Volle Gurte', 'doppel', 'mehr', 'Der Doppeldecker feuert 2 Nüsse mehr je Salve.']],
    [['Steife Brise', 'kapitaen', 'weit', 'Kapitän und Angler reichen etwas weiter.'], ['Hochdruck', 'wasser', 'mehr', 'Der Wasserstrahl trifft 2 Gelees mehr.'], ['Dicke Schnur', 'angler', 'mehr', 'Haken, Speer und Netz des Anglers erwischen ein Gelee mehr.']],
    ['Wartungsplan', '', 'uhr', 'Fähigkeiten der Technik-Affen laden 10 % schneller.']),
  magie: ast('m', [['Klare Nacht', 'stern', 'weit', 'Sternenmagier und Blitzschamanen reichen etwas weiter.'], ['Funkenflug', 'stern', 'mehr', 'Zauber, Blitze und Fläschchen treffen ein Gelee mehr.'], ['Himmelsruf', 'stern', 'billig', 'Die Verschmelzung zum Himmelsweber kostet 10 % weniger.']],
    [['Leise Sohlen', 'schatten', 'weit', 'Schattenaffen und Rankenflüsterer reichen etwas weiter.'], ['Scharfe Kanten', 'schatten', 'mehr', 'Wurfsterne treffen ein Gelee mehr.'], ['Flinke Finger', 'schatten', 'schnell', 'Schattenaffen werfen und Titanen schlagen 8 % schneller.']],
    ['Drittes Auge', 'stern', 'auge', 'Sternenmagier sehen getarnte Gelees von Anfang an.']),
  helfer: ast('f', [['Süße Früchte', 'obst', 'muenze', 'Die Ernte der Obstbauern ist 5 % mehr wert.'], ['Gute Zinsen', 'obst', 'mehr', 'Sparkassen geben 20 % statt 15 % Zinsen.'], ['Weiter Kreis', 'dorf', 'weit', 'Der Kreis des Dorfältesten ist etwas größer.']],
    [['Dichte Dornen', 'falle', 'mehr', 'Jeder Haufen des Fallenstellers hat 1 Dorn mehr.'], ['Großer Vorrat', 'falle', 'gross', 'Beim Fallensteller passen 6 Haufen mehr auf den Weg.'], ['Feste Schrauben', 'bastler', 'lang', 'Mini-Geschütze des Bastlers halten 4 Sekunden länger.']],
    ['Willkommen im Dorf', '', 'billig', 'Dein erster Helfer auf der Karte kostet 25 % weniger.']),
  helden: ast('h', [['Frühstart', 'held', 'stern', 'Dein Held beginnt auf Level 2.'], ['Schnelle Auffassung', 'held', 'stern', 'Dein Held bekommt 10 % mehr Erfahrung je Runde.'], ['Heldenmut', 'held', 'uhr', 'Fähigkeiten deines Helden laden 10 % schneller.']],
    [['Guter Ruf', 'held', 'billig', 'Helden kosten 10 % weniger.'], ['Weiter Blick', 'held', 'weit', 'Dein Held reicht etwas weiter.'], ['Vorbild', 'held', 'schnell', 'Affen im Kreis deines Helden sind 3 % schneller.']],
    ['Privatlehrer', 'held', 'billig', 'Level für deinen Helden kosten 10 % weniger Münzen.']),
  vorrat: ast('v', [['Sparschwein', '', 'muenze', 'Jede Partie beginnt mit 50 Münzen mehr.'], ['Faires Angebot', '', 'muenze', 'Verkaufen bringt 75 % statt 70 % zurück.'], ['Rundenlohn', '', 'muenze', 'Jede geschaffte Runde bringt 10 Münzen mehr.']],
    [['Dickes Fell', '', 'herz', 'Jede Partie beginnt mit 10 Leben mehr.'], ['Erste Hilfe', '', 'herz', 'Nach jeder fünften Runde bekommst du 2 Leben.'], ['Schutzblatt', '', 'schild', 'Die ersten 3 Leben, die du in einer Runde verlierst, zählen nicht.']],
    ['Alter Hase', '', 'buch', 'Alle Affen sammeln 10 % mehr Erfahrung.']),
};
export const WISSEN = {}; for (const a in BAUM) for (const [id, o] of BAUM[a]) WISSEN[id] = { ...o, ast: a };
export const WISSEN_IDS = Object.keys(WISSEN);
// Wirkung auf die Werte eines Affen. W = Menge des Gelernten, ty = Art, s = frische Werte aus stats()
const WERT = {
  nuss(W, s) { if (W.has('d00')) s.R += 12; if (W.has('d01')) s.bx++; },
  trommel(W, s) { if (W.has('d00')) s.R += 10; if (W.has('d02')) { if (s.Z) s.Z += 3; if (s.field) s.field.Z += 3; } },
  boeller(W, s) { if (W.has('d10')) s.F += 6; if (W.has('d12')) s.I = Math.max(1, Math.round(s.I * .92)); },
  eis(W, s) { if (W.has('d11')) s.stop += tk(.1); },
  blasrohr(W, s) { if (W.has('t00')) s.I = Math.max(1, Math.round(s.I * .94)); },
  moerser(W, s) { if (W.has('t00')) s.I = Math.max(1, Math.round(s.I * .94)); if (W.has('t01')) { s.F = Math.round(s.F * 1.1); if (s.burn) s.burn.F = Math.round(s.burn.F * 1.1); if (s.sea) s.sea.F = Math.round(s.sea.F * 1.1); } },
  doppel(W, s) { if (W.has('t02')) s.n += 2; },
  kapitaen(W, s) { if (W.has('t10')) s.R += 15; },
  wasser(W, s) { if (W.has('t11')) s.Z += 2; },
  angler(W, s) { if (W.has('t10')) s.R += 15; if (W.has('t12')) { if (s.haken) s.haken.n++; if (s.speer) s.speer.Z++; if (s.netz) s.netz.Z++; } },
  obst(W, s) { const f = W.has('f00') ? 1.05 : 1; if (s.korb) s.korb = { ...s.korb, m: Math.round(s.korb.m * f) }; if (s.bank) s.bank = { ...s.bank, ein: Math.round(s.bank.ein * f), zins: W.has('f01') ? .2 : s.bank.zins }; s.geld = Math.round(s.geld * f); },
  dorf(W, s) { if (W.has('f02')) s.R += 15; },
  falle(W, s) { if (W.has('f10')) s.n++; if (W.has('f11')) s.max += 6; },
  bastler(W, s) { if (W.has('f12')) s.bau.T += tk(4); },
  stern(W, s) { if (W.has('m00')) s.R += 12; if (W.has('m01') && s.sec) s.sec.n++; if (W.has('mk')) s.see = true; },
  zwille(W, s) { if (W.has('d00')) s.R += 12; },
  honig(W, s) { if (W.has('d11')) s.h = { ...s.h, t: s.h.t + tk(.5) }; },
  schamane(W, s) { if (W.has('m00')) s.R += 12; if (W.has('m01')) s.n++; },
  brauer(W, s) { if (W.has('m01')) s.Z++; },
  ranke(W, s) { if (W.has('m10')) s.R += 12; },
  titan(W, s) { if (W.has('m12')) s.I = Math.max(1, Math.round(s.I * .92)); },
  schatten(W, s) { if (W.has('m10')) s.R += 12; if (W.has('m11')) { if (s.sec) s.sec.n++; else if (s.pop) s.pop.Z++; } if (W.has('m12')) s.I = Math.max(1, Math.round(s.I * .92)); },
};
export const wirke = (W, ty, s, held) => { if (!W?.size) return s; if (held) { if (W.has('h11')) s.R += 15; } else WERT[ty]?.(W, s); return s; };
// Preisfaktor beim Bauen und Ausbauen
export const billig = (W, ty, held) => !W?.size ? 1 : held ? W.has('h10') ? .9 : 1 : DSCHUNGEL.has(ty) && W.has('dk') ? .95 : 1;
// Faktor für die Wartezeit von Fähigkeiten
export const warte = (W, t) => !W?.size ? 1 : (t.hero && W.has('h02')) || (TECHNIK.has(t.type) && W.has('tk')) ? .9 : 1;
