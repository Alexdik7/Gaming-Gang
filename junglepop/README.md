# Jungle Pop Defense

Eigenes Tower-Defense: freche Affen gegen Gelee-Monster in Schichten. Querformat, iPhone zuerst.
Spielen: https://alexdik7.github.io/Gaming-Gang/junglepop/ · Plan: `docs/PLAN.md` · Balance und Prüfergebnisse: `docs/BALANCE.md`

**Stand v0.1.0 = Schritt 1 von 9 (Spielkern):** Karte Lichtung, Leicht, 40 Runden, 4 Affen mit 60 Ausbauten, 6 Geleefarben, 2 Fähigkeiten, Speichern, offline spielbar.

## Aufbau
- `js/config.js` Regler · `js/data/` Karte, Runden, Affen · `js/sim/world.js` Regeln ohne Grafik (20-ms-Schritte, Befehle über `w.do`, Ereignisse in `w.ev`)
- `js/render/`: `kit.js` Formen-Baukasten, `monkeys.js` Affen und alle Ausbau-Teile, `stage.js` Landschaft und Kamera, `fx.js` Gelees/Spritzer/Bodenzeichen, `view.js` Ereignisse → Bild
- `js/ui/hud.js` Anzeigen und Fenster · `js/ui/tips.js` Einstiegshinweise · `js/main.js` Ablauf, Eingabe, Qualitätsregelung · `js/save.js` zwei Speicherplätze mit Prüfsumme · `js/audio.js` Töne und Musik

## Prüfen
- `node --test tools/test.mjs`
- `python3 -m http.server 8071` starten, dann `PART=1 node tools/e2e.cjs [Bildordner]` (Teile 1–4, parallel rund 45 s)
- `node tools/balance.mjs 25 0/4` (Teil 0–3 parallel rund 25 s)
- Ansehen: `tools/gallery.html?set=nuss:500,trommel:050`, `tools/szene.html?r=30&t=9&set=nuss:300@151,228`
- Test-Zugriff im Browser: `window.JPD` (`JPD.app.manual = 1`, dann `JPD.step(Sekunden)`)
- Nach jeder Änderung `CACHE` in `sw.js` erhöhen, neue Dateien in `FILES` (ein Test prüft die Liste).

## Herkunft
- Figuren, Gelees, Landschaft, Töne und Musik entstehen im Code. Titelbild, Kartenporträts und Geleegesichter stammen aus den Bildern in `docs/vorlagen/`, die der Eigentümer mit ChatGPT erstellt hat.
- three.js r160 (MIT, `lib/LICENSE-three.txt`), Schriften Lilita One und Nunito (OFL, `assets/OFL-*.txt`).
