# MECHA BLAST Tower Defense

3D-Tower-Defense im Cartoon-Sci-Fi-Stil: Die **Blast-Brigade** (modulare Kampfroboter) verteidigt Novakron gegen die **Schrott-Legion**.
Eigene Welt, eigene Figuren. Roboter und Gegner sind aus gemeinfreien 3D-Bauteilen (CC0, siehe `assets/LIZENZEN.md`) zusammengebaut und eigens bemalt; Animationen, Karten, Effekte und Töne entstehen im Code.

**Stand: v0.5.0 – vierter Roboter LUCHS (Scharfschütze), Werkstatt mit dauerhaften Verbesserungen** (live über GitHub Pages).

## Starten

```bash
cd mechablast && python3 -m http.server 8060   # dann http://localhost:8060
```

Kein Build, keine Installation. Live: https://alexdik7.github.io/Gaming-Gang/mechablast/ – lässt sich auf dem iPhone „Zum Home-Bildschirm“ hinzufügen.

## Was drin ist

| Bereich | Inhalt |
|---|---|
| Roboter | FLITZ (Scout), BOLLWERK (Heavy), FUNKE (Support), LUCHS (Sniper) – je 3 Pfade × 5 Stufen = 60 Ausbauten, jede Stufe baut sichtbare Teile ans Modell. Mehrpfad-Regel: ein Pfad bis 5, ein zweiter bis 2. |
| Fähigkeiten | 10 aktive Fähigkeiten (Hyper-Speed, Plasmastoß, Phasenmantel, Overdrive, Raketenhagel, Titanschuss, Schockwelle, Überladung, EMP-Welle, Reparaturimpuls) |
| Gegner | 10 Typen (schnell, gepanzert, schwer, getarnt, fliegend, Reparatur, Störer, Elite mit Schild, Schwarmmutter …) + 2 Bosse mit je 3 Phasen und Vorwarnungen |
| Karten | Neonhafen, Schmelzwerk, Dünenposten – eigenes Thema, eigener Weg, eigene Hindernisse |
| Modi | Leicht (30 Wellen), Normal (40), Schwer (40), danach Endlos |
| Bedienung | Ziehen aus der Leiste **oder** antippen und aufs Feld tippen; Vorschau mit Reichweite, Grün/Rot, gesperrte Flächen eingefärbt; Auswählen, Versetzen, Verkaufen, Zielwahl |
| Oberfläche | Hauptmenü mit 3D-Hangar, Einsatzwahl, Roboter-Hangar (Ausbau am Modell ansehen), Codex, Einstellungen; HUD mit schmaler Kopfleiste und Seitenleiste – die Karte bleibt immer frei |
| Technik | Offline-Web-App (Manifest + Service Worker), Spielstand im Browser, Auto-Grafikqualität |

Tasten: Leertaste = Welle/Tempo · 1–3 = Roboter · Y/X/C = Pfad A/B/C · T = Zielwahl · Entf = Verkaufen · P = Pause · Esc = Abbrechen.

## Prüfen

```bash
node --test tools/test.mjs              # 21 Regel-Tests der Simulation
node tools/balance.mjs                  # Bot spielt alle Karten/Modi
node tools/e2e.cjs [Bildordner]         # 88 Browser-Prüfungen (Server auf 8060 nötig; PART=1, 2, 3 parallel startbar)
node tools/icon.cjs                     # App-Symbole neu erzeugen
```

Im Browser: `MB.start('neon','normal')`, `MB.world`, `MB.step(sek)`. Modell-Galerie: `tools/gallery.html?r=flitz`.

## Erweitern

- **Neuer Roboter:** Eintrag in `js/data/robots.js` (Werte, 3 Pfade × 5 Stufen) + Bauplan in `js/render/robots.js` (`BLUEPRINTS`). Leiste, Hangar, Upgrade-Fenster und Speicher nehmen ihn automatisch auf.
- **Neuer Gegner:** `js/data/enemies.js` + Aussehen in `js/render/enemies.js` (`DEF`), dann in `js/data/waves.js` verwenden.
- **Neue Karte:** Eintrag in `js/data/maps.js` (Wegpunkte, Sperrflächen, Thema).
- **Balance:** alle Regler in `js/config.js`.
- Bei jeder Änderung `CACHE` in `sw.js` erhöhen, neue Dateien in `FILES` eintragen.

## Ehrliche Grenzen (v0.5.0)

- **Robotermodelle:** starre Bauteile an Gelenken (für Roboter passend), kein weiches Haut-Skinning. Gegner werden als Massen-Instanzen gezeichnet und haben nur schwingende Beine bzw. Rotoren.
- **Balance nur per Bot geprüft:** Leicht gewinnt der Bot mit 128–150 Kernenergie (weiter eher leicht), Normal entscheidet sich am Endboss (mit Ziel „Stärkster“ schlagbar), Schwer endet meist zwischen Welle 29 und 40. Echte Spielrunden fehlen.
- **Leistung** nur im Software-Renderer gemessen: 30 voll ausgebaute Roboter = ca. 140 Zeichenaufrufe (vorher 850), dafür ca. 420.000 Dreiecke (vorher 170.000) und dort 180 statt 71 ms je Bild. Auf dem iPhone noch ungetestet.
- **Ton** ist synthetisch (WebAudio), Musik sind kurze Schleifen. Leerlauf-Geräusche der Roboter fehlen noch.
- Hochformat funktioniert (Karte gedreht), Querformat ist die empfohlene Haltung.
- Noch nicht gebaut: weitere Roboterklassen, Meta-Fortschritt (Freischaltungen), geführtes Tutorial (es gibt nur Hinweistexte), Koop.

Weitere Unterlagen: `docs/GDD.md` (Spielkonzept), `docs/STYLEGUIDE.md` (Aussehen), `docs/ARCHITEKTUR.md` (Technik, Entscheidungen, Fahrplan).
