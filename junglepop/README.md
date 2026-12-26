# Jungle Pop Defense

Eigenes Tower-Defense: freche Affen gegen Gelee-Monster in Schichten. Querformat, iPhone zuerst.
Spielen: https://alexdik7.github.io/Gaming-Gang/junglepop/ · Plan: `docs/PLAN.md` · Balance und Prüfergebnisse: `docs/BALANCE.md`

**Stand v0.20.0. Neu: der Meisterkurs der Akademie mit 78 Feldern (jetzt 162), ein goldener Stern für alles, was es je Partie nur einmal gibt, Heldenwechsel und Kartenwahl in der Truhe.** Zehn Karten (Lichtung, Bananenstrand, Baumhausdorf, Flussschleife, Alter Tempel, Pilzwald, Wasserfall, Vulkanhang, Nebelsumpf, Kristallhöhle), Leicht 40 / Mittel 60 / Schwer 80 Runden, 22 Affen mit 330 Ausbauten, 10 Helden (Level 1–20, je 5 Aussehen), Endform Himmelsweber (Grad 1–100), 44 Fähigkeiten, 6 Geleefarben, 5 besondere Gelees, 3 Zusätze, 5 große Brocken, eine gespeicherte Partie je Karte, offline spielbar.

## Bedienung
- **Eine Zeile unten:** links die Fähigkeiten, rechts Leben, Münzen, Runde und Pause. Auf der Karte liegt nichts, das prüft der Browsertest auf fünf Größen.
- **Aufstellen:** Karte ziehen oder antippen. Loslassen auf Grün baut. Auf Rot bleibt der Affe liegen, ein Wisch irgendwo auf der Karte schiebt ihn mit einem Drittel der Fingergeschwindigkeit, Loslassen auf Grün baut.
- **Abbrechen:** roter Knopf, zurück in die Leiste ziehen oder zweiter Finger. Kostet nie etwas.
- **Pause → Bedienung:** Feinschieben (an), Mit Haken bestätigen (aus), Einrasten (aus). „Autostart“ steht im Pausemenü.
- **Heldenwahl:** auf dem Titel unter „Helden“ oder vor jeder Partie über den roten Knopf „Dein Held“. Das Fenster zeigt fünf Aussehen, beide Fähigkeiten und alle 20 Level. Alle zehn sind von Anfang an offen. Eine laufende Partie behält ihren Helden.
- **Pip und Pop:** Erst Pip aufstellen, dann in den Kreis tippen oder ziehen, wo Pop stehen soll. Das Lichtseil zwischen beiden trifft Gelees, die darunter durchlaufen. Später geht das über den Knopf „Pop umstellen“ im Fenster.
- **Held:** Karte ganz oben in der Leiste, einer pro Partie. Danach zeigt sie sein Level und öffnet sein Fenster. Erfahrung gibt es nach jeder Runde (`40 + 12 × Runde`), das nächste Level lässt sich auch kaufen.
- **Karte und Schwierigkeit:** erst die Karte, dann Leicht, Mittel oder Schwer. Alles ist von Anfang an offen. Drei Sterne je Karte zeigen, was geschafft ist. Jede Karte merkt sich ihre eigene Partie, „Fortsetzen“ auf dem Titel nimmt die zuletzt gespielte.
- **Nebel (Nebelsumpf):** Im Dunst sind alle Gelees getarnt, nur Affen mit scharfen Augen treffen sie dort. Wer die Nebelblume gegen Münzen wegräumt, löst diesen Nebel für die ganze Partie auf.
- **Lava (Vulkanhang)** ist kein Bauplatz, auch nicht für den Angler. Der Vulkan und große Kristalle versperren die Sicht wie Mauern.
- **Neue Gelees** stellt ein Hinweis in der Pause davor vor. Der Autostart wartet so lange.
- **Mehr Fähigkeiten als Platz:** ein Pfeilknopf blättert weiter und zeigt, wie viele auf den anderen Seiten bereit sind.
- **Fähigkeiten:** Affe ab Stufe 4 im mittleren Pfad, Helden mit Level 3 und 10. Tippen löst aus (nur in der Runde), 0,3 s halten zeigt die Affen dazu. Feste Plätze in der Reihenfolge des Freischaltens. Haben mehrere Affen dieselbe, zählt jeder eigene Wartezeit, der am längsten bereite ist zuerst dran.

- **Erfahrung (EP):** Am Anfang sind alle Ausbauten gesperrt. Jede geschaffte Runde gibt eine feste Menge EP, verteilt nach dem Geld, das in den Affenarten steckt. Damit wird jede Stufe einmal freigeschaltet, im Ausbau-Fenster (blauer Knopf, blauer Stern über dem Affen) oder auf dem Titel unter „Affen“. Freigeschaltet bleibt freigeschaltet, gekauft wird danach wie immer mit Münzen. Helden sammeln keine EP.
- **Hauptmenü:** oben links das Level mit Balken (antippen zeigt, wie viel noch fehlt), oben rechts Goldnüsse und Einstellungen, unten Affen, Helden, Wissen und Spielen.
- **Spieler-Level:** Jede geschaffte Runde gibt Erfahrung, auch wenn die Partie später verloren geht. Jedes Level bringt einen Wissenspunkt, 50 Goldnüsse und einen Sofort-Affen. Level sperren nichts.
- **Goldnüsse:** dauerhafte Währung, getrennt von den Münzen in der Partie, nur erspielt. Jede geschaffte Runde bringt 1, 2 oder 3 (Leicht, Mittel, Schwer), auch wenn die Partie später verloren geht. Ein Sieg bringt 100, 200 oder 300 (Fortgeschritten mal 1,5, Schwer mal 2, Experte mal 2,5), ab dem zweiten Sieg ein Viertel. Was es gibt, steht vor der Partie auf jeder Schwierigkeit.
- **Sofort-Affen:** Karten mit fertig ausgebauten Affen, zum Beispiel 4-0-2. Sie kosten beim Aufstellen nichts und sind danach verbraucht, höchstens drei je Partie. In der Partie liegt dafür die Karte „Sofort“ in der Leiste rechts, im Hauptmenü zeigt „Sofort“ die Sammlung. Jedes Level bringt Bronze (Stufe 2), jedes fünfte Silber (Stufe 3). Ein Sieg auf Leicht bringt Bronze oder Silber, auf Mittel Silber, auf Schwer Gold (Stufe 4), auf schweren Karten manchmal Kristall (Stufe 5). Der erste Sieg gibt immer eine Karte, danach etwa jeder dritte. Bei „Ein Leben“ sind sie aus.
- **Helden freikaufen:** Kiko, Pepita und Professor Zwirbel sind von Anfang an da, die anderen sieben kosten einmalig 500 bis 1.500 Goldnüsse. Wer von einem älteren Stand kommt, behält den gewählten Helden und alle aus offenen Partien und bekommt Goldnüsse und Sofort-Affen für schon Geschafftes nachträglich.
- **Wissensbaum:** sechs Äste mit je sieben Feldern (Dschungel, Technik, Magie, Helfer, Helden, Vorrat). Jedes Feld kostet einen Punkt und Goldnüsse und wirkt ab sofort in jeder Partie, auch in einer offenen. Startmünzen und Startleben zählen erst ab der nächsten neuen Partie.
- **Tempo der Gelees:** Jede Farbe hat ihr eigenes Tempo, gemessen an Kirsche: Orange 1,4 · Zitrone 1,8 · Limette 3,2 · Blaubeere und Traube 3,5. Schnelle Gelees neigen sich nach vorn und ziehen Wölkchen nach.
- **Gelees ohne Lebensbalken:** Farbe = Schichten. Große Brocken zeigen den Schaden in vier Zuständen, bei 75, 50 und 25 % bricht ein Stück heraus. Kandis und Dose bekommen Risse.
- **Mörseraffe:** trifft auf der ganzen Karte, aber nur seinen Zielpunkt. Nach dem Aufstellen gleich antippen oder ziehen, später über „Zielpunkt setzen“ im Fenster. „Fertig“ lässt ihn, wo er war.
- **Wasserwerfer:** Der Strahl folgt dem Finger, Tippen oder Wischen auf der freien Karte genügt. Im Fenster lässt er sich auf „Fest“ stellen, dann bleibt er auf einem Punkt.
- **Doppeldecker:** startet mit der Runde von seinem Landeplatz und kreist. Ab der ersten Stufe im dritten Pfad lässt sich die Flugbahn schieben, ab Stufe 4 fliegt er selbst zum Stärksten. Antippen geht am Platz und in der Luft.
- **Hindernisse** (Baumhausdorf, Alter Tempel): Antippen räumt sie gegen Münzen weg, danach ist dort Platz zum Bauen.
- **Mauern** (Alter Tempel): Affen sehen nicht hindurch. Verdeckte Stellen im Reichweitenkreis sind dunkel gestreift, schon beim Platzieren. Mörserschütze und Doppeldecker treffen auch dahinter.
- **Zwei Wege** (Pilzwald): Die Gelees kommen abwechselnd auf beiden. An den vier Kreuzungen trifft ein Affe beide.
- **Sonderregeln:** Karte wählen, dann die lila Kachel. Nur eine Klasse und Volle Kasse (Leicht), Rückwärts, Gemischte Runden und Knappe Kasse (Mittel), Zähe Brocken und Ein Leben (Schwer). Jede bringt je Karte eine Medaille und so viele Goldnüsse wie der Sieg auf dieser Schwierigkeit.
- **Kapitän:** nur auf dem Wasser. Beim Setzen leuchtet die erlaubte Fläche, auf Karten ohne Wasser fehlt er in der Leiste. Schießt nach beiden Seiten zugleich. Im dritten Pfad verdient er nach jeder Runde Münzen, sein Fenster zeigt die Summe.
- **Obstbauer:** kämpft nicht, sondern bringt Münzen. In jeder Runde reifen Körbe. Antippen oder darüberwischen sammelt sie ein, auch zwischen zwei Runden. Mit der Sparkasse sammelt sich das Geld bei ihm und bringt Zinsen, „Abheben“ steht unten im Fenster.
- **Fallensteller:** streut Dornen auf den Weg, die dort warten, bis ein Gelee hineinläuft. Trifft auch Getarnte. Weiter oben kommen Knalldornen, Schnappfallen und das ewige Maul dazu.
- **Dorfältester:** macht alle Affen in seinem Kreis schneller, stärker oder billiger. Ein Affe bekommt immer nur die beste Hilfe, zwei Älteste zählen nicht doppelt.
- **Bastler:** wirft Nägel, stellt kleine Geschütze auf, übertaktet andere Affen oder fängt Gelees im Glas und macht Münzen daraus.
- **Zurückziehen hat eine Grenze:** Jedes Gelee lässt sich zusammen höchstens anderthalb Weglängen zurückbringen. Was gegen Spitzes immun ist, rutscht vom Haken.
- **Angler:** an Land, am Ufer oder auf dem Wasser (dort auf einem Floß). Zieht Gelees ein Stück zurück, sticht eine Reihe auf oder legt Netze auf den Weg.
- **Pepita:** Treffer brennen weiter, auch auf dem Weg. **Käpt’n Koralle:** darf an Land und ins Wasser, macht Affen auf dem Wasser stärker und billiger. **Professor Zwirbel:** bringt Münzen und verbessert Technik-Affen in seinem Kreis.
- **Mambo:** bringt Münzen und verkauft in seinem Fenster unter „Laden“ acht Gegenstände. Neue Waren öffnen mit seinem Level. Ware wählen, „Affen wählen“, dann einen Affen im Ring antippen. Geld fließt erst dann. Kleine Bildchen am Porträt zeigen, was ein Affe trägt, Antippen nennt die Dauer. In den letzten zwei Runden lässt sich nachkaufen, die neuen Runden kommen obendrauf.
- **Echo:** Seine Klangwellen treffen viele Gelees zugleich, Affen in seinem Kreis schießen schneller. Beim Großen Auftritt tanzen alle kleinen Gelees vier Sekunden auf der Stelle.
- **Endform:** Stehen drei Sternenmagier mit Stufe 5 auf drei verschiedenen Pfaden, zeigt ihr Fenster oben „Verschmelzen“. Das Fenster davor nennt den Grad, der herauskommt. Weitere Affen lassen sich dazugeben, auch später. Danach: Haltung (Von selbst, Ernten, Entfesseln), Grad gegen Münzen, zwei Fähigkeiten unten. Der Sternensturz-Knopf füllt sich golden mit dem Vorrat.

## Aufbau
- `js/config.js` Regler · `js/data/` Karte, Runden, Affen, Helden, Endformen (`endformen.js`), Erfahrung und Spielerstand (`erfahrung.js`, Klasse `Profil`), Level, Goldnüsse und Wissen (`wissen.js`), Sofort-Affen (`sofort.js`), Gelees · `js/sim/world.js` Regeln ohne Grafik (20-ms-Schritte, Befehle über `w.do`, Ereignisse in `w.ev`)
- `js/render/`: `kit.js` Formen-Baukasten, `monkeys.js` bis `monkeys4.js` Affen und alle Ausbau-Teile, `monkeys5.js` Pepita, Koralle und Zwirbel, `monkeys6.js` die vier Helfer, `monkeys7.js` Mambo und Echo, `monkeys8.js` Zwillenschütze, Honigsammler und Blitzschamane, `monkeys9.js` Braumeister, Rankenflüsterer und Titan-Gorilla, `monkeys10.js` Bruno und Suri, `monkeys11.js` Luna, Pip und Pop, `helden2.js` ihre Schläge, Hiebe, Sonnenstrahlen und das Lichtseil, `wald.js` Kiesel, Honig, Blitze, Tränke, Hecken, Ranken, Frösche und Titanwellen, `laden.js` Münzwurf, Gegenstände, Teppich, Schutzkuppel und Klangwellen, `helfer.js` Körbe, Dornen, Fallen, Geschütze und Glas, `helden.js` ihre Würfe und Fähigkeiten, `technik.js` Flug, Geschosse, Wasserstrahl und Zielpunkte, `see.js` Salven, Schnüre, Netze und Ketten, `landschaft.js` Boden, Wasser und Kulisse je Karte, `himmel.js` Himmelsweber und Sternenrochen, `stage.js` Bühne, Licht und Kamera, `fx.js` Gelees/Spritzer/Bodenzeichen, `view.js` Ereignisse → Bild
- `js/render/menue.js` Dorf und Heldenhalle in 3D auf derselben Zeichenfläche (nur im Menü) · `js/ui/menue.js` Blättervorhang, Heldenhalle, Sammelalbum, Truhe
- `js/ui/hud.js` Anzeigen und Fenster · `js/ui/tips.js` Einstiegshinweise · `js/main.js` Ablauf, Eingabe, Qualitätsregelung · `js/save.js` zwei Speicherplätze je Karte mit Prüfsumme · `js/audio.js` Töne und Musik

## Prüfen
- `node --test tools/test.mjs`
- `python3 -m http.server 8071` starten, dann `PART=1 node tools/e2e.cjs [Bildordner]` (Teile 1–51, höchstens vier gleichzeitig, rund 6 Minuten)
- `node tools/balance.mjs 12 0/4` (Leicht, Teil 0–3 parallel rund 35 s), `… 12 0/4 mittel` oder `schwer` (planender Bot), `… 20 0/4 schwer anf` (Anfänger), `NEU=1 …` (Planer nur mit den Affen aus Schritt 5) oder `NEU=2 …` (gemischt), `KARTE=fluss …` (andere Karte), `NEU=3 …` (mit Kapitän und Angler), `HELD=pepita …` (anderer Held; bei Mambo kauft der Bot ein, `LADEN=0` schaltet das ab), `MIT="dorf:0:1@4" …` (Helfer an dieser Stelle in den Plan), `HOF=0:1:6:.35:2 …` (Obstbauern ab Runde 6 mit 35 % der Ausgaben), `WISSEN=alle …` oder `WISSEN=halb …` (mit gelerntem Wissen), `HIM=1 … 12 0/4 schwer` (Bot mit Ziel Himmelsweber), `EP=1 … 6 0/4 weg` (sechs Partien hintereinander mit Freischalten)
- Neuer Affe oder Held: Daten in `js/data/`, Figur `MAKE.<id>` und Haltung in `monkeys4.js`, Ereignisse in `view.on`, Ton in `main.js` `sound(e)`, Bild in `assets/cards.jpg`
- Neues Wissen: Feld in `BAUM` in `js/data/wissen.js`, Wirkung in `WERT` oder über `w.hat(id)` in `world.js`. Ein Test prüft, dass jedes Feld wirklich etwas ändert
- Neue Karte: Eintrag in `js/data/map.js` (Weg, `wasser`, `lava`, `nebel`, `fels`, gute Plätze), Aussehen über die Kennung in `LOOK2`, `MALE2`, `BAU2` und `HIND2` in `landschaft2.js` (die ersten sieben in `landschaft.js`), Vorschaubild in `assets/karten.jpg` (ein Feld je Karte, dazu `1000%` in style.css). Einzelbild: `tools/szene.html?map=strand&t=0`
- `tools/alt-runden.mjs`: Runden aus v0.2.0. Ein Test spielt sie nach und fällt auf, wenn sich die ersten vier Affen ungewollt ändern
- Ansehen: `tools/gallery.html?set=nuss:500,trommel:050,kiko:400,himmel:300,rochen:1`, `tools/szene.html?r=30&t=9&set=nuss:300@151,228`
- Test-Zugriff im Browser: `window.JPD` (`JPD.app.manual = 1`, dann `JPD.step(Sekunden)`)
- Nach jeder Änderung `CACHE` in `sw.js` erhöhen, neue Dateien in `FILES` (ein Test prüft die Liste).

## Herkunft
- Figuren, Gelees, Landschaft, Töne und Musik entstehen im Code. Titelbild, Kartenporträts und Geleebilder stammen aus den Bildern in `docs/vorlagen/`, die der Eigentümer mit ChatGPT erstellt hat. Nummer 10 bis 44 zeigen alle weiteren Affen, Helden und Endformen. Im Spiel stecken davon bisher Bild 10 (Himmelsweber), 11 (Schattenaffe) und 12 (Schattenpudding, Gelee-Kaiser) sowie 13 bis 37 (alle weiteren Affen und Helden). 38 bis 44 zeigen die sieben weiteren Endformen, sie sind noch nicht gebaut.
- three.js r160 (MIT, `lib/LICENSE-three.txt`), Schriften Lilita One und Nunito (OFL, `assets/OFL-*.txt`).
