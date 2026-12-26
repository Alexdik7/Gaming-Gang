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

## Etappe 2 Teil 1 (v0.2.0) – Missionen M07 bis M10

Etappe 2 (M07–M22) ist in drei spielbare Teile geschnitten: **1. M07–M10** (fertig), 2. M11–M16, 3. M17–M22.

| Mission | Inhalt | Stand |
|---|---|---|
| M07 Platter Hinterreifen | Mira macht die Hofwerkstatt auf, Wilhelms Rad nehmen, schieben, fahren, zur Haltestelle bringen | spielbar |
| M08 Zum Nordmarkt | Kiezbahn 1 (Fahrplan, 14 Minuten), neues Viertel Nordmarkt, Else an der grünen Uhr, Rahmen ins Café, 25 € | spielbar |
| M09 Hinterm Holz | zurück in die Dachwohnung, lose Latte der Verkleidung, Fach, Gründerfoto „G. A. 1991“, Wandfarbe wählen | spielbar |
| M10 Der Ankerschlüssel | Benno vergleicht Foto und Schlüssel, Ankerschlüssel, Rang 2 „Hinterhofhändler“ | spielbar |

- **Rad:** Befehl `Bike {tun: nehmen|auf|ab|abstellen}`, Zustand in `flags.radModus` (`''`, `steht`, `schiebt`, `faehrt`) +
  `radX/Y/Z/Yaw/Tempo`, Regler `RAD` in `src/domain/regeln.ts`. Fahren mit Schwung im Logikschritt (`tick` in sim.ts):
  Stick = Richtung, loslassen = ausrollen, Stick nach hinten = bremsen (danach wenden). Tasten „Aufsteigen/Absteigen/
  Abstellen“ über der Aktionstaste (`hud.setExtra`). Das Rad kommt nie in Innenräume (Schritt wird zurückgenommen,
  Hinweis höchstens alle 4 s); der Wegweiser führt mit Rad außen herum (`suche` in `src/world/wege.ts`).
- **Kiezbahn:** Ziel `ziel:halt` → Bildschirm `bahn` → `RideTram {nach}`; die Simulation setzt die Figur sofort an die
  andere Haltestelle (+14 min), die Szene `s_fahrt` zeigt nur die Einfahrt. Das Rad fährt mit, wenn es in der Hand ist.
- **Nordmarkt:** liegt im Bauplan 300 m östlich (`NM` in `src/world/layout.ts`), es wird immer nur ein Viertel gezeichnet
  (Kamera x > 150 → `src/render/block/nordmarkt.ts`). Markthalle, Bäckerei und Café sind vorerst nur Fassaden.
- **Mira und Else** haben noch kein eigenes Modell: Vorlage C mit eigener Kleidung, Frisur, Größe (`LEIH` in
  `src/render/figures/portrait.ts`).
- Spielstände aus v0.1 (Schritt `frei` nach M06) machen automatisch bei Mira weiter (`pruefe` in pruefung.ts).
- Erwarteter Kontostand nach M10 ohne Einkäufe: 80 + 13 + 25 = 118 €.

## v0.2.1 – Zurück-Taste im Querformat (Nutzer-Meldung)

Der Nutzer kam aus Shop und Töpfen nicht mehr heraus. Ursache: `base.css` wird NACH `screens.css` geladen (Reihenfolge der
Importe in `ui/index.ts`), gleich starke Regeln aus `screens.css` verlieren also gegen `base.css`. Im Querformat blieb das
Bedienfeld deshalb links statt rechts und lag mit seinem durchsichtigen Rand über der Zurück-Taste. Behoben: die Taste hat
`z-index: 3`, die Querformat-Regeln des Fokus-Bildschirms sind mit `.gs.gs-fokus` verstärkt. **Merke:** Regeln in
`screens.css`, die eine Klasse aus `base.css` überstimmen sollen (`.fokus`, `.unten`, `.zeile`, `.haupt`, `.liste`, `.blatt`),
brauchen eine zweite Klasse davor (`.gs.`). `tools/e2e2.cjs` tippt jetzt in beiden Lagen auf „Zurück“.

### Steuerkreuz statt Joystick (Nutzer-Wunsch, v0.2.1)

Der Nutzer fand Joystick plus Kamera-Ziehen zu schwer. Standard ist jetzt ein festes Steuerkreuz unten links
(`input/pad.ts`, `kreuzWert` in `input/math.ts`, Bild in `input.css`): hoch/runter läuft vor und zurück, **links/rechts dreht
die Sicht** (`takeLook` liefert die Drehung, 115 °/s im Stand, 85 °/s im Lauf) – seitwärts laufen gibt es damit nicht mehr,
die Kamera muss niemand mehr ziehen. Weiter außen drücken = rennen. Neben dem Kreuz bleibt die Fläche für Blick und Antippen.
Umschalten: Einstellungen → „Steuerkreuz“ (aus = alter Joystick). Gespeichert je Gerät in `localStorage` (`gh.steuerung`),
nicht im Spielstand. Tastatur unverändert. Nicht auf einem echten iPhone ausprobiert.

## Geprüft (26.12.)

- `npx tsc --noEmit` ohne Fehler, `npx vitest run`: 31 Dateien, 647 Tests grün (Regeln inkl. der 16 Abnahmefälle,
  Etappe 2 Teil 1 in `tests/domain-etappe2.test.ts`, Welt, Speicher, Kamera, Eingabe, Ton, Service Worker, Figuren).
- `node tools/e2e2.cjs` (v0.2.0): M07–M10 mit Fingertipps im Hochformat (31 Prüfungen) und im Querformat 844×390 –
  Rad nehmen/auf/ab/abstellen über die Tasten, Rad bleibt draußen, Bahn hin und zurück, 25 € genau einmal, Fach,
  Foto, Wandfarbe, Ankerschlüssel, Stand nach dem Neuladen. Etappe 1 als Gegenprobe: `e2e.cjs` Teile a und b.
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
- Etappe 2 Teil 1: Sitzhaltung auf dem Rad ist angenähert (Beine treten nicht), beim Schieben greift nur eine Hand;
  Mira und Else teilen sich Körper und Gesicht der Vorlage C; Nordmarkt hat keine Passanten und keine begehbaren
  Häuser; in der Bahn sieht man die Fahrt nicht, nur die Einfahrt am Ziel; die Linie hat erst zwei offene Haltestellen.
- Stilnamen (CSS) vor dem Vergeben mit grep prüfen: `.gs-bahn`, `.gs-farbe`, `.gs-fkarte`, `.gs-paar` gab es schon.

## Nächste Schritte

Bei „Weiter“: Etappe 2 Teil 2 (M11–M16), danach Teil 3 (M17–M22, u. a. HAUS mit vier Rückkehr-Zuständen).
Etappen 3–8 erst nach Rückmeldung des Inhabers. Sinnvoll vorher: iPhone-Test (Leistung, Rad-Steuerung, Ton).
Rückmeldung des Inhabers erledigt (v0.2.0): Der Pizzakarton lag nur auf Mos rechter Hand – er liegt jetzt auf beiden
(`griff.x` in `src/render/props/index.ts`).

## Befehle

```
npm install
npx tsc --noEmit && npx vitest run
npm run build                      # schreibt ../grauhaven inkl. sw.js
node tools/server.cjs 8090 &       # http://localhost:8090/Gaming-Gang/grauhaven/
node tools/e2e.cjs [bildordner]    # TEIL=a|b|c|d für einzelne Durchläufe (Etappe 1)
node tools/e2e2.cjs [bildordner]   # M07–M10 mit Fingertipps (~4 min); AB=m09 beginnt beim Heimweg, GROESSE=844x390
node tools/blick.cjs <ordner> neu "return await GH.bis('m04.toepfe')" …   # gezielte Aufnahmen
node tools/offline-test.cjs ../grauhaven 8197
tools/figuren/bau.sh               # Figuren neu bauen (braucht quellen/figuren)
```
Testzugang im Browser: `window.GH` (`state`, `send`, `step`, `teleport`, `walkTo`, `bis`, `skipScene`, `info`).
