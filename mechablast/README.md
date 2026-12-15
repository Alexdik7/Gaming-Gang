# MECHA BLAST Tower Defense

3D-Tower-Defense im Cartoon-Sci-Fi-Stil: Die **Blast-Brigade** (modulare Kampfroboter) verteidigt Novakron gegen die **Schrott-Legion**.
Eigene Welt, eigene Figuren, kein Fremdmaterial – alle Modelle, Animationen, Effekte und Töne entstehen im Code.

**Stand: v0.1.0 – erster vollständig spielbarer Meilenstein** (Branch `mecha-blast`).

## Starten

```bash
cd mechablast && python3 -m http.server 8060   # dann http://localhost:8060
```

Kein Build, keine Installation. Nach dem Zusammenführen nach `main` läuft das Spiel über GitHub Pages unter `…/Gaming-Gang/mechablast/` und lässt sich auf dem iPhone „Zum Home-Bildschirm“ hinzufügen.

## Was drin ist

| Bereich | Inhalt |
|---|---|
| Roboter | FLITZ (Scout), BOLLWERK (Heavy), FUNKE (Support) – je 3 Pfade × 5 Stufen = 45 Ausbauten, jede Stufe baut sichtbare Teile ans Modell. Mehrpfad-Regel: ein Pfad bis 5, ein zweiter bis 2. |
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
node --test tools/test.mjs              # 18 Regel-Tests der Simulation
node tools/balance.mjs                  # Bot spielt alle Karten/Modi
node tools/e2e.cjs [Bildordner]         # 74 Browser-Prüfungen (Server auf 8060 nötig)
node tools/icon.cjs                     # App-Symbole neu erzeugen
```

Im Browser: `MB.start('neon','normal')`, `MB.world`, `MB.step(sek)`. Modell-Galerie: `tools/gallery.html?r=flitz`.

## Erweitern

- **Neuer Roboter:** Eintrag in `js/data/robots.js` (Werte, 3 Pfade × 5 Stufen) + Bauplan in `js/render/robots.js` (`BLUEPRINTS`). Leiste, Hangar, Upgrade-Fenster und Speicher nehmen ihn automatisch auf.
- **Neuer Gegner:** `js/data/enemies.js` + Aussehen in `js/render/enemies.js` (`DEF`), dann in `js/data/waves.js` verwenden.
- **Neue Karte:** Eintrag in `js/data/maps.js` (Wegpunkte, Sperrflächen, Thema).
- **Balance:** alle Regler in `js/config.js`.
- Bei jeder Änderung `CACHE` in `sw.js` erhöhen, neue Dateien in `FILES` eintragen.

## Ehrliche Grenzen (v0.1.0)

- **Modelle sind prozedural** (aus Grundkörpern im Code, mit echter Gelenk-Hierarchie und Andockpunkten), keine handmodellierten GLB-Dateien mit Skelett-Skinning. Die Architektur lässt GLB-Modelle später zu (`buildRobot` ist die einzige Stelle).
- **Balance ist ein erster Stand** aus Bot-Läufen: Leicht ist eher zu leicht, Normal wird ab Welle 30 hart, Schwer ist sehr hart. Echte Spielrunden fehlen noch.
- **Leistung** wurde nur im Software-Renderer gemessen (Simulation 0,04 ms je Schritt; 30 voll ausgebaute Roboter = ca. 860 Zeichenaufrufe). Auf dem iPhone noch ungetestet.
- **Ton** ist synthetisch (WebAudio), Musik sind kurze Schleifen. Leerlauf-Geräusche der Roboter fehlen noch.
- Hochformat funktioniert (Karte gedreht), Querformat ist die empfohlene Haltung.
- Noch nicht gebaut: weitere Roboterklassen, Meta-Fortschritt (Freischaltungen), Tutorial, Koop.

Weitere Unterlagen: `docs/GDD.md` (Spielkonzept), `docs/STYLEGUIDE.md` (Aussehen), `docs/ARCHITEKTUR.md` (Technik, Entscheidungen, Fahrplan).
