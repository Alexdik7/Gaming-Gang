// Drachenflieger (Technik, schwebt zum Finger) und Tierpfleger (Helfer, lässt Tiere arbeiten). Preise, Texte und Werte wie in towers.js, Regeln in js/sim/neu2.js, Vorgabe: docs/BILDER-AUFTRAG-6.txt, Bild 126 und 127.
import { tk } from '../config.js';
import { S, E, H } from './gels.js';
const U = (n, c, d) => ({ n, c, d }), st = (n, ...L) => L[n];

export const NEU2_T = {
  drachen: {
    name: 'Drachenflieger', cost: 820, role: 'Schwebt zum Finger', info: 'Hängt an einem Papierdrachen. Tippe auf die Karte: Er schwebt dorthin und wirft von oben Papierpfeile.', col: '#ef7d1a',
    paths: [
      { name: 'Wurfpfeile', ups: [U('Volle Taschen', 190, 'Wirft ein Viertel schneller.'), U('Vier auf einmal', 320, 'Wirft vier Papierpfeile auf einmal.'), U('Windrad', 820, 'Papierklingen wirbeln im Kreis um ihn und treffen alles, was darunter läuft.'), U('Doppeldrachen', 1600, 'Wirft doppelt so schnell. Pfeile nehmen 3 Schichten und treffen große Brocken fünffach.'), U('Drachenkönig', 4200, 'Reitet auf dem Papierdrachen: acht glühende Pfeile auf einmal, je 8 Schichten.')] },
      { name: 'Rettungsflieger', ups: [U('Rückenwind', 150, 'Fliegt fast doppelt so schnell und wirft weiter.'), U('Seilwinde', 280, 'Zieht alle 2 Sekunden ein Gelee ein gutes Stück zurück.'), U('Windstoß', 780, 'Pustet alle Gelees unter sich zurück.'), U('Paketpost', 1500, 'Pustet öfter. Neue Fähigkeit: Paketpost bringt Leben, wenn welche fehlen, sonst Münzen.'), U('Wolkenstation', 4100, 'Pustet auch große Brocken zurück. Trägt alle 3 Sekunden das vorderste Gelee zum Eingang.')] },
      { name: 'Wasserbomben', ups: [U('Wassersack', 230, 'Wirft alle 2 Sekunden einen Wassersack. Er trifft 8 Gelees und bremst sie.'), U('Farbbeutel', 330, 'Sieht getarnte Gelees. Die Farbe enttarnt sie für alle.'), U('Teppichwurf', 860, 'Wirft sechs Beutel in einer Reihe auf den Weg.'), U('Gewitterdrachen', 1700, 'Blitze springen über 8 Gelees und nehmen je 4 Schichten.'), U('Regenzeit', 4400, 'Dauerregen auf dem ganzen Weg: bremst alle Gelees und spült ständig Schichten ab.')] },
    ],
  },
};
export const NEU2_H = {
  pfleger: {
    name: 'Tierpfleger', cost: 520, role: 'Lässt Tiere arbeiten', info: 'Wirft zwei Früchte auf einmal. Mit den Ausbauten kommen seine Tiere dazu und erledigen die Arbeit für ihn.', col: '#b98a3c',
    paths: [
      { name: 'Tukane', ups: [U('Frecher Schnabel', 200, 'Ein Tukan fliegt los und pickt Gelees, 2 Schichten.'), U('Lange Runde', 260, 'Der Tukan fliegt viel weiter und öfter.'), U('Tukan-Trio', 760, 'Drei Tukane auf einmal, je 3 Schichten.'), U('Sturzflug', 1550, 'Ein großer Tukan stürzt sich auf das stärkste Gelee: 14 Schichten, sechsfach gegen große Brocken.'), U('Himmelskönig', 4300, 'Der Riesentukan nimmt 45 Schichten und trägt sogar große Brocken ein Stück zurück.')] },
      { name: 'Panzertiere', ups: [U('Kleine Schildkröte', 210, 'Eine Schildkröte läuft auf dem Weg herum und bremst Gelees.'), U('Harter Panzer', 280, 'Mit Helm hält sie doppelt so viele Gelees auf, und das länger.'), U('Schnappschildkröte', 800, 'Frisst kleine Gelees mit einem Biss.'), U('Krokodil', 1650, 'Beißt mit 5 Schichten zu, vierfach gegen große Brocken. Neue Fähigkeit: Krokodil verschlingt eine ganze Gruppe.'), U('Urzeit-Schildkröte', 4500, 'Versperrt den Weg: Kleine Gelees bleiben vor ihr stehen, große Brocken kriechen nur noch.')] },
      { name: 'Dickhäuter', ups: [U('Erdnüsse', 180, 'Er und seine Tiere arbeiten ein Viertel schneller.'), U('Laute Pfeife', 270, 'Er und seine Tiere sehen getarnte Gelees.'), U('Babyelefant', 780, 'Spritzt Gelees nass und bremst sie, bis zu 12 auf einmal.'), U('Stampfer', 1600, 'Alle paar Sekunden bebt der ganze Kreis, 4 Schichten.'), U('Herdenruf', 4400, 'Alle 10 Sekunden zieht eine Elefantenherde den ganzen Weg entlang.')] },
    ],
  },
};
export const NEU2_A = {
  krokodil: { name: 'Krokodil', type: 'pfleger', path: 1, cd: 34, info: 'Das Krokodil verschlingt alles an der vollsten Stelle der Karte.', lv: { 4: { n: 1, F: 105, Z: 40, D: 40, bx: 6 }, 5: { n: 3, F: 130, Z: 60, D: 160, bx: 8 } } },
  paketp: { name: 'Paketpost', type: 'drachen', path: 1, cd: 62, info: 'Wirft ein Paket ab: Leben, wenn welche fehlen, sonst Münzen. Auf Stufe 5 beides.', lv: { 4: { m: 400, l: 12 }, 5: { m: 1000, l: 25, beides: 1 } } },
};

// drachen: flug.v = Tempo, rad = Papierklingen, winde = Seilwinde, wind = Windstoß (big = auch Brocken, so stark), rett = trägt zum Eingang, sack = Beutel (n in einer Reihe, farbe = enttarnt), blitz, regen = Monsun
// pfleger: tuk = Tukane (trag = jeder wievielte Treffer trägt zurück), tier = Tier auf dem Weg (halt = versperrt), nass = Babyelefant, beb = Stampfer, herde
export const NEU2_B = {
  drachen(a, b, c) {
    const s = { kind: 'drachen', aim: 'schweb', frei: 1, dt: a >= 5 ? 0 : S, see: c >= 2, bx: a >= 4 ? 5 : 1, R: 135, n: st(a, 2, 2, 4, 4, 4, 8), D: st(a, 1, 1, 1, 2, 3, 8), first: 0, sec: null, shots: [0], crit: null, art: a >= 5 ? 'glut' : 'pfeil', flug: { v: st(b, 125, 215, 215, 230, 230, 230) }, rad: null, winde: null, wind: null, rett: null, sack: null, blitz: null, regen: null }; let I = a >= 1 ? .5 : .66;
    if (a >= 3) s.rad = { D: st(a - 3, 2, 4, 12), F: st(a - 3, 88, 96, 125), Z: st(a - 3, 14, 20, 40), bx: st(a - 3, 1, 2, 4), gap: tk(st(a - 3, .9, .7, .6)) }; if (a >= 4) I = .3; if (a >= 5) { s.R = 170; I = .36; }
    if (b >= 1) s.R += 20; if (b >= 2) s.winde = { n: st(b - 2, 1, 2, 3, 4), zug: st(b - 2, 120, 140, 170, 200), gap: tk(b >= 4 ? 1.5 : 2) }; if (b >= 3) { s.wind = { F: 100, d: 48, Z: 24, gap: tk(2.1), D: 1, big: 0 }; s.D += 1; } if (b >= 4) { s.wind = { F: 115, d: 56, Z: 36, gap: tk(1.4), D: 2, big: 0 }; s.D = 4; s.n = Math.max(s.n, 4); } if (b >= 5) { s.R += 30; s.D = 8; s.bx = 3; s.n = 5; s.dt = 0; I = .5; s.wind = { F: 150, d: 72, Z: 80, gap: tk(1.3), D: 5, big: .25 }; s.rett = { n: 1, gap: tk(3) }; }
    if (c >= 1) { s.sack = { n: c >= 3 ? 6 : 1, D: st(c - 1, 2, 2, 3, 4, 8), bx: c >= 5 ? 3 : 1, F: st(c - 1, 46, 54, 50, 54, 60), Z: 8, gap: tk(c >= 4 ? 1.7 : 2), slow: { f: .3, t: tk(1.6) }, farbe: c >= 2 ? tk(5) : 0, dt: c >= 4 ? 0 : S | E }; }
    if (c >= 4) s.blitz = { D: c >= 5 ? 9 : 4, bx: c >= 5 ? 4 : 2, Z: c >= 5 ? 12 : 8, d: 105, gap: tk(c >= 5 ? .5 : .8) }; if (c >= 5) s.regen = { D: 2, bx: 5, f: .35, gap: tk(.5) };
    s.I = tk(I); return s;
  },
  pfleger(a, b, c) {
    const s = { kind: 'tiere', dt: S, see: c >= 2, bx: 1, R: 155 + (a >= 2 ? 45 : 0) + (a >= 4 ? 25 : 0) + (c >= 2 ? 15 : 0) + (c >= 4 ? 15 : 0), D: Math.max(a, b, c) >= 5 ? 2 : 1, first: 0, sec: null, shots: [0], crit: null, art: 'obst', tuk: null, tier: null, nass: null, beb: null, herde: null, n: 2 }, f = c >= 1 ? .8 : 1; let I = .95;
    if (a >= 1) s.tuk = { n: a === 3 ? 3 : 1, D: st(a - 1, 2, 2, 3, 14, 45), bx: a >= 4 ? 6 : 1, gap: tk(st(a - 1, 1.25, .95, .95, .75, .65) * f), v: st(a - 1, 380, 430, 460, 620, 620), dt: a >= 3 ? 0 : S, F: a >= 5 ? 62 : a >= 4 ? 46 : 0, trag: a >= 5 ? 3 : 0, zug: 230, art: a };
    if (b >= 1) s.tier = { D: st(b - 1, 1, 1, 3, 5, 22), bx: st(b - 1, 1, 1, 1, 4, 4), Z: st(b - 1, 4, 8, 6, 6, 18), w: st(b - 1, 30, 32, 38, 44, 60), v: st(b - 1, 60, 60, 85, 125, 60), gap: tk(st(b - 1, .6, .6, .6, .5, .5) * f), slow: { f: st(b - 1, .3, .4, .4, .4, .5), t: tk(st(b - 1, 1, 2, 2, 2, 2)) }, dt: b >= 3 ? 0 : S, halt: b >= 5 ? tk(1.8) : 0, art: b };
    if (c >= 3) s.nass = { D: st(c - 3, 2, 3, 8), bx: c >= 5 ? 3 : 1, F: st(c - 3, 58, 64, 70), Z: st(c - 3, 12, 14, 18), gap: tk(1.5 * f), slow: { f: .4, t: tk(2) } }; if (c >= 4) s.beb = { D: c >= 5 ? 14 : 4, bx: c >= 5 ? 5 : 3, gap: tk((c >= 5 ? 3.4 : 4.4) * f), stop: tk(.4) }; if (c >= 5) s.herde = { D: 45, bx: 7, gap: tk(10), v: 250, push: 80 };
    s.I = tk(I * f); return s;
  },
};
// Mehr Ziele je Angriff (mehrZiel in helfer.js fragt hier nach)
export function neu2Ziel(s, n) {
  if (s.kind === 'drachen') { s.n += n; for (const k of ['rad', 'wind', 'sack']) if (s[k]) s[k] = { ...s[k], Z: s[k].Z + n }; return true; }
  if (s.kind === 'tiere') { s.sec = { F: 42, D: s.D, n }; for (const k of ['tier', 'nass']) if (s[k]) s[k] = { ...s[k], Z: s[k].Z + n }; return true; } return false;
}
export const NEUE2 = new Set([...Object.keys(NEU2_T), ...Object.keys(NEU2_H)]);
