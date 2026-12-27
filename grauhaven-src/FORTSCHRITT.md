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

Etappe 2 (M07–M22) ist in drei spielbare Teile geschnitten: **1. M07–M10** (fertig), **2. M11–M16** (fertig, v0.3.0), **3. M17–M22** (fertig, v0.4.0).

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

## Etappe 2 Teil 2 (v0.3.0) – Missionen M11 bis M16

| Mission | Inhalt | Stand |
|---|---|---|
| M11 Zwei Hände mehr | Mo im Hof, zwei Aufträge verteilen (Bildschirm „Wer geht wohin?“), selbst ausliefern, Quittung bei Benno, 40 €, Mo wird Lehrling | spielbar |
| M12 Kein Lagerplatz | Hafenbahn 2 ab Nordmarkt, neues Viertel Werftkai, Emre, drei Arbeitskarten auf die Woche legen (Dienstag ist die Kantine zu) | spielbar |
| M13 Farbe für das Schild | Viertel Speicherbogen, Yara am Atelier, Farbe wählen, Entwurf in der Kiezstraße ans Schaufenster hängen | spielbar |
| M14 Rennen zum Rummelpier | Viertel Südstrand, Nico am Radverleih, Wettfahrt auf dem Radweg (210 m) bis zum Tor des Rummelpiers – Sieg oder Revanche, beides zählt | spielbar |
| M15 Der freie Stand | Probeschicht in der Markthalle buchen, Stand am Nordmarkt besetzen, Rang 3 „Kiezkenner“ | spielbar |
| M16 Erste Auslage | Else und Levin nach ihrem Wunsch fragen, zwei passende Muster auslegen, 60 € | spielbar |

- Neue Befehle: `Meet {npc}` (jemanden für die Mission ansprechen), `Assign {was, wahl[]}` (Antwort auf eine Zuordnungs-Aufgabe),
  `Act {was}` (liefern / schild / buchen / stand). Die Aufgaben selbst (Karten, Antworten, Hinweise bei falscher Wahl) stehen
  als Daten in `src/content/aufgaben.ts` (`AUFGABEN`, `pruefeAufgabe`), ein einziger Bildschirm `ui/screens/zuordnen.ts` zeigt alle vier.
- Zwei Linien (`LINIEN`, `linieZwischen` in texte.ts): Kiezbahn 1 = Nordmarkt, Kiezstraße, Südstrand, Rummelpier;
  Hafenbahn 2 = Nordmarkt, Speicherbogen, Werftkai. Fahren geht nur zwischen Haltestellen einer Linie, umsteigen am Nordmarkt.
  Der Fahrplan (`bahn.ts`) zeigt nur die Linien der eigenen Haltestelle. Neue Haltestellen sind ab `m12.fahrt` offen.
- Viertel liegen je 300 m auseinander (`HALT_OST`, `WK`, `SB`, `SU` in layout.ts; Rummelpier gehört zum Streifen Südstrand).
  `viertelNr(x)` 0–4 sagt, welches gezeichnet wird, `haltBei(x)` die nächste Haltestelle. Aussehen: `render/block/viertel.ts`
  (Werftkai mit Kran, Containern, Frachter; Speicherbogen mit Backsteinbogen und Kanal; Südstrand mit Radweg, Strand, Leuchtturm,
  Rummelpier mit Riesenrad). Schilder mit Text malt `tafel()` auf eine eigene Zeichenfläche.
- Wette: `wetteTick` in sim.ts. Nico steht 9 m vor der Startlinie und rollt erst los, wenn du im Sattel sitzt (4,7 m/s,
  `WETTE` in regeln.ts; das Rad schafft 6,4) – man sieht ihn vor sich, überholt ihn und hat rund 3 s Luft.
  Während der Wette fährt keine Bahn. Nicos Ort steht in `flags.nicoX`.
- Neue Leute Emre, Yara, Nico, Levin = umgefärbte Vorlagen (`LEIH` in figures/portrait.ts); der Marktmeister ist nur ein Kontakt im Kiezphone.
- **Stolperfalle:** `src/world/world.ts` hat eine eigene Schrittliste (`SCHRITTE`) für die Standorte der Leute – neue Schritte
  dort eintragen, sonst steht Mo falsch. Neue Buchungen (`QUITTUNG`) auch in `pruefung.ts` erlauben, sonst gilt der Spielstand
  als beschädigt. Spielerort darf jetzt bis x = 1500 gehen.
- Spielstände aus v0.2 (Schritt `frei` nach M10) machen bei Mo im Hof weiter (`m11.mo`).
- Erwarteter Kontostand nach M16 ohne Einkäufe: 118 + 40 + 60 = 218 €.

## Etappe 2 Teil 3 (v0.4.0) – Missionen M17 bis M22

| Mission | Inhalt | Stand |
|---|---|---|
| M17 Der rote Umschlag | Roter Umschlag am Schaufenster, Benno davor, Termin für die Hausversammlung wählen (nur Donnerstag 18 Uhr passt allen), Gebäudeakte als Nachricht | spielbar |
| M18 Das zweite Foto | Juna am Fleet im Speicherbogen, altes Foto der Markthalle gegen den neuen Plan halten: der Seitenflügel mit dem Bahnsteig fehlt | spielbar |
| M19 Was ist ein Haus wert? | Hafenbahn 2 ins neue Glasviertel, Rika Falkenberg vor ihrem Bürohaus, Exposé gegen die Gebäudeakte prüfen (Preis stimmt, Fläche und Wohnrecht nicht) | spielbar |
| M20 Drei Klingeln | Zurück nach Hause, Else, Benno und Mo im Hof fragen (Reihenfolge egal), Mieterrat | spielbar |
| M21 Wem gehört Eck 24? | Hausversammlung bei Benno, vier Wege zur Wahl (Benno behält, Mietkauf, Falkenberg, Genossenschaft), Unterschrift mit Nachfrage | spielbar |
| M22 Schichtende | Ede am Werftkai, Gründerfoto zeigen, Werftzugang, Rang 4 „Selbstständiger“ | spielbar |

- **Vier Rückkehr-Zustände (HAUS):** `flags.haus` ändert Eck 24 sofort sichtbar – neues Schild über dem Laden und je Wahl
  ein eigenes Teil: Benno = Blumenkästen unter den Schaufenstern, Mietkauf = dein Aufsteller neben der Tür (Schild in
  deiner Farbe aus M13), Falkenberg = Glasvordach und Bauschild, Genossenschaft = Wimpelkette und Tafel der
  Hausgemeinschaft im Hof. Dazu je Wahl eigene Schlusszeilen von Benno, eine eigene Nachricht und ein eigener Hinweis
  am Schaufenster. Das Wohnrecht bleibt in jedem Fall (`flags.wohnrecht`). Gebaut in `bauHauswahl` (`render/block/viertel.ts`).
- **Glasviertel** (`GV` in layout.ts, x ab 1500, `viertelNr` 5): Halt der Hafenbahn 2, erst ab M19 anfahrbar
  (`HINWEIS.bahnGlas`). Platz mit Wasserbecken, Glasturm der Falkenberg-Gruppe mit goldener Strebe, Tür zur Dachbar –
  beide Türen sind zu (Hinweise). Rika steht draußen.
- **Aufgaben** laufen über denselben Bildschirm wie in Teil 2 (`AUFGABEN.m17/m18/m19/m21`). Neu: Vergleichsbild
  (`bild: 'halle'`, zwei gezeichnete Ansichten, Stilname `.gs-hallen` – `.gs-zbild` war schon vergeben) und Nachfrage vor
  dem Abschicken (`bestaetigen`, zweiter Tipp gilt).
- **Neue Leute:** Juna (dunkelblauer Mantel, Brille), Rika (Elfenbein und Tannengrün), Ede (grauer Mantel, breit) –
  umgefärbte Vorlagen wie in Teil 2. Else sitzt während M20/M21 im Hof (`n:else_hof`), Mo steht dort bei ihr,
  Benno steht in M17 vor dem Schaufenster (`n:benno_fenster`).
- **Neue Befehle:** keine neuen Arten; `Act` kennt `umschlag` und `foto`, `Meet` die drei Neuen und die Zusagen,
  `Assign` die vier neuen Aufgaben (`meet3`/`assign3` in sim.ts).
- Spielstände aus v0.3 (Schritt `frei` nach M16) machen beim roten Umschlag weiter (`m17.umschlag`). Spielerort darf
  jetzt bis x = 2000 gehen. Kein Geld in Teil 3: Kontostand bleibt 218 €.
- Danach zeigt das Handy als Ausblick M23 „Ein eigener Schlüssel“ (Kapitel 3, noch nicht gebaut).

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

## Geprüft (27.12., v0.4.0)

- `npx tsc --noEmit` ohne Fehler, `npx vitest run`: 33 Dateien, 759 Tests grün (neu: `tests/domain-etappe2c.test.ts` –
  alle sechs Missionen, falsche Antworten, alle vier Hauswahlen mit eigenem Zustand, Durchlauf M01–M22 in der echten Welt,
  Umstieg alter Stände).
- `node tools/e2e4.cjs`: M17–M22 mit Fingertipps, Hochformat 390×844 (Genossenschaft) und Querformat 844×390 (Mietkauf)
  je 53 Prüfungen, 0 Fehler – „Zurück“ schließt alle vier neuen Aufgaben, falsche Antworten werden mit Hinweis
  abgelehnt, Glasviertel erst ab M19, Nachfrage vor der Unterschrift, Rang 4, 218 €, Stand nach dem Neuladen.
- Regression: `AB=m16.besucher node tools/e2e3.cjs` 9 Prüfungen (M16 endet jetzt im Schritt `m17.umschlag`),
  `AB=m09 node tools/e2e2.cjs` 15 Prüfungen, je 0 Fehler. `node tools/offline-test.cjs`: 11 von 11.
  Nicht wiederholt: e2e3 und e2e2 von vorn (M11–M15 und M07–M08 – dort hat sich nur die Reihenfolge Gespräch/Titel geändert).
- Gezielte Bilder: alle vier Haus-Zustände an Eck 24 (`docs/bilder/v0.4.0-haus.png`), Glasviertel bei Tag, Hof-Tafel.
- Dabei geändert: Gehört zu einem Missionsende eine Filmszene, kommt der Abschluss-Titel jetzt NACH dem Gespräch
  (vorher davor – betraf auch M11, M14, M15). `spaeter` in `app/regie.ts`.
- Nicht wiederholt: `tools/e2e.cjs` (Etappe 1) – daran wurde nichts geändert.

## Geprüft (27.12., v0.3.0)

- `npx tsc --noEmit` ohne Fehler, `npx vitest run`: 32 Dateien, 709 Tests grün (neu: `tests/domain-etappe2b.test.ts`).
- `node tools/e2e3.cjs`: M11–M16 mit Fingertipps, Hochformat 390×844 und Querformat 844×390 je 50 Prüfungen, 0 Fehler –
  „Zurück“ schließt Aufgabe und Fahrplan, falsche Antworten (Dienstag, falsche Auslage) werden mit Hinweis abgelehnt,
  Umsteigen am Nordmarkt, Rad fährt in der Bahn mit, Wette gewonnen, Rang 3, 218 €, Stand nach dem Neuladen.
- `node tools/e2e2.cjs` (M07–M10, Hochformat): 33 Prüfungen, 0 Fehler. `node tools/offline-test.cjs`: 11 von 11.
- Nicht wiederholt: `tools/e2e.cjs` (Etappe 1) – daran wurde nichts geändert.
- Gemessen im Testbrowser (Software-Grafik): Nordmarkt mit Stand 181.000 Dreiecke, Innenhof mit Mo, Benno und Mira
  201.000 (knapp über dem eigenen Budget von 200.000).

## Geprüft (26.12., v0.2.1)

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
- Etappe 2 Teil 2: Werftkai, Speicherbogen und Südstrand sind Kulissen mit geschlossenen Türen und ohne Passanten;
  Emre, Yara, Nico und Levin teilen sich die zwei Gesichter der Vorlagen; der Marktmeister tritt nicht als Figur auf;
  bei der Wette tritt Nico nicht in die Pedale; das Schild am Schaufenster ist ein flaches Bild in der gewählten Farbe.
- Etappe 2 Teil 3: Das Glasviertel ist Kulisse (Büro und Dachbar zu, keine Passanten); der „Kanal“ aus dem Baubuch ist
  das Fleet im Speicherbogen (die Altstadt ist noch nicht gebaut); Juna, Rika und Ede teilen sich die Gesichter der
  Vorlagen; die Hauswahl ändert Aussehen, Texte und Nachrichten, aber noch keine Spielregeln (Mietkauf-Raten,
  Genossenschafts-Dienste und Falkenbergs Umbau kommen erst in Kapitel 3); die Gebäudeakte ist eine Handy-Nachricht,
  kein eigener Bildschirm; die Versammlung zeigt nur Benno im Gespräch, Else und Mo stehen daneben.
- Stilnamen (CSS) vor dem Vergeben mit grep prüfen: `.gs-bahn`, `.gs-farbe`, `.gs-fkarte`, `.gs-paar`, `.gs-zbild` gab es schon.

## Nächste Schritte

Etappe 2 ist mit v0.4.0 fertig (M07–M22). Etappen 3–8 (ab M23 „Ein eigener Schlüssel“) erst nach Rückmeldung des Inhabers. Sinnvoll vorher: iPhone-Test (Leistung, Rad-Steuerung, Ton).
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
node tools/e2e3.cjs [bildordner]   # M11–M16 mit Fingertipps; AB=m14.fahrt beginnt später, GROESSE=844x390
node tools/e2e4.cjs [bildordner]   # M17–M22 mit Fingertipps; AB=m20.heim beginnt später, HAUS=benno|eigen|falkenberg|genossenschaft
node tools/blick.cjs <ordner> neu "return await GH.bis('m04.toepfe')" …   # gezielte Aufnahmen
node tools/offline-test.cjs ../grauhaven 8197
tools/figuren/bau.sh               # Figuren neu bauen (braucht quellen/figuren)
```
Testzugang im Browser: `window.GH` (`state`, `send`, `step`, `teleport`, `walkTo`, `bis`, `skipScene`, `info`).
