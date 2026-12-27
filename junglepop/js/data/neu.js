// Lassowerfer (Dschungel) und Taucher (Technik, nur auf Wasser). Preise, Texte und Werte wie in towers.js, Regeln in js/sim/neu.js, Vorgabe: docs/BILDER-AUFTRAG-6.txt, Bild 125 und 128.
import { tk } from '../config.js';
import { S, E, H } from './gels.js';
const U = (n, c, d) => ({ n, c, d }), st = (n, ...L) => L[n];

export const NEU_D = {
  lasso: {
    name: 'Lassowerfer', cost: 390, role: 'Fängt und trifft', info: 'Wirft Hufeisen. Dazu fängt er alle drei Sekunden ein Gelee mit dem Lasso und hält es fest.', col: '#e0a21f',
    paths: [
      { name: 'Hufeisen', ups: [U('Glückseisen', 150, 'Jedes Hufeisen nimmt 2 Schichten.'), U('Springeisen', 250, 'Das Hufeisen springt weiter und trifft drei Gelees.'), U('Glühendes Eisen', 690, 'Glühend heiß: 4 Schichten, geht auch durch Blech.'), U('Eisenhagel', 1380, 'Wirft vier Hufeisen pro Sekunde, jedes trifft vier Gelees.'), U('Goldene Glückssträhne', 3500, 'Acht goldene Hufeisen auf einmal. Jedes springt siebenmal und nimmt 9 Schichten.')] },
      { name: 'Lasso', ups: [U('Langes Seil', 140, 'Wirft weiter, das Lasso kommt öfter.'), U('Fester Knoten', 240, 'Das Lasso fängt 2 Gelees und hält sie doppelt so lange.'), U('Einfangen', 680, 'Fängt 3 Gelees und zieht sie ein gutes Stück zurück.'), U('Rodeo', 1350, 'Drei Lassos, 6 Gelees je Wurf. Neue Fähigkeit: Rodeo fesselt alle großen Brocken.'), U('Wirbelwind-Reiter', 3600, 'Alle 5 Sekunden fegt ein Sandwirbel den Weg zurück und nimmt die Gelees mit.')] },
      { name: 'Dorfwache', ups: [U('Scharfer Blick', 190, 'Sieht getarnte Gelees.'), U('Steckbrief', 280, 'Sucht Gelees per Steckbrief. Jedes gesuchte bringt 3 Münzen.'), U('Stern der Wache', 720, 'Alle Affen in seinem Kreis treffen Gesuchte mit 2 Schichten mehr.'), U('Große Belohnung', 1650, 'Sucht doppelt so viele. Große Brocken bringen viel Geld, sobald ihre Hülle platzt.'), U('Legende der Prärie', 4200, 'Alles in seinem Kreis wird gesucht. Jeder Affe der Karte trifft Gesuchte mit 4 Schichten mehr.')] },
    ],
  },
};
export const NEU_T = {
  taucher: {
    name: 'Taucher', cost: 480, wo: 'see', role: 'Nur auf Wasser', info: 'Schwimmt im Wasserring und schickt große Blasen los. Sie platzen am Ziel und treffen 3 Gelees.', col: '#1fb7ab',
    paths: [
      { name: 'Blasentorpedo', ups: [U('Dicke Blase', 170, 'Blasen nehmen 2 Schichten.'), U('Doppelblase', 270, 'Schickt zwei Blasen auf einmal.'), U('Fischtorpedo', 740, 'Holzfische platzen und treffen bis zu 12 Gelees, je 4 Schichten. Auch Dosen.'), U('Wal voraus', 1480, 'Ein schwerer Holzwal: 14 Schichten, achtfach gegen große Brocken.'), U('Tiefsee-Riese', 3700, 'Alle 3 Sekunden springt ein Riesenwal aus dem Wasser und landet, wo am meisten los ist.')] },
      { name: 'Echolot', ups: [U('Gutes Gehör', 150, 'Größere Reichweite.'), U('Echolot', 260, 'Hört auch getarnte Gelees.'), U('Schallwelle', 700, 'Ein Ton enttarnt alle Gelees im Kreis, für alle Affen. Er schießt öfter.'), U('Tauchfahrt', 1450, 'Im Tauchboot dreimal so schnell. Neue Fähigkeit: Tauchfahrt spornt alle Affen am Wasser an.'), U('Stadt in der Tiefe', 3900, 'Affen am Wasser sind immer 25 % schneller, reichen weiter und nehmen 2 Schichten mehr.')] },
      { name: 'Perlentaucher', ups: [U('Muschelsack', 260, 'Bringt 45 Münzen je Runde.'), U('Scharfe Schale', 300, 'Blasen knacken Dosen und nehmen eine Schicht mehr.'), U('Perlenregen', 900, 'Perlen springen weiter und treffen 5 Gelees, je 2 Schichten. Bringt 120 Münzen je Runde.'), U('Schatztruhe', 2300, 'Bringt 420 Münzen je Runde. Perlen nehmen 3 Schichten.'), U('Perlenkönig', 5600, 'Alle 9 Sekunden rollt eine Riesenperle über den ganzen Weg. 800 Münzen je Runde.')] },
    ],
  },
};
export const NEU_A = {
  rodeo: { name: 'Rodeo', type: 'lasso', path: 1, cd: 36, info: 'Fesselt alle großen Brocken auf der Karte.', lv: { 4: { t: 4, D: 40 }, 5: { t: 7, D: 400 } } },
  tauchf: { name: 'Tauchfahrt', type: 'taucher', path: 1, cd: 38, info: 'Alle Affen auf dem Wasser und direkt am Ufer schießen eine Zeit lang viel schneller.', lv: { 4: { t: 10, f: .6 }, 5: { t: 16, f: 1 } } },
};

// huf = Hufeisen (n = Sprünge), seil = Lasso (n Gelees, t hält, zug zurück, fb bremst Brocken), wirb = Sandwirbel, stk = Steckbrief
// Taucher: art = blase, fisch, wal oder perle, hop = Sprünge der Perle, wal = Riesenwal, ton = Schallwelle, hafen = Stärkung am Wasser, kugel = Riesenperle
export const NEU_B = {
  lasso(a, b, c) {
    const s = { kind: 'lasso', dt: a >= 3 ? S | H : S, see: c >= 1, bx: 1, R: 170, D: st(a, 1, 2, 2, 4, 4, 9), first: 0, shots: [0], art: a >= 5 ? 'gold' : a >= 3 ? 'glut' : 'huf', hop: { n: st(a, 0, 0, 2, 2, 3, 7), d: a >= 5 ? 150 : 110 }, geld: 0, wirb: null, stk: null, seil: { n: st(b, 1, 1, 2, 3, 6, 12), D: st(b, 1, 1, 1, 2, 4, 9), t: tk(st(b, .7, .7, 1.4, 1.4, 1.7, 2)), gap: tk(st(b, 3, 2.4, 2.2, 1.9, 1.3, 1.1)), zug: st(b, 0, 0, 0, 90, 110, 160), fb: st(b, 0, 0, 0, 0, .35, .5), dt: b >= 4 ? 0 : S } }; let I = .95;
    if (a >= 3) I = .75; if (a >= 4) I = .25; if (a >= 5) { s.shots = [0, 1, 2, 3, 4, 5, 6, 7].map(i => tk(i * .02)); s.bx = 3; s.dt = 0; I = .62; s.R += 30; }
    if (b >= 1) s.R += 35; if (b >= 4) { s.D += 1; I = .7; } if (b >= 5) { s.D = 5; I = .5; s.R += 25; s.wirb = { D: 16, bx: 5, gap: tk(5), v: 230, push: 130 }; }
    if (c >= 2) s.stk = { n: c >= 4 ? 2 : 1, gap: tk(st(c - 2, .9, .7, .55, .2)), geld: st(c - 2, 3, 3, 4, 6), gross: st(c - 2, 0, 0, 55, 110), add: st(c - 2, 0, 2, 2, 4), alle: c >= 5 };
    if (c >= 3) { s.D += 2; s.dt = S | H; I = Math.min(I, .7); } if (c >= 4) { s.D = 6; s.bx = 2; s.R += 20; } if (c >= 5) { s.D = 14; s.bx = 4; s.dt = 0; s.R += 25; I = .45; }
    s.I = tk(I); return s;
  },
  taucher(a, b, c) {
    const s = { kind: 'tauch', dt: c >= 2 || a >= 3 ? S | E : S, see: b >= 2, bx: 1, R: 185, D: a >= 1 ? 2 : 1, first: 0, shots: a >= 2 ? [0, tk(.12)] : [0], F: 38, Z: 3, art: 'blase', v: 400, hop: null, wal: null, ton: null, hafen: null, kugel: null, geld: st(c, 0, 45, 45, 120, 420, 800) }; let I = .95;
    if (a >= 3) { s.shots = [0]; s.art = 'fisch'; s.D = 4; s.F = 60; s.Z = 12; s.R += 20; s.v = 460; I = .9; } if (a >= 4) { s.art = 'wal'; s.D = 14; s.bx = 8; s.F = 66; s.Z = 14; I = 1.05; } if (a >= 5) { s.D = 24; s.R += 30; s.dt = 0; s.wal = { D: 110, bx: 5, F: 120, Z: 60, gap: tk(3) }; }
    if (b >= 1) s.R += 40; if (b >= 3) { s.ton = { D: 1, gap: tk(b >= 5 ? 1.2 : 1.6), t: tk(3) }; s.D += 1; I = .75; } if (b >= 4) { s.D = 4; s.Z = 4; I = .32; s.R += 20; } if (b >= 5) { s.D = 8; s.Z = 6; s.bx = 2; I = .22; s.dt = 0; s.ton = { ...s.ton, D: 4 }; s.hafen = { eil: .25, mehr: 2, R: .15 }; }
    if (c >= 2) s.D += 1; if (c >= 3) { s.art = 'perle'; s.v = 520; s.hop = { n: st(c - 3, 4, 5, 9), d: 115 }; s.D = st(c - 3, 2, 3, 7); s.dt = 0; I = Math.min(I, .8) * (a >= 2 ? .85 : 1); } if (c >= 5) { s.bx = 3; I = .65; s.kugel = { D: 40, bx: 6, gap: tk(9), v: 300 }; }
    s.I = tk(I); return s;
  },
};
// Mehr Ziele je Angriff (mehrZiel in helfer.js fragt hier nach)
export function neuZiel(s, n) { if (s.kind === 'lasso' || (s.kind === 'tauch' && s.hop)) s.hop = { ...s.hop, n: s.hop.n + n }; else if (s.kind === 'tauch') s.Z += n; else return false; return true; }
export const NEUE = new Set([...Object.keys(NEU_D), ...Object.keys(NEU_T)]);
