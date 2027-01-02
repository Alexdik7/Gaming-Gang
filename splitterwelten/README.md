# Splitterwelten v0.1.0

3D-Blockwelt fürs iPhone im Querformat. Plan und Entscheidungen: `docs/PLAN.md`.

## Aufbau
- `js/data/blocks.js`: Baustoffe (`neu(...)`) und Bauformen. Ein Feld ist EINE Zahl: Stoff (9 Bit), Form (4), Lage (3). Jeder Stoff kann jede Form. Neue Stoffe nur ans ENDE hängen, sonst stimmen gespeicherte Welten nicht mehr.
- `js/world/`: `gen.js` Gelände aus dem Startwert, `mesh.js` Licht und Netz, `worker.js` rechnet beides nebenher, `welt.js` Kopie im Spiel. Ändern nur über `welt.setz([[x, y, z, wert]])` (später der Befehl fürs Zusammenspiel).
- `js/sim/koerper.js`: Laufen, Zielen, Bauplatz, Folgen – ohne Bild, daher testbar.
- `js/render/`: `texturen.js` malt alle Oberflächen, `licht.js` Shader, Himmel, Wasser, Schatten, `figur.js` Hauptfigur und Hacke.
- `js/ui/`: `eingabe.js` Finger, `hud.js` Gürtel/Beutel/Formen, `menue.js` Fenster. `js/save.js`: IndexedDB `splitterwelten` (`welten`, `teile` = nur Änderungen).

## Prüfen
- `node --test splitterwelten/tools/test.mjs`
- `TEIL=a|b|c node splitterwelten/tools/e2e.cjs [Bildordner]` gleichzeitig starten (je unter 1 min, eigener Server)
- Adresse mit `?test` hält die Zeit an, `SPW.schritt(.05)` rechnet weiter. Am Rechner: WASD, Maus, 1–7, E Beutel, F Form, V Blick.

## Stolperfallen
- `CACHE` in `sw.js` bei jeder Änderung erhöhen, neue Dateien in `FILES`.
- Änderungen am Generator verändern auch bestehende Welten an unberührten Stellen.
- Zielen nie mit der wackelnden Kamera rechnen (`ziel()`), sonst springt das Ziel beim Abbauen.
- Schrägen, Platten und Treppen lassen kein Licht durch (`ART` 2 in `mesh.js`), damit Dächer innen dunkel sind.
- Glieder der Figur: nach vorn ist positives `rotation.x`.

## Bekannte Grenzen
Nie auf einem echten iPhone gemessen. Wasser fließt nur einfach nach. Noch kein Werktisch, keine Wesen, kein Schaden.
