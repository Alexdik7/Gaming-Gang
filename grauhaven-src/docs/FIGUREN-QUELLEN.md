# Figuren-Quellen – Auswertung für Etappe 1 (A/C, Mo, Benno, Kalle, Paula-Kontaktbild)

Stand 26.12.2026. Alles unten gemessen (Python über die glTF-Dateien) oder im Headless-Browser gerendert (three.js r160, SwiftShader). Nicht geprüft: echtes iPhone.

## 1. Empfehlung

**Körper + Kopf:** Quaternius „Universal Base Characters“ (Standard, CC0) – liegt schon im Repo: `formwerk/models/`.
**Bewegung:** Quaternius „Universal Animation Library“ 1 + 2 (CC0) – **identisches Skelett (65 Knochen, gleiche Namen)**, 45 + 43 fertige Clips; über GitHub geholt und im Browser auf `mann.gltf` abgespielt (läuft, Bild `retarget.png`).
**Kleidung:** eigene Zusatz-Meshes, per Werkzeug aus dem Körper abgeleitet (geglättete Hülle + Säume/Kragen), **nicht** Shader-Färbung.
**Gesicht:** Lid- und Mund-Morphs im Bauschritt selbst erzeugen (Modell hat keine), Augen als zwei drehbare Meshes.

Begründung: einzige erreichbare CC0-Quelle mit modelliertem Gesicht (Kopf+Hals ≈ 2.900 Dreiecke, Hauttextur 1024², Normalkarte, echte Augäpfel, Mundtasche 2 cm tief), Fingerknochen, passender Animationsbibliothek und Budget (Mann nackt mit Frisur 15.619 Dreiecke). Krautkiez-Classic-Figur und Kenney/KayKit fallen bei 1,2 m durch (Abschnitt 6).

## 2. Was im Repo liegt (nur lesen, nicht verändern)

| Datei | Inhalt | Dreiecke | Hinweis |
|---|---|---|---|
| `formwerk/models/mann.gltf` + `mann.bin` (720 kB) | Körper `MI_Superhero_Male`, Augen, Brauen | 12.566 + 768 + 984 = **14.318** | T-Haltung, Höhe 1,81 m, 0 Animationen, 0 Morphs |
| `formwerk/models/frau.gltf` + `frau.bin` (991 kB) | wie oben | 12.812 + 768 + 1.480 = **15.060** | Höhe 1,77 m |
| `haut_m.png`, `haut_f.png`, `haut_*_n.png` | Haut + Normalkarte, je 1024², Palette-PNG | – | nur dunkler Hautton („Dark“); Unterwäsche aufgemalt |
| `auge.png` | Iris braun, 256² | – | andere Augenfarben per Farbton-Verschiebung |
| `haar_kurz` 1.301 · `haar_buzz` 830 · `haar_lang` 2.906 · `haar_dutt` 3.284 · `haar_bart` 1.034 | Frisuren, grau texturiert (`haar1/2.png`), einfärbbar | s. links | **keine Locken** (A, Mo brauchen Locken → selbst bauen) |
| `LIZENZ-Quaternius.txt` | CC0 1.0 | – | Bins sind bitgleich mit dem Spiegel (git-Hash `54309de…`, `6e6507c…`) |

Dreiecke nach Region (Mann / Frau): Kopf+Hals 2.886 / 3.100 · Rumpf 1.780 / 2.064 · Arme 1.276 / 1.416 · **Hände 3.348 / 3.000** · Beine 1.944 / 1.912 · Füße 1.332 / 1.320. Max. 4 Knocheneinflüsse je Ecke.

Code-Vorlagen: `formwerk/js/body.js` – Laden + Knochen einsammeln Z. 41–65, Hautton über `material.color` Z. 13/71, Frisur starr an `Head` Z. 73–77, Finger krümmen `curl()` Z. 115, Zwei-Knochen-IK `limb()` Z. 175, Kleidungs-Shader `dress()` Z. 286–306 (Regionen in Ruhehaltung `vRest`). `formwerk/tools/figur.py` kopiert nur um (Texturnamen, Rauheitskarte raus). `krautkiez/tools/mensch.py` – Hüllen-Glättung `smooth()` Z. 40, Vereinfachen mit meshoptimizer `simplify()` Z. 46, Knochen zusammenlegen Z. 11/62. `krautkiez/js/people.js` – prozeduraler Gang `g.anim` Z. 171, Haltungen `POSE` Z. 138.

## 3. Skelett (Basisfigur = UAL-Mannequin, Blender-glTF 4.3.47)

| Gruppe | Knochen | Zahl |
|---|---|---|
| Wurzel/Rumpf | `root` (−90° um X), `pelvis`, `spine_01`, `spine_02`, `spine_03`, `neck_01`, `Head` | 7 |
| Arm je Seite | `clavicle_`, `upperarm_`, `lowerarm_`, `hand_` (`_l`/`_r`) | 8 |
| Finger je Seite | `thumb_`, `index_`, `middle_`, `ring_`, `pinky_` × `_01…_03` + `_04_leaf` | 40 |
| Bein je Seite | `thigh_`, `calf_`, `foot_`, `ball_`, `ball_leaf_` | 10 |
| **Gesicht** | **keine** (kein Kiefer, keine Augen, keine Lider) – `Jaw/LeftEye/RightEye` sind in der Godot-Zuordnung des Spiegels leer | 0 |

Ruhelagen Mann (Welt, m): pelvis y 0,949 · spine_03 1,311 · neck_01 1,520 · Head 1,600 · upperarm ±0,212/1,455 · hand ±0,706 · thigh 0,971 · calf 0,542 · foot 0,086. Augenmitte Mann (±0,0338 / 1,6985 / 0,0696), Radius 0,015; Frau (±0,0345 / 1,6559 / 0,0631), Radius 0,0165. Mundspalt Mann y 1,6235, Frau y 1,5835.

Ruhehaltung Basisfigur ≠ Mannequin: bis 17° (neck_01), 14° (spine_03), 12° (clavicle), Längen bis 5 cm anders → Positionsspuren verwerfen (außer `pelvis`, × 0,950/0,918 skaliert), nur Drehungen übernehmen. Getestet: (A) Drehung direkt, (B) `restZiel · restQuelle⁻¹ · q`, (C) `q · restQuelle⁻¹ · restZiel`. Alle drei brauchbar; C steht am aufrechtesten, A hängt mit Kopf/Schultern leicht vor. Im Bauschritt einmal festlegen und Clips fertig umgerechnet speichern.

## 4. Animationen: fertige Clips statt Knochen-Mathematik

Quelle geholt nach `…/scratchpad/quellen/godot-3d-player-controller-v2/assets/universal_animation_library/UAL1.glb` (8,1 MB, sha256 `5e7f0efca2389240…`, 24 Bilder/s) und `…/universal_animation_library_2/UAL2.glb` (8,06 MB, sha256 `9a0ffda4931f934f…`, 30 Bilder/s). Je Clip 195 Spuren (65 Knochen × Lage/Drehung/Größe), linear.

| Bedarf (BAUBUCH Z. 965) | Clip | Datei | Rest prozedural |
|---|---|---|---|
| Stand, Atmung | `Idle_Loop` 3,12 s | UAL1 | – |
| Gehen / Trab / Sprint | `Walk_Loop` 1,67 s · `Jog_Fwd_Loop` 1,17 s · `Sprint_Loop` 0,83 s | UAL1 | Überblenden nach Tempo, Takt an Weg koppeln |
| Drehen | – | – | Wurzel-Drehung + `Walk_Loop` mit 30 % Gewicht |
| Treppe | **fehlt** | – | `Walk_Loop` langsamer auf Rampen-Kollision, Rumpf 6° vor; Fuß-IK erst wenn Zeit |
| Greifen | `PickUp_Table` 1,04 s · `Interact` 2,5 s | UAL1 | Hand-IK aufs Ziel (`limb()`), Finger krümmen |
| Übergabe beide Hände | **fehlt** | – | `Idle_Loop` + beidarmige IK (Hände 1,05 m hoch, 0,35 m vor Brust), 400 ms |
| Tragen (Koffer, Pizza) | `Walk_Carry_Loop` 2,0 s | UAL2 | Hände per IK unter den Karton |
| Sprechen | `Idle_Talking_Loop` 3,67 s · `Idle_TalkingPhone_Loop` | UAL1 / UAL2 | Mund-Morph im Texttakt, Blinzeln |
| Nicken / Verneinen | `Yes` 2,5 s · `Idle_No_Loop` 2,5 s | UAL2 | – |
| Benno lehnt | `Idle_FoldArms_Loop` 2,5 s | UAL2 | – |
| Töpfe (M04/M05) | `Farm_Watering` · `Farm_PlantSeed` · `Farm_Harvest` | UAL2 | – |
| Sitzen / Schlafen | `Sitting_Enter/Idle_Loop/Exit` · `LayToIdle` rückwärts | UAL1 / UAL2 | – |
| Blickkontakt | – | – | `neck_01` 40 % + `Head` 60 %, Grenze ±50° / ±25°, Augen ±20° |

Größe: 25 gewählte Clips ≈ 700 kB als int16 mit 55 Knochen (ohne `_leaf`), ohne Mannequin-Mesh; bei 15 Bildern/s ≈ 400 kB.

## 5. Gesicht, Blinzeln, Mund – ehrliche Bewertung

- **Nahaufnahme 1,2 m, Sichtfeld 48°, 780 × 1688:** Gesicht ≈ 240 px breit, Brauen, Augen, Nase, Lippen klar lesbar (`gespraech.png`, `faces.png`). Stil: halb-stilisiert, kantig – deutlich weniger fotonah als `referenz/Bilder/04-A.jpg`, aber kein Plastikgesicht. **Reicht als Grundlage, erreicht das Referenzbild nicht.**
- **Blinzeln:** Morph aus der Geometrie berechnet (74 Ecken um beide Augen wandern auf der Augenkugel nach unten) – im Test schließen die Lider sauber. Aufwand klein. Je Auge ein Morph (`lid_l`, `lid_r`).
- **Mund:** Lippen sind getrennt, dahinter Mundtasche. Mein Schnellversuch (untere Ecken 14 mm nach unten) zieht die Unterlippe zu einer Zunge – **so nicht brauchbar**. Nötig: Morph, der Kinn + Unterlippe gemeinsam dreht (Drehpunkt Kiefergelenk ≈ y 1,66 / z 0,00), Tasche abdunkeln, schmaler Zahnstreifen als eigenes Mesh (Mo lacht mit Zähnen). Zusätzlich `smile` (Mundwinkel hoch/außen). Größter offener Posten am Gesicht.
- **Augen:** ein Mesh für beide, an `Head` gewichtet → beim Bau nach x-Vorzeichen teilen, Drehpunkt Augenmitte.
- **Verschiedene Gesichter:** nur 1 Männer- und 1 Frauenkopf. Unterschiede über Frisur, Bart, Brauen, Hautton, Brille, Textur-Auflagen (Sommersprossen, Stoppeln, Falten im Kopf-UV-Bereich u 0,00–0,93 / v 0,00–0,70) und 3–4 eigene Form-Morphs (Kieferbreite, Nase, Wangen). Risiko: Mo, Benno, A wirken wie Brüder.

## 6. Kleidung – Shader oder Meshes?

| Weg | Ergebnis im Test | Urteil |
|---|---|---|
| Färbung nach Körperregion (`dress()` aus Formwerk) | Bauchmuskeln und Brust zeichnen sich durch, wirkt wie Körperfarbe (`gespraech.png`) | **nein** |
| Körper glätten (16 Durchgänge) + 12–30 mm nach außen, Farbe im Shader | Muskeln weg, Hose glaubwürdig; Säume/Kragen/Jackenöffnung ausgefranst, keine Silhouette (`huelle.png`) | nur für Passanten ab 8 m |
| **Eigene Meshes je Kleidungsstück** (Dreiecke der Region herauslösen, glätten, aufdicken, Rand als Saum mit Kante, Kragen/Bündchen/Kapuze/Sohle ergänzen, Haut darunter löschen) | nicht gebaut; Classic v6.0 zeigt das Prinzip in grob (`kk_s.png`) | **Empfehlung** |
| Fertige CC0-Teile „Modular Character Outfits – Fantasy“ (gleiches Skelett, ohne Kopf) | echte Stofffalten, aber Mittelalter (`outfits.png`) | Einzelteile umfärben: `Male_Peasant_Legs` 1.112, `Female_Peasant_Legs` 1.944 (Hose), `*_Ranger_Head_Hood` 2.136 (Kapuze Mo), `*_Peasant_Feet` 2.588 (Stiefel C/Paula) |

Bomberjacke (A), Blouson (C): Hülle Rumpf+Arme 30 mm, vorn offen (zweite Lage Shirt 8 mm), Strickbund/-kragen als Ringe, Ärmeltasche als Kasten. Hoodie + Steppweste (Mo): zwei Hüllen, Kapuze aus Ranger-Teil. Latzhose (Paula, nur Kontaktbild): Hose + Latz-Fläche + 2 Träger. Mütze (Benno, `#D69B31`): Halbkugel mit Umschlag an `Head`, Haare darunter auf 0,9 skalieren. Tasche, Uhr, Schlüsselbund, Pizza: starre Meshes an `spine_02`/`hand_l`/`pelvis`.
Problem Statur: „Superhero“ hat Stiernacken und sehr breite Schultern – Hals und Trapez im Bauschritt mitglätten, `clavicle`/`upperarm` 5–8 % einrücken, Staturen aus `docs/STIL-FIGUREN.md` über Knochen-Skalierung.

## 7. Dreiecks-Budget (Ziel ≤ 18.000, BAUBUCH Z. 1004)

| Teil | Hauptfigur | Hinweis |
|---|---|---|
| Kopf + Hals | 2.900 | unverändert |
| Augen 2× / Brauen | 400 / 500 | von 768 / 984 vereinfachen |
| Hände | 3.300 (Spieler, Ich-Ansicht) · 1.500 (andere) | größter Sparposten |
| Kleidung gesamt | 5.500 | ersetzt Rumpf/Arme/Beine/Füße (6.300) |
| Schuhe | 800 | eigene Sohle |
| Frisur / Bart | ≤ 1.800 / 500 | `haar_dutt` 3.284 muss runter – Frau + Dutt = **18.344**, über dem Budget |
| Zubehör | ≤ 1.000 | Tasche, Uhr, Mütze, Brille |
| Summe | ≈ 16.700 | 4–5 Zeichenaufrufe je Figur anstreben (Haut, Kleidung-Atlas, Haar, Augen) |

## 8. Quellen und Lizenznachweis

| Quelle | Weg (geprüft 26.12.2026) | Lizenz | Nachweis |
|---|---|---|---|
| Universal Base Characters (Standard) | `formwerk/models/`; Spiegel `github.com/kirbycope/godot-3d-player-controller-v2` @ `1339336…`, `assets/universal_base_characters/` | CC0 1.0 | `License_Standard.txt` im Paketordner, Kopie `formwerk/models/LIZENZ-Quaternius.txt` |
| Universal Animation Library 1 + 2 (Standard) | gleicher Spiegel, `assets/universal_animation_library/UAL1.glb`, `assets/universal_animation_library_2/UAL2.glb`, `Mannequin_F.glb` (normale Git-Dateien, kein LFS) | CC0 1.0 | `License.txt` in beiden Ordnern |
| dieselben Bibliotheken, zweiter Spiegel | `github.com/series-ai/jam-ready-assets` @ `88e1f81…`, `quaternius-universal-animation-library(-2)/3D/characters/` (LFS-Zeiger → media.githubusercontent.com) | CC0 1.0 | `License.txt` + `README.md` („License: CC0-1.0“) |
| Modular Character Outfits – Fantasy (Standard) | erster Spiegel, `assets/modular_character_outfits/Outfits/` | CC0 1.0 | `License_Standard.txt` |
| Möwe `seagull.glb` | `jam-ready-assets/codepawl-pixel-art-atlas-models/3D/misc/models/` (LFS, Aussehen ungeprüft) | CC0 1.0 | `License.txt` im Ordner |

**Nicht verwenden:** `addons/3d_player_controller_v2/assets/animations/mixamo/` im ersten Spiegel (Adobe-Mixamo, kein CC0; die MIT-Lizenz des Repos deckt nur dessen Code) · Möwe `proofofplay-pirate-nation/.../animals-animal-gull*.glb` (MIT, nicht CC0) · `krautkiez/models/mensch.bin` als Hauptfigur (6.680 Dreiecke, 17 Knochen, keine Finger, Farbe nur je Ecke, Gesicht bei 1,2 m ohne Augen/Mund-Zeichnung – taugt nur als Fernstufe) · Kenney „Animated Characters“ (nur FBX, 3 Clips, nicht näher geprüft) · KayKit (gedrungene Comic-Proportionen).

Holen: `git clone --filter=blob:none --no-checkout --depth 1 https://github.com/kirbycope/godot-3d-player-controller-v2 q && cd q && git sparse-checkout set --no-cone '/assets/universal_animation_library/*' '/assets/universal_animation_library_2/*' '/assets/modular_character_outfits/Outfits/*' '/assets/modular_character_outfits/License_Standard.txt' && git checkout HEAD`. Achtung: `git ls-tree -l` lädt in so einem Klon jede Datei einzeln nach (hängt minutenlang) – nur `--name-only` benutzen.

## 9. Pipeline nach `grauhaven-src/public/assets/figuren/`

Rohdaten nach `grauhaven-src/quellen/figuren/` (nicht ausliefern), Werkzeug `grauhaven-src/tools/figuren.py` (numpy + Pillow vorhanden; meshoptimizer über Node wie in `krautkiez/tools/mensch.py`).

1. Kopieren: `formwerk/models/{mann,frau}.{gltf,bin}`, `haut_*.png`, `auge.png`, `haar*.png`, `haar_*.{gltf,bin}`, `LIZENZ-Quaternius.txt`; dazu `UAL1.glb`, `UAL2.glb`, beide `License.txt`, benötigte Outfit-Teile.
2. Körper: Kopf+Hals+Hände herauslösen (bleiben Haut mit Textur), Augen teilen, Brauen behalten, Rest verwerfen bzw. als Grundlage der Kleider-Hüllen nutzen.
3. Morphs schreiben (glTF-Morph-Targets, nur betroffene Ecken ≠ 0): `lid_l`, `lid_r`, `jaw`, `smile`, 3–4 Gesichtsformen; Zahnstreifen + dunkle Mundtasche.
4. Kleidung je Stück als eigenes gehäutetes Mesh (Gewichte vom Körper übernehmen), eine gemeinsame Farbtafel-Textur 512² oder Farbe je Ecke; Material Rauheit 0,85.
5. Frisuren vereinfachen (≤ 1.800), Locken für A/Mo selbst bauen (Kugel-/Strähnengruppen an `Head`).
6. Clips: gewählte 20–25 aus UAL1/2 ziehen, auf Ruhehaltung der Basisfigur umrechnen, Positions-/Größenspuren und `_leaf`-Knochen streichen, als `anim.glb` (nur Skelett + Clips).
7. Ausgabe: `koerper_m.glb`, `koerper_f.glb`, `kleidung_<stück>.glb`, `haar_<art>.glb`, `anim.glb`, Texturen als WebP (Haut 1024², Normal 1024²), `LIZENZEN.md` mit Tabelle aus Abschnitt 8 + Dreieckszahl je Datei (Pflicht laut BAUBUCH Z. 961).
8. Laufzeit (TypeScript): `GLTFLoader`, ein `AnimationMixer` je Figur, Überblendung 150–250 ms; Blinzeln alle 2,5–6 s für 120 ms; Mund im Takt der Untertitel (4–6 Hz); Paula-Kontaktbild = einmal gerenderte Büste 256² als WebP.
9. Kalle: selbst bauen (≈ 600 Dreiecke, Rumpf + je Flügel 2 Knochen, Flügelschlag/Gleiten/Hüpfen/Brotklau per Code) – sicherer als die ungeprüfte CC0-Möwe.

## 10. Risiken

| Risiko | Folge | Gegenmittel |
|---|---|---|
| Kleider-Meshes aus dem Werkzeug sehen aus der Nähe steif/kantig aus | verfehlt Stil-Vorgabe | zuerst nur Jacke A fertig bauen und bei 1,2 m prüfen, bevor alle Figuren folgen |
| Mund-Morph unsauber | Sprechen wirkt falsch | Kiefer-Drehung statt Verschiebung; notfalls nur 6 mm Öffnung + Gestik-Clip |
| Nur zwei Köpfe | Figuren ähneln sich | Form-Morphs, Textur-Auflagen, Bart/Brille/Mütze |
| Keine Treppen-/Übergabe-Clips | sichtbares Gleiten, Hände neben dem Gegenstand | Rampe + langsamer Gang; IK für beide Hände |
| Superhero-Statur | Mo („schlank“) und Paula passen nicht | Glätten + Knochen-Skalierung, Hals/Trapez verschmälern |
| Leistung iPhone ungemessen | 2 Figuren × 17.000 Dreiecke + Morphs + 65 Knochen | Fernstufen (Hände/Gesicht vereinfacht), Finger-Knochen ab 6 m einfrieren |
| Scratchpad wird geleert | Quellen/Probebilder weg | Abschnitt 8 neu klonen; Probeseite `…/scratchpad/figserve/probe.html` |

Probebilder (Ordner `/tmp/claude-0/-home-user-Gaming-Gang/8e0eae27-f5e2-5fc9-8985-36ebb9f9c423/scratchpad/figout/`): `retarget.png`, `rt2.png` (Clips auf Basisfigur, Modi A/B/C), `faces.png` (Lid/Mund-Morph), `gespraech.png` (1,2 m, Shader-Kleidung), `huelle.png`, `outfits.png`, `kk_s.png`, `tex.png`.
