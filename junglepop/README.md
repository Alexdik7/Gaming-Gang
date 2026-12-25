# Jungle Pop Defense

Eigenes Tower-Defense: freche Affen gegen Gelee-Monster in Schichten. Querformat, iPhone zuerst.
Spielen: https://alexdik7.github.io/Gaming-Gang/junglepop/ · Plan: `docs/PLAN.md` · Balance und Prüfergebnisse: `docs/BALANCE.md`

**Stand v0.2.0 = Schritt 1 von 9 (Spielkern) mit neuer Bedienung:** Karte Lichtung, Leicht, 40 Runden, 4 Affen mit 60 Ausbauten, 6 Geleefarben, 4 Fähigkeiten, Speichern, offline spielbar.

## Bedienung
- **Eine Zeile unten:** links die Fähigkeiten, rechts Leben, Münzen, Runde und Pause. Auf der Karte liegt nichts, das prüft der Browsertest auf fünf Größen.
- **Aufstellen:** Karte ziehen oder antippen. Loslassen auf Grün baut. Auf Rot bleibt der Affe liegen, ein Wisch irgendwo auf der Karte schiebt ihn mit einem Drittel der Fingergeschwindigkeit, Loslassen auf Grün baut.
- **Abbrechen:** roter Knopf, zurück in die Leiste ziehen oder zweiter Finger. Kostet nie etwas.
- **Pause → Bedienung:** Feinschieben (an), Mit Haken bestätigen (aus), Einrasten (aus). „Autostart“ steht im Pausemenü.
- **Fähigkeiten:** Affe ab Stufe 4 im mittleren Pfad. Tippen löst aus (nur in der Runde), 0,3 s halten zeigt die Affen dazu. Feste Plätze in der Reihenfolge des Freischaltens. Haben mehrere Affen dieselbe, zählt jeder eigene Wartezeit, der am längsten bereite ist zuerst dran.

## Aufbau
- `js/config.js` Regler · `js/data/` Karte, Runden, Affen · `js/sim/world.js` Regeln ohne Grafik (20-ms-Schritte, Befehle über `w.do`, Ereignisse in `w.ev`)
- `js/render/`: `kit.js` Formen-Baukasten, `monkeys.js` Affen und alle Ausbau-Teile, `stage.js` Landschaft und Kamera, `fx.js` Gelees/Spritzer/Bodenzeichen, `view.js` Ereignisse → Bild
- `js/ui/hud.js` Anzeigen und Fenster · `js/ui/tips.js` Einstiegshinweise · `js/main.js` Ablauf, Eingabe, Qualitätsregelung · `js/save.js` zwei Speicherplätze mit Prüfsumme · `js/audio.js` Töne und Musik

## Prüfen
- `node --test tools/test.mjs`
- `python3 -m http.server 8071` starten, dann `PART=1 node tools/e2e.cjs [Bildordner]` (Teile 1–5, parallel rund 35 s)
- `node tools/balance.mjs 25 0/4` (Teil 0–3 parallel rund 25 s)
- Ansehen: `tools/gallery.html?set=nuss:500,trommel:050`, `tools/szene.html?r=30&t=9&set=nuss:300@151,228`
- Test-Zugriff im Browser: `window.JPD` (`JPD.app.manual = 1`, dann `JPD.step(Sekunden)`)
- Nach jeder Änderung `CACHE` in `sw.js` erhöhen, neue Dateien in `FILES` (ein Test prüft die Liste).

## Herkunft
- Figuren, Gelees, Landschaft, Töne und Musik entstehen im Code. Titelbild, Kartenporträts und Geleegesichter stammen aus den Bildern in `docs/vorlagen/`, die der Eigentümer mit ChatGPT erstellt hat.
- three.js r160 (MIT, `lib/LICENSE-three.txt`), Schriften Lilita One und Nunito (OFL, `assets/OFL-*.txt`).
