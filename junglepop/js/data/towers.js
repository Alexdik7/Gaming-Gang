// Affen: Preise, Texte und Wirkung aller Ausbauten (je Affe 15). Zahlen aus docs/MASTERPROMPT-1.md, Änderungen in docs/BALANCE.md.
import { tk } from '../config.js';
import { S, E, I as ICE, H, M } from './gels.js';
import { HERO } from './heroes.js';
import { FORM } from './endformen.js';
import { HELFER_T, HELFER_A, HELFER_B } from './helfer.js';
import { WALD_D, WALD_M, WALD_A, WALD_B } from './wald.js';
import { NEU_D, NEU_T, NEU_A, NEU_B } from './neu.js';
import { NEU2_T, NEU2_H, NEU2_A, NEU2_B } from './neu2.js';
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
  ...WALD_D, ...NEU_D,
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
  // ───── Technik (Schritt 5): Preise, Texte und Zahlen aus docs/BILDER-AUFTRAG-2.txt, Bild 13 bis 16 ─────
  ...WALD_M,
  blasrohr: {
    name: 'Blasrohrschütze', cost: 480, role: 'Trifft die ganze Karte', info: 'Schießt lautlos Federpfeile quer über die ganze Karte. Trifft nur ein Gelee, dafür überall.', col: '#8fa3b5',
    paths: [
      { name: 'Einzelschuss', ups: [U('Harter Dorn', 170, 'Nimmt 3 Schichten statt 2.'), U('Drachenzahn', 260, 'Nimmt 5 Schichten und knackt Dosen.'), U('Jagdruhe', 720, 'Nimmt 9 Schichten, doppelt gegen Brocken.'), U('Tiefer Atem', 1380, 'Nimmt 25 Schichten, dreifach gegen Brocken.'), U('Lautlose Legende', 3400, 'Ein Pfeil nimmt 90 Schichten. Getroffene Brocken nehmen 6 Sekunden lang mehr Schaden von allen.')] },
      { name: 'Querschläger', ups: [U('Weitblick', 140, 'Sieht getarnte Gelees.'), U('Abpraller', 240, 'Der Pfeil springt auf 2 weitere Gelees.'), U('Zickzack', 640, 'Springt auf 5 Gelees und nimmt je 3 Schichten.'), U('Papageienpost', 1260, 'Springt auf 8 Gelees. Neue Fähigkeit: Papageienpost bringt Münzen und macht eine andere Fähigkeit bereit.'), U('Postmeister', 3150, 'Springt auf 14 Gelees, je 5 Schichten. Die Papageienpost bringt doppelt so viel.')] },
      { name: 'Schnellfeuer', ups: [U('Kurzer Zug', 150, 'Schießt 20 % schneller.'), U('Pfeilgurt', 250, 'Schießt 45 % schneller als am Anfang.'), U('Doppelrohr', 680, 'Zwei Rohre, zwei Ziele gleichzeitig.'), U('Pustewerk', 1320, 'Ein Blasebalg pustet ohne Pause, 5 Pfeile pro Sekunde.'), U('Federsturm', 3300, 'Zwölf Pfeile pro Sekunde auf die ganze Karte, je 3 Schichten.')] },
    ],
  },
  moerser: {
    name: 'Mörseraffe', cost: 620, role: 'Zielpunkt selbst wählen', info: 'Du legst den Zielpunkt fest. Dorthin fliegen Knallnüsse, egal wie weit.', col: '#c98f3c',
    paths: [
      { name: 'Riesenknall', ups: [U('Dicke Nuss', 180, 'Größere Explosion.'), U('Schwarzer Kern', 270, 'Nimmt 3 Schichten.'), U('Donnerrohr', 740, 'Sehr große Explosion mit 5 Schichten.'), U('Bergknaller', 1400, 'Betäubt alles im Kreis eine Sekunde lang, 8 Schichten.'), U('Erdbeben', 3500, 'Jeder Einschlag bebt dreimal nach, je 15 Schichten, vierfach gegen Brocken.')] },
      { name: 'Trommelfeuer', ups: [U('Schneller Nachschub', 160, 'Schießt 20 % schneller.'), U('Eingespielt', 260, 'Schießt 45 % schneller als am Anfang und trifft genauer.'), U('Zwillingsmörser', 700, 'Zwei Mörser schießen abwechselnd.'), U('Trommelfeuer', 1340, 'Drei Rohre, je 3 Schichten. Neue Fähigkeit: Trommelfeuer entlang des Weges.'), U('Himmelsorgel', 3400, 'Acht Rohre ohne Pause, je 4 Schichten. Das Trommelfeuer deckt die ganze Karte ab.')] },
      { name: 'Brand', ups: [U('Glutnuss', 170, 'Getroffene Gelees brennen kurz weiter.'), U('Leuchtnuss', 260, 'Trifft und enttarnt alles im Kreis.'), U('Feuerteppich', 680, 'Der Boden brennt 4 Sekunden.'), U('Schälfeuer', 1300, 'Entfernt Zuckerguss und Nachwachsen, das Feuer nimmt 3 Schichten pro Sekunde.'), U('Glutmeer', 3250, 'Riesiges Flammenfeld am Zielpunkt, das nie ausgeht.')] },
    ],
  },
  doppel: {
    name: 'Doppeldecker', cost: 760, role: 'Kreist über der Karte', info: 'Fliegt seine Runden über der Karte und schießt auf alles unter sich.', col: '#e2b23a',
    paths: [
      { name: 'Bordgeschütz', ups: [U('Mehr Nüsse', 190, 'Schießt 10 statt 8 Nüsse im Kreis.'), U('Spitze Kerne', 290, 'Nimmt 2 Schichten.'), U('Ringfeuer', 780, '16 Nüsse im Kreis.'), U('Rotfeder', 1480, 'Schießt doppelt so schnell, je 3 Schichten.'), U('Himmelsschwarm', 3700, 'Vier kleine Begleitflieger, Dauerfeuer, je 6 Schichten.')] },
      { name: 'Bomben', ups: [U('Knallfrucht an Bord', 200, 'Wirft alle 3 Sekunden eine Knallfrucht ab.'), U('Zielgerät', 280, 'Wirft genau über den Gelees ab.'), U('Bombenkette', 800, 'Wirft 4 Früchte hintereinander.'), U('Melonenbomber', 1500, 'Wirft große Melonen, 5 Schichten. Neue Fähigkeit: Bombenteppich über dem ganzen Weg.'), U('Riesenmelone', 3800, 'Jede Melone nimmt 14 Schichten, fünffach gegen Brocken. Der Bombenteppich ist doppelt so breit.')] },
      { name: 'Zielsuche', ups: [U('Lotsenkarte', 120, 'Die Flugbahn lässt sich verschieben.'), U('Adlerauge', 200, 'Sieht getarnte Gelees.'), U('Heimkehrer', 760, 'Die Nüsse suchen sich ihr Ziel.'), U('Schwarmleiter', 1450, 'Folgt dem stärksten Gelee, 3 Schichten.'), U('Falke der Lüfte', 3750, 'Bleibt über den Brocken und schießt 20 Zielnüsse pro Sekunde.')] },
    ],
  },
  wasser: {
    name: 'Wasserwerfer', cost: 850, role: 'Strahl folgt dem Finger', info: 'Sein Wasserstrahl zielt dorthin, wo du hintippst, und trifft alles auf der Linie.', col: '#2f8fe8',
    paths: [
      { name: 'Druckstrahl', ups: [U('Enge Düse', 200, 'Der Strahl trifft 3 Gelees mehr.'), U('Hochdruck', 310, 'Nimmt 2 Schichten.'), U('Schneidstrahl', 850, 'Durchdringt jede Hülle, 3 Schichten.'), U('Wasserlanze', 1600, 'Trifft alles auf der Linie bis zum Kartenrand, 6 Schichten.'), U('Gezeitenkanone', 3900, 'Ein gewaltiger Dauerstrahl, 12 Schichten, dreifach gegen Brocken.')] },
      { name: 'Wasserraketen', ups: [U('Sprühkopf', 180, 'Der Strahl spritzt auf die Nachbarn.'), U('Schaumtank', 280, 'Getroffene Gelees werden langsamer.'), U('Flaschenrakete', 820, 'Zusätzlich eine Wasserrakete pro Sekunde.'), U('Raketenbock', 1550, 'Drei Raketen, je 6 Schichten. Neue Fähigkeit: Flutwelle.'), U('Springflut', 3800, 'Acht Raketen auf einmal, je 10 Schichten. Die Flutwelle rollt zweimal.')] },
      { name: 'Sperrfeuer', ups: [U('Leichter Griff', 130, 'Der Strahl dreht sich schneller zum Finger.'), U('Zweiter Schlauch', 330, 'Zwei Strahlen nebeneinander.'), U('Fächerdüse', 820, 'Fünf Strahlen im Fächer.'), U('Regenmacher', 1500, 'Nimmt 2 Schichten. Die Strahlen schieben kleine Gelees zurück.'), U('Monsun', 3700, 'Zwölf Strahlen, je 3 Schichten, die alles bis Traube zurückspülen.')] },
    ],
  },
  kapitaen: {
    name: 'Kapitän', cost: 540, wo: 'see', role: 'Nur auf Wasser', info: 'Schaukelt auf dem Wasser und schießt nach beiden Seiten.', col: '#3d6fd0',
    paths: [
      { name: 'Schnellfeuer', ups: [U('Volle Fahrt', 180, 'Schießt 20 % schneller.'), U('Doppelreihe', 280, 'Schießt nach beiden Seiten je 2 Nüsse.'), U('Flinke Jolle', 760, 'Schmales Boot, schießt doppelt so schnell.'), U('Breitseite', 1450, 'Zehn Nüsse je Seite auf einmal, je 2 Schichten.'), U('Stolz der Lagune', 3600, 'Ein prächtiges Schiff. Vier kleine Beiboote schießen mit, je 5 Schichten, auch auf Dosen.')] },
      { name: 'Kanonen', ups: [U('Traubenschuss', 190, 'Schießt zusätzlich 5 kleine Früchte im Fächer.'), U('Zündpfeife', 290, 'Die Früchte brennen weiter und treffen auch Dosen.'), U('Bordkanone', 780, 'Dazu eine große Knallfrucht mit 4 Schichten.'), U('Enterhaken', 1500, 'Zwei Kanonen. Neue Fähigkeit: Enterhaken hält den stärksten Brocken fest.'), U('Schrecken der Brocken', 3800, 'Sechs Kanonen, achtfach gegen Brocken. Der Enterhaken packt drei auf einmal.')] },
      { name: 'Handel', ups: [U('Fangnetz', 300, 'Bringt 35 Münzen je Runde.'), U('Krähennest', 400, 'Sieht getarnte Gelees und weiter.'), U('Handelskahn', 1550, 'Bringt 150 Münzen je Runde.'), U('Gewürzroute', 2900, 'Bringt 340 Münzen je Runde. Kapitäne und Angler kosten 10 % weniger.'), U('Hafenkönig', 8800, 'Bringt 900 Münzen je Runde. Alle anderen Handelsboote bringen die Hälfte mehr.')] },
    ],
  },
  angler: {
    name: 'Angler', cost: 430, wo: 'ufer', role: 'Zieht Gelees zurück', info: 'Sitzt am Ufer oder auf dem Wasser. Mit den Ausbauten zieht, sticht oder fängt er Gelees.', col: '#c7a46a',
    paths: [
      { name: 'Angel', ups: [U('Starke Schnur', 150, 'Zieht das Gelee ein Stück zurück.'), U('Doppelhaken', 250, 'Zieht 2 Gelees gleichzeitig.'), U('Weitwurf', 700, 'Doppelte Reichweite, zieht weit zurück.'), U('Leinenmeister', 1350, 'Zieht 5 Gelees bis zur letzten Kurve zurück, je 2 Schichten.'), U('Herr der Schnüre', 3400, 'Zieht ganze Gruppen zurück zum Anfang, je 4 Schichten.')] },
      { name: 'Harpune', ups: [U('Spitzer Speer', 160, 'Wirft einen Speer mit 3 Schichten.'), U('Seilspeer', 250, 'Der Speer trifft 4 Gelees in einer Reihe.'), U('Harpune', 720, 'Schwere Harpune mit 8 Schichten, dreifach gegen Brocken. Trifft auch Dosen.'), U('Großer Fang', 1400, 'Hält Brocken kurz fest. Neue Fähigkeit: Großer Fang wirft das stärkste Gelee zum Anfang.'), U('Tiefseejäger', 3600, 'Goldener Dreizack mit 60 Schichten, sechsfach gegen Brocken. Der Große Fang holt auch Kolosse.')] },
      { name: 'Netze', ups: [U('Feines Netz', 150, 'Fängt 3 Gelees für eine Sekunde.'), U('Bleischnur', 220, 'Netze halten doppelt so lange.'), U('Wurfnetz', 680, 'Ein großes Netz fängt 8 Gelees.'), U('Elektro-Aal', 1300, 'Das Netz zappt, 2 Schichten je Sekunde.'), U('Spinnerin der See', 3300, 'Riesige Netze liegen dauerhaft auf dem Weg und fangen alles bis Kandis.')] },
    ],
  },
  ...NEU_T, ...NEU2_T,
  ...HELFER_T, ...NEU2_H,
};
// Klassen nach docs/PLAN.md
export const TOWER_IDS = Object.keys(TOWERS), TECHNIK = new Set(['blasrohr', 'moerser', 'doppel', 'wasser', 'kapitaen', 'angler', 'taucher', 'drachen']), HELFER = new Set([...Object.keys(HELFER_T), ...Object.keys(NEU2_H)]);
// Fähigkeiten: frei ab Stufe 4 im mittleren Pfad, Stufe 5 verstärkt. cd = Wartezeit in Kampfsekunden, nach dem Kauf läuft davon ein Drittel.
export const ABIL = {
  regen: { name: 'Nussregen', type: 'nuss', path: 1, cd: 26, info: 'Nüsse prasseln auf die Gelees, egal wo sie sind.', lv: { 4: { n: 30, gap: .1, D: 2, sec: { F: 46, D: 1, n: 1 } }, 5: { n: 54, gap: .07, D: 3, sec: { F: 50, D: 2, n: 1 } } } },
  klang: { name: 'Klangsturm', type: 'trommel', path: 1, cd: 24, info: 'Sturmwellen drängen alles im Kreis zurück.', lv: { 4: { n: 2, D: 2, Z: 24, push: 30 }, 5: { n: 4, D: 3, Z: 32, push: 40 } } },
  salve: { name: 'Raketensalve', type: 'boeller', path: 1, cd: 28, info: 'Raketen jagen die stärksten Gelees der Karte.', lv: { 4: { n: 6, gap: .14, pre: 4, D: 2, F: 52, Z: 7 }, 5: { n: 12, gap: .12, pre: 6, D: 3, F: 66, Z: 9 } } },
  winter: { name: 'Inselwinter', type: 'eis', path: 1, cd: 30, info: 'Schneesturm auf der ganzen Karte.', lv: { 4: { n: 2, f: .35 }, 5: { n: 4, f: .45 } } },
  schauer: { name: 'Kometenschauer', type: 'stern', path: 1, cd: 30, info: 'Kometen stürzen auf die dichtesten Stellen der Karte.', lv: { 4: { n: 7, gap: .16, pre: 0, D: 3, F: 66, Z: 12 }, 5: { n: 14, gap: .11, pre: 0, D: 4, F: 80, Z: 16 } } },
  sabo: { name: 'Sabotage', type: 'schatten', path: 1, cd: 34, info: 'Alle Gelees laufen nur noch halb so schnell, auch die großen Brocken.', lv: { 4: { t: 6, f: .5 }, 5: { t: 10, f: .55, big: .2 } } },
  post: { name: 'Papageienpost', type: 'blasrohr', path: 1, cd: 70, info: 'Der Papagei bringt Münzen, und die Fähigkeit mit der längsten Wartezeit ist sofort bereit.', lv: { 4: { m: 350, n: 1 }, 5: { m: 700, n: 2 } } },
  trommelf: { name: 'Trommelfeuer', type: 'moerser', path: 1, cd: 30, info: 'Knallnüsse schlagen entlang des Weges ein.', lv: { 4: { n: 14, gap: .12, D: 3, F: 70, Z: 20 }, 5: { n: 30, gap: .08, D: 6, F: 84, Z: 24 } } },
  teppich: { name: 'Bombenteppich', type: 'doppel', path: 1, cd: 36, info: 'Fliegt einmal den ganzen Weg ab und wirft Melonen.', lv: { 4: { n: 20, D: 5, F: 74, Z: 20, bx: 2 }, 5: { n: 40, D: 8, F: 80, Z: 24, bx: 5, two: 1 } } },
  welle: { name: 'Flutwelle', type: 'wasser', path: 1, cd: 34, info: 'Eine Welle rollt den Weg entlang und schiebt alles zurück.', lv: { 4: { n: 1, D: 4, bx: 1, push: 150 }, 5: { n: 2, D: 8, bx: 3, push: 170, big: 1 } } },
  enter: { name: 'Enterhaken', type: 'kapitaen', path: 1, cd: 38, info: 'Hält den stärksten Brocken 6 Sekunden fest und reißt ihm viel von seiner Hülle ab.', lv: { 4: { n: 1, D: 400, t: 6 }, 5: { n: 3, D: 1200, t: 6 } } },
  fang: { name: 'Großer Fang', type: 'angler', path: 1, cd: 40, info: 'Angelt das stärkste Gelee bis Wackelpudding und wirft es zurück zum Anfang.', lv: { 4: { max: 12, D: 0 }, 5: { max: 15, D: 800 } } },
  ...HELFER_A,
  ...WALD_A,
  ...NEU_A, ...NEU2_A,
  feuer: { name: 'Schnellfeuer', type: 'kiko', lvl: 3, cd: 32, info: 'Kiko schießt eine Zeit lang viermal so schnell.' },
  riese: { name: 'Riesenkirsche', type: 'kiko', lvl: 10, slot: 'cd2', cd: 48, info: 'Eine riesige Kirsche rollt den ganzen Weg entlang.' },
  chili: { name: 'Chili-Regen', type: 'pepita', lvl: 3, cd: 32, info: 'Brennende Chilis fallen auf die dichtesten Stellen der Karte.' },
  drache: { name: 'Feuerdrache', type: 'pepita', lvl: 10, slot: 'cd2', cd: 50, info: 'Ein Drache aus Flammen fliegt den ganzen Weg ab. Auch große Brocken bekommen viel ab.' },
  mann: { name: 'Alle Mann', type: 'koralle', lvl: 3, cd: 36, info: 'Affen auf dem Wasser schießen eine Zeit lang 60 % schneller, alle anderen 20 %.' },
  woge: { name: 'Große Woge', type: 'koralle', lvl: 10, slot: 'cd2', cd: 46, info: 'Eine riesige Welle spült alle kleinen Gelees weit zurück.' },
  idee: { name: 'Blitzidee', type: 'zwirbel', lvl: 3, cd: 35, info: 'Alle Affen in seinem Kreis sehen weiter, auch Getarnte, und treffen jede Hülle.' },
  wunder: { name: 'Wundermaschine', type: 'zwirbel', lvl: 10, slot: 'cd2', cd: 48, info: 'Spuckt Münzen, Leben oder eine große Blitzwelle aus. Schlecht ist es nie.' },
  angebot: { name: 'Sonderangebot', type: 'mambo', lvl: 3, cd: 45, info: 'Der nächste Ausbau kostet 25 % weniger und spart bis zu 1.000 Münzen. Gilt auch noch nach der Runde.' },
  basar: { name: 'Fliegender Basar', type: 'mambo', lvl: 10, slot: 'cd2', cd: 42, info: 'Jeder Affe auf der Karte bekommt 10 Sekunden lang einen Gegenstand geschenkt.' },
  takt: { name: 'Taktwechsel', type: 'echo', lvl: 3, cd: 34, info: 'Alle Affen im Kreis schießen eine Zeit lang im gleichen Takt und 40 % schneller.' },
  auftritt: { name: 'Großer Auftritt', type: 'echo', lvl: 10, slot: 'cd2', cd: 50, info: 'Alle Gelees tanzen 4 Sekunden auf der Stelle und verlieren im Takt Schichten. Brocken werden nur langsamer.' },
  bruell: { name: 'Brüllen', type: 'bruno', lvl: 3, cd: 36, info: 'Gelees rund um Bruno erstarren 3 Sekunden, Brocken kürzer. Bis 4 Sekunden danach trifft sie alles doppelt.' },
  umarm: { name: 'Umarmung', type: 'bruno', lvl: 10, slot: 'cd2', cd: 48, info: 'Steinarme halten den stärksten Brocken 8 Sekunden fest und drücken ihm bis zu 1.000 Leben ab.' },
  wirbel2: { name: 'Klingenwirbel', type: 'suri', lvl: 3, cd: 30, info: 'Jeder Hieb trifft eine Zeit lang alles in einem doppelt so großen Kreis.' },
  sprung: { name: 'Sprungtanz', type: 'suri', lvl: 10, slot: 'cd2', cd: 44, info: 'Suri springt nacheinander zu den stärksten Gelees der Karte und schneidet sie.' },
  tagnacht: { name: 'Tag und Nacht', type: 'luna', lvl: 3, cd: 24, kurz: 14, info: 'Wechselt sofort. Die Sonnenwelle verbrennt, die Mondwelle hält alles im Kreis kurz an.' },
  finster: { name: 'Finsternis', type: 'luna', lvl: 10, slot: 'cd2', cd: 50, info: 'Sonne und Mond wirken eine Zeit lang gemeinsam und auf der ganzen Karte.' },
  tausch: { name: 'Doppelsprung', type: 'pippop', lvl: 3, cd: 26, kurz: 14, info: 'Pip und Pop tauschen im Flug die Plätze und reißen alles auf der Linie mit.' },
  springs: { name: 'Springseil', type: 'pippop', lvl: 10, slot: 'cd2', cd: 46, info: 'Das Seil kreist wie ein Springseil und trifft alles in einem riesigen Kreis.' },
  schneeb: { name: 'Schneeballschlacht', type: 'flocke', lvl: 3, cd: 34, info: 'Alle Affen im Kreis werfen 6 Sekunden lang zusätzlich Schneebälle.' },
  winters: { name: 'Winterschlaf', type: 'flocke', lvl: 10, slot: 'cd2', cd: 48, info: 'Alle Gelees frieren 4 Sekunden lang ein. Große Brocken laufen nur halb so schnell.' },
  schnellw: { name: 'Schnellwuchs', type: 'moos', lvl: 3, cd: 32, info: 'Drei Schnappblumen wachsen vor den vordersten Gelees und fressen 10 Sekunden lang die kleinen.' },
  alterw: { name: 'Alter Wald', type: 'moos', lvl: 10, slot: 'cd2', cd: 50, info: 'Wurzeln halten 3 Sekunden lang alle Gelees fest, auch große Brocken. Dazu gibt es 10 Leben zurück.' },
  funkenr: { name: 'Funkenregen', type: 'frieda', lvl: 3, cd: 32, info: 'Goldene Funken rieseln 5 Sekunden lang auf den ganzen Weg und nehmen allen Gelees Schichten.' },
  grossfin: { name: 'Großes Finale', type: 'frieda', lvl: 10, slot: 'cd2', cd: 48, info: 'Fünf riesige Feuerwerke platzen nacheinander über den dichtesten Gruppen.' },
  lichtan: { name: 'Licht an', type: 'glimmer', lvl: 3, cd: 38, info: 'Alle getarnten Gelees sind 12 Sekunden lang für jeden Affen sichtbar.' },
  schwarm: { name: 'Leuchtschwarm', type: 'glimmer', lvl: 10, slot: 'cd2', cd: 48, info: 'Hunderte Glühwürmchen sausen 8 Sekunden lang über den Weg und stechen alles.' },
  volldampf: { name: 'Volldampf', type: 'rollo', lvl: 3, cd: 32, info: 'Die Walze spuckt 8 Sekunden lang dreimal so schnell.' },
  plattm: { name: 'Plattmacher', type: 'rollo', lvl: 10, slot: 'cd2', cd: 48, info: 'Eine riesige Steinwalze rollt vom Ausgang zum Eingang und drückt alles platt.' },
  schlaflied: { name: 'Gutenachtlied', type: 'mimi', lvl: 3, cd: 32, info: 'Alle kleinen Gelees im Kreis schlafen 5 Sekunden lang.' },
  wandler: { name: 'Schlafwandler', type: 'mimi', lvl: 10, slot: 'cd2', cd: 44, info: 'Der stärkste Brocken dreht um und läuft 6 Sekunden lang zurück.' },
  sturz: { name: 'Sternensturz', type: 'himmel', lvl: 1, cd: 36, min: 20, info: 'Verbraucht den ganzen Sternenstaub auf einmal. Je voller der Vorrat, desto mehr Sterne fallen.' },
  gewand: { name: 'Sternengewand', type: 'himmel', lvl: 1, slot: 'cd2', cd: 55, info: 'Verwandelt ihn kurz in reines Licht. Alles trifft doppelt und er braucht keinen Staub.' },
  weltennuss: { name: 'Weltennuss', type: 'urnuss', lvl: 1, cd: 34, info: 'Eine riesige goldene Nuss rollt den ganzen Weg zurück und walzt alles platt.' },
  waldwuchs: { name: 'Waldwuchs', type: 'urnuss', lvl: 1, slot: 'cd2', cd: 50, info: 'Aus allen liegenden Nüssen wachsen 10 Sekunden lang kleine Bäume, die mitschießen.' },
  prismens: { name: 'Prismenschuss', type: 'kristall', lvl: 1, cd: 36, info: 'Ein Strahl springt 5 Sekunden lang zwischen allen Gelees hin und her und trifft alles auf seiner Linie.' },
  spiegelb: { name: 'Spiegelbild', type: 'kristall', lvl: 1, slot: 'cd2', cd: 48, info: 'Drei Spiegelbilder stehen 12 Sekunden lang am Weg und schießen mit.' },
  tausend: { name: 'Tausend Schatten', type: 'schemen', lvl: 1, cd: 38, info: 'Am ganzen Weg erscheinen Schattenkopien und schlagen gleichzeitig zu.' },
  mondfinst: { name: 'Mondfinsternis', type: 'schemen', lvl: 1, slot: 'cd2', cd: 55, info: 'Alles steht 4 Sekunden still, auch große Brocken. Jede Tarnung und jeder Zuckerguss fällt.' },
  breitseite: { name: 'Volle Breitseite', type: 'admiral', lvl: 1, cd: 38, info: 'Die Kanonen der ganzen Flotte feuern 6 Sekunden lang, überall auf der Karte. Auch andere Kapitäne schießen mit.' },
  seedrache: { name: 'Seedrache', type: 'admiral', lvl: 1, slot: 'cd2', cd: 46, info: 'Der Drache löst sich vom Schiff, packt den stärksten Brocken und zieht ihn unter Wasser.' },
  grossbau: { name: 'Großbaustelle', type: 'koloss', lvl: 1, cd: 42, info: 'Stellt sofort acht große Geschütze entlang des ganzen Weges auf. Sie bleiben 24 Sekunden.' },
  notstrom: { name: 'Notstrom', type: 'koloss', lvl: 1, slot: 'cd2', cd: 50, info: 'Alle Affen und Geschütze auf der Karte schießen 8 Sekunden lang doppelt so schnell.' },
  sturzflug: { name: 'Sturzflug', type: 'falke', lvl: 1, cd: 32, info: 'Stürzt sich auf den stärksten Brocken und trifft alles daneben.' },
  morgenrot: { name: 'Morgenröte', type: 'falke', lvl: 1, slot: 'cd2', cd: 48, info: 'Fliegt einmal quer über die Karte und legt eine Linie aus Licht, die 14 Sekunden lang brennt.' },
  stillstand: { name: 'Stillstand', type: 'ureis', lvl: 1, cd: 44, info: 'Die ganze Karte friert 5 Sekunden ein, auch große Brocken.' },
  polarlicht: { name: 'Polarlicht', type: 'ureis', lvl: 1, slot: 'cd2', cd: 48, info: 'Bunte Lichtbänder ziehen 10 Sekunden lang über den Weg und nehmen allen Gelees Schichten.' },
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
  ...HELFER_B,
  ...WALD_B,
  ...NEU_B, ...NEU2_B,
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
  // all = reicht über die ganze Karte, aim = Zielpunkt, Strahl oder Flugbahn lässt sich auf der Karte setzen
  blasrohr(a, b, c) {
    const s = { kind: 'nut', all: 1, vel: 2600, dt: a >= 2 ? 0 : S, bx: [1, 1, 1, 2, 3, 3][a], see: b >= 1, R: 2000, D: [2, 3, 5, 9, 25, 90][a], first: 0, sec: null, shots: [0], crit: null, spread: 1, weak: a >= 5 ? tk(6) : 0 }; let I = [1.2, 1.2, 1.2, 1.3, 1.6, 1.8][a] * [1, .8, .55][Math.min(2, c)];
    if (b >= 2) { s.chain = { n: [2, 5, 8, 14][b - 2], d: b >= 4 ? 170 : 130, D: [2, 3, 3, 5][b - 2] }; if (b >= 3) s.D = Math.max(s.D, s.chain.D); }
    if (c >= 3) s.shots = [0, tk(.08)];
    if (c >= 4) { s.shots = [0]; s.D = (c >= 5 ? 3 : 2) + a; I = c >= 5 ? .08 : .2; }
    s.I = tk(I); return s;
  },
  moerser(a, b, c) {
    const s = { kind: 'mortar', all: 1, aim: 'punkt', dt: E, bx: a >= 5 ? 4 : 1, R: 2000, F: [54, 70, 70, 104, 118, 140][a], D: [2, 2, 3, 5, 8, 15][a], Z: [10, 14, 14, 26, 34, 44][a], pre: 0, shots: [0], size: a, streu: b >= 2 ? 6 : 22, stop: a >= 4 ? tk(1) : 0, beben: a >= 5 ? { n: 3, gap: tk(.32) } : null, reveal: c >= 2, peel: c >= 4, dot: c >= 1 && c < 3 ? { n: 2, gap: tk(.6), D: 1 } : null, burn: null, sea: null }; let I = 1.9 * [1, .8, .55][Math.min(2, b)];
    if (b >= 3) { const [n, gap, D, i] = pick(b, { 3: [1, 0, 2, .52], 4: [3, .2, 3, .96], 5: [8, .13, 4, 1.04] }); s.shots = Array.from({ length: n }, (_, k) => tk(k * gap)); s.D = Math.max(s.D, D); I = i; }
    if (c >= 3) s.burn = { F: s.F + 8, D: 1, n: 8, gap: tk(.5), Z: 16, open: 1 };
    if (c >= 4) { s.D = Math.max(s.D, 3); s.F += 14; s.burn = { F: s.F + 8, D: 1, n: 12, gap: tk(.34), Z: 24, open: 1, peel: 1 }; }
    if (c >= 5) { s.D = 5; s.burn = null; s.sea = { F: 150, D: 3, bx: 2, gap: tk(.4), Z: 60, open: 1, peel: 1 }; }
    s.I = tk(I); return s;
  },
  doppel(a, b, c) {
    const s = { kind: 'plane', aim: c >= 1 && c < 4 ? 'bahn' : '', dt: S, see: c >= 2, bx: 1, R: 150, w: 15, n: [8, 10, 10, 16, 16, 16][a], D: [1, 1, 2, 2, 3, 6][a], first: 0, sec: null, shots: [0], crit: null, ziel: c >= 3, wing: a >= 5 ? 4 : 0, flug: { v: 235, rx: 165, ry: 125, jagd: c >= 5 ? 2 : c >= 4 ? 1 : 0 }, bomb: null }; let I = 1;
    if (a >= 4) I = .5; if (a >= 5) { I = .2; s.R = 175; }
    if (c >= 3) s.R = 175; if (c >= 4) { s.D = Math.max(s.D, 3); I *= .8; } if (c >= 5) { s.n = 2; s.D = 3; s.bx = 3; s.R = 220; I = .1; }
    if (b >= 1) s.bomb = { every: tk(3), n: b >= 3 ? 4 : 1, D: 2, F: 56, Z: 9, bx: 1 };
    if (b >= 4) Object.assign(s.bomb, { every: tk(2.6), D: 5, F: 80, Z: 18, mel: 1 }); if (b >= 5) Object.assign(s.bomb, { D: 14, F: 98, Z: 28, bx: 5, mel: 2 });
    if (s.bomb) Object.assign(s.bomb, { dt: E, pre: 0, see: s.see, ziel: b >= 2, near: b >= 2 ? 60 : 95 });
    s.I = tk(I); return s;
  },
  wasser(a, b, c) {
    const s = { kind: 'jet', aim: 'strahl', all: a >= 4 ? 1 : 0, dt: a >= 3 ? 0 : S, see: false, bx: a >= 5 ? 3 : 1, R: a >= 4 ? 1200 : 430, D: [1, 1, 2, 3, 6, 12][a], Z: [2, 5, 5, 5, 99, 99][a], w: [12, 12, 12, 12, 16, 26][a], ang: [0], off: [0], shots: [0], turn: [2.4, 6, 6, 8, 8, 8][c], sec: b >= 1 ? { F: 42, D: 1, n: 2 } : null, slow: b >= 2 ? { f: .25, t: tk(1) } : null, push: null, rk: null }; let I = [.25, .25, .25, .25, .4, .3][a];
    if (b >= 3) { const [n, D, F, Z, bx] = pick(b, { 3: [1, 4, 50, 8, 2], 4: [3, 6, 56, 10, 2], 5: [8, 10, 64, 14, 2] }); s.rk = { every: tk(1), n, D, F, Z, bx, dt: S | E, pre: 0, see: false, rocket: b }; }
    if (c === 2) s.off = [-9, 9];
    if (c >= 3) s.ang = [-14, -7, 0, 7, 14]; if (c >= 4) { s.D = Math.max(2, s.D); s.push = { d: 8, max: 3 }; } if (c >= 5) { s.D = 3; s.ang = Array.from({ length: 12 }, (_, k) => (k - 5.5) * 6.4); s.push = { d: 20, max: 6 }; }
    s.I = tk(I); return s;
  },
  // n = Nüsse je Salve, neben = Beiboote, traube = Fächer jede zweite Salve, kan = Bordkanone jede zweite Salve, geld = Münzen je Runde
  kapitaen(a, b, c) {
    const s = { kind: 'boot', dt: a >= 5 ? 0 : S, see: c >= 2, bx: 1, R: 205 + (c >= 2 ? 45 : 0), D: [1, 1, 1, 1, 2, 3][a], n: [2, 2, 4, 4, 20, 24][a], shots: [0], neben: a >= 5 ? { n: 4, D: 5 } : null, traube: null, kan: null, geld: [0, 35, 35, 150, 340, 900][c], rabatt: c >= 4 ? .1 : 0, doppelt: c >= 5 }; let I = [1, .8, .8, .5, .8, .7][a];
    if (b >= 1) s.traube = { n: 5, D: b >= 5 ? 2 : 1, dt: b >= 2 ? 0 : S, dot: b >= 2 ? { D: 1, n: 1, gap: tk(.7) } : null };
    if (b >= 3) { const [n, D, F, Z, bx] = pick(b, { 3: [1, 4, 62, 12, 2], 4: [2, 5, 66, 14, 3], 5: [6, 8, 72, 18, 8] }); s.kan = { every: 2, n, D, F, Z, bx, dt: S | E, pre: 0, see: s.see, bord: b }; }
    s.I = tk(I); return s;
  },
  // haken = Schnur (zug = wohin), speer = trifft in einer Reihe, netz = hält fest
  angler(a, b, c) {
    const s = { kind: 'angel', dt: a >= 5 || b >= 3 || c >= 4 ? 0 : S, see: false, bx: 1, R: 155, D: 1, shots: [0], haken: null, speer: null, netz: null }; let I = [.95, .95, .95, 1, 1.1, 1.2][a];
    if (a || (!b && !c)) s.haken = { n: [1, 1, 2, 3, 5, 16][a], D: [2, 2, 2, 2, 2, 4][a], zug: a ? { d: [0, 55, 60, 150, 0, 0][a], bis: ['', '', '', '', 'bogen', 'start'][a], pause: tk([0, 1.4, 1.4, 2, 3.5, 5][a]) } : null };
    if (a >= 3) s.R = a >= 5 ? 360 : 310;
    if (b) { const [D, Z, bx, R, w, halt] = [0, [3, 1, 1, 175, 8, 0], [3, 4, 1, 185, 12, 0], [8, 5, 3, 250, 14, 0], [14, 7, 3, 270, 16, .7], [60, 12, 6, 340, 20, 1]][b]; s.speer = { D, Z, bx, w, halt: tk(halt), see: s.see, dt: b >= 3 ? 0 : S }; s.R = Math.max(s.R, R); if (b >= 3) I = b >= 5 ? 1.8 : 1; }
    if (c) { const [Z, F, t] = [0, [3, 46, 1], [3, 50, 2], [8, 76, 2], [12, 84, 2.4], [18, 92, 2.6]][c]; s.netz = { Z, F, t: tk(t), D: 1, dt: s.dt, zap: [0, 0, 0, 0, 2, 4][c], liegt: c >= 5 ? 3 : 0 }; s.R = Math.max(s.R, c >= 3 ? 190 : 165); if (c >= 3) I = Math.min(I, 1.05); }
    s.I = tk(I); return s;
  },
};
export function stats(type, tiers, lvl = 1) { const s = FORM[type] ? FORM[type](lvl) : HERO[type] ? HERO[type](lvl) : BUILD[type](...tiers); s.type = type; return s; }
