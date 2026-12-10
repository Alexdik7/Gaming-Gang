# Formwerk – Trainingsplaner

Web-App fürs iPhone (über „Zum Home-Bildschirm“): Ziel wählen, Trainingsplan vorschlagen lassen, anpassen, Satz für Satz durchs Training führen lassen und die eigene Entwicklung verfolgen. Schwerpunkt: **Calisthenics**. Alles läuft offline, die Daten liegen nur auf dem Gerät.

Live: https://alexdik7.github.io/Gaming-Gang/formwerk/

## Was die App kann (v0.2.0)
- **Ziel-Hierarchie:** Ziel → Schwerpunkt → Rahmen (Stand, Tage pro Woche, Ausstattung) → Planvorschlag.
  Ziele: Calisthenics (mit Skill-Schwerpunkten Muscle-up, Handstand, Front Lever, Planche, L-Sit, Pistol Squat), Muskelaufbau, Maximalkraft, Fettabbau, Ausdauer, Beweglichkeit, Allgemeine Fitness.
- **Plan anpassen:** Tage, Übungen, Reihenfolge, Sätze, Wiederholungen **oder** Zeit, Gewicht, Pause. Eigene leere Pläne möglich.
- **211 Übungen** auf Deutsch mit Filter (Bereich, Muskel, Gerät, Suche). 151 mit zwei Fotos, die als Bewegung wechseln; alle übrigen mit animierter Figur. Eigene Übungen lassen sich ergänzen.
- **Skill-Pfade:** Stufen von leicht nach schwer zum Abhaken – neue Calisthenics-Pläne setzen an der richtigen Stufe an.
- **Trainingsbegleitung:** eine Übung pro Bildschirm, „Satz fertig“, Wiederholungen/Gewicht mit Plus/Minus, Pausen-Timer, Halte-Timer mit Signalton („Ziel erreicht“), Überspringen, Zurück, Zusatzsatz. Ein laufendes Training übersteht das Schließen der App.
- **Auswertung:** jede Einheit wird gespeichert. Kalorien (Schätzung), Anstrengung 1–10, Belastung (Anstrengung × Minuten), bewegtes Gewicht, Wochen-Balken mit Tendenz, Kurve und Bestwert je Übung (besser/gleich/schwächer).
- **Sicherung:** Code kopieren und auf einem anderen Gerät laden.

## Aufbau
| Datei | Inhalt |
|---|---|
| `tools/uebungen.txt` | **Quelle der Übungen** (eine Zeile je Übung). Danach `tools/build.py` laufen lassen. |
| `js/exercises.js` | erzeugt – nicht von Hand ändern |
| `js/plans.js` | Ziele `GOALS`, Ausstattung `EQ_SETS`, Skill-Pfade `SKILLS`, Tages-Vorlagen `T`/`SPLIT`, Vorschlag `generate(o, alle)`, Vorgabe je Übung `defItem` |
| `js/stats.js` | Kalorien `kcal` (MET × kg × Stunden, mit Anstrengung gewichtet), `load`, `volume`, Bestwert `metric`, `series`, `trend` |
| `js/anim.js` | animierte Figur: Haltungen `MOVES` (Hüfte, Schulter, Hand, Fuß – Gelenke werden berechnet), Zuordnung `BY_ID`/`BY_PAT` |
| `js/store.js` | Spielstand `formwerk.save` in localStorage |
| `js/app.js` | Oberfläche: Seiten in `PAGES`, Klicks in `A` (über `data-a`), Eingaben in `C` (über `data-c`) |

Felder einer Übung: `id`, `n` Name, `p` Bewegungsmuster (z. B. `push_h`, `pull_v`, `knee`, `core_s`, `skill_fl`), `m` Muskel, `e` Gerät, `t` 1 = auf Zeit, `l` Stufe 1–3, `c` Bereich (`c` Calisthenics, `k` Kraft, `a` Ausdauer, `m` Beweglichkeit), `h` Hinweis, `img` Anzahl Fotos.

## Prüfen
```
node --test formwerk/tools/test.mjs          # Daten, alle 1.400+ Plan-Kombinationen, Auswertung
cd formwerk && python3 -m http.server 8057   # dann:
node formwerk/tools/e2e.cjs [Bildordner]     # Durchlauf im Browser, optional mit Bildschirmfotos
```
Figuren ansehen: `http://localhost:8057/tools/figuren.html` (`?alle` zeigt auch die mit Foto, `?still` Standbilder).
Übungen neu bauen: `python3 tools/build.py <exercises.json der free-exercise-db> [--bilder]`, Symbole: `node tools/icon.cjs`.
Bei Änderungen `CACHE` in `sw.js` erhöhen, neue Dateien in `FILES`.

## Quellen
Übungsauswahl und Fotos orientieren sich an der gemeinfreien **free-exercise-db** (github.com/yuhonas/free-exercise-db, Unlicense). Namen, Hinweise, Einteilung und die Calisthenics-Stufen sind eigene Arbeit.

## Fahrplan (Wünsche des Nutzers)
- [x] v0.1/0.2: Ziele, Planvorschlag, Anpassen, Bibliothek, Begleitung mit Timer, Auswertung, Figuren-Animation
- [ ] Trainings-Übersicht als **Kreis**: alle Übungen einer Einheit radial angeordnet, jede mit kleiner Animation, Antippen öffnet die Übung
- [ ] Figuren-Animation für **jede** Übung (auch die mit Foto), mit Geräten (Hanteln, Bank, Maschine)
- [ ] Übungs-Baukasten: eigene Übung samt Animation erzeugen
- [ ] Feinschliff nach iPhone-Test (Kalorien-Schätzung, Vorschläge, Töne)
