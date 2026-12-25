# Jungle Pop Defense

Eigenes Tower-Defense: freche Affen gegen Gelee-Monster in Schichten. Querformat, iPhone zuerst.
Spielen: https://alexdik7.github.io/Gaming-Gang/junglepop/ · Plan: `docs/PLAN.md` · Balance und Prüfergebnisse: `docs/BALANCE.md`

**Stand v0.6.0 = Schritt 3 von 9, aus Schritt 4 ist die Erfahrung schon drin. Neu: Tempo der Gelees im Verhältnis wie bei Bloons TD 6, vier Figuren nach den neuen Zeichnungen:** Karte Lichtung, Leicht 40 / Mittel 60 / Schwer 80 Runden, 6 Affen mit 90 Ausbauten, Held Kiko (Level 1–20), Endform Himmelsweber (Grad 1–100), 10 Fähigkeiten, 6 Geleefarben, 5 besondere Gelees, 3 Zusätze, 5 große Brocken, Speichern, offline spielbar.

## Bedienung
- **Eine Zeile unten:** links die Fähigkeiten, rechts Leben, Münzen, Runde und Pause. Auf der Karte liegt nichts, das prüft der Browsertest auf fünf Größen.
- **Aufstellen:** Karte ziehen oder antippen. Loslassen auf Grün baut. Auf Rot bleibt der Affe liegen, ein Wisch irgendwo auf der Karte schiebt ihn mit einem Drittel der Fingergeschwindigkeit, Loslassen auf Grün baut.
- **Abbrechen:** roter Knopf, zurück in die Leiste ziehen oder zweiter Finger. Kostet nie etwas.
- **Pause → Bedienung:** Feinschieben (an), Mit Haken bestätigen (aus), Einrasten (aus). „Autostart“ steht im Pausemenü.
- **Held:** Karte ganz oben in der Leiste, einer pro Partie. Danach zeigt sie sein Level und öffnet sein Fenster. Erfahrung gibt es nach jeder Runde (`40 + 12 × Runde`), das nächste Level lässt sich auch kaufen.
- **Schwierigkeit:** Wahl vor jeder neuen Partie. Alle drei sind von Anfang an offen, ein Stern zeigt gewonnene.
- **Neue Gelees** stellt ein Hinweis in der Pause davor vor. Der Autostart wartet so lange.
- **Mehr Fähigkeiten als Platz:** ein Pfeilknopf blättert weiter und zeigt, wie viele auf den anderen Seiten bereit sind.
- **Fähigkeiten:** Affe ab Stufe 4 im mittleren Pfad, Kiko mit Level 3 und 10. Tippen löst aus (nur in der Runde), 0,3 s halten zeigt die Affen dazu. Feste Plätze in der Reihenfolge des Freischaltens. Haben mehrere Affen dieselbe, zählt jeder eigene Wartezeit, der am längsten bereite ist zuerst dran.

- **Erfahrung (EP):** Am Anfang sind alle Ausbauten gesperrt. Jede geschaffte Runde gibt eine feste Menge EP, verteilt nach dem Geld, das in den Affenarten steckt. Damit wird jede Stufe einmal freigeschaltet, im Ausbau-Fenster (blauer Knopf, blauer Stern über dem Affen) oder auf dem Titel unter „Affen“. Freigeschaltet bleibt freigeschaltet, gekauft wird danach wie immer mit Münzen. Helden sammeln keine EP.
- **Tempo der Gelees:** Jede Farbe hat ihr eigenes Tempo, gemessen an Kirsche: Orange 1,4 · Zitrone 1,8 · Limette 3,2 · Blaubeere und Traube 3,5. Schnelle Gelees neigen sich nach vorn und ziehen Wölkchen nach.
- **Gelees ohne Lebensbalken:** Farbe = Schichten. Große Brocken zeigen den Schaden in vier Zuständen, bei 75, 50 und 25 % bricht ein Stück heraus. Kandis und Dose bekommen Risse.
- **Endform:** Stehen drei Sternenmagier mit Stufe 5 auf drei verschiedenen Pfaden, zeigt ihr Fenster oben „Verschmelzen“. Das Fenster davor nennt den Grad, der herauskommt. Weitere Affen lassen sich dazugeben, auch später. Danach: Haltung (Von selbst, Ernten, Entfesseln), Grad gegen Münzen, zwei Fähigkeiten unten. Der Sternensturz-Knopf füllt sich golden mit dem Vorrat.

## Aufbau
- `js/config.js` Regler · `js/data/` Karte, Runden, Affen, Helden, Endformen (`endformen.js`), Erfahrung (`erfahrung.js`, Klasse `Profil`), Gelees · `js/sim/world.js` Regeln ohne Grafik (20-ms-Schritte, Befehle über `w.do`, Ereignisse in `w.ev`)
- `js/render/`: `kit.js` Formen-Baukasten, `monkeys.js` und `monkeys2.js` Affen und alle Ausbau-Teile, `himmel.js` Himmelsweber und Sternenrochen, `stage.js` Landschaft und Kamera, `fx.js` Gelees/Spritzer/Bodenzeichen, `view.js` Ereignisse → Bild
- `js/ui/hud.js` Anzeigen und Fenster · `js/ui/tips.js` Einstiegshinweise · `js/main.js` Ablauf, Eingabe, Qualitätsregelung · `js/save.js` zwei Speicherplätze mit Prüfsumme · `js/audio.js` Töne und Musik

## Prüfen
- `node --test tools/test.mjs`
- `python3 -m http.server 8071` starten, dann `PART=1 node tools/e2e.cjs [Bildordner]` (Teile 1–8, höchstens vier gleichzeitig, rund 65 s)
- `node tools/balance.mjs 12 0/4` (Leicht, Teil 0–3 parallel rund 35 s), `… 12 0/4 mittel` oder `schwer` (planender Bot), `… 20 0/4 schwer anf` (Anfänger), `HIM=1 … 12 0/4 schwer` (Bot mit Ziel Himmelsweber), `EP=1 … 6 0/4 weg` (sechs Partien hintereinander mit Freischalten)
- Neuer Affe oder Held: Daten in `js/data/`, Figur `MAKE.<id>` in `monkeys2.js`, Ereignisse in `view.on`, Ton in `main.js` `sound(e)`, Bild in `assets/cards.jpg`
- `tools/alt-runden.mjs`: Runden aus v0.2.0. Ein Test spielt sie nach und fällt auf, wenn sich die ersten vier Affen ungewollt ändern
- Ansehen: `tools/gallery.html?set=nuss:500,trommel:050,kiko:400,himmel:300,rochen:1`, `tools/szene.html?r=30&t=9&set=nuss:300@151,228`
- Test-Zugriff im Browser: `window.JPD` (`JPD.app.manual = 1`, dann `JPD.step(Sekunden)`)
- Nach jeder Änderung `CACHE` in `sw.js` erhöhen, neue Dateien in `FILES` (ein Test prüft die Liste).

## Herkunft
- Figuren, Gelees, Landschaft, Töne und Musik entstehen im Code. Titelbild, Kartenporträts und Geleebilder stammen aus den Bildern in `docs/vorlagen/`, die der Eigentümer mit ChatGPT erstellt hat. Nummer 10 bis 44 zeigen alle weiteren Affen, Helden und Endformen. Im Spiel stecken davon bisher Bild 10 (Himmelsweber), 11 (Schattenaffe) und 12 (Schattenpudding, Gelee-Kaiser), 13 bis 44 sind noch nicht gebaut.
- three.js r160 (MIT, `lib/LICENSE-three.txt`), Schriften Lilita One und Nunito (OFL, `assets/OFL-*.txt`).
