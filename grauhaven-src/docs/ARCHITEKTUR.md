# Architektur und Entscheidungen · Etappe 1

Verbindlich für alle, die an `grauhaven-src/` bauen. Vorgaben: `referenz/MASTERPROMPT.md`, `referenz/BAUBUCH.md`.
Auswertungen: `docs/ANFORDERUNGEN-E1.md` (prüfbare Liste), `docs/STIL-BLOCK.md`, `docs/STIL-UI.md`, `docs/STIL-FIGUREN.md`,
`docs/FIGUREN-QUELLEN.md`, `docs/TECHNIK-LEHREN.md`, `BESTAND.md`.

## Feste Verträge (nur die Projektleitung ändert sie)
| Datei | Inhalt |
|---|---|
| `src/domain/types.ts` | Spielzustand, Befehle, Ereignisse, Ziele, `WorldQuery` |
| `src/world/layout.ts` | Bauplan: Flächen, Wände, Türen, Möbel, Zonen, Punkte, Wegenetz. **Gilt für Lage und Kollision vor STIL-BLOCK.** |
| `src/app/contracts.ts` | Schnittstellen aller Bauteile (`SimApi`, `World`, `SessionApi`, `StageApi`, `BlockApi`, `FiguresApi`, `PropsApi`, `CameraRigApi`, `InputApi`, `UiApi`, `AudioApi`, `DevApi`) |
| `src/render/kit.ts` | geteilte Materialien/Texturen (`mat`, `std`, `canvasTex`), `bake`, `count`, `PAL` |
| `src/ui/base.css`, `src/ui/dom.ts` | Token und Bausteine der Oberfläche, `h()`, `tap()`, `euro()`, `uhr()` |

Fehlt in einem Vertrag etwas, wird es NICHT stillschweigend geändert: im eigenen Bauteil lösen und im Abschlussbericht melden.

## Ablauf
Eingabe → Befehl (`CommandBody`) → `Session.send` → `SIM.apply` prüft und ändert → Ereignisse (`GameEvent`) → Ansicht, Ton, Oberfläche.
Logik läuft in festen Schritten von 1/30 s (`SIM.tick`), Darstellung interpoliert. Die Simulation kennt weder DOM noch Three.js.
Koordinaten: Meter, Osten +X, Süden +Z, oben +Y. `yaw` 0 = Blick nach Norden (−Z), π/2 = Osten, π = Süden.
In Three.js heißt das: Figur schaut bei yaw 0 nach −Z; `rotation.y = -yaw` (bzw. passend zur Modellausrichtung).

## Entscheidungen der Projektleitung (lösen die Lücken W-01 … W-19)
1. Ordner: Quelle `grauhaven-src/`, fertiger Build `../grauhaven/` → Adresse `/Gaming-Gang/grauhaven/`. Classic (`krautkiez/`, `kk.save`) wird nie angefasst.
2. Speicher: IndexedDB `krautkiez-grauhaven`, Caches mit Präfix `grauhaven-`. Kein localStorage für den Spielstand.
3. Konto startet bei 0 Cent. `OpenEnvelope` bucht einmalig +8000 (Quittung `rcpt:m01:umschlag`). `DeliverSample` bucht einmalig +1300 (Quittung `rcpt:order:benno-001`).
4. Uhr startet 17:20, Wetter Regen. Die Uhr läuft erst nach dem Titel am Ende von M03 und steht bei Dialog, Editor, Szene, Fokus-Bildschirm, Handy, Pause, Hintergrund. Regen hört nach M03 auf (`weather: 'klar'`).
5. Eck 24 ist 06:00–02:00 offen (`SHOP_OPEN`, `shopOpenAt`). Von innen gehen die Ladentüren immer auf (niemand wird eingesperrt). Geschlossen: Hinweis + Route über die Gasse.
6. Benno betreibt Eck 24 und steht im Hof. An der Theke steht eine Vertrauenskasse: `BuyItem topf` = 800 Cent (optional, Quittung `rcpt:shop:topf:<n>`). Kein Band, keine Aromen in Etappe 1 (Aromen gesperrt mit Grund).
7. Vor M02 ist die Spielfigur eine neutrale Gestalt in Regenjacke mit Kapuze (`createPlayer(null)`), Startkamera `ich`. Nach M02 gilt das gewählte Aussehen.
8. Dachfenster in der Westgiebelwand (X = 0, Z −6,1 … −3,9), Hafen und Kräne im Westen/Südwesten. Haus A westlich der Gasse ist niedrig (Traufe 6 m).
9. Kalle trägt im Spiel keine Mütze (frei lebende Möwe, wie in Bild 06-A); die Mütze gehört zum Logo.
10. Umschlag liegt im Briefkasten im Treppenhaus-Erdgeschoss (`p:briefkasten`): Brief, Schlüssel, 80 €.
11. Dialogzeilen aus dem Baubuch wörtlich; eigene Zusatzzeilen im Inhalt mit `ergaenzt: true` kennzeichnen (Paulas Antwort, Bennos Nachricht „Bin hinten im Hof. Komm durch!“).
12. Werkstatt: Tor offen, Innenraum als Kulisse sichtbar, Kette davor (`z:werkstatt_kette`), Ziel „Hofwerkstatt · Mira ist morgen wieder da“.
13. Tagesbericht + `Sleep` am Bett gehören zu Etappe 1 (Abnahme 80 + 13 = 93).
14. Keine Laufzeit-Abhängigkeit von Netz, Konto, CDN, Fremddienst. Alle Assets lokal, Herkunft in `public/assets/LIZENZEN.md`.

## Missionsschritte (StepId) und Auslöser
| Schritt | Abschluss durch | Wirkung |
|---|---|---|
| `m01.bahn` | `FinishScene s01_bahn` (auch bei Überspringen) | Steuerung frei, Figur bei `p:start` |
| `m01.haustuer` | Figur betritt Zone `treppenhaus` | – |
| `m01.brief` | `OpenEnvelope` an `p:briefkasten` | +80 €, Schlüssel, Brief, Wilhelms Zeile |
| `m01.dach` | `OpenAtticDoor` an `p:dachtuer` (Schlüssel nötig) | Tür offen, M01 fertig, Speichern |
| `m02.spiegel` | `ConfirmCharacter` (Spiegel → Editor) | Figur, Herkunft, M02 fertig |
| `m03.fenster` | `OpenWindow` an `p:fenster` | Szene `s03_kalle` (Kalle nimmt das Brötchen) |
| `m03.blick` | `FollowGaze` (Kalle antippen/Aktion) | Kamera zur Tür, es klopft |
| `m03.tuer` | `OpenDoorForMo` an `p:dachtuer` | Szene `s03_mo`; danach `FinishScene s03_mo` → Kontakt Mo, Handy frei, Uhr läuft, Titel, M03 fertig |
| `m04.toepfe` | 3 × `PhotographPot` (vorher je `ExaminePot`) | beim ersten Untersuchen schickt Mo Paulas Kontakt; nach 3/3 gehen die Fotos an Paula, ihre Antwort kommt |
| `m04.paula` | `ReadMessage` (Paulas Antwort) | Lexikon 001, M04 fertig |
| `m05.glocke` | `PickBell` am reifen Topf (Stufe 3) | Glocke im Rucksack |
| `m05.tisch` | `PackSample` an `p:tisch` | Muster 001, Mo-Zeile, M05 fertig, Benno schreibt (Auftrag `order:benno-001` angeboten) |
| `m06.auftrag` | `AcceptOrder` | Auftrag aktiv, Preis 1300 fest |
| `m06.hof` | Figur betritt Zone `hof` (merkt `hofWeg`: letzte Zone `laden` oder `gasse`) | – |
| `m06.benno` | `DeliverSample` (≤ 1,6 m, freie Sicht, Muster da, Auftrag aktiv, keine Quittung) | Muster −1, +13 €, Benno Stammkunde, M06 fertig, Szene `s06_benno`, danach `frei` |

Wer vor `AcceptOrder` schon im Hof steht: Schritt bleibt `m06.auftrag`, Benno verweist freundlich aufs Handy; nach dem Annehmen springt der Schritt direkt auf `m06.benno`, wenn die Figur schon im Hof ist.

### Etappe 2 Teil 1 (M07–M10)
| Schritt | Abschluss durch | Wirkung |
|---|---|---|
| `m07.mira` | `MeetMira` am Werkstatttor | Szene `s07_mira`, Rad steht bei `p:rad_werkstatt` |
| `m07.rad` | Figur mit Rad in der Hand ≤ 5,5 m vor `p:halt` (Zone `strasse`) | Gegenstand `rad`, M07 fertig, Szene `s07_mo` |
| `m08.fahrt` | `RideTram {nach: 'nordmarkt'}` an der Haltestelle, dann Zone `nordmarkt` | +14 min, Szene `s_fahrt` |
| `m08.else` | `MeetElse` an der grünen Uhr | Gegenstand `rahmen`, Szene `s08_else` |
| `m08.cafe` | `HangFrame` an `p:fotowand` | Rahmen weg, +25 € (Quittung `rcpt:m08:rahmen`, genau einmal), M08 fertig |
| `m09.heim` | Figur betritt Zone `wohnung` | – |
| `m09.verkleidung` | `OpenPanel` an `p:verkleidung` (Bildschirm `bau`) | `flags.fachOffen` |
| `m09.foto` | `TurnPhoto` | Gegenstand `gruenderfoto`, Mo schreibt, M09 fertig; `ChooseFinish` ab jetzt frei |
| `m10.benno` | `AcceptAnchorKey` bei Benno (Bildschirm `vergleich`) | `ankerschluessel`, `flags.rang` 2, M10 fertig, Szene `s10_benno`, danach `frei` |

`Bike` (nehmen/auf/ab/abstellen) geht ab `m07.rad` jederzeit außerhalb von Szenen. Neue Zustände stehen nur in `flags`
(Namen in `FLAG`, `src/domain/regeln.ts`), `SCHEMA_VERSION` bleibt 1.

### Etappe 2 Teil 2 (M11–M16)
| Schritt | Abschluss durch | Wirkung |
|---|---|---|
| `m11.mo` | `Meet mo` im Hof (`n:mo_hof`) | – |
| `m11.plan` | `Assign m11` (je einer zu Mira und ins Haus) | `flags.m11Du` = `mira` oder `haus`, Mo geht los |
| `m11.liefern` | `Act liefern` bei Mira bzw. am Briefkasten | – |
| `m11.quittung` | `Meet benno` | +40 € (`rcpt:m11:muster`), `flags.moLehrling`, M11 fertig, Szene `s11_mo` |
| `m12.fahrt` | Zone `werftkai` (Hafenbahn 2 ab Nordmarkt) | – |
| `m12.emre` | `Meet emre` | Kontakt Emre, Szene `s12_emre` |
| `m12.karten` | `Assign m12` = Mo, Mi, Fr | `flags.arbeitsplan`, M12 fertig |
| `m13.fahrt` | Zone `speicherbogen` | – |
| `m13.yara` | `Meet yara` | Kontakt Yara, Szene `s13_yara` |
| `m13.farbe` | `Assign m13` = eine der vier Farben | `flags.schildFarbe`, Gegenstand `schildentwurf` |
| `m13.schild` | `Act schild` an `p:schaufenster` (Kiezstraße) | `flags.schildHaengt`, `etiketten`, M13 fertig |
| `m14.fahrt` | Zone `suedstrand` | – |
| `m14.nico` | `Meet nico` | Szene `s14_nico`, Wette startet (`flags.nicoX`, `wetteT`) |
| `m14.wette` | Figur am Tor des Rummelpiers (x ≥ Ziel − 6) | `flags.wette` = `sieg` oder `revanche`, `kurier`, Kontakt Nico, M14 fertig, Szene `s14_ziel` |
| `m15.fahrt` | Zone `nordmarkt` | – |
| `m15.buchen` | `Act buchen` an `p:markthalle` | Kontakt Marktmeister, `flags.marktstand` = `gebucht` |
| `m15.stand` | `Act stand` an `p:marktstand` | `besetzt`, `flags.rang` 3, M15 fertig, Szene `s15_mo` |
| `m16.besucher` | `Meet else` und `Meet levin` (Reihenfolge egal) | `flags.wunsch` (Bits 1 und 2) |
| `m16.sortiment` | `Assign m16` = Muster 001 und 007 am Stand | +60 € (`rcpt:m16:auslage`), `flags.auslage`, M16 fertig, danach `m17.umschlag` |

Falsche Antworten bei `Assign` ändern nichts und liefern den Hinweis aus `content/aufgaben.ts`. `RideTram` verlangt eine
gemeinsame Linie beider Haltestellen (`linieZwischen`), sonst Hinweis „umsteigen“.

### Etappe 2 Teil 3 (M17–M22)
| Schritt | Abschluss durch | Wirkung |
|---|---|---|
| `m17.umschlag` | `Act umschlag` an `p:schaufenster` (Benno steht bei `n:benno_fenster`) | Szene `s17_benno` |
| `m17.termin` | `Assign m17` = `do` (Donnerstag 18 Uhr) | `flags.termin`, `flags.gebaeudeakte`, Nachrichten von Benno und Else, M17 fertig |
| `m18.fahrt` | Zone `speicherbogen` | – |
| `m18.juna` | `Meet juna` am Fleet (`n:juna`) | Szene `s18_juna` |
| `m18.foto` | `Assign m18` = `fluegel` (Bild „Markthalle 1962“ gegen Plan) | `flags.fotovergleich`, Kontakt Juna, M18 fertig |
| `m19.fahrt` | Zone `glasviertel` (Hafenbahn 2, vorher gesperrt) | – |
| `m19.rika` | `Meet rika` | Kontakt Rika, Szene `s19_rika` |
| `m19.pruefen` | `Assign m19` = `ja, nein, nein` (Preis stimmt, Fläche und Wohnrecht nicht) | `flags.angebote`, M19 fertig |
| `m20.heim` | Ankunft in der Kiezstraße (`viertelNr` 0) | – |
| `m20.klingeln` | `Meet else`, `Meet benno`, `Meet mo` im Hof (Reihenfolge egal) | `flags.zusagen` (Bits 1, 2, 4), bei 7: `flags.mieterrat`, M20 fertig |
| `m21.versammlung` | `Meet benno` | Szene `s21_benno` |
| `m21.wahl` | `Assign m21` = `benno`, `eigen`, `falkenberg` oder `genossenschaft` (zweimal tippen) | `flags.haus`, `flags.wohnrecht`, bei `eigen` `flags.mietkauf` 0, Nachricht `msg:haus:<wahl>`, M21 fertig, Szene `s21_wahl` |
| `m22.fahrt` | Zone `werftkai` | – |
| `m22.ede` | `Meet ede` (`n:ede`) | Kontakt Ede |
| `m22.foto` | `Act foto` bei Ede (braucht `gruenderfoto`) | `flags.werftzugang`, `flags.rang` 4, M22 fertig, Szene `s22_ede`, danach `frei` |

`flags.haus` ändert Eck 24 sichtbar (`bauHauswahl` in `render/block/viertel.ts`): neues Schild über dem Laden und je Wahl
ein eigenes Teil (Blumenkästen, Aufsteller, Glasvordach mit Bauschild, Wimpelkette mit Tafel im Hof), dazu eigene
Schlusszeilen (`NACH_WAHL`), eigene Nachricht und ein eigener Hinweis am Schaufenster. Geld gibt es in Teil 3 nicht.
Das Glasviertel (`GV` in layout.ts, `viertelNr` 5, x ab 1500) ist Kulisse; Rika steht vor dem Bürohaus.

## Bauteile und Besitzer (Ordner)
| Bauteil | Ordner | Schnittstelle |
|---|---|---|
| Simulation + Inhalte | `src/domain/` (außer types.ts), `src/content/`, `tests/domain*.test.ts` | `SimApi` als `export const SIM` in `src/domain/sim.ts` |
| Welt (Kollision, Wege) | `src/world/` (außer layout.ts), `tests/world*.test.ts` | `World` über `export function createWorld(): World` in `src/world/world.ts` |
| Speicher + Sitzung | `src/storage/`, `src/session/`, `tests/storage*.test.ts`, `tests/session*.test.ts` | `StoreApi`, `SessionApi`, `SessionBoot` |
| Bühne (Renderer, Licht, Regen) | `src/render/stage.ts`, `src/render/sky.ts`, `src/render/regen.ts` | `export function createStage(canvas): StageApi` |
| Block außen | `src/render/block/aussen*.ts`, `strasse.ts`, `bahn.ts`, `hafen.ts`, `nordmarkt.ts`, `viertel.ts` | Teile für `BlockApi` |
| Block innen | `src/render/block/innen*.ts`, `laden.ts`, `treppenhaus.ts`, `wohnung.ts` | Teile für `BlockApi` |
| Figuren | `src/render/figures/`, `tools/figuren.*`, `public/assets/figuren/` | `export function createFigures(): FiguresApi` |
| Requisiten + Flora | `src/render/props/` | `export function createProps(): PropsApi` |
| Kamera + Eingabe | `src/camera/`, `src/input/`, `tests/camera*.test.ts` | `createCameraRig(camera, world)`, `createInput(el)` |
| Oberfläche HUD + Handy | `src/ui/hud*.ts`, `src/ui/phone/`, `src/ui/icons.ts`, `src/ui/index.ts`, `src/ui/hud.css`, `src/ui/phone.css` | `export function createUi(): UiApi` |
| Oberfläche Bildschirme | `src/ui/screens/`, `src/ui/screens.css` | `SCREENS` (siehe `src/ui/screens/index.ts`) |
| Ton | `src/audio/` | `export function createAudio(): AudioApi` |
| App-Hülle, PWA | `src/app/`, `public/manifest.webmanifest`, `public/sw.js`, `public/icons/`, `tools/` | Start, Regie, `window.GH` |

## Prüfen
`npm run typecheck` · `npm test` · `npm run build` (Ausgabe `../grauhaven`). Browser-Tests mit Playwright (global installiert,
`chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] })`), nie mehrere Software-Grafik-Fenster zugleich starten,
Zeit über `window.GH.step()` vorspulen statt warten.
