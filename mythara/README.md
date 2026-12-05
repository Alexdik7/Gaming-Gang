# Mythara – Das Erbe der Sturmwächter

Kreaturen-Abenteuer mit eigener Technik (kein Fork). Vanilla-JS-Module + Canvas 2D, kein Build. Vision und Fahrplan: `docs/VISION.md`.

## Stand v0.1.0 (Vorschau Kapitel 1)
- Oberwelt: Dorf Lindenhain, Lindenpfad, 5 Innenräume; Tag/Nacht mit Lichtschicht, leuchtende Fenster und Laternen.
- Bewegung: Laufen, Reiten (Windpfeife), Schneiden (Rankenklinge) mit Helfer-Kreatur und Blätter-Partikeln.
- Kampf (`js/battle/battle.js`): lebende Kreaturen aus Teilen (`art/beasts.js`), Effekte je Attackenart, Schadenszahlen, EP/Level/Entwicklung, Fangen mit Siegelstein, Wechseln, Beutel, Flucht, Duelle mit mehreren Gegnern.
- 12 Mythen, 24 Attacken, 9 Typen; Starterwahl, Rivale Tovin, erste Nebenquest mit Folgen (Sturmfalke → `flags.falke`), drei Fraktionen mit Ruf.

## Aufbau
- `js/engine.js` Schleife, Szenenstapel, Eingabe, Tweens, Ton, Speichern (`mythara-save`)
- `js/art/` Pixel-Werkzeug `px.js`, Welt `tiles.js`, Menschen `actors.js`, Kreaturen `beasts.js`
- `js/world/` Karten `maps.js`, Oberwelt `world.js` · `js/story/story.js` Gespräche und Ziele
- `js/data/` Typen, Attacken, Arten, Items, Wildtabellen · `js/ui/ui.js` Fenster, Dialog, Auswahl, HUD

## Testen
`cd mythara && python3 -m http.server 8056`, dann `?dev&map=lindenpfad&x=10&y=10&t=19` (Schnellstart mit Team). Spielobjekt: `window.MY` (`MY.wild('lindenpfad')`, `MY.duel({...})`).
Bei Änderungen `CACHE` in `sw.js` erhöhen, neue Dateien in `FILES`.

## Nächste Schritte
Kapitel 1 fertig erzählen (Erlenfurt, Helix-Außenposten, Folgen der Falken-Entscheidung), Team-/Beutel-Menü, Kampf-Hintergründe je Gebiet, Musik, größere Innenräume im Hochformat.
