// Affen: Preise, Texte und Wirkung aller 90 Ausbauten. Zahlen aus docs/MASTERPROMPT-1.md, Änderungen in docs/BALANCE.md.
import { tk } from '../config.js';
import { S, E, I as ICE, H, M } from './gels.js';
import { HERO } from './heroes.js';
import { FORM } from './endformen.js';
const U = (n, c, d) => ({ n, c, d });

export const TOWERS = {
  nuss: {
    name: 'Nusswerfer', cost: 280, role: 'Allrounder', info: 'Wirft Nüsse auf ein Ziel. Günstig und zuverlässig.', col: '#7ccf2b',
    paths: [
      { name: 'Rollen', ups: [U('Blattkappe', 140, 'Trifft ein zweites Gelee neben dem Ziel.'), U('Goldkern', 220, 'Das Ziel verliert 2 Schichten auf einmal.'), U('Kurvenroller', 620, 'Die Nuss rollt den Weg zurück und trifft bis zu 4 Gelees.'), U('Dornenwalze', 1250, 'Rollt weiter, trifft 6 Gelees und nimmt je 3 Schichten.'), U('Meister der Stachelnuss', 2980, 'Eine Riesennuss walzt bis zu 22 Gelees platt, auch Dosen, je 4 Schichten.')] },
      { name: 'Wurftempo', ups: [U('Lockere Schulter', 130, 'Wirft 14 % schneller.'), U('Flinke Finger', 200, 'Wirft 33 % schneller als am Anfang.'), U('Doppelgriff', 560, 'Wirft zwei Nüsse kurz nacheinander.'), U('Astfeder', 1120, 'Drei Nüsse kurz nacheinander, je 2 Schichten. Neue Fähigkeit: Nussregen auf der ganzen Karte.'), U('Kronenhagel', 3080, 'Ständig Salven aus acht Nüssen, je 3 Schichten und ein Nachbar mit. Der Nussregen wird viel dichter.')] },
      { name: 'Volltreffer', ups: [U('Höhenblick', 120, 'Sieht deutlich weiter und erkennt getarnte Gelees.'), U('Sicherer Griff', 230, 'Jeder vierte Wurf nimmt 2 Schichten extra.'), U('Kerntreffer', 640, 'Jeder Wurf nimmt 3 Schichten, jeder dritte sogar 6. Knackt Dosen, doppelt gegen Brocken.'), U('Wipfelspäher', 1190, 'Jeder zweite Wurf nimmt alle Schichten und trifft drei Nachbarn.'), U('Goldener Winkel', 3050, 'Riesige Reichweite. Der Wurf springt auf acht weitere Gelees über.')] },
    ],
  },
  trommel: {
    name: 'Trommler', cost: 380, role: 'Rundum-Welle', info: 'Seine Schallwelle trifft alles im Kreis um ihn herum.', col: '#ff8a1e',
    paths: [
      { name: 'Feuer', ups: [U('Warmer Rand', 150, 'Die Welle trifft bis zu 10 Gelees.'), U('Glutschlag', 240, 'Jeder dritte Schlag löst danach eine Hitzewelle aus.'), U('Feuerfell', 610, 'Heiße Schläge nehmen 2 Schichten und treffen auch Prisma.'), U('Kohlenreigen', 1250, 'Jeder Schlag löst zwei Hitzewellen aus, je 14 Ziele.'), U('Tanz der Feuerkreise', 3100, 'Zwei große Feuerfelder brennen um ihn und sein Ziel.')] },
      { name: 'Klang', ups: [U('Hohler Stamm', 135, 'Größere Reichweite.'), U('Tiefer Ton', 225, 'Getroffene Gelees werden kurz langsamer.'), U('Schallbogen', 625, 'Große Reichweite, 12 Ziele und stärkeres Bremsen.'), U('Gegenwelle', 1180, 'Schläge nehmen 2 Schichten, jeder dritte schiebt zurück. Neue Fähigkeit: Klangsturm mit zwei Sturmwellen.'), U('Klangsturm', 2950, 'Trommelt schneller und weiter. Der Klangsturm hat jetzt vier starke Wellen.')] },
      { name: 'Wirbel', ups: [U('Federholz', 125, 'Trommelt 14 % schneller.'), U('Wechselschlag', 210, 'Trommelt 35 % schneller als am Anfang.'), U('Doppeltakt', 570, 'Zwei schnelle Schläge, je 9 Ziele.'), U('Dreiertanz', 1150, 'Drei schnelle Schläge, je 12 Ziele.'), U('Wirbelkrone', 3020, 'Ein Wirbel aus acht Schlägen, je 16 Ziele.')] },
    ],
  },
  boeller: {
    name: 'Böllerwerfer', cost: 520, role: 'Fläche', info: 'Knallfrüchte treffen ganze Gruppen und nehmen 2 Schichten.', col: '#ff4438',
    paths: [
      { name: 'Riesenknall', ups: [U('Saftkammer', 160, 'Die Explosion wird größer.'), U('Splitterschale', 240, 'Trifft bis zu 10 Gelees.'), U('Platzpatrone', 660, 'Nimmt 3 Schichten.'), U('Donnermelone', 1200, 'Riesige Explosion, 16 Ziele, je 4 Schichten.'), U('Sonnenknall', 3200, 'Gewaltiger Ring, 30 Ziele, je 5 Schichten.')] },
      { name: 'Raketen', ups: [U('Fluggleiter', 145, 'Wirft weiter.'), U('Kernzünder', 245, 'Das Ziel verliert zusätzlich eine Schicht.'), U('Fruchtrakete', 630, 'Rakete mit großer Reichweite. Trifft auch Lakritz, dreifach gegen große Brocken.'), U('Doppelstart', 1280, 'Zwei Raketen auf verschiedene Ziele. Neue Fähigkeit: Raketensalve auf die stärksten Gelees.'), U('Gipfeljäger', 3150, 'Vier schwere Raketen, sechsfach gegen Brocken. Die Raketensalve wird doppelt so groß.')] },
      { name: 'Streuung', ups: [U('Flinker Docht', 140, 'Wirft 19 % schneller.'), U('Griffschlaufe', 230, 'Wirft 43 % schneller als am Anfang.'), U('Zwillingsplatzer', 600, 'Zwei kleine Explosionen davor und dahinter.'), U('Streukorb', 1240, 'Vier Nebenexplosionen entlang des Wegs.'), U('Knallfruchtregen', 3050, 'Sieben Explosionen auf einen Schlag.')] },
    ],
  },
  eis: {
    name: 'Eisverkäufer', cost: 420, role: 'Einfrieren', info: 'Eiskugeln halten Gelees kurz an und bremsen den Ansturm.', col: '#39cfd6',
    paths: [
      { name: 'Brüchig', ups: [U('Tiefkühlkern', 145, 'Gelees bleiben länger stehen.'), U('Haarriss', 235, 'Getroffene Gelees nehmen vom nächsten Affen mehr Schaden.'), U('Knuspereis', 590, 'Größere Kugel, zwei Risse je Gelee.'), U('Splitterherz', 1190, 'Risse platzen und treffen drei Nachbarn.'), U('Glasurbruch', 2920, 'Drei starke Risse je Gelee, die ganze Gruppen zersplittern.')] },
      { name: 'Schneesturm', ups: [U('Breiter Löffel', 130, 'Die Kugel trifft eine größere Fläche.'), U('Familienportion', 210, 'Trifft 4 Gelees mehr.'), U('Schneeschauer', 580, 'Hinterlässt Schnee, der alles bremst.'), U('Kaltfront', 1220, 'Große Schneefläche mit starkem Bremsen. Neue Fähigkeit: Inselwinter auf der ganzen Karte.'), U('Inselwinter', 3100, 'Mehr Schnee, der stärker bremst. Der Inselwinter dauert doppelt so lang.')] },
      { name: 'Eiszapfen', ups: [U('Schnellkurbel', 125, 'Schießt 18 % schneller.'), U('Langer Lauf', 215, 'Größere Reichweite.'), U('Zapfenspitze', 620, 'Ein Eiszapfen durchbohrt bis zu 6 Gelees, je 3 Schichten.'), U('Gabelspitze', 1260, 'Drei Zapfen auf einmal.'), U('Polarstern', 2990, 'Zwölf Zapfen in alle Richtungen, je 3 Schichten.')] },
    ],
  },
  stern: {
    name: 'Sternenmagier', cost: 460, role: 'Zauberschüsse', info: 'Sein Stern sucht ein Ziel und sprüht Funken auf die Nachbarn.', col: '#4a63e8',
    paths: [
      { name: 'Sternengeschosse', ups: [U('Sternsplitter', 150, 'Die Funken treffen vier Nachbarn statt zwei.'), U('Leuchtkern', 250, 'Der Stern nimmt 3 Schichten, die Funken 2.'), U('Dreigestirn', 680, 'Drei Sterne auf verschiedene Ziele.'), U('Sternschnuppen', 1340, 'Sterne springen auf drei weitere Gelees und durchdringen Prisma.'), U('Sternbild', 3300, 'Sieben Sterne auf einmal, je 6 Schichten, doppelt gegen Brocken.')] },
      { name: 'Kometenfeuer', ups: [U('Funkenschweif', 145, 'Jeder vierte Schuss ist ein Komet, der heiß explodiert.'), U('Glutspur', 240, 'Kometen lassen eine brennende Stelle zurück.'), U('Feuerkomet', 640, 'Jeder zweite Schuss ist ein großer Komet mit 3 Schichten.'), U('Flammenbahn', 1290, 'Nur noch Kometen, die lange brennen. Neue Fähigkeit: Kometenschauer.'), U('Kometenkönig', 3250, 'Zwei riesige Kometen auf einmal, je 5 Schichten. Der Kometenschauer wird doppelt so dicht.')] },
      { name: 'Mondschatten', ups: [U('Mondlicht', 135, 'Sieht getarnte Gelees und etwas weiter.'), U('Silberblick', 230, 'Zaubert schneller. Getroffene Gelees sind für alle enttarnt.'), U('Mondgeister', 700, 'Aus geplatzten Gelees in seinem Kreis werden Mondgeister, die den Weg zurücklaufen.'), U('Geisterzug', 1380, 'Mehr und stärkere Mondgeister.'), U('Fürst der Nacht', 3350, 'Riesige Mondgeister, je 6 Schichten und fünffach gegen Brocken.')] },
    ],
  },
  schatten: {
    name: 'Schattenaffe', cost: 400, role: 'Sieht Getarnte', info: 'Wirft schnelle Wurfsterne und entdeckt jedes getarnte Gelee.', col: '#5b4b9a',
    paths: [
      { name: 'Wurfsterne', ups: [U('Flinke Hand', 135, 'Wirft 16 % schneller.'), U('Scharfer Schliff', 220, 'Jeder Stern trifft vier Gelees.'), U('Doppelwurf', 600, 'Zwei Sterne auf einmal, je 2 Schichten.'), U('Klingentanz', 1240, 'Fünf Sterne auf einmal.'), U('Tausend Klingen', 3150, 'Acht Sterne im Dauerwurf, je 3 Schichten.')] },
      { name: 'Sabotage', ups: [U('Klebrige Sterne', 140, 'Getroffene Gelees werden kurz langsamer.'), U('Dosenöffner', 230, 'Sterne durchschlagen Blech und jede andere Hülle.'), U('Rauchkugel', 620, 'Jeder fünfte Wurf ist eine Rauchkugel. Sie schiebt zurück und enttarnt.'), U('Saboteur', 1230, 'Nimmt 2 Schichten und bremst stark. Neue Fähigkeit: Sabotage.'), U('Phantom', 3100, 'Wirft doppelt so schnell, je 3 Schichten. Sabotage löst jeden Zuckerguss und trifft Brocken schwer.')] },
      { name: 'Haftladungen', ups: [U('Langer Arm', 125, 'Wirft weiter.'), U('Knallpulver', 240, 'Sterne explodieren leicht und treffen auch Dosen.'), U('Haftladung', 660, 'Jeder vierte Wurf klebt eine Ladung an das stärkste Gelee. Dreifach gegen Brocken.'), U('Kettenladung', 1300, 'Jeder zweite Wurf ist eine große Ladung, vierfach gegen Brocken.'), U('Mondsprengung', 3250, 'Jeder Wurf eine Riesenladung mit 40 Schichten, sechsfach gegen Brocken.')] },
    ],
  },
};
export const TOWER_IDS = Object.keys(TOWERS);
// Fähigkeiten: frei ab Stufe 4 im mittleren Pfad, Stufe 5 verstärkt. cd = Wartezeit in Kampfsekunden, nach dem Kauf läuft davon ein Drittel.
export const ABIL = {
  regen: { name: 'Nussregen', type: 'nuss', path: 1, cd: 26, info: 'Nüsse prasseln auf die Gelees, egal wo sie sind.', lv: { 4: { n: 30, gap: .1, D: 2, sec: { F: 46, D: 1, n: 1 } }, 5: { n: 54, gap: .07, D: 3, sec: { F: 50, D: 2, n: 1 } } } },
  klang: { name: 'Klangsturm', type: 'trommel', path: 1, cd: 24, info: 'Sturmwellen drängen alles im Kreis zurück.', lv: { 4: { n: 2, D: 2, Z: 24, push: 30 }, 5: { n: 4, D: 3, Z: 32, push: 40 } } },
  salve: { name: 'Raketensalve', type: 'boeller', path: 1, cd: 28, info: 'Raketen jagen die stärksten Gelees der Karte.', lv: { 4: { n: 6, gap: .14, pre: 4, D: 2, F: 52, Z: 7 }, 5: { n: 12, gap: .12, pre: 6, D: 3, F: 66, Z: 9 } } },
  winter: { name: 'Inselwinter', type: 'eis', path: 1, cd: 30, info: 'Schneesturm auf der ganzen Karte.', lv: { 4: { n: 2, f: .35 }, 5: { n: 4, f: .45 } } },
  schauer: { name: 'Kometenschauer', type: 'stern', path: 1, cd: 30, info: 'Kometen stürzen auf die dichtesten Stellen der Karte.', lv: { 4: { n: 7, gap: .16, pre: 0, D: 3, F: 66, Z: 12 }, 5: { n: 14, gap: .11, pre: 0, D: 4, F: 80, Z: 16 } } },
  sabo: { name: 'Sabotage', type: 'schatten', path: 1, cd: 34, info: 'Alle Gelees laufen nur noch halb so schnell, auch die großen Brocken.', lv: { 4: { t: 6, f: .5 }, 5: { t: 10, f: .55, big: .2 } } },
  feuer: { name: 'Schnellfeuer', type: 'kiko', lvl: 3, cd: 32, info: 'Kiko schießt eine Zeit lang viermal so schnell.' },
  riese: { name: 'Riesenkirsche', type: 'kiko', lvl: 10, slot: 'cd2', cd: 48, info: 'Eine riesige Kirsche rollt den ganzen Weg entlang.' },
  sturz: { name: 'Sternensturz', type: 'himmel', lvl: 1, cd: 36, min: 20, info: 'Verbraucht den ganzen Sternenstaub auf einmal. Je voller der Vorrat, desto mehr Sterne fallen.' },
  gewand: { name: 'Sternengewand', type: 'himmel', lvl: 1, slot: 'cd2', cd: 55, info: 'Verwandelt ihn kurz in reines Licht. Alles trifft doppelt und er braucht keinen Staub.' },
};
const OWN = Object.fromEntries(Object.entries(ABIL).filter(([, A]) => !A.lvl).map(([k, A]) => [A.type, k]));
// Alle Fähigkeiten eines Affen (Held und Endform: bis zu zwei). Wartezeit steht in t[slot].
export const abilsOf = t => { if (t.hero || t.end) return HAB.filter(k => ABIL[k].type === t.type && (t.end || t.lvl >= ABIL[k].lvl)); const k = abilOf(t); return k ? [k] : []; };
export const slotOf = id => ABIL[id].slot || 'cd';
const HAB = Object.keys(ABIL).filter(k => ABIL[k].lvl);
export const abilOf = t => { const k = OWN[t.type]; return k && t.tiers[ABIL[k].path] >= 4 ? k : ''; };
export const totalCost = (type, tiers) => TOWERS[type].cost + tiers.reduce((s, n, p) => s + TOWERS[type].paths[p].ups.slice(0, n).reduce((a, u) => a + u.c, 0), 0);

// Darf Pfad p um eine Stufe steigen? Liefert '' oder den Grund.
export function blockReason(tiers, p) {
  const o = tiers.filter((n, i) => i !== p);
  if (tiers[p] >= 5) return 'Voll ausgebaut';
  if (tiers[p] === 0 && o[0] > 0 && o[1] > 0) return 'Zwei Pfade belegt';
  if (tiers[p] >= 2 && Math.max(...o) > 2) return 'Nebenpfad endet bei 2';
  return '';
}

const pick = (n, t) => { let r; for (const k in t) if (n >= +k) r = t[k]; return r; };
// Werte aus Hauptpfad und Nebenpfaden. Zeiten in Simulationsschritten.
const BUILD = {
  nuss(a, b, c) {
    const s = { kind: 'nut', dt: a >= 5 || c >= 3 ? 0 : S, see: c >= 1, bx: [1, 1, 1, 2, 3, 4][c], R: 160, D: 1, first: a >= 2 ? 1 : 0, sec: a >= 1 ? { F: 44, D: 1, n: 1 } : null, shots: [0], crit: c >= 2 ? { every: 4, add: 2 } : null }; let I = 0.5;
    if (c >= 1) s.R += 35;
    if (a >= 3) { const [len, Z, D, i] = pick(a, { 3: [140, 4, 2, .82], 4: [240, 6, 3, .86], 5: [470, 22, 4, .98] }); Object.assign(s, { kind: 'roll', len, Z, D, first: 0, sec: null, big: a }); I = i; }
    if (b >= 3) { const [n, gap, D, i] = pick(b, { 3: [2, .10, 1, .44], 4: [3, .08, 2, .46], 5: [8, .06, 3, .76] }); s.shots = Array.from({ length: n }, (_, k) => tk(k * gap)); s.D = D; I = i; if (b >= 5) s.sec = { F: 50, D: 2, n: 1 + (a >= 1 ? 1 : 0) }; } else I *= [1, .88, .75][b];
    if (c >= 3) { s.D = 3; s.crit = { every: 3, add: 3 }; }
    if (c >= 4) { s.R = 265; s.crit = { every: 2, add: 4, near: { F: 58, D: 3, n: 3 } }; }
    if (c >= 5) { s.R = 360; s.D = 6; s.crit = null; s.chain = { n: 8, d: 100, D: 5 }; I = .7 * [1, .88, .75][b]; }
    s.I = tk(I); return s;
  },
  trommel(a, b, c) {
    const s = { kind: 'drum', dt: a >= 3 ? H : M, bx: 1, R: 125, D: 1, Z: a >= 1 ? 10 : 7, shots: [0], dmg: 'magie', glut: a >= 2 ? { every: 3, D: 1, Z: 10, at: [tk(.3)] } : null, slow: b >= 2 ? { f: .18, t: tk(.7) } : null }; let I = 1.3; const cf = [1, .88, .74][c];
    if (b >= 1) s.R += 20;
    if (a >= 3) { s.D = 2; s.dmg = 'hitze'; }
    if (a >= 4) { s.Z = 14; s.glut = { every: 1, D: 1, Z: 14, at: [tk(.3), tk(.6)] }; }
    if (a >= 5) { s.kind = 'fire'; s.field = { r: 110 + (b >= 1 ? 20 : 0), D: 2, Z: 16, n: 4, gap: tk(.5 * cf) }; I = 2; s.glut = null; }
    if (b >= 3) { s.R = 165; s.Z = 12 + (a >= 1 ? 3 : 0); s.slow = { f: .3, t: tk(1) }; }
    if (b >= 4) { s.push = { every: 3, d: 38 }; s.D = 2; }
    if (b >= 5) { s.R = 190; I = 1.1; s.Z = 24 + (a >= 1 ? 3 : 0); }
    if (c >= 3) { const [n, gap, Z, i] = pick(c, { 3: [2, .22, 9, 1.1], 4: [3, .18, 12, 1.08], 5: [8, .16, 16, 1.72] }); s.shots = Array.from({ length: n }, (_, k) => tk(k * gap)); s.Z = Z + (a >= 1 ? 3 : 0); I = i; } else I *= cf;
    s.I = tk(I); return s;
  },
  boeller(a, b, c) {
    const s = { kind: 'bomb', dt: b >= 3 ? S | E : E, bx: [1, 1, 1, 3, 4, 6][b], R: 180, D: 2, Z: 6, F: 56, pre: b >= 2 ? 1 : 0, shots: [0], size: a }; let I = 1.6; const cf = [1, .84, .7][c], f1 = a >= 1 ? 19 : 0, z2 = a >= 2 ? 4 : 0;
    s.F += f1; s.Z += z2; if (b >= 1) s.R += 30;
    if (a >= 3) s.D = 3;
    if (a >= 4) Object.assign(s, { F: 96, Z: 16, D: 4 });
    if (a >= 5) { Object.assign(s, { F: 125, Z: 30, D: 5 }); I = 1.76; }
    if (b >= 3) Object.assign(s, { rocket: b, R: 260, pre: 3, F: 48 + f1, D: 2, Z: 6 + z2 });
    if (b >= 4) s.shots = [0, tk(.16)];
    if (b >= 5) { Object.assign(s, { R: 340, pre: 5, D: 3, F: 66 + f1, Z: 8 + z2, shots: [0, 1, 2, 3].map(k => tk(k * .16)) }); I = 2; }
    if (c >= 3) { const [off, F, D, Z, i] = pick(c, { 3: [[-42, 42], 34, 1, 4, 1.12], 4: [[-84, -42, 42, 84], 40, 2, 5, 1.12], 5: [[-135, -90, -45, 45, 90, 135], 46, 3, 8, 1.4] });
      s.side = { off, F: F + (a >= 1 ? 10 : 0), D, Z: Z + (a >= 2 ? 2 : 0) }; I = i; if (c >= 5) Object.assign(s, { F: 46 + f1, D: 3, Z: 8 + z2 }); } else I *= cf;
    s.I = tk(I); return s;
  },
  eis(a, b, c) {
    const s = { kind: 'ice', dt: c >= 3 ? ICE | S : ICE, bx: 1, R: 145, D: 1, Z: 4, F: 38, stop: tk(.4), mark: a >= 2 ? { n: 1, add: 1, t: tk(1.6), sp: null } : null, shots: [0] }; let I = 1.2; const cf = [1, .85][Math.min(1, c)];
    if (a >= 1) s.stop = tk(.6); if (c >= 2) s.R += 35;
    if (a >= 3) { s.F = 52; s.Z = 7; s.mark = { n: 2, add: 1, t: tk(2), sp: null }; }
    if (a >= 4) s.mark = { n: 2, add: 1, t: tk(2), sp: { F: 44, D: 1, Z: 3 } };
    if (a >= 5) { s.F = 86; s.Z = 18; s.mark = { n: 3, add: 2, t: tk(3), sp: { F: 60, D: 2, Z: 6 } }; I = 1.5; }
    if (b >= 1) s.F += 18; if (b >= 2) s.Z += 4;
    if (b >= 3) s.zone = { F: 65, f: .25, t: tk(1.4) };
    if (b >= 4) { s.F = 82; s.Z = 14; s.zone = { F: 82, f: .35, t: tk(2) }; }
    if (b >= 5) { s.F = 98; s.Z = 20; s.zone = { F: 98, f: .42, t: tk(2.6) }; }
    if (c >= 3) { const [ang, D, Z, i] = pick(c, { 3: [[0], 3, 6, .86], 4: [[-12, 0, 12], 3, 7, .82], 5: [Array.from({ length: 12 }, (_, k) => k * 30), 3, 9, 1.1] });
      s.kind = 'ray'; s.ray = { ang, w: 18 + (b >= 1 ? 6 : 0) }; s.D = D; s.Z = Z + (b >= 2 ? 4 : 0); s.stop = tk(.2 + (a >= 1 ? .2 : 0)); I = i; } else I *= cf;
    s.I = tk(I); return s;
  },
  stern(a, b, c) {
    const s = { kind: 'nut', dt: M, bx: 1, see: c >= 1, R: 165 + (c >= 1 ? 20 : 0), D: a >= 2 ? 3 : 2, first: 0, sec: { F: 60, D: a >= 2 ? 2 : 1, n: a >= 1 ? 4 : 2 }, shots: [0], crit: null, open: c >= 2, spread: 1 }; let I = 1.05;
    if (a >= 3) s.shots = [0, tk(.1), tk(.2)];
    if (a >= 4) { s.D = 4; s.dt = 0; s.chain = { n: 3, d: 110, D: 3 }; }
    if (a >= 5) { s.D = 6; s.bx = 2; s.R = 215 + (c >= 1 ? 20 : 0); s.shots = Array.from({ length: 7 }, (_, k) => tk(k * .07)); s.sec = { F: 70, D: 3, n: 5 }; s.chain = { n: 3, d: 110, D: 4 }; }
    if (b >= 1) s.komet = { every: 4, F: 48, D: 2, Z: 7, burn: b >= 2 ? { F: 42, D: 1, n: 3, gap: tk(.5), Z: 8 } : null };
    if (b >= 3) s.komet = { every: 2, F: 60, D: 3, Z: 10, burn: { F: 52, D: 1, n: 4, gap: tk(.5), Z: 10 } };
    if (b >= 4) { s.komet = { every: 1, F: 66, D: 3, Z: 14, burn: { F: 58, D: 2, n: 4, gap: tk(.5), Z: 12 } }; I = 1.1; }
    if (b >= 5) { s.R = 210; s.komet = { every: 1, F: 86, D: 5, Z: 20, burn: { F: 76, D: 3, n: 5, gap: tk(.45), Z: 16 } }; s.shots = [0, tk(.22)]; I = 1.15; }
    if (s.komet) Object.assign(s.komet, { dt: H, bx: 1, pre: 0, size: b });
    if (c >= 2) I *= .85;
    if (c >= 3) s.ghost = pick(c, { 3: { per: 20, D: 2, Z: 9, bx: 2 }, 4: { per: 16, D: 3, Z: 16, bx: 3 }, 5: { per: 15, D: 6, Z: 34, bx: 5, big: 1 } });
    if (c >= 5) { s.D = 5; s.R = 225; }
    s.I = tk(I); return s;
  },
  schatten(a, b, c) {
    const s = { kind: 'nut', dt: b >= 2 ? 0 : S, bx: 1, see: true, R: 155 + (c >= 1 ? 35 : 0), D: 1, first: 0, sec: { F: 52, D: 1, n: a >= 2 ? 3 : 1 }, shots: [0], crit: null, slow: b >= 1 ? { f: .2, t: tk(1) } : null, spread: 1 }; let I = .56;
    if (a >= 1) I *= .86;
    if (a >= 3) { const [n, gap, D, i] = pick(a, { 3: [2, .08, 2, .5], 4: [5, .06, 2, .62], 5: [8, .05, 3, .6] }); s.shots = Array.from({ length: n }, (_, k) => tk(k * gap)); s.D = s.sec.D = D; I = i; if (a >= 5) s.sec.n = 4; }
    if (b >= 3) s.smoke = { every: 5, F: 72, Z: b >= 5 ? 24 : 12, d: b >= 5 ? 70 : 46 };
    if (b >= 4) { s.D = s.sec.D = 2; s.slow = { f: .35, t: tk(1.4) }; }
    if (b >= 5) { s.D = s.sec.D = 3; s.sec.n = a >= 2 ? 4 : 2; I = .28; }
    if (c >= 2) { s.pop = { F: 36, D: 1, Z: 4, dt: E | s.dt }; if (s.dt) s.dt |= E; s.sec = a >= 2 ? { ...s.sec, n: 2 } : null; }
    if (c >= 3) s.stick = pick(c, { 3: { every: 4, D: 10, bx: 3, F: 44, sD: 2, Z: 6 }, 4: { every: 2, D: 16, bx: 4, F: 60, sD: 3, Z: 12 }, 5: { every: 1, D: 40, bx: 6, F: 82, sD: 5, Z: 22 } });
    if (c >= 5) { I = .8; s.R = 225; }
    s.I = tk(I); return s;
  },
};
export function stats(type, tiers, lvl = 1) { const s = FORM[type] ? FORM[type](lvl) : HERO[type] ? HERO[type](lvl) : BUILD[type](...tiers); s.type = type; return s; }
