# STIL-UI · Oberfläche Etappe 1 (M01–M06)

Bezug 390 × 844 pt (iPhone, Hochformat), Safe-Area oben 47 / unten 34 als Rechenbeispiel. DOM + CSS über dem WebGL-Canvas.
Quellen: `referenz/BAUBUCH.md` Z. 43–56 (Farben, Schrift, Maße, Zeiten), Z. 75–87 (Eingabe), Z. 93–115 (Bildschirme), Z. 165 (Editor), Z. 244–248 (Inszenierung, Untertitel), Z. 839–857 (erste 15 Minuten), Z. 976 (Symbole), Z. 992–998 (Speichern); `referenz/Daten/Bedienprobe.json` (Trefferflächen in pt, 05-01 ab Z. 3, 05-02 ab Z. 17, 05-06 ab Z. 169, 05-07 ab Z. 287, 05-11 ab Z. 471, 05-14 ab Z. 609); Bilder `referenz/Bilder/05-01…05-14, 03-C, 03-E, 02-AB, 02-CD, 04-B`.
Maße mit „Bild“ sind aus den Bildern gemessen (647 px = 390 pt), „Soll“ ist der Bauwert. Wo Bild und Baubuch abweichen, gilt das Baubuch (Abschnitt 6).

## 1. CSS-Token

```css
:root {
  /* Farben – Baubuch Z. 47–52 */
  --c-bg: #102C30;            /* Hintergrund (Bild: #09282D) */
  --c-bg-aktiv: #104C38;      /* aktive Fläche, gewählter Zustand */
  --c-karte: #144044;         /* Zeile/Kachel/Zurück-Kreis – aus 05-06/05-07 gemessen */
  --c-karte-druck: #1B4E52;   /* Karte gedrückt – abgeleitet */
  --c-chip: rgba(16, 44, 48, .90);   /* HUD-Chips über der 3D-Welt (Bild #0C2A2C) */
  --c-schleier: rgba(16, 44, 48, .72); /* Abdunklung hinter Blättern */
  --c-text: #FFF3D6;          /* Text und Symbole */
  --c-text2: #B8D4D2;         /* Unterzeile – aus 05-07 gemessen (#B2D5D7) */
  --c-gold: #EFC14E;          /* Geld, Bestätigung (Bild #ECC04C) */
  --c-gold-text: #102C30;     /* Schrift auf Gold */
  --c-ziel: #94E8B4;          /* Ziel, Interaktion, Oberzeile, Pfeile, Werte */
  --c-warn: #F57963;          /* Warnung, Fehler */
  --c-inaktiv: #54748A;       /* gesperrt, immer mit Schloss + Grund */
  --c-kontur: rgba(148, 232, 180, .35); /* 1,5 px Kontur an Chips (02-AB) */
  /* Marke – aus 03-E gemessen */
  --c-tanne: #023E24; --c-muetze: #FEC119; --c-feder: #FEF2DA; --c-linie: #02232A; --c-wortschatten: #CE9700;
  /* Schrift – Baubuch Z. 54, lokale WOFF2 + OFL-Datei */
  --f-titel: "Barlow Condensed", "Arial Narrow", sans-serif;
  --f-text: "Inter", system-ui, sans-serif;
  --fs-titel: 32px;    /* Barlow Condensed 700, Zeilenhöhe 36 */
  --fs-abschnitt: 24px;/* Barlow Condensed 600, Zeilenhöhe 28 */
  --fs-zahl: 18px;     /* Inter 700, tabular-nums */
  --fs-dialog: 17px;   /* Inter 500, Zeilenhöhe 24 – auch Zeilentitel (dort 600) */
  --fs-taste: 16px;    /* Inter 600 */
  --fs-zusatz: 14px;   /* Inter 400, Zeilenhöhe 20 */
  --fs-oberzeile: 13px;/* Inter 700, Versalien, letter-spacing .02em – aus Bild abgeleitet */
  /* Maße – Baubuch Z. 56 */
  --rand: 16px; --abstand: 12px; --ziel-min: 44px;
  --r-panel: 18px; --r-pille: 999px; --r-klein: 10px;
  --g-aktion: 72px; --g-telefon: 52px; --g-kamera: 48px; --g-zurueck: 48px;
  --h-zeile: 77px; --h-haupt: 56px; --h-chip: 46px; --g-kachel: 108px; --strich: 2.5px;
  --stick: 120px; --stick-knopf: 48px; --stick-tot: 10px;
  --safe-o: env(safe-area-inset-top, 0px); --safe-u: env(safe-area-inset-bottom, 0px);
  --safe-l: env(safe-area-inset-left, 0px); --safe-r: env(safe-area-inset-right, 0px);
  /* Zeiten – Baubuch Z. 56, 73 */
  --t-tipp: 80ms; --t-menue: 220ms; --t-telefon: 350ms; --t-greifen: 400ms; --t-geld: 450ms;
  --t-abschluss: 1200ms; --t-rang: 2500ms; --t-kamera: 450ms; --t-gespraech: 500ms; --t-rueck: 350ms; --t-tuer: 400ms;
  --kurve: cubic-bezier(.2, .8, .2, 1);
}
.taste:active { transform: scale(.94); transition: transform var(--t-tipp); }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition-property: opacity !important; } }
```

Regeln: Viewport `viewport-fit=cover`. Jede Bildschirm-Wurzel hat `padding: calc(var(--safe-o) + var(--rand)) calc(var(--safe-r) + var(--rand)) calc(var(--safe-u) + var(--rand)) calc(var(--safe-l) + var(--rand))`. Kein Emoji, keine Schrift in Bildern, Zahlen und Texte dynamisch. Farbe nie allein: Status immer als Wort (`Aktiv`, `Erledigt`), Sperre mit Schloss und Grund. `touch-action: none` auf Canvas und Steuerflächen, jede Kontrolle fängt ihre Pointer-ID (`setPointerCapture`), kein Durchtippen (`pointer-events` nur auf Bedienelementen, Menüs decken die Welt ganz ab).

## 2. Bausteine

| Baustein | Bild (pt, x/y/b/h) | Soll (CSS) |
|---|---|---|
| Kopf: Zurück | Kreis 46 bei 20/54, Fläche `--c-karte`, Winkel `‹` 8 × 13 cremefarben | Kreis 48, links `--rand`, oben Safe + `--rand`, Symbol Zurück 24 |
| Kopf: Oberzeile | Versalien mint, 11 hoch, x 83, mittig zum Zurück-Kreis, Form `TEIL / TEIL` | `--fs-oberzeile`, `--c-ziel`, 14 Abstand rechts vom Kreis, eine Zeile, Auslassung bei Überlänge |
| Kopf: Titel | x 22, y 126–157, Inter-artig fett ≈ 34 | `--f-titel` 700 32/36, `--c-text`, 20 unter dem Zurück-Kreis |
| Bildfläche | 350 × 196 bei 20/185, eckig, 16:9 | Breite 100 %, `aspect-ratio: 16/9`, Radius 0, `object-fit: cover`, 28 unter Titel. Inhalt: Standbild der 3D-Szene oder Porträt-Render, kein Fremdbild |
| Listen-Zeile | 350 × 77 bei 20/403, 493, 583 (Raster 90), Radius ≈ 18 | Höhe 77, Radius 18, `--c-karte`, Innenabstand 16, Abstand 12. Titel Inter 600 17 `--c-text` (Oberkante +18), Unterzeile Inter 400 14 `--c-text2` (Oberkante +45), beide einzeilig mit Auslassung |
| Zeile rechts | Wert mint fett 16 (`13 €`, `+13 €`, `1 ×`), Status mint fett (`Aktiv`, `Erledigt`) oder Winkel `›` 7 × 11 mint, rechts 19 vom Rand | Wert Inter 700 18 `--c-ziel`, Status Inter 600 16, Winkel = Symbol 20. Genau eines davon. Ohne Folgeaktion kein Winkel. Gesperrt: Schloss `--c-inaktiv` + Grund als Unterzeile |
| Goldene Haupttaste | 346 × 56 bei 22/733, Radius ≈ 16, `#ECC04C`, Schrift dunkel fett 17 | Breite 100 %, Höhe 56, Radius 18, `--c-gold`, Schrift Inter 600 16 `--c-gold-text`, unten Safe + `--rand`, außerhalb des Scrollbereichs fest. Höchstens eine je Bildschirm. Gesperrt: `--c-inaktiv` + Grundzeile darüber |
| Fokus-Kopf (05-03/04/05) | Bild randlos von y 0 bis ≈ 440, Verlauf nach `--c-bg` ab ≈ 390. Pille `‹ Zurück` 108 × 46 bei 20/53. Oberzeile y 444, Titel y 480–505, Unterzeile y 529–541 (fett 15, `--c-text2`), Zeile y 577, Haupttaste y 733 | Oberer Teil = Live-3D (Kamera „Arbeit“ bzw. „Gespräch“), `height: 52vh`, Verlauf `linear-gradient(transparent 80%, var(--c-bg))`. Zurück als Pille (Höhe 48, Symbol + Wort „Zurück“). Rest wie Kopf + Zeile + Haupttaste |
| Geld-Chip | 85 × 46 bei 18/55, Pille, Text `80 €` mittig | links `--rand`, oben Safe + `--rand`, Höhe 46, min. Breite 85, Innenabstand 16, `--c-chip`, Kontur 1,5 `--c-kontur`, Symbol Geld 20 + Betrag Inter 700 18. Tipp: Rucksack |
| Uhr-Chip | 108 × 46 bei 263/55 (rechter Rand 371), Text `17:20`; 02-AB mit Uhr-Symbol | rechts `--rand`, gleiche Höhe, Symbol Uhr 20 + `HH:MM`. Tipp: Tagesbericht (Zwischenstand) |
| Wegpunkt-Pille | 242 × 46 bei 74/123, mittig, Text `Benno · Eck 24 · 6 m` | mittig, 22 unter den Chips, Höhe 46, max. Breite 100 % − 2 × Rand, Symbol Zielraute 20 mint + `Name · Ort · Distanz` Inter 600 16. Distanz aus der Simulation, je 0,5 s neu. Nur bei verfolgtem Ziel sichtbar. Tipp: Ziele |
| Marke in der Welt (02-AB) | Schild `◇ Benno` ≈ 74 × 24 über dem Kopf, Kontur mint, Dreieck nach unten | DOM-Schild, an Weltpunkt 0,35 m über dem Kopf projiziert, Höhe 28, Inter 600 14, Kontur `--c-ziel`. Am Bildrand festgehalten mit Richtungsdreieck. Bodenring mint und Punktlinie für geplanten Weg (02-CD rechts) |
| Stick | fester Kreis 114 bei 23/670, Knopf 47 hell | Dynamisch: erscheint am Aufsetzpunkt in der linken Bildhälfte, Ring 120 `rgba(16,44,48,.55)` + Kontur, Knopf 48 `rgba(255,243,214,.85)`, Totzone 10, Sprint ab 90 % Auslenkung nach 180 ms (Knopf bekommt mint Rand). Ruhebild 45 % Deckkraft bei Mitte 80/727 (links Rand + 64, unten Safe + Rand + 67) |
| Aktionsknopf | 05-02: Pille 146 × 56 gold bei 224/726 mit Zielname. 02-AB: Kreis ≈ 80, dunkel, mint Ring, Symbol cremefarben | Kreis 72, rechts `--rand`, unten Safe + `--rand` (Fläche 302/722 bei 390 × 844). `--c-bg` 92 %, Ring 2,5 `--c-ziel`, Symbol 32 `--c-text` (Sprechblase = reden, Hand = nehmen/übergeben/öffnen, Kamera = fotografieren). Links daneben Wortschild `Benno ansprechen` (Inter 600 14, Pille Höhe 32). Nur sichtbar, wenn das hervorgehobene Ziel ausführbar ist |
| Handy-Taste | Pille 102 × 46 bei 268/661, Text `Handy`. 02-AB: Kreis ≈ 47 | Kreis 52, mittig über dem Aktionsknopf, Abstand 12 (312/658), Symbol Telefon 26, Punkt `--c-gold` 10 oben rechts bei ungelesener Nachricht + `aria-label` |
| Kamera-Taste | Pille 108 × 46 bei 262/602, Text `Kamera` | Kreis 48, mittig über der Handy-Taste, Abstand 12 (314/598), Symbol Kamera 24. Schaltet Schulter ↔ Ich in 450 ms |
| Zurück im Fokus (02-CD links) | Kreis ≈ 62 unten links mit Rückpfeil | entfällt als eigene Taste: Zurück sitzt immer oben links |
| Bestätigungsblatt | – | von unten, Radius 18 oben, `--c-bg`, Abschnittstitel, Kosten/Folge als Zeilen, unten `Abbrechen` (Umriss) + goldene Taste, 220 ms |
| Meldung (Toast) | – | oben mittig unter den Chips, Pille, Symbol Bestätigung/Fehler + Klartext, 2,4 s, `role="status"` |

Scrollen: Kopf fest, Liste scrollt (`overflow-y: auto`, Position je Bildschirm merken), Haupttaste fest unten. Leerer Zustand: eine Zeile ohne Winkel mit Text. Fehler: Meldung mit Ursache und nächstem Schritt.

## 3. Bildschirme Etappe 1

Jeder Menübildschirm: Kopf (Zurück, Oberzeile, Titel) → Bildfläche → bis zu drei sichtbare Zeilen (mehr scrollt) → Haupttaste. Texte in Anführungszeichen sind die Beschriftungen aus den Bildern; *kursiv* = im Bild nicht vorhanden, neu vorgeschlagen.

| Bildschirm | Aufbau von oben nach unten | Sollverhalten |
|---|---|---|
| **Start** 05-01 | Titelmotiv (Kiezstraße am Abend, eigenes Render) y 0–313, randlos. Logo-Kachel 200 × 197 bei 95/356. Wortmarke 287 breit, y 571–630. „GRAUHAVEN“ mint Inter 700 14, letter-spacing .3em, y 691. Haupttaste „Spiel fortsetzen“ | Ohne Spielstand heißt die Taste *„Neues Spiel“* und startet M01. Mit Spielstand lädt sie den letzten sicheren Ort; darunter Textknopf *„Neues Spiel“* mit Bestätigungsblatt (alter Stand bleibt als Sicherung). Ton erst nach diesem Tipp. Version klein unten |
| **Spiel-HUD** 05-02 | Geld-Chip „80 €“ links, Uhr-Chip „17:20“ rechts, Wegpunkt-Pille „Benno · Eck 24 · 6 m“, Stick links unten, rechts Kamera, Handy, Aktion | Links ziehen = laufen, rechts ziehen = umsehen (0,22°/px, −65…+55°), Tipp < 240 ms und < 9 px = Ziel wählen oder Boden ansteuern, Halten 450 ms = Kontextmenü, zwei Finger = Abstand 1,3–3,6 m. Benno antippen führt nur in seine Nähe; Übergabe erst im Gespräch (≤ 1,6 m, freie Sicht). Geschlossene Ladentür: Hinweis + Route über die Gasse. Tastatur: WASD/Pfeile, E, C, Tab, Esc, Umschalt. In Zwischenszenen HUD aus, nur Untertitel + *„Überspringen“* |
| **Fensterbank** 05-03 | Fokus-Kopf mit Topf. „TOPF 01 / 03“, „Kiez Kush“, „Blaue Glocke · Stufe 3 von 3“. Zeile „Bereit für die Schachtel“ / „Muster für Benno“ ›. Haupttaste „Zum Arbeitstisch“ | Öffnet per Tipp auf die Fensterbank. Wischen/Pfeile wechseln Topf 01–03 (Stufe 3, 1, 2 von 001). M04: Haupttaste *„Bodenzeichen fotografieren“*, Zähler *„Foto 1/3“* bis 3/3, Fotos ins Album. M05: nur der reife Topf wählbar, andere zeigen *„Noch nicht so weit“* ohne Winkel. Tisch steht im selben Raum: Kamera fährt hin (kein Ortssprung) |
| **Arbeitstisch / Mischen** 05-04 | Fokus-Kopf mit Tisch. „ARBEITSTISCH / AROMA“, „Mischen“, „Kiez Kush · Vorschau“. Zeile „Ohne Aroma“ / „Für Benno die Originalfarbe lassen“ ›. Haupttaste „Muster verpacken“ | Zeile öffnet die sechs Aromen (Zitrone, Eisminze, Waldbeere, Wildhonig, Vanille, Chili-Glut); in Etappe 1 alle gesperrt mit Grund, „Ohne Aroma“ voreingestellt. Vorschau und Bestätigung getrennt: Taste öffnet Blatt *„Originalschachtel · kostenlos“* → *„In den Rucksack legen“*. Fehlt das Muster vor M06, hier kostenlos ersetzen; nach M06 gesperrt. Kein Geld |
| **Übergabe** 05-05 | Fokus-Kopf mit Benno (Gesprächskamera). „ECK 24 / INNENHOF“, „Benno“, „„Die sind ja blau wie damals.““. Zeile „Kiez Kush“ / „1 Muster · ohne Aroma“ ›. Haupttaste „Für 13 € übergeben“ | Nur im Gespräch im Hof. Betrag aus der Quittung, nicht aus dem Text. Erster Tipp sperrt die Taste; Buchung atomar (Muster −1, +13 €, M06, Speichern). Danach Geld-Chip zählt 450 ms hoch, Banner *„Der kurze Weg · Erledigt“* 1,2 s, Kamera zurück in 350 ms, Figur bleibt im Hof. Zurück bucht nichts. Kein Sprung zum Tagesbericht |
| **Kiezphone** 05-06 | Zurück, „TAG 01 / 17:20“, „Kiezphone“. Nachrichtenkarte y 178: „Benno“ / „Bin hinten im Hof. Komm durch!“ ›. Raster 3 Spalten, Kacheln 108 × 108 bei x 22/140/258, y 286/407/528/649, Radius 18, Symbol 28 mint oben, Beschriftung Inter 600 14 unten | Öffnet in 350 ms von unten, schließt mit Zurück/Esc/Tab. Nachrichtenkarte zeigt die neueste Nachricht und öffnet deren Auftrag oder Chat. Kacheln siehe Tabelle unten. Leer: *„Noch keine Nachrichten“* |
| **Aufträge** 05-07 | „BENNO / M06“, „Aufträge“, Porträt Benno. Zeilen: „Der kurze Weg“ / „1 Muster zum Eck 24 bringen“ → „13 €“; „Treffpunkt“ / „Innenhof hinter dem Späti“ ›; „Nachricht“ / „Bin hinten im Hof. Komm durch!“ ›. Haupttaste „Auftrag annehmen“ | Annehmen markiert genau einen Auftrag aktiv und erzeugt die feste Quittung; Taste wird *„Ziel verfolgen“*. Treffpunkt setzt den Wegpunkt und schließt das Handy (kein Ortswechsel). Nachricht öffnet den Chat. Leer: *„Keine offenen Aufträge“* |
| **Kontakte / Chat** 05-11 | „KIEZCHAT / FAVORITEN“, „Kontakte“, zwei Porträts je 173 × 196 mit 4 Abstand. Zeilen „Benno“ / „Eck 24 · Nachricht erhalten“ ›, „Mo“ / „Kiezstraße · Zu Hause“ ›. Haupttaste „Benno antworten“ | Etappe 1: Mo (ab M03), Paula (ab M04, Kontaktbild, *„Gartenfeld · Kontakt von Mo“*), Benno (ab M06-Auslöser). „Oma Else“ erst Etappe 2. Zeile/Porträt öffnet den Chat: Kopf mit Name, Blasen (eigene rechts `--c-bg-aktiv`, fremde links `--c-karte`, Radius 18), Fotos als Bildblasen, Antworten als bis zu drei Zeilen, kein Freitext. Haupttaste nennt den Kontakt mit der neuesten offenen Nachricht |
| **Ziele** 05-12 | „KAPITEL 1 / 05 VON 10“, „Ziele“, Szenenbild. Zeilen: „Das erste Glöckchen“ / „Muster fertig“ → „Erledigt“; „Der kurze Weg“ / „Benno im Innenhof treffen“ → „Aktiv“; „Platter Hinterreifen“ / „Danach zur Fahrradwerkstatt“ ›. Haupttaste „Auf Karte zeigen“ | Zähler = erledigte Missionen von 10. Aktive Aufgabe zwischen letzter und nächster. Antippen verfolgt sie (Wegpunkt). Haupttaste in Etappe 1 *„Ziel verfolgen“* (kein Stadtplan). M07 mit Schloss und Grund *„Folgt in der nächsten Etappe“*. Kein Zeitlimit |
| **Rucksack** 05-13 | „INVENTAR / 3 PLÄTZE BELEGT“, „Rucksack“, Bild des gewählten Gegenstands. Zeilen: „Kiez Kush“ / „Muster für Benno“ → „1 ×“; „Schlüssel“ / „Kiezstraße · Dachgeschoss“ ›; „Fotoalbum“ / „Drei Zeichen auf den Töpfen“ › . Haupttaste „Zum Auftrag“ | Tipp wählt den Gegenstand und zeigt Bild + Verwendung. Schlüssel, Brief und Fotos nicht verkäuflich. „Fotoalbum“ öffnet das Album (drei Topffotos, Raster 3 Spalten). Brief erneut lesbar ohne Auszahlung. Haupttaste nur bei aktivem Auftrag. Leer: *„Der Rucksack ist leer“* |
| **Tagesbericht** 05-14 | „TAG 01 / KIEZSTRASSE“, „Tagesbericht“, Abendbild. Zeilen: „Startguthaben“ / „Wilhelms Umschlag“ → „80 €“; „Einnahmen“ / „Benno · 1 Muster“ → „+13 €“; „Kontostand“ / „Keine Ausgaben“ → „93 €“. Haupttaste „Am Morgen weiter“ | Werte aus dem Buchungsjournal in Cent (Start + Einnahmen − Ausgaben; mit Topf *„Ausgaben“* → *„−8 €“*, Stand 85 €). Über das Handy nur Zwischenstand ohne Haupttaste. Haupttaste nur nach „Schlafen“ am Bett: erst speichern, dann Tageswechsel |
| **Editor** 04-B | Kopfleiste Höhe 40 + Safe: Zurück links, „Deine Figur“ mittig (Barlow 600 24), „2/5“ rechts (Inter 700 18). Live-Figur im Spiegel bis ≈ 58 % der Höhe, Drehpfeile mint links/rechts am unteren Bildrand. Blatt unten (Radius 18 oben): Abschnitt „Frisur“ mittig, vier Auswahlbilder 84 × 96 (Radius 10, gewählt = Rand 2,5 mint), sechs Farbkreise 44 (gewählt = Ring mint). Fußzeile: Würfel links, *Rückgängig* daneben (je 48), „Weiter“ gold rechts (Bild 207 × 46, Soll Höhe 56) | Fünf Schritte: 1 *Identität* (Vorlage A oder C, Name), 2 *Gesicht und Haare* (je Vorlage Standard- und Zweitfrisur, Haarfarbe), 3 *Details*, 4 *Kleidung* (Teile von A und C frei kombinierbar), 5 *Herkunft* (Kiezkind, Neuanfang, Familienerbe, Gescheiterter Unternehmer, Rückkehrer; letzte Taste *„Bestätigen“*). Zurück = Schritt zurück, Zufall würfelt den aktuellen Schritt, Rückgängig nimmt die letzte Änderung zurück. *„Schnellstart“* auf Schritt 1: nur Vorlage, Name, Herkunft. Ziehen dreht die Figur. Missionsuhr steht. Nach Bestätigung zeigt der Spiegel die Figur |
| **Brief** (M01) | Papierblatt mittig (Putz `#F3DFB9`, Schrift `#102C30`, Inter 500 17, Radius 6, leichte Drehung 1°), Abschnitt *„Wilhelms Brief“*, Text mit „Der Schlüssel klemmt. Heb die Tür ein bisschen an.“, Haupttaste *„Umschlag öffnen“* | Einmalig +80 €, Geld-Chip zählt 450 ms hoch, danach Speichern. Zweites Öffnen zahlt nichts. Schließen über Zurück |
| **Untertitel** | Kasten unten mittig, Breite ≤ 358, über der Bedienzeile (unten Safe + 16 + 72 + 12; ohne HUD Safe + 24), `--c-chip`, Radius 12, Innenabstand 12/16. Sprechername Inter 700 13 Versalien mint, Text Inter 500 17/24, höchstens zwei Zeilen | Immer mit Sprechername. Ohne Sprachaufnahme getaktet (Vorschlag: 2 s + 55 ms je Zeichen), Tipp blättert weiter. Schalter in den Einstellungen, Standard an. Szenen pausierbar und überspringbar, Überspringen hält vor jeder Entscheidung |
| **Dialog** | Gesprächskamera (500 ms), Untertitelkasten, darüber bis zu drei Antwortzeilen (Listen-Zeile), oben links Zurück | Start nur ≤ 1,6 m mit freier Sicht, sonst läuft die Figur erst hin. Zurück bricht ohne Buchung ab, Kamera kehrt in 350 ms zur gewählten Ansicht zurück |
| **Einstellungen** | Kopf: *„KIEZPHONE / SYSTEM“*, *„Einstellungen“*. Abschnitte (Barlow 600 24) mit Zeilen: *Spielstand* – *„Jetzt speichern“* (rechts Zeitpunkt), *„Spielstand exportieren“*, *„Spielstand importieren“*; *Ton* – *„Musik“*, *„Stimmen“*, *„Umgebung“* (Regler 0–100), *„Untertitel“* (Schalter); *Bild und Steuerung* – *„Qualität“* (Auto/Niedrig/Mittel/Hoch), *„Bewegung reduzieren“*, *„Blick-Empfindlichkeit“*; *App* – Version, *„Offline bereit“* (Status), *„Update installieren“* | Speichern meldet Erfolg erst nach bestätigtem Schreiben; bei Fehler Meldung + *„Erneut versuchen“* + Exporthinweis. Export = JSON-Datei mit `schemaVersion`. Import: Datei wählen → in getrenntem Slot prüfen → Blatt mit Tag, Geld, Mission, Version → *„Stand ersetzen“*. Unbekannte/neuere Version oder defekte Datei: Erklärung, Original bleibt. Update erst nach Sicherung. Leistungsanzeige nur im Testmodus (`?test`) |

### Kiezphone-Kacheln in Etappe 1

| Kachel | Sichtbar ab | Öffnet |
|---|---|---|
| Rucksack | M01 (Handy ab Spielbeginn) | 05-13 |
| Ziele | M01 | 05-12 |
| Bericht | M01 (erste Buchung 80 €) | 05-14 als Zwischenstand |
| *Einstellungen* | M01 | Einstellungen |
| Kontakte | Abschluss M03 (KiezChat) | 05-11 |
| *Album* | erstes Foto in M04 | drei Topffotos |
| Aufträge | Auslöser M06 (Benno schreibt) | 05-07 |

Reihenfolge im Raster: Aufträge, Ziele, Rucksack / Kontakte, Album, Bericht / Einstellungen; fehlende Kacheln rücken auf. Nicht sichtbar in Etappe 1: Stadtplan, Shop, Team, Firma. Nicht als Kachel: „Fensterbank“, „Mischen“ (nur vor Ort in der Wohnung), „Zur Stadt“ (= Zurück).

## 4. P0-Symbole (SVG, 24er-Raster)

Einheitlich: `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="2.5"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, Zeichnung in 3…21. In runden HUD-Tasten cremefarben mit mint Ring (03-C), in Kacheln und Zeilen mint (05-06). Datei je Symbol `src/ui/symbole/<name>.svg` oder ein Sprite.

| Symbol | Form |
|---|---|
| Kalle | Einzige Füllform: Möwenkopf nach rechts, Mützenkuppel + schräger Bund, Hakenschnabel, ohne Auge und Rippen (Kurzfassung von Abschnitt 5) |
| Geld | Kreis r 9 um 12/12, darin €: `M15.5 8.5a5 5 0 1 0 0 7 M7 11h6 M7 13.5h5` |
| Uhr | Kreis r 9, Zeiger `M12 7v5l3.5 2` (02-AB) |
| Zielraute | `M12 3l9 9-9 9-9-9z`, Punkt r 1,5 in der Mitte |
| Kamera | Gehäuse `M3 8.5a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z`, Linse r 3,5 um 12/13, Punkt 17,5/10 (03-C) |
| Sprechblase | Liegendes Oval 3…21 × 4…17, Zipfel unten links bis 5/21, drei gefüllte Punkte r 1,1 bei 8/12/16 auf y 10,5 (03-C) |
| Hand | Offene Handfläche schräg: vier Finger als runde Linien nach oben, Daumen links abgespreizt, Ballen als Bogen (02-CD) |
| Rucksack | Körper mit runder Kuppe 5…19 × 8…21, Henkelbogen 9…15 über y 4–8, Klappenlinie y 12, zwei kurze Riemen x 9,5 und 14,5 (y 11–14), Seitentaschen als Bögen x 3–5 und 19–21 (03-C) |
| Telefon | Rundrechteck 6,5…17,5 × 2,5…21,5 (r 2,5), Hörerlinie 10,5–13,5 auf y 5,5, Punkt r 1 bei 12/18,5 (03-C) |
| Aufträge | Rundquadrat 4…20 (r 2), Haken `M8 12l3 3 5-6` (05-06) |
| Karte | Faltplan `M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14` (03-C) |
| Kontakte | Notizbuch 7…20 × 3…21 (r 2), drei Ringösen x 4–8 auf y 8/12/16, zwei Zeilen innen (05-06) |
| Ziele | Mast `M6 3v18`, Wimpel `M6 4l12 3.5L6 11` (05-06) |
| Album | Foto 3…17 × 7…21 (r 2) mit Berglinie `M3 17l4-4 3 3 2-2 5 5`, dahinter versetzter Rahmen `M7 7V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2` |
| Zurück | `M15 5l-7 7 7 7` |
| Schließen | `M6 6l12 12 M18 6L6 18` |
| Speichern | Diskette `M5 3h11l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M7 3v6h8V3 M7 21v-7h10v7` |
| Fehler | Kreis r 9, `M12 7v6`, Punkt bei 12/16,5; Farbe `--c-warn`, immer mit Text |
| Bestätigung | Kreis r 9, Haken `M7.5 12.5l3 3 6-7` |

Zusätzlich für Etappe 1 nötig, im Baubuch erst P1 oder nicht genannt: Winkel rechts (`M9 5l7 7-7 7`), Schloss, Würfel (Zufall), Rückgängig (Bogenpfeil, 02-CD), Drehen (Bogenpfeil mit Spitze, 04-B), Einstellungen (zwei Schieberegler wie „Mischen“ in 05-06), Bericht (Kalenderblatt wie 05-06), Pause.

## 5. Logo nach 03-E

Koordinaten in einem 100 × 100-Feld der Kachel (in 03-E: 647 px ab Punkt 304/134).

| Teil | Farbe | Form |
|---|---|---|
| Kachel | `#023E24` | Quadrat 100 × 100, Radius 23. App-Symbol: vollflächig ohne Radius, nur Kopf, keine Schrift (180, 192, 512, maskierbar 512 mit Kopf in den inneren 80 %) |
| Mützenkuppel | `#FEC119` | Halbkuppel, Scheitel 40/7,5, links bis 15/34, rechts bis 63/17,5, Unterkante folgt dem Bund. Fünf Rippen als dünne Keile in Kachelgrün, vom Scheitel fächernd, Breite 0,8 → 1,8 |
| Mützenbund | `#FEC119` | Band, 18° nach rechts oben geneigt, von 10/47 bis 74,5/27 (Mittellinie), Dicke 14, Enden rund (r 6). Zwischen Kuppel und Bund Spalt 1,6 in Kachelgrün. Neun kurze Rippenstriche, Breite 1,5, Abstand 6,5, 20° gegen die Bandsenkrechte geneigt |
| Kopf und Hals | `#FEF2DA` | Fläche: 22/50 → Hinterkopf mit zwei Federzacken (Spitze 12,5/66, Kerbe 26/68,5, Spitze 15/74,5, Kerbe 24/76) → 13/93 → gerade Unterkante bis 69,5/93 → Kehle hohl über 63/80 und 60/70 → Kinn 62/67 → Gesicht vorn hoch bis 74/46 → Stirn 72/36 → am Bund zurück. Spalt 1,6 zum Bund |
| Schnabel oben | `#FEC119` | Ansatz 66/49,5, Oberkante im Bogen über 88/50, Hakenspitze nach unten bei 94,5/65,5, Unterkante zurück über 88/59 bis 47/57,5 (gelber Streifen läuft als Mundwinkel in die Wange) |
| Schnabel unten | `#FEC119` | Schmale Sichel 55/63 → 88/62,5, vom Oberschnabel durch Linie 1,5 getrennt (50/60 → 89/62) |
| Grinsen | `#02232A` | Strich 1,8: kleiner Haken nach oben bei 41,5/59,5 – 44/55, dann im Bogen über 50/60,5 in die Schnabel-Trennlinie |
| Auge | `#02232A` | Stehendes Oval um 52/46,5, rx 4, ry 5,3, ohne Glanzpunkt |
| Braue | `#02232A` | Keilstrich 43/42,5 → 58/41 → 69,5/40,5, innen 2,5 dick, außen spitz mit kleinem Aufschwung: skeptischer Blick |
| Unterlid | `#02232A` | Bogen 1,8 von 69/42 um 64/52 bis 53/55 (offenes C unter dem Auge) |

Wortmarke „KRAUTKIEZ“: Versalien, sehr fette schmale Serifenbetonte (kurze eckige Serifen, kaum Strichkontrast), Füllung `#FEF2DA`, harter Blockschatten nach rechts unten, Versatz ≈ 3 % / 3,5 % der Buchstabenhöhe, `#CE9700`. Gewölbt: Oberkante steigt zur Mitte um ≈ 10 %, Unterkante um ≈ 30 % der Mittelhöhe, Randbuchstaben K und Z ≈ 20 % höher als U/T und um ± 4° nach außen geneigt. Breite = 1,43 × Kachelbreite, Mittelhöhe = 0,23 × Kachelbreite, Abstand zur Kachel 0,07 × Kachelbreite, mittig. Als SVG-Pfade bauen (`public/assets/marke/wortmarke.svg`), nicht als Live-Schrift; Barlow Condensed bleibt die Titelschrift der Oberfläche. Startbild 05-01: Kachel 200 pt, Wortmarke 287 pt.

## 6. Abweichungen Bild ↔ Baubuch (Text gewinnt)

| Thema | Bild / Bedienprobe | Baubuch → Bauwert |
|---|---|---|
| Titelschrift | Inter-artig fett ≈ 34 | Barlow Condensed 700 32 (Z. 54) |
| Tastenschrift | fett ≈ 17 | Inter 600 16 |
| Hintergrund | `#09282D`, Start `#012229` | `#102C30` (Z. 47) |
| Gold | `#ECC04C` (04-B mit Verlauf `#F9C24E → #E4A130`) | `#EFC14E`, flach, kein Verlauf |
| Außenrand | 20–22 | 16 + Safe-Area (Z. 56) → Zeilen 358 breit bei 390 |
| Zeilenabstand | 13 | 12 |
| Zurück | Kreis 46 | 48 |
| Stick | fest, 114, bei 23/670 | dynamisch, 120, Totzone 10 (Z. 77) |
| Aktion / Handy / Kamera | Textpillen 146 × 56 (gold), 102 × 46, 108 × 46 | Kreise 72 / 52 / 48 mit Symbol (Z. 56); Gold bleibt der Bestätigung vorbehalten, Interaktion ist mint (Z. 49–50). Wort steht im Schild neben dem Aktionsknopf |
| Wegpunkt | 05-02 feste Pille oben, 02-AB Schild am Ort | „Wegpunkt vor Ort“ (Z. 96) + Raute und Distanz (Z. 50): beides bauen, Pille mit Raute |
| HUD-Beträge | 02-AB/02-CD `127 €`, `19:40`, Serifenschrift | Szenenbeispiele; Start 80 €, Inter 700 18 |
| Übergabe-Ort | 05-05/05-07/02-CD zeigen Benno vor dem Laden an der Straße, Papiertüte mit Anker | Übergabe im Hof (Z. 195), Schachtel statt Tüte, Anker erst nach Freischaltung der Firma (Z. 203) |
| Nach der Übergabe | Bedienprobe springt zu 05-14 (`go: 13`) | Figur bleibt im Hof (Z. 24, 859) |
| Kachel-Sprünge | Bedienprobe: „Fensterbank“, „Mischen“, „Zur Stadt“, Menüklick = Ortswechsel | Kein Ortswechsel per Menü (Z. 91); Kacheln entfallen, Apps erscheinen nach und nach (Z. 100) |
| „Auf Karte zeigen“ / Treffpunkt → Stadtplan | führt zu 05-09 | In Etappe 1 kein Stadtplan: Wegpunkt setzen, Taste *„Ziel verfolgen“* |
| Stufenname | „Blaue Glocke“ | Katalog: „drei blaue Glocken“ (Z. 207, `Daten/Flora.json`) → Unterzeile *„Drei blaue Glocken · Stufe 3 von 3“* |
| Mischen-Bild | Projektor und Spielkarten | Baubuch in sich uneins: Z. 98 nennt „Projektor oben“, das Modell „Projektor“ ist aber erst P1 (Z. 970), M05 spielt „am Tisch“ (Z. 299). Bauwert Etappe 1: Tisch mit Schachtel, Projektor später |
| Aroma-Hinweis | Bedienprobe: „Für M06 bleibt das Muster neutral“ | „Für M05“ (Z. 98) – gemeint ist dasselbe Muster |
| Editor | nur Zurück und Würfel, Taste 46 hoch, Fotogesicht | zusätzlich Rückgängig (Z. 165), Haupttaste 56, Vorschau ist das 3D-Modell |
| Start-Taste | immer „Spiel fortsetzen“ | ohne Spielstand startet sie M01 (Z. 95) → *„Neues Spiel“* |
| Symbole | 05-06: Rucksack als Schließfach, Karte, Kontakte abweichend von 03-C | 03-C gibt die Linienführung vor (Z. 54) |
| Logo-Grün | Kachel `#023E24` | Baubuch nennt „Tannengrün“ ohne Wert; `#104C38` ist die aktive UI-Fläche → Logo behält `#023E24` |
| Kontakte | „Oma Else“ in der Liste | Else erst M08 (Z. 856) → in Etappe 1 Mo, Paula, Benno |

Offen (im Baubuch nicht festgelegt, Vorschlag oben eingebaut): Farbe `--c-karte` und `--c-text2`, Radius der Bildfläche, ob die Spieluhr bei offenem Handy läuft (Vorschlag: steht, wie bei Dialog und Editor), Inhalt von Editor-Schritt 3 in Etappe 1 (Vorschlag: Bart, Hautton, Uhr/Tasche an/aus), Wortlaut aller kursiven Texte.
