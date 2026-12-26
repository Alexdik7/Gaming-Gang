// Endformen: drei gleiche Affen mit Stufe 5 auf drei verschiedenen Pfaden verschmelzen zu einem. Grad 1–100, Aussehen wechselt auf Grad 21, 41, 61 und 81.
import { tk } from '../config.js';
export const FORMS = {
  himmel: { name: 'Himmelsweber', from: 'stern', cost: 3000, col: '#4d6bff', info: 'Sammelt Sternenstaub und entfesselt ihn. Ein Sternenrochen fliegt mit.',
    // was mit jedem neuen Aussehen dazukommt
    looks: ['Schwebt, sein Sternenrochen fliegt mit.', 'Sternenkranz: Ein Stern mehr je Wurf, der Strahl erntet mehr.', 'Zwei junge Rochen fliegen mit.', 'Flügel aus Sternbildern: Fähigkeiten sind schneller wieder bereit.', 'Fast ganz Sternenlicht: Der Staub reicht länger, der Rochen ist doppelt so groß.'] },
  // Die übrigen sieben haben keinen Vorrat und keine Haltung, sie greifen wie ihre Art an. tat = Zeile im Fenster, Regeln in js/sim/formen.js
  urnuss: { name: 'Ur-Nusskönig', from: 'nuss', cost: 2400, col: '#e8a21c', info: 'Wirft Nüsse so groß wie Hütten. Sie bleiben auf dem Weg liegen und keimen.', tat: 'Seine Nüsse keimen auf dem Weg',
    looks: ['Jede Nuss bleibt liegen, bremst und nimmt Schichten.', 'Zwei Eichhörnchen aus Licht werfen mit.', 'Goldene Krone: Es keimen mehr Nüsse und sie halten länger.', 'Drei Nüsse auf einmal, Fähigkeiten sind schneller wieder bereit.', 'Steht im Weltenbaum: Seine Keime bleiben die ganze Runde liegen.'] },
  kristall: { name: 'Sprungmeister Kristall', from: 'zwille', cost: 2800, col: '#b98cff', info: 'Seine Kristallkiesel springen weiter und weiter und teilen das Licht in Farben.', tat: 'Jeder vierte Sprung zerspringt in Farben',
    looks: ['Zwei Kristallkiesel springen durch die ganze Menge.', 'Drei Kiesel je Schuss.', 'Zweite Gabel: Er schießt viel schneller.', 'Prismen: Das bunte Licht trifft mehr, Fähigkeiten sind schneller wieder bereit.', 'Sechs Gabeln: fünf Kiesel je Schuss.'] },
  schemen: { name: 'Mitternachtsschatten', from: 'schatten', cost: 3200, col: '#5a4bd6', info: 'Greift aus jedem Schatten an, überall auf der Karte.', tat: 'Schlägt überall auf der Karte zu',
    looks: ['Trifft vier Gelees zugleich, egal wo sie sind.', 'Zwei Schattenkopien: zwei Ziele mehr.', 'Mondmaske: Jeder Treffer enttarnt und löst Zuckerguss.', 'Vier Schattenarme: zwei Ziele mehr, Fähigkeiten sind schneller wieder bereit.', 'Zehn Klingen kreisen um ihn und zerschneiden alles in der Nähe.'] },
  admiral: { name: 'Gezeitenadmiral', from: 'kapitaen', cost: 4200, col: '#1fb8c9', wo: 'see', info: 'Fährt auf seiner eigenen Welle, begleitet von einer kleinen Flotte. Bringt jede Runde Münzen.', tat: 'Seine Flotte schießt rundherum',
    looks: ['Breitseite mit Beibooten, dazu 1.600 Münzen je Runde.', 'Zwei Delfine springen in die dichteste Menge.', 'Der Seedrache am Bug beißt den Stärksten in Reichweite.', 'Sechs goldene Kanonen je Seite, Fähigkeiten sind schneller wieder bereit.', 'Das Schiff schwebt: größere Reichweite, der Drache beißt doppelt so oft.'] },
  koloss: { name: 'Werkstattkoloss', from: 'bastler', cost: 3600, col: '#c77a34', info: 'Eine laufende Werkstatt, die ständig Riesengeschütze baut. Alle Affen im Kreis sind schneller.', tat: 'Baut Riesengeschütze, treibt Nachbarn an',
    looks: ['Nagelt um sich und baut laufende Riesengeschütze.', 'Kran und Förderband: baut doppelt so schnell.', 'Riesenhammer: schlägt in die dichteste Menge und hält sie fest.', 'Kleine Bastelroboter: Nachbarn sind 35 % schneller, Fähigkeiten eher wieder bereit.', 'Herz aus Gelee: baut drei Geschütze auf einmal.'] },
  falke: { name: 'Himmelsfalke', from: 'doppel', cost: 4500, col: '#ffb52e', info: 'Halb Flugzeug, halb Vogel. Er landet nie und sieht alles.', tat: 'Kreist und wirft Früchte',
    looks: ['Schießt im Flug gezielt auf alles unter ihm.', 'Wolkenschweif: bremst, worüber er fliegt.', 'Vier Flügel mit leuchtenden Früchten: mehr Bomben.', 'Zwei kleine Falken stürzen mit, Fähigkeiten sind schneller wieder bereit.', 'Sein Schweif aus Sonnenlicht verbrennt alles unter ihm.'] },
  ureis: { name: 'Hüter des ersten Eises', from: 'eis', cost: 2800, col: '#58c4ff', info: 'Friert die Zeit selbst ein. Sein Eis hält auch große Brocken an.', tat: 'Friert alles ein, auch Brocken',
    looks: ['Eiskugeln mit riesigem Frostkreis, sie halten auch Brocken kurz an.', 'Drei bunte Kugeln auf einmal.', 'Flügel aus Eiszapfen: schießt immer wieder Zapfen rundherum.', 'Eispalast: Alles in seinem Kreis ist langsamer, Fähigkeiten sind schneller wieder bereit.', 'Nordlicht: Alle Gelees auf der Karte frieren mit der Zeit.'] },
};
export const formOf = type => Object.keys(FORMS).find(k => FORMS[k].from === type) || '';
export const LOOK = [1, 21, 41, 61, 81];
export const look = g => g >= 81 ? 4 : g >= 61 ? 3 : g >= 41 ? 2 : g >= 21 ? 1 : 0;
// Punkte für den Grad: geplatzte Schichten, Münzen (über den Mindestpreis hinaus) und geopferte Affen. Zusammen höchstens 100.
export const PTS = { pops: { max: 35, per: 150000 }, coins: { max: 45, per: 16000 }, opfer: { max: 20 } };
export const points = (pops, extra, opf) => ({ pops: PTS.pops.max * Math.min(1, pops / PTS.pops.per), coins: PTS.coins.max * Math.min(1, Math.max(0, extra) / PTS.coins.per), opfer: Math.min(PTS.opfer.max, opf) });
export const gradOf = p => Math.min(100, 1 + (p.faden || 0) + Math.floor(p.pops + p.coins + p.opfer + 1e-6));   // faden = Langer Faden aus der Akademie
// Ein geopferter Affe zählt nach seinen Ausbauten, seine Schichten und Münzen kommen noch dazu
export const opferWert = tiers => .5 + tiers.reduce((a, b) => a + b, 0) * .5;
// Haltungen: „Von selbst“ erntet bis der Vorrat voll ist und entfesselt dann, „Entfesseln“ wartet nur auf einen kleinen Vorrat
export const HALT = [['auto', 'Von selbst', 100], ['ernten', 'Ernten', 1e9], ['los', 'Entfesseln', 24]];

// Größe je Grad: Schaden wächst bis Grad 100 auf das 2,6-Fache
const kraft = g => { const d = 1 + (g - 1) / 99 * 1.6; return v => Math.max(1, Math.round(v * d)); };
export const FORM = {
  // boom = Einschlag der Nuss, keim = liegende Nuss, baum = Baum beim Waldwuchs, eich = Eichhörnchen
  urnuss(g) {
    const s = look(g), n = kraft(g);
    return { kind: 'urnuss', see: true, dt: 0, bx: 4, R: 300 + s * 18 + Math.round(g * .5), I: tk(.55), grad: g, look: s, n: s >= 3 ? 3 : 2,
      boom: { dt: 0, see: true, bx: 4, pre: n(s >= 3 ? 26 : 30), F: 74 + s * 5, D: n(s >= 3 ? 20 : 24), Z: 22 + s * 4, art: 'urnuss' },
      keim: { max: [10, 12, 18, 20, 26][s], t: s >= 4 ? 1e9 : tk(s >= 2 ? 20 : 13), F: 44, D: n(5), Z: 10, slow: { f: .3, t: tk(.7) }, I: tk(.5) },
      eich: s >= 1 ? { n: 2, st: { dt: 0, see: true, bx: 3, D: n(16), first: 0, crit: null, sec: { F: 46, D: n(6), n: 3 } } } : null,
      baum: { see: true, dt: 0, bx: 4, R: 190, I: tk(.42), D: n(12), first: 0, crit: null, sec: { F: 50, D: n(6), n: 3 } }, wald: tk(10), roll: { D: n(150), bx: 10, v: 430 } };
  },
  kristall(g) {
    const s = look(g), n = kraft(g), D = n([10, 10, 10, 11, 12][s]);
    return { kind: 'kies', dt: 0, see: true, bx: 5, gr: 0, R: 290 + s * 18 + Math.round(g * .5), D, first: 0, grad: g, look: s, I: tk(s >= 2 ? .46 : .6), shots: Array.from({ length: [2, 3, 3, 3, 5][s] }, (_, i) => tk(i * .05)), stoss: 0, halt: 0, split: null,
      hop: { n: 9 + (s >> 1), d: 190, teilt: true }, licht: { every: 4, F: 74 + s * 6, Z: s >= 3 ? 18 : 12, D: n(10) },
      prisma: { t: tk(5), D: n(38), w: 16, Z: 14 }, bilder: { n: 3, t: tk(12) } };
  },
  schemen(g) {
    const s = look(g), n = kraft(g);
    return { kind: 'schemen', frei: 1, see: true, dt: 0, bx: 5, R: 1200, I: tk(.42), grad: g, look: s, n: [4, 6, 6, 8, 8][s], D: n([38, 38, 38, 32, 28][s]), sec: { F: 58, D: n([18, 18, 18, 14, 12][s]), n: [7, 10, 14, 15, 15][s] }, open: s >= 2, slow: { f: .3, t: tk(1.2) },
      kling: s >= 4 ? { R: 130, D: n(3), I: tk(.5) } : null, tausend: { D: n(260), bx: 6 }, finster: tk(4) };
  },
  admiral(g) {
    const s = look(g), n = kraft(g);
    return { kind: 'boot', dt: 0, see: true, bx: 2, R: 320 + s * 14 + (s >= 4 ? 50 : 0) + Math.round(g * .5), I: tk(.6), grad: g, look: s, D: n(9), n: 26 + s * 2, shots: [0], neben: { n: 6 + s, D: n(18) }, traube: { n: 8, D: n(6), dt: 0, dot: { D: n(3), n: 2, gap: tk(.6) } },
      kan: { every: s >= 3 ? 1 : 2, n: s >= 3 ? 6 : 6, D: n(21), F: 78, Z: 20 + s * 4, bx: 6, dt: 0, pre: 0, see: true, bord: 5 }, geld: 1600, rabatt: .1, doppelt: true,
      delfin: s >= 1 ? { I: tk(1.8), n: 2, st: { dt: 0, see: true, bx: 3, pre: 0, F: 74, D: n(26), Z: 24, art: 'delfin' } } : null, biss: s >= 2 ? { I: tk(s >= 4 ? 1.1 : 2.2), D: n(110), bx: 5 } : null,
      breit: { n: 60, gap: tk(.1), st: { dt: 0, see: true, bx: 6, pre: 0, F: 74, D: n(26), Z: 20 } }, drache: { D: n(3600), t: tk(1.2) } };
  },
  koloss(g) {
    const s = look(g), n = kraft(g), riese = f => ({ kind: 'nut', dt: 0, see: true, bx: 4, D: n(14) * f, first: 0, sec: { F: 58, D: n(8) * f, n: 4 }, crit: null, I: tk(.45), R: 210, shots: [0] });
    return { kind: 'koloss', see: true, dt: 0, bx: 3, R: 235 + s * 12 + Math.round(g * .4), I: tk(.5), grad: g, look: s, n: 6 + s, nagel: { dt: 0, see: true, bx: 3, D: n(20), first: 0, crit: null, sec: { F: 50, D: n(12), n: 3 + s }, halt: tk(.3) },
      hammer: s >= 2 ? { every: 3, dt: 0, see: true, bx: 6, pre: 0, F: 104 + s * 6, D: n(56), Z: 34, stop: tk(.6), art: 'hammer' } : null,
      bau: { I: tk(s >= 1 ? 2.6 : 5.2), T: tk(20), n: s >= 4 ? 3 : 2, G: { riese: riese(1) }, L: ['riese'] }, dampf: s >= 3 ? .35 : .25, geld: 300, gross: { n: 8, t: tk(24), st: riese(2) }, strom: tk(8) };
  },
  falke(g) {
    const s = look(g), n = kraft(g);
    return { kind: 'plane', aim: 'bahn', dt: 0, see: true, bx: 4, R: 230 + s * 8, w: 18, n: 14 + s * 2, D: n(11), first: 0, sec: { F: 46, D: n(5), n: 2 + s }, shots: [0], crit: null, ziel: true, wing: 0, grad: g, look: s, I: tk(.24), flug: { v: 255 + s * 8, rx: 190, ry: 135, jagd: 0, oben: 50 },
      bomb: { every: tk(1.7), n: s >= 2 ? 4 : 2, D: n(36), F: 96, Z: 32 + s * 4, bx: 5, mel: 2, dt: 0, pre: 0, see: true, ziel: true, near: 90 },
      schweif: s >= 1 ? { R: 85, f: .3, t: tk(1) } : null, jung: s >= 3 ? { I: tk(1.3), n: 2, st: { dt: 0, see: true, bx: 4, pre: 0, F: 62, D: n(26), Z: 14, art: 'falke' } } : null, spur: s >= 4 ? { F: 85, D: n(8), Z: 24, bx: 2 } : null,
      sturz: { D: n(1500), F: 130, D2: n(130), Z: 60 }, linie: { t: tk(14), w: 34, D: n(9) } };
  },
  ureis(g) {
    const s = look(g), n = kraft(g), F = 92 + s * 6;
    return { kind: 'ice', dt: 0, see: true, bx: 4, R: 290 + s * 16 + Math.round(g * .5), I: tk(.7), grad: g, look: s, D: n([88, 32, 32, 25, 18][s]), F, Z: 36 + s * 2, spread: 1, shots: s >= 1 ? [0, tk(.08), tk(.16)] : [0], stop: tk(.8), gross: tk(.5), mark: { n: 3, add: n(3), t: tk(3), sp: { F: 60, D: n(4), Z: 8 } }, zone: { F, f: .45, t: tk(2.4) },
      zapf: s >= 2 ? { kind: 'ray', dt: 0, see: true, bx: 4, R: 320, D: n(30), Z: 12, stop: tk(.4), gross: 0, mark: null, ray: { ang: Array.from({ length: 12 }, (_, k) => k * 30), w: 24 }, I: tk(1.8) } : null, kalt: s >= 3 ? .3 : 0, nord: s >= 4 ? { D: n(1), I: tk(2) } : null,
      starr: { t: tk(5), D: n(40) }, polar: { t: tk(10), D: n(11), I: tk(.4) } };
  },
  himmel(g) {
    const s = look(g), d = 1 + (g - 1) / 99 * 1.6, n = v => Math.max(1, Math.round(v * d)), wurf = f => ({ kind: 'nut', dt: 0, see: true, bx: 4, D: n(13) * f, first: 0, crit: null, sec: { F: 72, D: n(6) * f, n: 6 + s } });
    const nova = f => ({ dt: 0, see: true, bx: 3, pre: 0, F: 96 + s * 8, D: n(12) * f, Z: 26 + s * 4, art: 'nova' }), rochen = (f, k) => ({ dt: 0, see: true, bx: 4, pre: 0, F: k ? 54 : s >= 4 ? 128 : 88, D: n(k ? 4 : 12) * f, Z: k ? 10 : 22 + s * 3, art: 'rochen' });
    return { kind: 'sky', see: true, dt: 0, bx: 1, R: 340 + s * 20 + g, I: tk(.1), grad: g, look: s,
      beam: { D: 2 + (s >= 1) + (s >= 3), Z: 10 + s * 2, w: 22 + s * 2, min: .5, gain: s >= 1 ? .24 : .2, cap: 2 + s * .2 },
      wurf: [wurf(1), wurf(2)], stars: 7 + s, wI: tk(.36 - g * .0008), cost: s >= 4 ? 1.5 : 2.4, nova: [nova(1), nova(2)], every: 3,
      roch: [[rochen(1, 0), rochen(2, 0)], [rochen(1, 1), rochen(2, 1)]], young: s >= 2 ? 2 : 0, rI: tk(1.5 - g * .003),
      sturz: { D: n(14), F: 96 + s * 6, Z: 26 }, sterne: 10 + s * 2 };
  },
};
