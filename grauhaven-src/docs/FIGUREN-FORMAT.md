# FIGUREN-FORMAT – Dateien aus `tools/figuren/` für den Laufzeit-Bauer

Stand 26.12.2026. Erzeugt mit `tools/figuren/bau.sh` (Python 3 + numpy + Pillow, Vereinfachung über `meshoptimizer` aus `node_modules`; wiederholbar, fester Zufall).
Einzelne Figur: `tools/figuren/bau.sh spieler_a`, nur Clips: `tools/figuren/bau.sh anim`. Probe: `dev/figuren-roh.html`, Aufnahmen: `node tools/shots/figuren-roh.cjs [figur|alle] [alle|koerper|gesicht|bewegung|editor]`.
Die Zahlen unten stehen maschinenlesbar in `public/assets/figuren/figuren.json` (wird bei jedem Bau neu geschrieben).

## 1. Dateien (`public/assets/figuren/`, zusammen 4,6 MB)

| Datei | Inhalt | Dreiecke gesamt | sichtbar (Standard) | Zeichenaufrufe | Größe |
|---|---|---|---|---|---|
| `spieler_a.glb` | Vorlage A | 16358 | 15528 | 10 | 650 kB |
| `spieler_c.glb` | Vorlage C | 17658 | 15468 | 9 | 663 kB |
| `mo.glb` | Mo Demir | 15072 | 15072 | 9 | 609 kB |
| `benno.glb` | Benno | 14468 | 14468 | 11 | 610 kB |
| `paula.glb` | Paula (ganze Figur, gedacht als Büste) | 15614 | 15614 | 8 | 618 kB |
| `ankunft.glb` | neutrale Gestalt in Regenjacke mit Kapuze (vor M02) | 13644 | 13644 | 8 | 578 kB |
| `anim.glb` | nur Skelett + 24 Clips, kein Mesh | – | – | – | 945 kB |
| `figuren.json` | Teile, Dreiecke, Clips, Maße je Figur | – | – | – | – |

Zeichenaufrufe = sichtbare Meshes (gemessen mit `renderer.info`, ohne Boden). Jede `.glb` enthält: ein Skelett (65 Knochen, ein Skin), alle Teile als `SkinnedMesh` mit dem Skin, dazu `auge_l`/`auge_r` als starre `Mesh` unter `auge_l_halter`/`auge_r_halter` (Kinder von `Head`).
Texturen eingebettet: Haut 1024² WebP (`EXT_texture_webp`, vom GLTFLoader unterstützt), Normalkarte 512² WebP (nur Haut), Auge 256² PNG. Alles andere ist einfarbig (Materialfarbe) bzw. Eckenfarbe.

## 2. Ausrichtung und Maße

- Einheit Meter, Y oben, Füße (Sohle) bei y = 0, Figur steht im Ursprung und **schaut entlang +Z** (glTF-üblich). Für „yaw 0 = Blick nach −Z“ (ARCHITEKTUR) die Wurzel um 180° drehen.
- Wurzelknoten heißt wie die Figur und trägt `userData` (glTF `extras`): `hoehe`, `augenHoehe`, `mundHoehe`, `beckenFaktor`, `aus` (Meshes, die standardmäßig unsichtbar sein sollen = zweite Frisur).
- Ruhehaltung = T-Haltung. Ohne Clip sieht die Figur also falsch aus; immer mindestens `Idle_Loop` abspielen.
- `SkinnedMesh.frustumCulled = false` setzen (Hüllkugel stammt aus der T-Haltung).

| Figur | Höhe | Augenhöhe | Mundhöhe | beckenFaktor |
|---|---|---|---|---|
| spieler_a | 1.80 m | 1.689 m | 1.615 m | 0.9945 |
| spieler_c | 1.70 m | 1.593 m | 1.524 m | 0.9448 |
| mo | 1.78 m | 1.670 m | 1.597 m | 0.9834 |
| benno | 1.76 m | 1.652 m | 1.579 m | 0.9724 |
| paula | 1.68 m | 1.575 m | 1.506 m | 0.9336 |
| ankunft | 1.78 m | 1.670 m | 1.597 m | 0.9834 |

## 3. Meshes und Materialien je Figur

Meshname = Knotenname. Ein Material je Mesh; gleichnamige Materialien sind je Datei dasselbe Objekt.

**spieler_a** – `haut` (5094, Mat. `haut`, Morphs) · `jacke` (2600, Mat. `jacke`) · `shirt` (933, Mat. `shirt`) · `hose` (2000, Mat. `hose`) · `schuhe` (768, Mat. `schuhe`) · `zubehoer` (995, Mat. `zubehoer`) · `haar_locken` (1750, Mat. `haar`) · `haar_kurz` (830, Mat. `haar`) · `bart` (620, Mat. `bart`, Morphs) · `auge_l` (384, Mat. `auge`) · `auge_r` (384, Mat. `auge`)

**spieler_c** – `haut` (5348, Mat. `haut`, Morphs) · `jacke` (2600, Mat. `jacke`) · `shirt` (1078, Mat. `shirt`) · `hose` (2000, Mat. `hose`) · `schuhe` (768, Mat. `schuhe`) · `zubehoer` (1196, Mat. `zubehoer`) · `haar_dutt` (1710, Mat. `haar`) · `haar_offen` (2190, Mat. `haar`) · `auge_l` (384, Mat. `auge`) · `auge_r` (384, Mat. `auge`)

**mo** – `haut` (5112, Mat. `haut`, Morphs) · `pulli` (2400, Mat. `pulli`) · `weste` (1499, Mat. `weste`) · `hose` (2000, Mat. `hose`) · `schuhe` (768, Mat. `schuhe`) · `zubehoer` (775, Mat. `zubehoer`) · `haar_locken` (1750, Mat. `haar`) · `auge_l` (384, Mat. `auge`) · `auge_r` (384, Mat. `auge`)

**benno** – `haut` (5046, Mat. `haut`, Morphs) · `pulli` (2400, Mat. `pulli`) · `latzhose` (2600, Mat. `latzhose`) · `flecken` (424, Mat. `flecken`) · `schuhe` (768, Mat. `schuhe`) · `zubehoer` (724, Mat. `zubehoer`) · `haar_kurz` (830, Mat. `haar`) · `muetze` (288, Mat. `muetze`) · `bart` (620, Mat. `bart`, Morphs) · `auge_l` (384, Mat. `auge`) · `auge_r` (384, Mat. `auge`)

**paula** – `haut` (5328, Mat. `haut`, Morphs) · `shirt` (3572, Mat. `shirt`) · `latzhose` (2600, Mat. `latzhose`) · `schuhe` (768, Mat. `schuhe`) · `zubehoer` (868, Mat. `zubehoer`) · `haar_dutt` (1710, Mat. `haar`) · `auge_l` (384, Mat. `auge`) · `auge_r` (384, Mat. `auge`)

**ankunft** – `haut` (5090, Mat. `haut`, Morphs) · `jacke` (2600, Mat. `jacke`) · `kapuze` (1300, Mat. `jacke`) · `hose` (2000, Mat. `hose`) · `schuhe` (768, Mat. `schuhe`) · `zubehoer` (1118, Mat. `zubehoer`) · `auge_l` (384, Mat. `auge`) · `auge_r` (384, Mat. `auge`)

| Material | Art | Umfärben zur Laufzeit |
|---|---|---|
| `haut` | Textur (Hautton, Sommersprossen/Bartschatten eingemalt) + Normalkarte, Rauheit 0,62; Mesh `haut` = Kopf, Hals und Hände/Unterarme in einem Stück | nein (Hautton ist in der Textur; `material.color` wirkt als Faktor, nur zum Abdunkeln brauchbar) |
| `auge` | Textur Iris braun, Rauheit 0,3 | Faktor möglich |
| `jacke`, `hose`, `schuhe`, `shirt` | einfarbig über `material.color`, Rauheit 0,85, doppelseitig; dunklere Säume/Bündchen/Sohle über Eckenfarbe (`COLOR_0` als Faktor) | **ja** – `material.color.set(...)` (Editor: Jacke/Hose/Schuhe A oder C; Farbwerte in STIL-FIGUREN) |
| `pulli`, `weste`, `latzhose`, `muetze`, `kapuze` (Material `jacke` bei `ankunft`) | wie oben | ja |
| `haar` (alle `haar_*`), `bart` | einfarbig, Rauheit 0,8/0,85 | **ja** (Haarfarben des Editors; Bart getrennt, damit er etwas heller bleiben kann) |
| `zubehoer` | weißes Material, Farben je Ecke: Tasche, Gurt, Uhr, Schmuck, Brille, Schnallen, Bleistift, Schlüsselbund **und die Augenbrauen** | nein |
| `flecken` (Benno) | weißes Material, Farbspritzer je Ecke | nein |

Editor-Schalter: Frisur = `haar_*`-Meshes ein-/ausblenden (`spieler_a`: `haar_locken` Standard, `haar_kurz`; `spieler_c`: `haar_dutt` Standard, `haar_offen`); Bart = Mesh `bart` aus/an. Sommersprossen und Ohrringe von C sind fest (Textur bzw. Teil von `zubehoer`) – siehe Mängel.
Kleidung frei kombinieren (A-Teile auf C-Körper): in Etappe 1 nur über Farbe gelöst (gleicher Schnitt je Körper, Farbe von A oder C). Eigene Schnitte je Körper tauschen geht nicht, weil jede Datei ihre Teile für die eigene Statur enthält.

## 4. Morphs

| Mesh | Index → Name | Wirkung |
|---|---|---|
| `haut` | 0 `lid_l`, 1 `lid_r`, 2 `jaw`, 3 `smile` | Lid schließt (1 = zu); Kiefer dreht um das Gelenk (Kinn + Unterlippe, 1 ≈ 9°, Mundtasche dunkel, Zahnstreifen hinter der Oberlippe); Mundwinkel hoch/außen |
| `bart` (A, Benno) | 0 `jaw`, 1 `smile` | folgt dem Kiefer – immer dieselben Werte wie bei `haut` setzen |

Namen stehen in `mesh.morphTargetDictionary` (aus `extras.targetNames`). Nur betroffene Ecken sind ≠ 0. `lid_l` = linkes Auge der Figur (x > 0). Empfehlung: Blinzeln 120 ms alle 2,5–6 s, Sprechen `jaw` 0…0,8 mit 4–6 Hz, `smile` bis 1.
Augen drehen: `auge_l_halter` / `auge_r_halter` (Drehpunkt = Augenmitte, Achsen wie Welt: `rotation.y` = seitlich, `rotation.x` = hoch/runter), ±20° reichen.

## 5. Knochen (65, Reihenfolge = Skin-Gelenkliste)

`root`, `pelvis`, `spine_01`, `spine_02`, `spine_03`, `neck_01`, `Head`, `clavicle_l`, `upperarm_l`, `lowerarm_l`, `hand_l`, `index_01_l`, `index_02_l`, `index_03_l`, `index_04_leaf_l`, `middle_01_l`, `middle_02_l`, `middle_03_l`, `middle_04_leaf_l`, `pinky_01_l`, `pinky_02_l`, `pinky_03_l`, `pinky_04_leaf_l`, `ring_01_l`, `ring_02_l`, `ring_03_l`, `ring_04_leaf_l`, `thumb_01_l`, `thumb_02_l`, `thumb_03_l`, `thumb_04_leaf_l`, `clavicle_r`, `upperarm_r`, `lowerarm_r`, `hand_r`, `index_01_r`, `index_02_r`, `index_03_r`, `index_04_leaf_r`, `middle_01_r`, `middle_02_r`, `middle_03_r`, `middle_04_leaf_r`, `pinky_01_r`, `pinky_02_r`, `pinky_03_r`, `pinky_04_leaf_r`, `ring_01_r`, `ring_02_r`, `ring_03_r`, `ring_04_leaf_r`, `thumb_01_r`, `thumb_02_r`, `thumb_03_r`, `thumb_04_leaf_r`, `thigh_l`, `calf_l`, `foot_l`, `ball_l`, `ball_leaf_l`, `thigh_r`, `calf_r`, `foot_r`, `ball_r`, `ball_leaf_r`

`root` trägt −90° um X (Blender-Export); `pelvis` ist sein Kind. `_leaf`-Knochen sind vorhanden, aber nie animiert. Zubehör-Anker: Tasche an `pelvis`, Gurt/Träger an `pelvis…spine_03`, Uhr an `lowerarm_l`, Mütze/Brille/Ohrringe/Frisur-Locken an `Head`.

## 6. Clips (`anim.glb`)

Spuren: je Clip 54 Drehungen (`<knochen>.quaternion`, alle Knochen außer `root` und `_leaf`) + **eine** Lagespur `pelvis.position`. Keine Skalierung. Abtastung der Quelle (24 bzw. 30 Bilder/s), linear.
Die Lagespur gilt für die Beinlänge der Basisfigur „Mann“ (Becken 0,949 m): **vor dem Abspielen je Figur alle Werte von `pelvis.position` mit `beckenFaktor` malnehmen** (Clip klonen; Beispiel `clipFuer()` in `dev/figuren-roh.html`). Ein `AnimationMixer` auf dem Wurzelknoten der Figur genügt, die Spurnamen sind die Knochennamen.
Umrechnung: Welt-Delta (Weltdrehung der Quelle relativ zu ihrer Ruhe, aufgesetzt auf die Ruhe-Weltdrehung der Basisfigur). Bearbeitet: Die Quelle steht in allen Stand-Clips breitbeinig-versetzt mit Fäusten; für die mit „Stand“ markierten Clips ist die mittlere Bein-/Beckenhaltung zu 72 % zur geraden Ruhe gezogen, bei allen Clips ist die Fingerbeugung auf 26° je Glied begrenzt (offene Hände).

| Clip | Dauer | Schleife | Quelle | Stand entschärft |
|---|---|---|---|---|
| `Idle_Loop` | 3.12 s | ja | UAL1 | ja |
| `Walk_Loop` | 1.67 s | ja | UAL1 | – |
| `Jog_Fwd_Loop` | 1.17 s | ja | UAL1 | – |
| `Sprint_Loop` | 0.83 s | ja | UAL1 | – |
| `Walk_Carry_Loop` | 2.00 s | ja | UAL2 | – |
| `PickUp_Table` | 1.04 s | nein | UAL1 | ja |
| `Interact` | 2.50 s | nein | UAL1 | ja |
| `Idle_Talking_Loop` | 3.67 s | ja | UAL1 | ja |
| `Idle_TalkingPhone_Loop` | 2.93 s | ja | UAL2 | ja |
| `Yes` | 2.50 s | nein | UAL2 | ja |
| `Idle_No_Loop` | 2.50 s | ja | UAL2 | ja |
| `Idle_FoldArms_Loop` | 2.50 s | ja | UAL2 | ja |
| `Farm_Harvest` | 2.50 s | nein | UAL2 | ja |
| `Farm_Watering` | 3.80 s | nein | UAL2 | ja |
| `Farm_PlantSeed` | 2.77 s | nein | UAL2 | ja |
| `Sitting_Enter` | 1.62 s | nein | UAL1 | – |
| `Sitting_Idle_Loop` | 2.08 s | ja | UAL1 | – |
| `Sitting_Exit` | 1.29 s | nein | UAL1 | – |
| `Sitting_Talking_Loop` | 3.67 s | ja | UAL1 | – |
| `LayToIdle` | 1.53 s | nein | UAL2 | – |
| `Chest_Open` | 1.37 s | nein | UAL2 | ja |
| `Consume` | 1.33 s | nein | UAL2 | ja |
| `Idle_Rail_Loop` | 2.50 s | ja | UAL2 | ja |
| `Push_Loop` | 3.33 s | ja | UAL1 | – |

`extras.schleife` steht auch in der Datei (`clip.userData` wird vom GLTFLoader nicht gefüllt – Tabelle oben oder `figuren.json` benutzen). Geh-Clips laufen auf der Stelle (kein Vortrieb in der Spur): `Walk_Loop` ≈ 1,6 m/s, `Sprint_Loop` ≈ 4,2 m/s als Richtwert für die Takt-Kopplung. Fehlend: Treppe, Übergabe mit beiden Händen, Drehen (laut FIGUREN-QUELLEN prozedural).

## 7. Staturen (Skalierungstabelle)

Die Statur ist als glatte Verformung des Ruheraums gerechnet (`mache_warp` in `tools/figuren/koerper.py`): Gelenklagen **und** Netz werden gemeinsam verformt, die Knochen selbst haben Skalierung 1 – die Laufzeit muss nichts skalieren. Faktoren je Achse/Zone (Höhe absolut; sonst relativ zur Basisfigur Mann 1,81 m bzw. Frau 1,77 m, „Superhero“-Statur; Schulter/Glieder deshalb auch bei A < 1). Zusätzlich bei allen: Trapez abgesenkt, Hals 10 % schmaler.

| Figur | Basis | Werte (`hoehe` m, `sch` Schulterbreite, `brust`/`bauch` Tiefe, `taille`/`hip` Breite, `hipz` Tiefe, `glied` Arm-/Beinstärke, `hals`) |
|---|---|---|
| spieler_a | Mann | `hoehe=1.80, sch=0.90, brust=0.92, bauch=1.0, taille=1.05, hip=1.0, hipz=1.0, glied=0.90, hals=1.0` |
| spieler_c | Frau | `hoehe=1.70, sch=0.96, brust=0.96, bauch=1.03, taille=1.08, hip=1.04, hipz=1.03, glied=1.0, hals=1.0` |
| mo | Mann | `hoehe=1.78, sch=0.85, brust=0.86, bauch=0.92, taille=0.96, hip=0.92, hipz=0.95, glied=0.82, hals=0.90` |
| benno | Mann | `hoehe=1.76, sch=1.0, brust=1.10, bauch=1.24, taille=1.22, hip=1.10, hipz=1.12, glied=1.06, hals=1.12` |
| paula | Frau | `hoehe=1.68, sch=0.98, brust=1.05, bauch=1.12, taille=1.12, hip=1.10, hipz=1.08, glied=1.04, hals=1.0` |
| ankunft | Mann | `hoehe=1.78, sch=0.90, brust=0.93, bauch=1.0, taille=1.05, hip=1.0, hipz=1.0, glied=0.92, hals=1.0` |

## 8. Bekannte Mängel (ehrlich)

- Gesichter: nur ein Männer- und ein Frauenkopf; Unterschiede kommen aus Hautton, Frisur, Bart, Mütze, Brille. A, Mo, Benno und die Ankunfts-Gestalt haben dasselbe Gesicht. Stil halb-stilisiert, deutlich einfacher als die Referenzbilder.
- Kleidung ist aus der Körperhülle abgeleitet: saubere Säume, Kragen und Bündchen, aber kaum Falten; Jacken wirken aus der Nähe glatt. Einzelne helle Shirt-Stellen können an der Brust durch die Jacke stoßen (A, C – in Bewegung vereinzelt).
- Schuhe sind einfache Loft-Formen ohne Schnürung; Stiefel unterscheiden sich nur durch Schaft und Farbe.
- Latzhosen (Benno, Paula): Latz und Träger vorhanden, am Bund bauchig; Paula ist nur als Büste geprüft, ihr Unterkörper sieht unförmig aus.
- Mund: `jaw` öffnet glaubwürdig bis etwa 0,8; der Zahnstreifen ist kaum zu sehen, Mos „Lachen mit Zähnen“ ist nicht erreicht. Lid-Morph schließt, die Lidfalte ist kantig.
- Nicht gebaut: Ärmeltasche und Reißverschluss an As Jacke, Steppung der Weste, Kordeln, Hosentaschen, Bennos Cargotasche/Nähte, Paulas Handschuhe nur als zwei Klötze, Pizza-Karton. Sommersprossen/Ohrringe von C nicht abschaltbar.
- Kapuze der Ankunfts-Gestalt stammt aus dem CC0-Outfit „Ranger“ (vereinfacht) und sitzt als Teil mit Material `jacke`; das Gesicht ist darunter sichtbar – Schatten/Abwenden muss die Laufzeit über Licht und Kamera lösen.
- Standhaltung: nach dem Entschärfen können Füße in Stand-Clips wenige Zentimeter gleiten (kein Fuß-IK). `LayToIdle` endet noch in der breiten Quell-Haltung.
- Zeichenaufrufe 8–11 je Figur (Ziel 8 nur bei Paula und Ankunft erreicht). Nicht gemessen: echtes iPhone.
