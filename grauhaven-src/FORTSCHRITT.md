# Krautkiez – Das Vermächtnis der goldenen Anker · Fortschritt

Spielbar unter https://alexdik7.github.io/Gaming-Gang/grauhaven/ (Web-App, Hoch- und Querformat).
Quelltext hier in `grauhaven-src/`, das fertige Paket liegt in `../grauhaven/` (wird von `npm run build` erzeugt).
Das alte Spiel „Krautkiez Classic“ (`../krautkiez/`, Spielstand `kk.save`) ist unberührt.

## Etappe 1 (v0.1.0) – Missionen M01 bis M06

| Mission | Inhalt | Stand |
|---|---|---|
| M01 Ankunft | Straßenbahn im Regen, Briefkasten, Wilhelms Brief mit 80 €, Dachwohnung | spielbar |
| M02 Wer bist du? | Spiegel, Figuren-Editor (Vorlagen A und C, 5 Seiten, Herkunft) | spielbar |
| M03 Halbes Brötchen | Fenster, Möwe Kalle, Mo mit Pizza, Kiezphone, Uhr läuft | spielbar |
| M04 Drei Töpfe | Fensterbank, drei Bodenzeichen fotografieren, Paulas Antwort | spielbar |
| M05 Muster 001 | Glocke pflücken, am Tisch verpacken | spielbar |
| M06 Der kurze Weg | Auftrag annehmen, durch den Laden ODER die Gasse in den Hof, Übergabe an Benno, 13 € | spielbar |
| danach | freies Herumlaufen, Vertrauenskasse (Tontopf 8 €), Schlafen, Tagesbericht | spielbar |

Beide Kameras (Schulter und Ich), Antippen zum Laufen, Speichern in IndexedDB mit Sicherung, Export/Import,
Offline-Start, Update-Hinweis, Untertitel, getrennte Lautstärken, „Weniger Bewegung“.

## Geprüft (26.12.)

- `npx tsc --noEmit` ohne Fehler, `npx vitest run`: 30 Dateien, 612 Tests grün (Regeln inkl. der 16 Abnahmefälle,
  Welt, Speicher, Kamera, Eingabe, Ton, Service Worker, Figuren).
- `node tools/e2e.cjs` (echter Browser, fertiges Paket unter dem Pages-Unterpfad, Fingertipps): vier Durchläufe
  M01–M06, alle grün – a) Ich-Kamera, durch den Laden, Dreifach-Tipp bei der Übergabe, 93 €, Neustart, Schlafen,
  Tagesbericht; b) Schulterkamera, Vorlage C, Topfkauf, 03:00 Uhr Laden zu → Gasse, 85 €; c) Querformat 844×390;
  d) Ich-Kamera über die Gasse. Geprüft: 80 € genau einmal, Übergabe genau einmal (auch nach Wiederholung und
  Neustart), Kamera und Ort bleiben nach Neustart.
- `node tools/offline-test.cjs ../grauhaven 8197`: 11 von 11 (Start ohne Netz, geleerter Cache heilt sich,
  fremde Caches der Sammlung bleiben stehen).

## Leistung – NUR Software-Grafik im Testbrowser, keine iPhone-Messung

| Ort | Dreiecke | Zeichenaufrufe | Bildrate (Software) |
|---|---|---|---|
| Straße im Regen | 151.000–155.000 | 166–178 | 10–11 B/s |
| Dachwohnung | 55.000–76.000 | 67–83 | 9–11 B/s |
| Laden | 91.000 | 91 | 14 B/s |
| Innenhof / Übergabe | 68.000–79.000 | 78–88 | 10–16 B/s |

Budget (200.000 Dreiecke, 300 Aufrufe) ist überall eingehalten. Die Bildraten sagen nichts über das iPhone aus;
das Spiel regelt Pixelverhältnis und Schatten selbst herunter (Einstellungen → Grafik).

## Bekannte Grenzen (ehrlich)

- Nie auf einem echten iPhone gelaufen: Bildrate, Ton-Freischaltung, Home-Bildschirm-Start, Tastatur im Editor.
- Aussehen ist deutlich einfacher als die Referenzbilder (eigene, im Programm erzeugte Welt; Figuren aus
  CC0-Grundkörpern mit selbst erzeugter Kleidung; nur ein Männer- und ein Frauengesicht).
- Schulterkamera in Innenräumen sitzt nah an der Figur (Baubuch-Maß 1,65 m), im Hochformat sieht man wenig Raum.
- Frisur „Offene Locken“ (Vorlage C) zeigt vorerst den Dutt (Modellfehler, in `aussehen.ts` gesperrt).
- Kalle trägt im Spiel keine Mütze (nur im Logo) – so gedeutet, bitte bestätigen.
- Fehlende Texte der Vorlage sind als `ergaenzt: true` markiert (`src/content/texte.ts`).
- Mo verschwindet nach der ersten Nacht aus der Wohnung; der Bilderrahmen mit Wilhelms Notiz ist noch kein Ziel.
- Torflügel der Werkstatt und Umzugskartons haben keine Kollision.

## Nächste Schritte

HALT: Etappen 2–8 erst nach Rückmeldung des Inhabers. Vorher sinnvoll: iPhone-Test (Leistung, Bedienung, Ton).

## Befehle

```
npm install
npx tsc --noEmit && npx vitest run
npm run build                      # schreibt ../grauhaven inkl. sw.js
node tools/server.cjs 8090 &       # http://localhost:8090/Gaming-Gang/grauhaven/
node tools/e2e.cjs [bildordner]    # TEIL=a|b|c|d für einzelne Durchläufe
node tools/blick.cjs <ordner> neu "return await GH.bis('m04.toepfe')" …   # gezielte Aufnahmen
node tools/offline-test.cjs ../grauhaven 8197
tools/figuren/bau.sh               # Figuren neu bauen (braucht quellen/figuren)
```
Testzugang im Browser: `window.GH` (`state`, `send`, `step`, `teleport`, `walkTo`, `bis`, `skipScene`, `info`).
