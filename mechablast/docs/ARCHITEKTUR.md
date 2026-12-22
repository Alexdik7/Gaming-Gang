# Architektur, Entscheidungen, Fahrplan

## Technik-Entscheidung (bewusste Abweichung vom Vorschlag „TypeScript + React + R3F“)

Gewählt: **Vanilla-JS-Module + three.js r160 (lokal in `lib/`) + DOM/CSS-Oberfläche, ohne Build-Schritt.**

| Grund | Erklärung |
|---|---|
| Auslieferung | GitHub Pages liefert das Repo unverändert aus. Ohne Build gibt es keinen Workflow, der brechen kann, und jede Datei ist direkt prüfbar. |
| iPhone-Web-App | Wenige, kleine Dateien, offline über den Service Worker. Keine Framework-Laufzeit. |
| Spielschleife | Ein Tower-Defense läuft Bild für Bild. React würde hier nur Re-Render-Probleme erzeugen; das HUD ändert gezielt einzelne Texte/Klassen. |
| Einheitlich | Alle anderen Spiele im Repo sind so gebaut (Tests, Werkzeuge, Service Worker übertragbar). |

TypeScript ließe sich später ohne Umbau ergänzen (JSDoc-Typen + `tsc --checkJs`). Ein Desktop-Paket (Electron/Tauri) kann denselben Ordner unverändert laden.

## Schichten

```
js/config.js          alle Balance-Regler, Schwierigkeiten, Pfadfarben
js/data/              Roboter, Gegner, Wellen, Karten – reine Daten
js/sim/world.js       Regeln ohne DOM/three.js, fester Zeitschritt 1/60 s, meldet alles über Ereignisse (world.ev)
js/render/            build.js (Rig-Baukasten) · robots.js (Baupläne + Animationen) · enemies.js (Instancing + Boss-Rigs)
                      fx.js (gepoolte Effekte) · mapview.js · stage.js (Renderer/Kamera) · view.js (Welt → Bild + Ton) · showcase.js (Hangar, Vorschau)
js/audio/audio.js     WebAudio-Synthese: Effekte je Roboter/Stufe, Warnungen, Musik-Schleifen
js/ui/                menu.js (Hauptmenü) · hud.js (Einsatz-Oberfläche)
js/save.js            Spielstand (localStorage)
js/main.js            Start, Spielschleife, Verdrahtung, Testzugang window.MB
```

Regeln: Die Simulation kennt keine Darstellung (läuft in Node für Tests und Bot). Die Oberfläche ändert die Welt nur über Befehle (`place/upgrade/sell/move/setMode/ability/startWave`). Die Ansicht liest die Welt und reagiert auf Ereignisse.

## Roboter-System

- **Bauteile:** `tools/parts.py` zerlegt CC0-Modelle in starre Teile je Gelenk → `assets/parts.bin` (Farbrollen statt Farben, Helligkeit und Schatten eingebacken). Im Bauplan: `r.part(gelenk, name, pos, palette, { s, r })`, Paletten über `pal({ rolle: [dunkel, hell, leuchten, gain] })`.
- **Rig:** benannte Gelenke mit Ruhepose; alles wird zu EINEM starren SkinnedMesh verschmolzen (2 Zeichenaufrufe je Roboter: Lack + Leuchten), die Geometrie je Typ und Ausbaustufe geteilt (`GEO`). Lack = MeshStandardMaterial mit Umgebungslicht (`useEnv`, je Renderer eins).
- **Takt:** `w.t` zählt die Nachladezeit, das Ausholen liegt darin. Folgen unter `BAL.minGap` werden zu stärkeren Einzelschüssen gebündelt.
- **Module:** Ausbauteile sind eigene Gelenke (`rig.mod`), die beim Kauf sichtbar ausfahren. Der Bauplan liest die Stufen `[A, B, C]` – jede Stufe fügt Teile hinzu oder ersetzt sie.
- **Animation:** prozedural aus einem Zustandsobjekt (Leerlauf, Zielerfassung, Ausrichten, Aufladen, Rückstoß je Lauf, Nachladen, Wurf, Treffer/Störung, Fähigkeit, Aufklappen beim Landen, Upgrade, Laufen beim Versetzen, Einklappen beim Verkauf).
- **Mündungen:** Geschosse und Mündungsfeuer starten an der echten Weltposition des Lauf-Gelenks.

## Leistung

Gegner als `InstancedMesh` je Bauteil, Partikel/Trümmer/Ringe/Strahlen aus festen Pools, Schatten als Scheiben, keine Schattenkarten, kein Nachbearbeitungs-Pass, Auflösung passt sich automatisch an (2 → 1,5 → 1). Offener Punkt: Roboter kosten je Gelenk zwei Zeichenaufrufe – bei Bedarf starre Gelenke zusammenfassen.

## Fahrplan

| Phase | Inhalt | Stand |
|---|---|---|
| 1 Konzept | GDD, Styleguide, Technik-Entscheidung | ✅ |
| 2 Kern | Simulation, Wellen, Platzieren, Wirtschaft, Sieg/Niederlage, Tests | ✅ |
| 3 Roboter | vier Roboter mit Rig, 60 Ausbauten, Animationen, Fähigkeiten | ✅ erster Stand |
| 4 Gegner + Bosse | 10 Typen, 2 Bosse mit Phasen | ✅ erster Stand |
| 5 Oberfläche | Hauptmenü, Hangar, Codex, HUD, Upgrade-Fenster, Drag-and-drop | ✅ |
| 6 Karten + Modi | 3 Karten, 3 Schwierigkeiten, Endlos | ✅ |
| 7 Ton | Effekte, Warnungen, Musik (synthetisch) | ✅ erster Stand |
| 8 Qualität | Regel-Tests, Browser-Tests, Layout in 5 Größen, Leistungsmessung | ✅ automatisiert · ⏳ echtes iPhone |
| 9 Feinschliff | Balance nach Spielrunden, Animationen verfeinern, Tutorial, weitere Roboter/Karten, Meta-Fortschritt | ⏳ |
