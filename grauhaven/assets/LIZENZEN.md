# Lizenzen und Herkunft

Jedes Bauteil trägt hier seinen eigenen Abschnitt ein.

## Schriften und Töne

### Schriften
| ID | Dateien | Quelle | Lizenz | Abnahme |
|---|---|---|---|---|
| SCH-01 Inter | `fonts/inter-latin-{400,500,600,700}-normal.woff2`, `fonts/inter-latin-ext-{400,500,600,700}-normal.woff2` | The Inter Project Authors, https://github.com/rsms/inter (Paket `@fontsource/inter`) | SIL Open Font License 1.1, Text in `fonts/OFL-Inter.txt` | lokal eingebunden, kein Abruf aus dem Netz |
| SCH-02 Barlow Condensed | `fonts/barlow-condensed-latin-{600,700}-normal.woff2` | The Barlow Project Authors, https://github.com/jpt/barlow (Paket `@fontsource/barlow-condensed`) | SIL Open Font License 1.1, Text in `fonts/OFL-BarlowCondensed.txt` | lokal eingebunden, kein Abruf aus dem Netz |

### Marke und Symbole
| ID | Dateien | Quelle | Lizenz | Abnahme |
|---|---|---|---|---|
| MRK-01 Möwe Kalle | `logo.svg` | selbst erstellt, von Hand gesetztes SVG | eigenes Werk | Farben Tannengrün `#023E24`, Creme `#FEF2DA`, Gold `#FEC119` |
| MRK-02 App-Symbole | `../icons/icon-180.png`, `icon-192.png`, `icon-512.png`, `icon-512-maskable.png` | aus `logo.svg` erzeugt mit `tools/icons.mjs` | eigenes Werk | ohne Schrift, ohne vorgerundete Ecken, ohne Transparenz; maskierbar mit Rand |

### Töne
Es gibt keine Tondateien. Alle Klänge entstehen zur Laufzeit im Browser (WebAudio) aus Sinus-, Dreieck-, Sägezahn- und Rauschquellen mit Filtern und Hüllkurven. Keine Aufnahmen, keine Samples, keine fremden Melodien.

| ID | Inhalt | Quelle | Lizenz | Abnahme |
|---|---|---|---|---|
| TON-01 Klänge | 23 Klänge: Tipp, Zurück, Bestätigt, Fehler, Geld, Nachricht, Kamera, Papier, Tür, Türglocke, Schlüssel, Fenster, Schritt, Bahn kommt, Bahn bremst, Hafenhorn, Möwe, Flügel, Klingel, Falten, Abschluss, Pflanze, Kasse | selbst erstellt, Rezepte in `src/audio/klaenge.ts` | eigenes Werk | in Tests geprüft, im Browser ohne Fehler gelaufen; nach Gehör am Gerät offen |
| TON-02 Schritte | Holz, Fliese, Pflaster, Gehweg, bei Regen draußen mit Spritzer | selbst erstellt, `src/audio/noten.ts` (`schrittProfil`) | eigenes Werk | wie TON-01 |
| TON-03 Dauergeräusche | Regen, Hafenwind, fernes Wasser, Raumton; höchstens vier Quellen | selbst erstellt, `src/audio/rauschen.ts`, `src/audio/noten.ts` (`umgebungsZiel`) | eigenes Werk | wie TON-01 |
| TON-04 Motiv „Wilhelm“ | ruhiges Motiv für den Brief, Harmonium-Klang aus zwei verstimmten Sägezähnen | selbst komponiert, `src/audio/noten.ts` (`MOTIVE.wilhelm`) | eigenes Werk | wie TON-01 |
| TON-05 Motiv „Hafen“ | kurzes Titelmotiv mit Hornquinte | selbst komponiert, `src/audio/noten.ts` (`MOTIVE.hafen`) | eigenes Werk | wie TON-01 |

## Figuren

Alle Quellen: Quaternius, CC0 1.0 (gemeinfrei, keine Namensnennung nötig). Lizenztexte liegen bei den Rohdaten in `quellen/figuren/*/` (nicht ausgeliefert). Geholt über den Spiegel `github.com/kirbycope/godot-3d-player-controller-v2` (Einzelheiten `docs/FIGUREN-QUELLEN.md` Abschnitt 8). Keine Teile aus fremden Spielen oder Marken.

| Datei | Quelle | Lizenz | Dreiecke | Bearbeitung |
|---|---|---|---|---|
| `figuren/spieler_a.glb` | Universal Base Characters (Mann: Kopf, Hände, Augen, Brauen, Hauttextur, Bart, Kurzhaar-Kappe) | CC0 1.0 | 16358 | Statur verformt, Haut auf Kopf/Hals/Hände beschnitten, Hautton umgefärbt, Auflagen gemalt, Lid-/Kiefer-/Lächel-Morphs berechnet, Hände/Brauen/Bart vereinfacht; Kleidung, Schuhe, Locken, Dutt, Mütze, Zubehör selbst erzeugt (Hüllen aus dem Körpernetz bzw. Grundkörper) |
| `figuren/spieler_c.glb` | Universal Base Characters (Frau: Kopf, Hände, Augen, Brauen, Hauttextur, Kurzhaar-Kappe) | CC0 1.0 | 17658 | Statur verformt, Haut auf Kopf/Hals/Hände beschnitten, Hautton umgefärbt, Auflagen gemalt, Lid-/Kiefer-/Lächel-Morphs berechnet, Hände/Brauen/Bart vereinfacht; Kleidung, Schuhe, Locken, Dutt, Mütze, Zubehör selbst erzeugt (Hüllen aus dem Körpernetz bzw. Grundkörper) |
| `figuren/mo.glb` | Universal Base Characters (Mann) | CC0 1.0 | 15072 | Statur verformt, Haut auf Kopf/Hals/Hände beschnitten, Hautton umgefärbt, Auflagen gemalt, Lid-/Kiefer-/Lächel-Morphs berechnet, Hände/Brauen/Bart vereinfacht; Kleidung, Schuhe, Locken, Dutt, Mütze, Zubehör selbst erzeugt (Hüllen aus dem Körpernetz bzw. Grundkörper) |
| `figuren/benno.glb` | Universal Base Characters (Mann, Bart, Kurzhaar-Kappe) | CC0 1.0 | 14468 | Statur verformt, Haut auf Kopf/Hals/Hände beschnitten, Hautton umgefärbt, Auflagen gemalt, Lid-/Kiefer-/Lächel-Morphs berechnet, Hände/Brauen/Bart vereinfacht; Kleidung, Schuhe, Locken, Dutt, Mütze, Zubehör selbst erzeugt (Hüllen aus dem Körpernetz bzw. Grundkörper) |
| `figuren/paula.glb` | Universal Base Characters (Frau) | CC0 1.0 | 15614 | Statur verformt, Haut auf Kopf/Hals/Hände beschnitten, Hautton umgefärbt, Auflagen gemalt, Lid-/Kiefer-/Lächel-Morphs berechnet, Hände/Brauen/Bart vereinfacht; Kleidung, Schuhe, Locken, Dutt, Mütze, Zubehör selbst erzeugt (Hüllen aus dem Körpernetz bzw. Grundkörper) |
| `figuren/ankunft.glb` | Universal Base Characters (Mann) + Modular Character Outfits – Fantasy (`Male_Ranger_Head_Hood`) | CC0 1.0 | 13644 | Statur verformt, Haut auf Kopf/Hals/Hände beschnitten, Hautton umgefärbt, Auflagen gemalt, Lid-/Kiefer-/Lächel-Morphs berechnet, Hände/Brauen/Bart vereinfacht; Kleidung, Schuhe, Locken, Dutt, Mütze, Zubehör selbst erzeugt (Hüllen aus dem Körpernetz bzw. Grundkörper) |
| `figuren/anim.glb` | Universal Animation Library 1 + 2 (`UAL1.glb`, `UAL2.glb`), 24 Clips | CC0 1.0 | 0 | auf die Ruhehaltung der Basisfigur umgerechnet, nur Drehungen + Becken-Lage, Standhaltung entschärft, Finger geöffnet, `_leaf`-Knochen und Skalierung gestrichen, int16 |
| `figuren/figuren.json` | eigenes Werkzeug `tools/figuren/` | – | – | Maße und Teilelisten |

## Welt, Gegenstände, Möwe und Programm

| ID | Inhalt | Quelle | Lizenz | Abnahme |
|---|---|---|---|---|
| WLT-01 Häuserblock | Eck 24, Treppenhaus, Dachwohnung, Gasse, Hof, Werkstatt, Straße, Hafen, Straßenbahn | selbst erstellt, im Programm erzeugt (`src/render/block/`) | eigenes Werk | keine fremden Modelle oder Bilder |
| WLT-02 Gegenstände und Flora 001 | Töpfe, Pflanzen, Koffer, Pizza, Schachtel, Brief, Schlüssel | selbst erstellt (`src/render/props/`) | eigenes Werk | keine fremden Modelle oder Bilder |
| WLT-03 Möwe Kalle (3D) | Körper, Gelenke, Bewegungen | selbst erstellt (`src/render/figures/kalle.ts`) | eigenes Werk | – |
| WLT-04 Muster und Schilder | alle Flächenmuster, Ladenschilder, Zettel | selbst gezeichnet zur Laufzeit (Canvas) | eigenes Werk | – |
| PRG-01 three.js r170 | 3D-Bibliothek, im Programmpaket enthalten | https://github.com/mrdoob/three.js | MIT | lokal eingebunden, kein Abruf aus dem Netz |
