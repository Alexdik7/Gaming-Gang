// Zwillenschütze und Honigsammler (Dschungel), Blitzschamane, Braumeister, Rankenflüsterer und Titan-Gorilla (Magie).
// Preise, Texte und Werte wie in towers.js, Regeln in js/sim/wald.js.
import { tk } from '../config.js';
import { S, E, H, M } from './gels.js';
const U = (n, c, d) => ({ n, c, d }), st = (n, ...L) => L[n];

export const WALD_D = {
  zwille: {
    name: 'Zwillenschütze', cost: 340, role: 'Abpraller', info: 'Schießt Kiesel mit der Astgabel. Ausgebaut springen sie von Gelee zu Gelee.', col: '#c3cc2a',
    paths: [
      { name: 'Springkiesel', ups: [U('Flusskiesel', 150, 'Der Kiesel springt auf ein zweites Gelee.'), U('Glattschliff', 230, 'Der Kiesel springt dreimal.'), U('Hüpfstein', 640, 'Sechs Sprünge. Jeder Treffer nimmt 2 Schichten.'), U('Querfeldein', 1260, 'Zehn weite Sprünge, je 3 Schichten.'), U('Herr der Sprünge', 3200, 'Der Kiesel teilt sich bei jedem dritten Sprung. Bis zu 40 Treffer, je 5 Schichten.')] },
      { name: 'Dauerfeuer', ups: [U('Straffes Band', 130, 'Schießt 15 % schneller.'), U('Kieselgurt', 210, 'Schießt 35 % schneller als am Anfang.'), U('Doppelgabel', 600, 'Schießt zwei Kiesel auf einmal.'), U('Kurbelzwille', 1240, 'Vier Kiesel pro Sekunde, je 3 Schichten. Neue Fähigkeit: Kieselhagel.'), U('Kieselorkan', 3150, 'Zehn Kiesel pro Sekunde, je 4 Schichten. Der Kieselhagel dauert doppelt so lang.')] },
      { name: 'Schwere Brocken', ups: [U('Faustkiesel', 160, 'Der Kiesel nimmt 2 Schichten.'), U('Fester Stand', 240, 'Schießt weiter und schiebt kleine Gelees zurück.'), U('Felsbrocken', 660, 'Nimmt 6 Schichten und knackt Dosen. Dreifach gegen große Brocken.'), U('Eisenholz', 1290, 'Nimmt 14 Schichten und betäubt kurz.'), U('Bergbrecher', 3300, 'Ein Fels mit 45 Schichten zerbricht in acht Stücke. Fünffach gegen große Brocken.')] },
    ],
  },
  honig: {
    name: 'Honigsammler', cost: 360, role: 'Bremst mit Honig', info: 'Bekleckert Gelees mit Honig, dann kriechen sie nur noch. Am Anfang macht er keinen Schaden.', col: '#f2a71e',
    paths: [
      { name: 'Ätzender Honig', ups: [U('Zähe Mischung', 120, 'Der Honig hält fast doppelt so lang.'), U('Saurer Honig', 240, 'Der Honig nimmt alle 2 Sekunden eine Schicht.'), U('Zuckerfresser', 680, 'Nimmt jede Sekunde 2 Schichten und löst Zuckerguss.'), U('Schmelzhonig', 1350, 'Nimmt jede Sekunde 5 Schichten, bei großen Brocken 25.'), U('Goldene Säure', 3700, 'Ganze Gruppen verlieren jede Sekunde 15 Schichten, große Brocken 90.')] },
      { name: 'Honigregen', ups: [U('Großer Löffel', 140, 'Ein Klecks trifft 3 Gelees.'), U('Klecksbombe', 260, 'Trifft 8 Gelees auf einmal.'), U('Honigpfütze', 660, 'Auf dem Weg bleiben klebrige Pfützen liegen.'), U('Honigregen', 1250, 'Wirft doppelt so schnell. Neue Fähigkeit: Honigregen.'), U('Bienenkönig', 3500, 'Sechs Bienen verteilen Honig auf der ganzen Karte. Jeder Stich nimmt 4 Schichten.')] },
      { name: 'Superkleber', ups: [U('Klebefinger', 170, 'Der Honig bremst doppelt so stark.'), U('Harz', 250, 'Bremst auch große Brocken ein wenig.'), U('Bernstein', 700, 'Jedes vierte Gelee hängt 2 Sekunden ganz fest.'), U('Harzkoloss', 1300, 'Trifft 4 Gelees und hält auch große Brocken eine Sekunde fest.'), U('Ewiger Bernstein', 3600, 'Schließt Gruppen und Brocken bis zum Koloss in Bernstein ein. Alle treffen sie doppelt.')] },
    ],
  },
};
export const WALD_M = {
  schamane: {
    name: 'Blitzschamane', cost: 520, role: 'Kettenblitz', info: 'Sein Blitz springt von Gelee zu Gelee. Prisma schluckt ihn.', col: '#6b7bff',
    paths: [
      { name: 'Gewitter', ups: [U('Funkenschlag', 170, 'Der Blitz trifft 5 Gelees.'), U('Lange Kette', 280, 'Der Blitz trifft 9 Gelees.'), U('Gewitterwolke', 700, 'Eine Wolke über ihm schlägt zusätzlich ein, auch in Prisma.'), U('Donnerkeil', 1380, 'Jeder Einschlag der Wolke nimmt 8 Schichten, die Kette 2. Beides trifft jede Hülle.'), U('Zorn des Himmels', 3700, 'Drei Wolken folgen den Gelees über die ganze Karte. Jeder Blitz nimmt 14 Schichten.')] },
      { name: 'Kugelblitz', ups: [U('Ladung', 150, 'Schießt 20 % schneller.'), U('Kugelblitz', 270, 'Jeder fünfte Schuss ist eine rollende Blitzkugel.'), U('Rollende Ladung', 720, 'Die Kugel rollt den ganzen Weg zurück und trifft 20 Gelees.'), U('Blitztanz', 1350, 'Zwei Kugeln, je 4 Schichten. Treffen jede Hülle. Neue Fähigkeit: Blitztanz.'), U('Sonnenblitz', 3600, 'Fünf Kugeln, je 9 Schichten. Der Blitztanz dauert doppelt so lang.')] },
      { name: 'Zorn', ups: [U('Warnung', 140, 'Schießt schneller, wenn viele Gelees auf der Karte sind.'), U('Harte Hand', 300, 'Der Blitz nimmt 3 Schichten.'), U('Trotz', 740, 'Jedes verlorene Leben macht ihn in dieser Runde schneller und stärker.'), U('Raserei', 1400, 'Bis zu dreimal so schnell, 5 Schichten, trifft jede Hülle.'), U('Sturmgeist', 3800, 'Wird mit jeder Runde stärker, bis zu 25 Schichten. Dreifach gegen große Brocken.')] },
    ],
  },
  brauer: {
    name: 'Braumeister', cost: 550, role: 'Stärkt Nachbarn', info: 'Wirft heiße Fläschchen und gibt Affen in seiner Nähe einen Schluck Stärkung.', col: '#d8452c',
    paths: [
      { name: 'Kraftgebräu', ups: [U('Starker Sud', 180, 'Die Fläschchen nehmen 2 Schichten.'), U('Schluck für alle', 320, 'Ein Nachbar trifft 8 Sekunden lang 2 Gelees mehr. Dann ist der Nächste dran.'), U('Kraftgebräu', 900, 'Der Nachbar nimmt dazu 1 Schicht mehr.'), U('Doppelbräu', 1800, 'Zwei Nachbarn auf einmal. Sie schießen auch 15 % schneller.'), U('Ewiges Fass', 6800, 'Alle Affen im Umkreis nehmen immer 2 Schichten mehr und schießen 30 % schneller.')] },
      { name: 'Verwandlung', ups: [U('Zischpulver', 170, 'Die Spritzer werden größer.'), U('Zwei Flaschen', 290, 'Wirft zwei Fläschchen.'), U('Blubberkessel', 720, 'Der Kessel spuckt dazu heiße Blasen auf nahe Gelees.'), U('Froschzauber', 1400, 'Die Fläschchen nehmen 4 Schichten. Neue Fähigkeit: Froschzauber.'), U('Krötenkönig', 3900, 'Jeder zehnte Wurf verwandelt ein Gelee für immer. Der Froschzauber trifft doppelt so viele.')] },
      { name: 'Gelee zu Gold', ups: [U('Pfandflasche', 260, 'Bringt 50 Münzen je Runde.'), U('Säureprobe', 280, 'Löst Blech und Zuckerguss.'), U('Goldwasser', 1300, 'Jedes getroffene Gelee bringt beim Platzen eine Münze extra.'), U('Goldrausch', 2900, 'Große Brocken bringen viel Geld. Die Fläschchen nehmen 5 Schichten.'), U('Stein der Süße', 7800, 'Verwandelt alle 12 Sekunden einen großen Brocken bis Puddingberg in 300 Münzen.')] },
    ],
  },
  ranke: {
    name: 'Rankenflüsterer', cost: 470, role: 'Pflanzen auf dem Weg', info: 'Schießt Dornen und lässt Pflanzen wachsen, die für ihn kämpfen.', col: '#7fb83a',
    paths: [
      { name: 'Dornen', ups: [U('Scharfe Dornen', 160, 'Die Dornen nehmen 2 Schichten.'), U('Dornenfächer', 270, 'Schießt 7 Dornen im Fächer.'), U('Rosenhecke', 720, 'Eine Dornenhecke steht auf dem Weg und sticht alles, was durchläuft.'), U('Feuerrote Rose', 1380, 'Die Hecke nimmt 4 Schichten und wächst schnell nach.'), U('Dornröschen-Wald', 3700, 'Drei riesige Hecken, die nie verwelken. Je 10 Schichten, dreifach gegen große Brocken.')] },
      { name: 'Würgeranken', ups: [U('Kletterpflanze', 140, 'Getroffene Gelees werden langsamer.'), U('Lange Wurzel', 220, 'Größere Reichweite.'), U('Würgeranke', 700, 'Eine Ranke packt ein Gelee und drückt es ganz platt.'), U('Wurzelgriff', 1420, 'Drei Ranken, auch gegen Kandis. Neue Fähigkeit: Wurzelgriff.'), U('Urwaldherz', 3900, 'Fünf Ranken packen sogar Wackelpuddings und Puddingberge.')] },
      { name: 'Blütenheilung', ups: [U('Morgentau', 200, 'Bringt 1 Leben je Runde.'), U('Duftblüte', 350, 'Affen im Kreis schießen 8 % schneller.'), U('Blütenregen', 760, 'Blüten nehmen 2 Schichten. Sie treffen und enttarnen auch getarnte Gelees.'), U('Heilgarten', 2700, 'Bringt 6 Leben und 200 Münzen je Runde.'), U('Mutter der Blüten', 7400, 'Bringt 20 Leben je Runde. Affen im Kreis: 25 % schneller, 2 Schichten mehr.')] },
    ],
  },
  titan: {
    name: 'Titan-Gorilla', cost: 2600, role: 'Der Stärkste', info: 'Der stärkste und teuerste Affe. Schleudert mit beiden Fäusten Kraftwellen durch ganze Reihen.', col: '#f4b52a',
    paths: [
      { name: 'Sonnenfäuste', ups: [U('Warme Fäuste', 1300, 'Die Wellen nehmen 2 Schichten.'), U('Sonnenglut', 1500, 'Die Wellen treffen jede Hülle.'), U('Sonnenfaust', 4200, 'Zwei Wellen aus purem Licht, je 4 Schichten.'), U('Sonnenkönig', 9800, 'Sonnenstrahlen verbrennen alles auf einer Linie, 8 Schichten. Vierfach gegen große Brocken.'), U('Ewiger Mittag', 26000, 'Riesige Sonnenwellen mit 25 Schichten. Fünffach gegen große Brocken.')] },
      { name: 'Maschinenrüstung', ups: [U('Lange Welle', 700, 'Größere Reichweite.'), U('Weitspäher', 1100, 'Sieht getarnte Gelees und reicht noch weiter.'), U('Blechfaust', 3900, 'Dazu zwei Raketenfäuste, die zurückkommen.'), U('Überdruck', 9200, 'Vier Fäuste, je 10 Schichten. Neue Fähigkeit: Überdruck.'), U('Eisentitan', 25000, 'Fäuste mit 15 Schichten, achtfach gegen große Brocken. Überdruck dauert doppelt so lang.')] },
      { name: 'Nachtwächter', ups: [U('Leise Schritte', 800, 'Schlägt 15 % schneller.'), U('Mondkralle', 1100, 'Schlägt 35 % schneller als am Anfang.'), U('Nachtwächter', 3600, 'Schiebt Gelees kurz vor dem Ausgang einmal weit zurück.'), U('Wächter des Tores', 8600, 'Rettet je Runde bis zu 25 Leben. Die Wellen nehmen 6 Schichten.'), U('König der Nacht', 23000, 'Holt durchgekommene Gelees zurück an den Anfang. 15 Schichten, dreifach gegen Brocken.')] },
    ],
  },
};

export const WALD_A = {
  hagel: { name: 'Kieselhagel', type: 'zwille', path: 1, cd: 30, info: 'Kiesel prasseln auf den ganzen Weg.', lv: { 4: { n: 60, gap: .1, D: 3 }, 5: { n: 150, gap: .08, D: 5 } } },
  honigr: { name: 'Honigregen', type: 'honig', path: 1, cd: 34, info: 'Alle Gelees auf der Karte kriechen nur noch, auch die großen Brocken ein wenig.', lv: { 4: { t: 8, f: .6, fb: .3, D: 0 }, 5: { t: 14, f: .65, fb: .35, D: 2 } } },
  tanzk: { name: 'Blitztanz', type: 'schamane', path: 1, cd: 36, info: 'Blitzkugeln rasen den Weg auf und ab.', lv: { 4: { n: 5, t: 8, D: 4 }, 5: { n: 10, t: 16, D: 9 } } },
  frosch: { name: 'Froschzauber', type: 'brauer', path: 1, cd: 34, info: 'Verwandelt Gelees in Frösche. Sie hüpfen zurück, und jeder Affe kann sie treffen.', lv: { 4: { n: 20, t: 5 }, 5: { n: 40, t: 8 } } },
  wurzel: { name: 'Wurzelgriff', type: 'ranke', path: 1, cd: 40, info: 'Wurzeln halten alles auf der Karte fest, auch große Brocken.', lv: { 4: { t: 4, D: 0 }, 5: { t: 7, D: 3 } } },
  druck: { name: 'Überdruck', type: 'titan', path: 1, cd: 45, info: 'Der Titan schlägt eine Zeit lang dreimal so schnell. Auf Stufe 5 explodiert jede Faust.', lv: { 4: { t: 10 }, 5: { t: 20 } } },
};

// hop = Sprünge des Kiesels, h = Honig { t, f, gross }, s.saeure = Schaden des Honigs, halt = festkleben,
// kug = Blitzkugeln, wolke = Gewitterwolken, wut = schneller bei viel Betrieb, trank = Stärkung für Nachbarn, duft = Kreis der Blüten,
// hecke = Dornenhecke, greif = Würgeranken, faust = Raketenfäuste, tor/rette/heim = Nachtwächter
export const WALD_B = {
  zwille(a, b, c) {
    const s = { kind: 'kies', dt: S, bx: 1, see: false, R: 195, D: 1, first: 0, shots: [0], hop: { n: st(a, 0, 1, 3, 6, 10, 39), d: st(a, 90, 90, 105, 120, 145, 175), teilt: a >= 5 }, stoss: c >= 2 ? 16 : 0, halt: 0, split: null, gr: c }; let I = .5;
    if (a >= 3) s.D = st(a - 3, 2, 3, 5); if (a >= 5) I = .7;
    if (b >= 3) { s.shots = [0, tk(.05)]; I = .4; } else I *= [1, .85, .74][b];
    if (b >= 4) { s.shots = [0]; s.D = Math.max(s.D, b >= 5 ? 4 : 3); I = b >= 5 ? .1 : .25; }
    if (c >= 1 && c < 3) s.D += 1; if (c >= 2) s.R += 40;
    if (c >= 3) { s.D = st(c - 3, 6, 14, 45); s.dt = c >= 5 ? 0 : S | E; s.bx = c >= 5 ? 5 : 3; I = st(c - 3, .8, .8, 1.25) * [1, .87, .76][b]; s.R = st(c - 3, 245, 255, 280); }
    if (c >= 4) s.halt = tk(.45); if (c >= 5) s.split = { F: 105, Z: 8, D: 12 };
    s.I = tk(I); return s;
  },
  honig(a, b, c) {
    const s = { kind: 'honig', dt: 0, bx: 1, see: false, R: 175, D: 0, first: 0, shots: [0], F: 20, Z: 1, h: { t: tk(a >= 1 ? 6.5 : 3.6), f: c >= 1 ? .6 : .32, gross: c >= 2 || a >= 2 }, saeure: null, halt: null, pf: null, bien: null }; let I = .9;
    if (a >= 2) s.saeure = { D: st(a - 2, 1, 2, 5, 15), gap: tk(a >= 3 ? 1 : 2), bx: st(a - 2, 1, 3, 5, 6), peel: a >= 3 }; if (a >= 5) { s.F = 78; s.Z = 14; I = .75; s.R = 200; }
    if (b >= 1) { s.F = Math.max(s.F, 48); s.Z = Math.max(s.Z, 3); } if (b >= 2) { s.F = Math.max(s.F, 66); s.Z = Math.max(s.Z, 8); }
    if (b >= 3) s.pf = { F: 46, t: tk(b >= 4 ? 7 : 6), max: b >= 4 ? 8 : 5 }; if (b >= 4) { I = .45; s.R = 215; } if (b >= 5) s.bien = { n: 6, D: 4, bx: 3, gap: tk(.5) };
    if (c >= 3) s.halt = { jede: 4, t: tk(2), gross: 0 }; if (c >= 4) { s.halt = { jede: 3, t: tk(2.2), gross: tk(1) }; s.F = Math.max(s.F, 50); s.Z = Math.max(s.Z, 4); I = Math.min(I, .7); }
    if (c >= 5) { s.halt = { jede: 1, t: tk(2.6), gross: tk(2), bern: 1 }; s.F = 74; s.Z = Math.max(s.Z, 9); I = .8; s.R = 205; }
    s.I = tk(I); return s;
  },
  schamane(a, b, c) {
    const s = { kind: 'kette', dt: a >= 4 || c >= 4 ? 0 : M, bx: 1, see: false, R: 170, D: 1, first: 0, shots: [0], n: st(a, 3, 5, 9, 9, 11, 14), d: 92, kug: null, wolke: null, wut: null, sturm: 0 }; let I = 1.05;
    if (a >= 3) s.wolke = { n: a >= 5 ? 3 : 1, D: st(a - 3, 4, 8, 14), F: st(a - 3, 44, 54, 66), Z: st(a - 3, 5, 8, 12), bx: a >= 5 ? 2 : 1, gap: tk(st(a - 3, 1.2, .85, .6)), dt: 0, folgt: a >= 5 }; if (a >= 4) s.D = a >= 5 ? 4 : 2;
    if (b >= 1) I *= .83; if (b >= 2) { const [jede, n, D, Z, bx] = st(b - 2, [5, 1, 2, 9, 1], [4, 1, 3, 20, 1], [3, 2, 4, 24, 2], [2, 5, 9, 32, 3]); s.kug = { jede, n, D, Z, bx, dt: b >= 4 ? 0 : M, weit: b >= 3 ? 1e9 : 190, v: 430 }; }
    if (b >= 5) I = .75;
    if (c >= 1) s.wut = { je: c >= 4 ? .05 : .0125, max: c >= 4 ? 2 : .5, trotz: c >= 3 }; if (c >= 2) s.D = 3; if (c >= 4) { s.D = 5; I = .85; s.R = 190; } if (c >= 5) { s.D = 8; s.sturm = 25; s.bx = 3; s.R = 215; }
    s.I = tk(I); return s;
  },
  brauer(a, b, c) {
    const s = { kind: 'flasche', dt: H, bx: 1, see: false, R: 165, D: a >= 1 ? 2 : 1, first: 0, shots: [0], F: b >= 1 ? 52 : 38, Z: b >= 1 ? 8 : 4, trank: null, kessel: null, frosch: 0, geld: c >= 1 ? 50 : 0, loest: c >= 2, gold: null, stein: null }; let I = 1.15;
    if (a >= 2) s.trank = st(a - 2, { n: 1, Z: 2, mehr: 0, eil: 0 }, { n: 1, Z: 2, mehr: 1, eil: 0 }, { n: 2, Z: 3, mehr: 1, eil: .15 }, { immer: 1, Z: 4, mehr: 2, eil: .3 }); if (a >= 3) s.D = a >= 5 ? 6 : a >= 4 ? 4 : 3; if (a >= 5) { s.R = 185; I = .9; }
    if (s.trank && !s.trank.immer) Object.assign(s.trank, { t: tk(8), gap: tk(8) });
    if (b >= 2) s.shots = [0, tk(.14)]; if (b >= 3) s.kessel = { gap: tk(b >= 5 ? .35 : .55), Z: b >= 5 ? 9 : 5, D: st(b - 3, 1, 3, 7) }; if (b >= 4) { s.D = 4; I = .85; } if (b >= 5) { s.D = 7; s.bx = 3; s.F = 70; s.Z = 14; I = .6; s.frosch = 10; }
    if (c >= 3) s.gold = { klein: 1, gross: c >= 4 ? 1 : 0 }; if (c >= 4) { s.D = 5; I *= .8; } if (c >= 5) { s.D = 8; s.F += 14; s.Z += 5; s.stein = { gap: tk(12), m: 300, max: 13 }; }
    s.I = tk(I); return s;
  },
  ranke(a, b, c) {
    const s = { kind: 'dorn', dt: S, bx: 1, see: c >= 3, open: c >= 3, R: 160, D: a >= 1 ? 2 : 1, first: 0, shots: [0], n: a >= 2 ? 7 : 3, slow: b >= 1 ? { f: .3, t: tk(1.4) } : null, hecke: null, greif: null, leben: [0, 1, 1, 1, 6, 20][c], geld: c >= 4 ? 200 : 0, duft: c >= 5 ? { eil: .25, mehr: 2 } : c >= 2 ? { eil: .08, mehr: 0 } : null }; let I = .85;
    if (b >= 2) s.R += 40;
    if (a >= 3) s.hecke = { n: a >= 5 ? 3 : 1, D: st(a - 3, 2, 4, 10), bx: a >= 5 ? 3 : 1, L: st(a - 3, 34, 40, 62), gap: tk(.35), stiche: st(a - 3, 110, 320, 1e9), nach: tk(a >= 4 ? 2 : 5) }; if (a >= 4) { s.D = 3; I = .75; } if (a >= 5) { s.D = 5; s.R += 30; s.dt = 0; }
    if (b >= 3) s.greif = { n: st(b - 3, 1, 3, 5), max: st(b - 3, 10, 11, 13), t: tk(st(b - 3, .8, .65, .55)), frei: tk(st(b - 3, .7, .5, .35)) }; if (b >= 4) s.D = Math.max(s.D, 2); if (b >= 5) { s.R += 40; s.D = 4; }
    if (c >= 3) { s.D = Math.max(s.D, 2); s.dt = 0; I = Math.min(I, .7); } if (c >= 5) { s.D = 4; s.R += 30; }
    s.I = tk(I); return s;
  },
  titan(a, b, c) {
    const s = { kind: 'titan', dt: a >= 2 ? 0 : M, bx: 1, see: b >= 2, R: 215 + (b >= 1 ? 30 : 0) + (b >= 2 ? 35 : 0), D: a >= 1 ? 2 : 1, first: 0, shots: [0], w: 20, Z: 6, strahl: 0, rag: 3, faust: null, tor: null, rette: 0, heim: 0 }; let I = .16 * [1, .875, .75][Math.min(2, c)];
    if (a >= 3) { s.shots = [0, tk(.05)]; s.D = 4; s.Z = 8; s.w = 24; } if (a >= 4) { s.shots = [0]; s.strahl = 1; s.D = 8; s.bx = 4; s.Z = 99; s.R += 90; s.w = 26; } if (a >= 5) { s.strahl = 2; s.D = 25; s.bx = 5; s.R += 50; s.w = 46; }
    if (b >= 3) s.faust = { n: b >= 4 ? 4 : 2, D: st(b - 3, 6, 10, 15), bx: st(b - 3, 3, 6, 8), gap: tk(st(b - 3, 1.4, 1.1, .6)), v: 620, w: 26, R: s.R + 60, dt: 0, F: b >= 5 ? 74 : 0 }; if (b >= 4) s.D = Math.max(s.D, 3); if (b >= 5) { s.D = Math.max(s.D, 5); s.dt = 0; }
    if (c >= 3) { s.tor = { vor: 110, d: .55 }; s.D = Math.max(s.D, 3); s.Z = 8; I = .1; } if (c >= 4) { s.rette = c >= 5 ? 60 : 25; s.D = 6; s.bx = 2; s.dt = 0; } if (c >= 5) { s.heim = 1; s.D = 15; s.bx = 3; s.Z = 12; s.w = 30; }
    s.I = tk(I); return s;
  },
};
// Mehr Ziele je Angriff für die Arten dieser Datei (mehrZiel in helfer.js fragt hier nach)
export function waldZiel(s, n) {
  if (s.kind === 'kies') s.hop = { ...s.hop, n: s.hop.n + n }; else if (s.kind === 'kette' || s.kind === 'dorn') s.n += n; else if (s.kind === 'honig') { s.Z += n; s.F = Math.max(s.F, 46); } else if (s.kind === 'flasche') s.Z += n; else if (s.kind === 'titan') s.Z += n; else return false; return true;
}
export const WALD = new Set([...Object.keys(WALD_D), ...Object.keys(WALD_M)]);
