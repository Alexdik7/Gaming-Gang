# BESTAND · Prüfung von Krautkiez Classic v6.0 für den Neubau Grauhaven

Schritt 1 des Masterprompts. Geprüft am 26.12.2026, Stand `6682975` (Arbeitsbranch `claude/upbeat-dirac-bbbtky` = `origin/main`, 0 Commits Abstand). Alle Pfade relativ zu `/home/user/Gaming-Gang`. Zeilennummern = Stand dieses Commits.

## 0 Ergebnis in sechs Sätzen
1. Alter Code ist vollständig da (`krautkiez/`, 5133 Zeilen, `VERSION = '6.0.0'` in `js/main.js:14`); `node --test krautkiez/tools/test.mjs` selbst ausgeführt: **56/56 grün, 3,5 s**.
2. Übernehmbar sind **Inhalte und Muster**, kein Modul als Ganzes: `sim.js` mischt Wirtschaft, Position und 2D-Kollision in einer Klasse.
3. Für Etappe 1 (M01–M06) wird aus dem Altbestand **keine Rechenformel** gebraucht; die alte Preisformel liefert für Bennos ersten Auftrag 17 € statt der festen 13 €.
4. Der Neubau fasst `kk.save`/`kk.music` **nicht** an; kein Import, keine Migration.
5. Alle Spiele teilen einen Origin: 9 von 14 Service Workern löschen beim Aktivieren **alle fremden Caches** – der Neubau muss damit rechnen.
6. Pages liefert statisch aus `main` ohne Build-Schritt: das Vite-Ergebnis muss als fertiger Ordner eingecheckt werden; im Repo fehlt jede `.gitignore`.

## 1 Projektzustand
| Punkt | Befund |
|---|---|
| Projektregeln | `CLAUDE.md` (Deutsch, iPhone-Web-App, Push auf `main` → Pages, `CACHE` je Änderung erhöhen, keine Marken-Assets) |
| Versionskontrolle | git, Remote `Alexdik7/Gaming-Gang`; ungesichert/unversioniert ist nur `grauhaven-src/` |
| Classic | `krautkiez/` 38 MB (davon 36 MB `docs/`), Titel „Krautkiez Classic“ (`index.html:6`), Cache `krautkiez-v59` (`sw.js:2`), Hub-Karte `index.html:38` |
| Neubau-Quelle | `grauhaven-src/`: `package.json` + `package-lock.json` (npm, lockfileVersion 3) seit 12:34 vorhanden: three ^0.170, vite ^5.4, vitest ^2.1, typescript 5.6, fake-indexeddb, @fontsource inter + barlow-condensed |
| Vorlage des Baubuchs | `krautkiez/docs/chatgpt/Krautkiez-Neuentwurf-fuer-ChatGPT.pdf` (Herkunft der Namen im Baubuch) |

## 2 Brauchbar: Daten und reine Rechenfunktionen
| Thema | Fundstelle alt | Abgleich mit Baubuch/Daten | Urteil |
|---|---|---|---|
| Sorten | `krautkiez/js/data.js:56–63` (`STRAINS`, 6 Stück) | Namen und Preise **identisch** zu Flora 001–006: 13/17/24/27/31/42 €. Reihenfolge anders (alt `purp` vor `pilz`). Farbe alt `bud 0xb7e36a` grün ≠ neu „drei blaue Glocken“ | Maßgeblich ist `referenz/Daten/Flora.json` (`basisCent`). Alt nur als Beleg; `form: shroom/bloom/pod` als Formhinweis ab Etappe 2 |
| Aromen | `data.js:66–73` (`MIX`) | Sechs Namen **identisch** zu 04-AR: Zitrone `#F5E04A`, Eisminze `#6FE0C0`, Waldbeere `#9A4FD0`, Wildhonig `#F0A030`, Vanille `#F3E2B0`, Chili-Glut `#F0503A`; Faktoren 1,25–1,9 | Namen + Farben als Inhaltstabelle übernehmbar. M05 = „ohne Aroma“ → in Etappe 1 nur Vormerkung |
| Kunden-Texte | `data.js:206–248` (`PEOPLE`, **41** Einträge = „41 Kunden aus dem Bestand“), Zeile `say`, `perkText`, `like`, `mix` | Namensgleich mit Y1/Y2: Benno, Oma Else, Prof. Ahn, Der Graf, Hinnerk, Zoe, Fiete, Ayla | Texte ab Etappe 2 einzeln sichten. Etappe 1 nutzt nur die Baubuch-Zeilen M01–M06 |
| ID-Konflikte | `data.js:209` `kalle` = menschlicher Kunde; `data.js:208` `mira` = Kundin | Neu: Kalle = Möwe, Mira = Mechanikerin der Hofwerkstatt; Levin fehlt alt | Alte IDs **nicht** wiederverwenden; neue stabile IDs mit Präfix (z. B. `npc.benno`, `tier.kalle`) |
| Benno | `data.js:207` Oberteil `#D9603B`, Mütze (`people.js:17` `beanie`), Start-SMS `sim.js:53` | Neu: Mütze `#D69B31`, Gesicht nach 03-A/04-Y1 | Nur Charakterton der Texte brauchbar |
| Preisformel | Anfrage `sim.js:1079`, Auszahlung `sim.js:524`, Nachfrage `sim.js:76`, Verhandeln `sim.js:992–1000`, Serie `sim.js:1010–1016` | Nachgerechnet (frischer Stand, q = 1): Benno 1× Kiez Kush → Anfrage **14 €**, Auszahlung **17 €**. Ganze Euro mit `Math.round` über Gleitkomma-Faktoren | Für M06 **nicht** verwenden (fest 1300 Cent, einmalig). Ab Etappe 2 neu in Cent schreiben, Vergleich gegen `tools/test.mjs:51–62, 291–309, 342–351` |
| Ernte/Wachstum | `sim.js:547–559` (`reap`), `sim.js:1048–1066` (`grow`) | Etappe 1: Töpfe stehen fest in Stufe I/II/III, eine Glocke ist reif | Später; Formel `Ertrag × (0,55 + 0,45 q)` als Ausgangswert |
| Tagesereignisse | `data.js:347–354` (5 Ereignisse, Gewichte), `sim.js:78–85` (`rollEvent`), `sim.js:74` (`evf`) | Gewichtete Auswahl ab Tag 3 mit injizierbarem Zufall | Funktion als Muster 1:1 portierbar (rein, ~8 Zeilen). Nicht Etappe 1 |
| Team-Stufen | `data.js:141–156` (`TEAM`), `196–205` (`PAL` = Mo), `159–168` (`SCOUT` = Juna), `130–135` (`CREW`), `sim.js:580–581` | Mo-Schwellen 0/5/15/35/70 **identisch** zu Baubuch §6. Namen Paula/Emre/Yara/Nico/Juna/Mo identisch. Titel weichen ab (alt Neuling…Partner, neu Lehrling/Fahrer/Koordinator/Filialleiter/Partner). Mo-Farbe alt `#F2C14E` passt zu „Senfgelb“ | Schwellen + Namen übernehmen, Titel aus dem Baubuch. Etappe 1: Mo nur als Figur |
| Ladennamen | `data.js:117–119` Späti „Eck 24“, Imbiss „Zur Kurve“, Club „Tiefgrün“ | identisch | Namen bestätigt |
| Ränge, Ziele | `data.js:75–82` (6 Ränge), `358–377` (18 Ziele) | Neu: 12 Kapitelränge, 72 Missionen aus `Missionen.json` | Nicht übernehmen |

Brauchbare **Muster** (Bauweise, kein Kopieren):
| Muster | Fundstelle | Nutzen im Neubau |
|---|---|---|
| Zufall und Spielstand in den Konstruktor reichen | `sim.js:34` `constructor(save, rng)` | deterministische Simulationstests; neu zusätzlich Seed im Spielstand |
| Ereignisliste statt Rückrufe | `sim.js:123` `emit`, Abholen in `main.js` (`events()`) | Ansicht spielt bestätigte Ereignisse ab |
| Fester Zeitschritt mit Sammler | `main.js:600` (`STEP = 1/60`), `main.js:617` | neu 1/30 s laut Baubuch §11 |
| Zeitbasis nach Hintergrund neu setzen + speichern | `main.js:634` | Pflichtfall Masterprompt Schritt 6 |
| Test-Zugang im Fenster | `main.js:657–661` (`window.KK.step/reset/persist`) | Browser-Test ohne Echtzeit (Software-Grafik ist zu langsam) |
| Wegsuche A* auf 0,3-m-Raster | `sim.js:799–864`; Kosten als Float64 (Float32 kreiste endlos) | Zielantippen je Etage; Raster muss aus der neuen 3D-Kollision kommen |
| Uhrzeit-Text | `sim.js:15–18` `fmtTime` | trivial |
| Starre Teile je Material verschmelzen | `props.js:8–36` (`merge`, `bake`) | Zeichenaufrufe im Block senken |
| Partikel in einem InstancedMesh | `fx.js:14–54` | Regen, Krümel |
| Ton ohne Dateien | `main.js:29–47` (`beep`, `SFX`), `music.js:10` | Aktionsgeräusche Etappe 1; Lieder selbst **nicht** (eigene Motive Wilhelm/Hafen) |

## 3 Speicherformat der alten Version
| Punkt | Befund |
|---|---|
| Schlüssel | `localStorage['kk.save']` (`main.js:13`, lesen `:19`, schreiben `:598`, löschen `:590`); `localStorage['kk.music']` = `'0'`/`'1'` (`main.js:25`, `:568`) |
| Aufbau | ein JSON-Objekt = `sim.s`, Kennung `v: 1`; frischer Stand 2997 Bytes. Grundfelder `sim.js:20–31`, Nachrüstung alter Stände per `||=` in `sim.js:45–50` |
| Felder (41) | `v, money, day, t, xp, seeds, buds, bags, baggies, can, sel, pots[], ups{}, cust{id:{known,rel,tried,deals}}, orders[], msgs[], unread, oid, stat{}, px, pz` + nachgerüstet `turbo, bio, wunder, fert, offer, tipDay, crew, cxp, breeds, gang, hype, plan, turf, today, q, event, sold, beds, ing, seen` (später `pal, scout, vis, fair, whole, won …`) |
| Einheiten | Geld in ganzen Euro (Start 60, `data.js:6`), Zeit `t` in Spielminuten, 1 s = 1 min (`data.js:7`), Position `px/pz` in alten Weltmetern |
| Schreibzeitpunkte | alle 10 s (`main.js:619`), beim Verbergen der Seite (`:634`), Tageswechsel (`:170`), Haltestelle (`:135`) |
| Schwächen | keine Migration: `sim.js:36` nimmt nur `v === 1`, **sonst neuer Stand, der nach 10 s den alten überschreibt**; kein Export/Import; kein Seed; keine Buchungs-IDs; Schreibfehler werden verschluckt (`catch {}` in `:598`) |

**Feststellung:** Der Neubau liest, schreibt und löscht `kk.save` und `kk.music` nicht. Kein Import alter Stände (anderes Spiel: 60 € statt 80 €, Positionen einer anderen Welt, Tütchen statt Muster). Classic bleibt mit eigenem Stand spielbar.

Belegte Namen im gemeinsamen Origin `alexdik7.github.io` (nicht verwenden): `kk.*`, `beastforge.save`, `ctd.save`, `formwerk.save`, `lu-account`, `lu2-save`, `mechablast.save`, `mythara-save/-ctl/-music`, `plug52-v1`, `tf.*`, `tischrunde.*`, `wolkenpfad-v1`, `sf-save`, `sf-opt`; IndexedDB `formwerk-docs` (`formwerk/js/docs.js:2`). Frei: Präfix `grauhaven` (IndexedDB-Name, localStorage-Präfix, Cache-Präfix).

**Risiko Cache:** `krautkiez/sw.js:6` löscht beim Aktivieren jeden Cache außer dem eigenen – ebenso `beastforge/sw.js:16`, `formwerk/sw.js:6`, `funkenflug/sw.js:5`, `legends/sw.js:9`, `mythara/sw.js:7`, `plug52/sw.js:4`, `sternflut/sw.js:9`, `turbofieber/sw.js:10`, `wolkenpfad/sw.js:5`. Nur cats, junglepop, mechablast, tischrunde filtern nach Präfix. Folgen für den Neubau: (a) Spielstand nie im Cache Storage halten, (b) eigener SW löscht nur `grauhaven-*`, (c) „offline bereit“ bei jedem Start gegen die Dateiliste prüfen und fehlende Dateien nachladen, (d) diese fremden `sw.js` nicht ändern (Auftrag: Bestand erhalten) – als offenen Punkt melden.

## 4 Nicht übertragbar
| Was | Fundstelle | Grund |
|---|---|---|
| Weltkoordinaten | `data.js:251–344` (`ROOM`, `STREET`, 52 `SPOTS`, `BLOCKS`, Parks, Hafen …) | Eine Ebene. Wohnung liegt ebenerdig bei x −4…4, z −6…0 direkt an der Straße. Neu: Ursprung SW-Ladenecke, Süden +Z, Wohnung auf Y = 9, Laden 0…8 × −12…0, Hof −3…12 × −20…−12 |
| Kollision | `sim.js:238–307` (`free(x, z)`), `sim.js:59` (`atHome`) | 2D-Abfrage über feste Rechteck-/Kreislisten, keine Höhe, keine Türen mit Zustand, keine Treppen. Neu nötig: Kapsel, Rampen, drei Etagen, Kamera-Kollision 0,18 m |
| Kamera/Darstellung | `view.js:234` (`OrthographicCamera`), `view.js:688`; `north.js` | Schräge Draufsicht: Häuser sind Fassaden ohne Decken und Rückwände, Innenräume oben offen. Schulter 1,70/2,60 m und Ich-Ansicht sähen ins Leere |
| Bedienung/HUD | `main.js` (661 Z.), `index.html`, `style.css` (31 kB) | Zustände als lose Variablen (`main.js:24` `phoneOpen, tab, modal`), ein Stick + ein Knopf, kein Blickwischen, kein Zurück-Stapel. Emoji als Symbole (`main.js:190`, `data.js:347–353`, `170–178`) – Baubuch §2 verbietet Emoji-Symbole |
| Figuren | `people.js:14` (17 Knochen), `people.js:43–66` (Kleidung als Shader-Hülle), `people.js:166` (`hs = h × 0,97`), `models/mensch.bin` (3412/3354 Ecken) | Für ~40 px Bildhöhe gebaut: keine Finger, keine Lider/Mundwinkel, Gesicht nur Vertexfarbe, Haar als ein Block. Neu: Gespräch 1,20 m vor dem Gesicht, Lider + Mundwinkel beweglich, Übergabe mit beiden Händen, Strähnengruppen |
| Materialien | `props.js:5`, `people.js:35` (Lambert + Vertexfarben) | Neu: Rauheit/Metall-Werte (Stoff 0,85, Holz 0,65, Messing 0,32) → Standard-Material |
| `Sim` als Modul | `sim.js:3–4` (60+ Koordinaten-Importe), `sim.js:428–475` (`act/finish`) | Kein Befehl → Prüfung → Quittung; Geld, Gegenstand und Fortschritt werden nicht atomar gebucht; Aktion hängt an der Position in der alten Welt |
| Produktfotos | `thumbs.js:1–2`, `82–87` | Idee brauchbar (Kontaktbild Paula einmal aus 3D rendern), Code hängt an alten Modellen und einem zweiten WebGL-Kontext |
| three.js | `krautkiez/lib/three.module.min.js` (r160, 670 kB, importmap) | Neubau nimmt three ^0.170 aus npm mit Typen; alte Datei bleibt bei Classic |
| Inhalte | Sichtkegel-Polizei `sim.js:171–212`, Waffen `data.js:180–183`, „Tütchen/Proben“ | Baubuch: unblutig, Schachtel/Muster, keine echten Verfahren → nicht übernehmen |

## 5 Vorhandene Werkzeuge
| Werkzeug | Ort | Verwendung für den Neubau |
|---|---|---|
| Playwright 1.63 | global `/opt/node-tools/node_modules/playwright` (über `NODE_PATH`, auch in `.cjs` per `require`), Browser `/opt/pw-browsers/chromium-1243` | Kein Eintrag in `package.json` nötig, kein Download |
| Browser-Testmuster | `krautkiez/tools/e2e.cjs:1–13`: `--use-gl=swiftshader --enable-unsafe-swiftshader`, 390 × 844, `hasTouch`, `isMobile`, `DPR` per Umgebung, Fehler aus `pageerror` + `console` sammeln, `localStorage.clear()` + neu laden, `shot()` | Direkt nachbauen. Speichern/Neuladen `:100–102`, Querformat `:104`. Zeit vorspulen über Fenster-Zugang (`:20`) |
| Grenze des Musters | `e2e.cjs:19` setzt die Figur per Zuweisung um | Für die Abnahme M01–M06 **nicht** zulässig: Weg muss über echte Eingabe/Zielantippen laufen (beide Hofwege, Wände) |
| Icon-Erzeugung | `krautkiez/tools/icon.cjs` (22 Z.): SVG → PNG 512/192/180 per `deviceScaleFactor` | Übernehmen mit neuem Motiv: Möwenkopf auf Tannengrün `#174C40`, ohne Schrift; zusätzlich maskierbare 512 |
| Modell-Pipeline | `krautkiez/tools/mensch.py` (122 Z.), braucht numpy 2.5.3 + Pillow 13 (beide da) und `meshoptimizer` (liegt in `grauhaven-src/node_modules`) | Verfahren brauchbar: glTF lesen, Hautfarbe aus Textur, Kleider-Hülle glätten (`:40`, `:91`), vereinfachen auf 2600 + 3600 Dreiecke (`:98`). **Anpassen:** legt Finger/Zehen zusammen (`:4`) und kürzt Augen/Brauen auf 220/260 Dreiecke (`:99–100`) – für Nahaufnahmen zu grob |
| CC0-Rohmodelle | `formwerk/models/mann.gltf`/`frau.gltf` + `.bin` (Quaternius „Universal Base Characters“, 65 Gelenke mit Fingern, 14 318/15 060 Dreiecke, Augen- und Brauen-Mesh, `haut_*.png` + Normalmap, 5 Frisuren), Lizenz `krautkiez/models/LIZENZ-Quaternius.txt` | Ausgangskörper für A/C, Mo, Benno. Keine Morph-Targets und keine Gesichtsknochen → Lider/Mund selbst bauen. Muskulöse Grundform → Hülle nötig. Herkunft protokollieren |
| Sichtgalerien | `krautkiez/tools/figuren.html`, `bilder.html` | Muster für eine Figuren-/Modellgalerie zur Abnahme |
| Regeltests | `krautkiez/tools/test.mjs:8–10` (`run` mit 1/30 s), Bot `:114–132`, `tools/balance.mjs` | Aufbau für die reine Simulation M01–M06; im Neubau läuft das über vitest |
| Sonstiges | node 22.23.5, npm 10.9.9, pnpm, yarn, `http-server`, `serve`, ffmpeg | vorhanden |
| Fehlt | Blender, `gltf-transform`, `gltfpack`, Python `fast_simplification` | Modelle im Code oder per eigenem Skript bauen |

## 6 Paketmanager, Build, Veröffentlichung
| Punkt | Befund |
|---|---|
| `package.json` im Repo | `beastforge/`, `mechablast/`, `legends/js/`, `sternflut/js/`: nur `{"type":"module"}` für Tests. Echte Abhängigkeiten nur `legends/server/` (ws, mongodb) und `legends/app/` (Capacitor) – beide npm mit `package-lock.json` |
| Bundler bisher | keiner. Alle Spiele sind statische Dateien mit importmap und lokalem `lib/` |
| Neubau | npm + Lockdatei (bereits angelegt), Vite, `tsc --noEmit`. TypeScript global ist 6.0.2, Projekt pinnt 5.6 → immer über `npx`/npm-Skripte aufrufen |
| GitHub Pages | statisch aus Branch `main`, Wurzel des Repos (`README.md:20–24`, `CLAUDE.md` „Veröffentlichen“); `.nojekyll` vorhanden (0 Bytes) → Ordner mit `_` und `assets/` werden unverändert ausgeliefert. Einziger Workflow `.github/workflows/android.yml` (nur `legends/**`). Pages-API über den Proxy gesperrt (403) – Quelle daher aus Doku abgeleitet, nicht per API bestätigt |
| Folge | Kein Build auf dem Server: `vite build` lokal, Ergebnis als **eigener Ordner** einchecken; `base: './'`, keine Pfade ab Domainwurzel; Manifest `start_url`/`scope` = `./` wie `krautkiez/manifest.webmanifest:6–7` |
| Zielpfad | Baubuch §11 nennt `/Gaming-Gang/krautkiez/` als Testpfad – der ist von Classic belegt und bleibt unberührt. Neubau braucht einen eigenen Ordner (Wunsch des Besitzers: eigener Link), z. B. `/Gaming-Gang/grauhaven/` |
| `.gitignore` | fehlt im ganzen Repo. Ohne Eintrag landen `grauhaven-src/node_modules` (48 Pakete) im Commit → `grauhaven-src/.gitignore` mit `node_modules/` anlegen |
| Hub | Karte je Spiel in `index.html` (Classic `:38`); neue Karte ist eine Änderung an einer Bestandsdatei und gehört zum Veröffentlichungsschritt |
| Branch | Arbeitsbranch ≠ `main`; live wird erst, was auf `main` liegt |

## 7 Offene Punkte für den Bau
- Referenzbilder liegen als `.jpg` vor, `BILDINDEX.md` nennt `.png`.
- `Abnahme.json`: 16 Fälle, Erwartung 9300 Cent ohne Kauf; Fälle mit Ausgaben über vorbereiteten Kontostand (START.md).
- Fremde Service Worker löschen Caches (Abschnitt 3) – nur auf dem echten Origin prüfbar, nicht lokal.
- Leistung und Gesichter auf einem echten iPhone sind hier nicht messbar (nur Software-Grafik); in FORTSCHRITT.md als Desktop-Emulation kennzeichnen.
