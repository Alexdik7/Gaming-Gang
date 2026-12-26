# STIL-BLOCK · Baubares Stilblatt für den ersten Häuserblock (Etappe 1, M01–M06)
Quellen: `referenz/BAUBUCH.md` Z. 28–41 (Styleguide), Z. 119–132 (Block), Z. 244 (Prolog), Z. 966–968 (P0-Liste), Z. 1004–1011 (Budget); Bilder `referenz/Bilder/` 05-S, 04-M, 04-N, 03-B, 04-I, 03-A, 06-A, 01-A (alle `.jpg`, BILDINDEX nennt `.png`).
Koordinaten: Osten +X, Süden +Z, Y hoch, Ursprung SW-Ladenecke, Einheit m; `X a…b` = Ausdehnung. Bauweise: Boxen, extrudierte Profile, `InstancedMesh`, wenige Canvas-Texturen. Farben = Grundfarbe (Albedo); die Bilder sind warm beleuchtet, Messwerte daraus stehen als „Bild“ daneben.

## 0. Wo Bild und Baubuch sich widersprechen (Baubuch gilt)
| Thema | Bild | Baubuch → so bauen |
|---|---|---|
| Blickrichtung | 05-S/01-A/03-B: Fassade rechts, Gleise links, Kräne voraus | Fassade liegt nördlich vom Gehweg → die Bilder schauen nach **Westen**. Kräne ans Westende der Straße und SW übers Wasser. |
| Geschosse | 05-S zeigt EG + 1 OG + Mansarde, 04-I EG + 2 OG + Mansarde | Z. 126: drei Etagen je 3 m, Wohnung bei Y=9 → **EG + 2 OG + Dach** (wie 04-I). |
| Laden-Westseite | 04-M: Glasfront mit Bahnblick links | Westen ist die Gasse (Z. 128) → Westwand massiv, höchstens 2 Gassenfenster bei Z −3,5…−1. Bahnblick nur durch die Südfront. |
| Benno | 03-B/01-A/05-S: vor dem Laden | M06: im Hof bei (5,0,−16) (Z. 129, 195). Vorn bleiben nur Kisten, Bank, Rad. |
| Dachfenster | 06-A: Fenster neben der Tür | 04-N gilt („identische Fensterposition“, Z. 159). 06-A nur für Stimmung, Kalle, Pizza. |
| Gasse, Bordstein | in keinem Bild zu sehen | Gasse nach Z. 128 bauen, Stil aus dem Hof (04-M) ableiten. Bordstein bündig (kein Absatz, an dem die Figur hängt). |
| **Offene Baufrage: Lage des Dachfensters** | 04-N: Fenster voraus, Bett links, Küche rechts, Schrägen links und rechts | **Empfehlung A:** Fenster in der Westgiebelwand X=0, Mitte Z=−5. Dann ist der Blick von der Wohnungstür (Ostwand, Z=−5) genau 04-N; First läuft Ost–West. Bedingung: Nachbarhaus westlich der Gasse höchstens Traufe Y=6. Rückfall B: Gaube in der Südwand Z=−3 – dann passt die Möblierung aus 04-N nicht zum Eintritt. |

## 1. Farbtabelle
| Fläche | Hex (Grundfarbe) | Variation / Zusatz | Bild (beleuchtet) | Rauheit |
|---|---|---|---|---|
| Backstein Eck 24 | `#B95339` (Baubuch) | Steine `#A44A33`, `#C96A4C`; Fuge `#CDB79A` | 05-S `#8A5741`, 01-A `#873A27` | 0,9 |
| Backstein Hof/Werkstatt (heller, rosé) | `#B86F58` | Bogen-Rollschicht `#A3482F`, Fuge `#D2C2AC` | 04-M `#AE7F75` | 0,9 |
| Putz Nachbarhaus hell / gelb | `#F3DFB9` (Baubuch) / `#E6C98F` | Schmutzfahnen `#D9C4A0`, Sockel `#8F857A` | 05-S `#BF9E86` / 01-A `#C0956E` | 0,85 |
| Gesims, Fasche, Sohlbank (Sandstein) | `#E4D2B4` | Unterseite über eingebackene Abdunklung | 05-S `#BE9A80` | 0,8 |
| Fensterrahmen OG / Glas | `#F1E9D8` / aus `#2B3A40` | an = Fensterfarbe aus Kap. 4 | – | 0,6 / 0,1 |
| Mansarddach Schiefer | `#3B4450` | Gaubenrahmen `#EADDC4`, Schornstein = Backstein | 05-S `#422F2A`…`#A6B1C3` | 0,6 |
| Markise grün / creme | `#174C40` (Baubuch) / `#F1E2C2` | Streifenbreite je 0,30 m | 05-S `#1B2118` / `#EBD0AF` | 0,85 (Stoff) |
| Ladenfront Holzwerk | `#163A31` | Kassettenfeld `#1F4A3E` | 05-S `#25291E` | 0,65 |
| Schildfeld / Schrift / Goldlinie | `#14382E` / `#E8C36A` / `#D9A441` | Linie 0,04 m, Schrift 0,42 m hoch | 03-A `#2A2F23` / `#ECB16D` | 0,5 |
| Schaufenster-Leuchten (Regalhintergrund) | `#E8A552` + emissiv | Tag `#FFE3AA`, Nacht `#FFAA42` | 03-B `#DE9143`…`#E69A3F` | – |
| Gehwegplatten | `#B8AB98` | `#A89C89`, `#C4B6A2`; Fuge `#7F7568` | 05-S Sonne `#D6B39C`, Schatten `#AD8F7D` | 0,85 → nass 0,35 |
| Kleinpflaster Gleisbett | `#8E8782` | `#7A7370`, `#A0968E`; Fuge `#5E5855` | 05-S `#696366`/`#9A887F` | 0,85 → 0,35 |
| Gleise | Fuß `#6F7478`, Lauffläche `#B9BEC2` | Rille `#2A2D30`, metallisch | – | 0,35 |
| Bordstein Granit / Asphalt | `#9C9A96` / `#4A4E52` (nass `#2E3338`) | Asphalt kommt in keinem Bild vor: nur Gasse-Flicken und Baustellenenden | – | 0,8 / 0,85 → 0,35 |
| Hofpflaster Kopfstein | `#A39A94` | `#8E8580`, `#B8ADA2`; Fuge `#6A625C`, Moos `#7C8460` | 04-M `#A29898`/`#867B77` | 0,9 |
| Holz innen: Dielen Laden | `#6E4F3A` | `#5A3E2D`, `#83634A`, Brett 0,14 m | 04-M `#7C6253`/`#443225` | 0,65 |
| Holz innen: Thekenplatte / Regalböden / Rohholzkisten | `#A8713F` / `#9B6B3A` / `#C49A62` | – | 04-M `#B98E65` / `#977048` | 0,65 |
| Holz innen: Deckenbalken, Sparren | `#3E2A1C` | Kante heller `#5C4130` | 04-N `#442C1C` | 0,7 |
| Laden: Theke Korpus, Türrahmen / Wand, Decke | `#1F4338` / `#EFE2C6` | Läufer `#B59A7C`, Bordüre `#2E4A3C` | 04-M `#332E20` / `#9B7353` (Abendlicht) | 0,6 / 0,9 |
| Wohnung vorher: Putz | `#CDBBA0` | Flecken `#A99378`, abgeplatzt `#E6DAC4`, Schmutz `#8C7860` | 04-N `#9D704F`/`#64452D` | 0,95 |
| Wohnung vorher: Dielen | `#6B4A36` | Laufspur `#8F6F58`, Brett 0,16 m | 04-N `#8B6E5F`/`#493327` | 0,75 |
| Wohnung vorher: Fensterrahmen und Tür | `#3F5546` | blankes Holz `#7A6248` | 04-N `#554939` | 0,7 |
| Wohnung vorher: Küche / Fliesen / Heizkörper | `#D8CBB0` / `#D9C9A8` / `#D6C294` | Abplatzer `#8A7A66`, Fuge `#9C8B70` | 04-N `#A8866D` / `#936E53` / `#A0734C` | 0,6 |
| Messing (Kasse, Griffe, Klingelschild) | `#C9A24A`, patiniert `#B8862F` | metallisch 1,0 | 04-M `#C09162` | 0,32 (Baubuch) |
| Laterne Mast / Licht | `#1E2A26` / `#FF9B42` (Baubuch) | Glas tags `#FFE9C0` | – | 0,5 |
| Bahn creme / grün / Dach; Kisten grün | `#EAD9AE` / `#1E4D3D` / `#2B2F2E`; `#2F5A45` | Scheinwerfer `#FFE7A8`; Äpfel `#C63B2E`, `#E0B83C` | 05-S `#AE947C` / `#38352F` | 0,45 / 0,6 |
| Pflanzen: Laub hell / mittel / dunkel | `#9CA63A` / `#6F8A2E` / `#3F5A24` | Stamm `#4A3A2C`, Efeu `#3E6B3A`, Blatt `#4E7A34`, Tontopf `#B5653F` | 05-S `#949666`/`#403A0A` | 0,9 |
| Pflanzen: Geranie / Hortensie / Glöckchen 001 | `#D6402B`+`#F07A2A` / `#7D8FD6`+`#A9B4E8` / `#5B6FD0` | – | – | 0,9 |
| Kran-Silhouette | `#50627A` (Tag) | je Tageszeit = Schattenfarbe Kap. 4, 60 % zum Himmel gemischt | 05-S `#47576B` | unbeleuchtet |

## 2. Bauteile je Bereich

### 2.1 Kiezstraße, Gehweg, Bahn, Skyline (05-S, 01-A, 03-B, 04-I)
| Bauteil | Maße (m) | Lage | Material | Prio |
|---|---|---|---|---|
| Gehweg | 60 × 4, Platten 0,6 tief, Längen 0,6/0,9/1,2 im Wechsel (Canvas, über Weltkoordinaten gekachelt) | X −30…30, Z 0…4, Y 0 | Gehwegplatten | Muss |
| Bordstein bündig + Möblierungsstreifen | 60 × 0,3 und 60 × 2,2 | Z 4,0…4,3 und 4,3…6,5 | Granit, Kleinpflaster | Muss |
| Gleisbett | 60 × 6 | Z 6,5…12,5 | Kleinpflaster | Muss |
| Gleis 1 (Mitte Z=8, Z. 121); Gleis 2 | je 2 Schienen 0,07 breit, 0,02 über Belag, Spur 1,44 | Z 7,28 und 8,72; Z 10,28 und 11,72 | Stahl | Muss; Gleis 2 Schön |
| Kai-Streifen + Kante | 60 × 3,5; Kante 0,4 hoch, Poller Ø0,3 × 0,6 alle 6 m | Z 12,5…16 | Platten, Granit | Muss (Kollision an Z=16) |
| Bahn (außen) | 11 × 2,3 × 3,2; unten grün bis 1,35, creme Band, Fenster, Dach dunkel; Stromabnehmer 3 Stäbe; Anzeige „3 Hafen“ | hält mit Mitte bei (4, 0, 8), Nordkante Z 6,85 | Bahn-Farben, 2 Scheinwerfer emissiv | Muss |
| Laterne (Altstadt-Form) | Sockel Ø0,22 × 0,8, Mast Ø0,10 × 4,2, Kopf sechseckig 0,35 × 0,5 mit Haube | X −18, −6, 6, 18; Z 4,7 | Mast, Glas emissiv | Muss |
| Baum mit Rost | Stamm Ø0,45 × 3,6, Krone 6 Kugel-Klumpen r 1,6–2,4 bei Y 5–8, Gussrost Ø1,6 (Textur) | (−9, 0, 5,3) und (15, 0, 5,3) | Laub 3 Töne | Muss (1), Schön (2) |
| Nachbarhaus West A (niedrig, siehe Kap. 0) | 12 × 12, Traufe Y 6, 2 Balkone 1,6 × 0,9 mit Stabgeländer | X −15…−3, Z −12…0 | Putz gelb | Muss |
| Nachbarhäuser West B, Ost C/D | je 12 × 12 (D 6 × 12), Traufe Y 9, Fassadenmodul Kap. 3, nicht betretbar | X −27…−15; 12…24; 24…30 | Putz hell / Backstein | Muss (Hülle), Schön (Details) |
| Baustelle = Blockende (Z. 132) | Bauzaun 2 hoch, rot-weiße Baken, Schild | X −30 und X 30, Z 0…16 | – | Muss |
| Kräne (3 Instanzen) | Portal 4 Beine 30 hoch, Haus 4×4×5, Ausleger 35 lang 55° geneigt, Spitze Y ≈ 55; 10–12 Boxen | (−110, 0, 14), (−160, 0, 40), (−210, 0, 6) | Kran-Silhouette, nachts rotes Positionslicht (03-B) | Muss |
| Wasser, Hafenkante gegenüber, Oberleitung | Ebene 300 × 150 bei Y −1,5; Umriss-Streifen 400 × 14 (Canvas 2048×128, nachts Fensterpunkte); Mast Ø0,14 × 7 mit Ausleger 3,5 | Z 16…166; Streifen bei Z 150 und quer bei X −230; Masten X −24, 0, 24, Z 6,0 | Wasser = Schattenfarbe Kap. 4; Mast `#2A2F2E` | Schön |

### 2.2 Fassade Eck 24 (05-S, 03-B, 03-A, 01-A)
| Bauteil | Maße (m) | Lage | Material | Prio |
|---|---|---|---|---|
| Hauskörper (Laden + Treppenhaus + Rückteil) | 12 × 12 × 9 | X 0…12, Z −12…0 | Backstein Eck 24 | Muss |
| Ladenfront-Rahmen | Pfosten 0,18, Sockel 0,5 hoch mit Kassetten | X 0…8, Y 0…2,8, Z 0 | Ladenfront Holzwerk | Muss |
| Schaufenster West / Ost | je 2,5 × 2,0, Brüstung 0,5, darüber Oberlicht 0,3 | X 0,4…2,9 und 5,1…7,6 | Glas, innen Regal sichtbar | Muss |
| Ladentür (Doppelflügel, verglast) | lichte Breite 1,6 (Z. 125), Höhe 2,2 + Oberlicht | X 3,2…4,8, Z 0 | Holzwerk, Griff Messing | Muss |
| Schildband mit Schild „ECK 24“ | Band 8 × 0,95 × 0,25 Vorsprung; Schild 5,0 × 0,7, Goldlinie umlaufend, Versalien 0,42 (Canvas 1024×192, Barlow Condensed 700) | Band X 0…8, Y 2,80…3,75; Schild Mitte (4, 3,27) | Schildfeld / Schrift / Goldlinie | Muss |
| Gesimse | über Schild 8,3 × 0,15, Vorsprung 0,35; Traufe 12,4 × 0,35, Vorsprung 0,30; je eine Fase | Y 3,75…3,90; Y 9,00…9,35 | Sandstein | Muss |
| Markise | Tuch 8,4 × 1,7, Ansatz Y 2,75 bei Z 0, Vorderkante Y 2,25 bei Z 1,6; Volant 0,22; 2 Gelenkarme. Keine Kamera-Kollision. | X −0,2…8,2 | Streifen 0,30 (Canvas, wiederholt) | Muss |
| OG-Fensterachsen | 4 Achsen × 2 Geschosse, Modul Kap. 3 | X 1,5 / 4,5 / 7,5 / 10,5; Y 3…9 | – | Muss |
| Mansarde Straßenseite + Dachgeschoss-Körper | Schräge von (Z 0, Y 9,35) nach (Z −1,1, Y 11,7), darüber flach; Westseite senkrecht bis Y 11,7 (Giebelwand) | X 0…12 | Schiefer | Muss |
| Gauben | 1,3 breit × 1,7 hoch × 1,1 tief, Fenster 0,9 × 1,3, Segmentdach (8 Segmente) | Achsen wie OG | Rahmen creme, Fenster emissiv | Muss (2), Schön (4) |
| Westgiebel mit Wohnungsfenster | Öffnung 2,2 × 1,4, Brüstung Y 9,9; 2 Flügel je 2×3 Scheiben; Außensims 0,3 tief (Kalles Platz) | X 0, Z −6,1…−3,9 | Rahmen `#3F5546` | Muss |
| Haustür Treppenhaus | 1,1 × 2,2 + Oberlicht 0,4; Klingelschild mit drei Knöpfen | Mitte X 10 (Z. 126), Z 0 | Holzwerk, Messing | Muss |
| Kalle-Tafel | 0,6 × 0,9, weiße Möwen-Linie auf Grün | Front, X 0,05…0,35, Y 1,1…2,0 | Canvas | Muss |
| Seitenmarkise zur Gasse; Fallrohre | 4 × 1,0; Ø0,12 × 9 | Westwand Z −4…0; X 0,15 und 11,85 | Markise; `#5E5A55` | Schön |

### 2.3 Laden innen (04-M, 04-N unten links) · lichte Höhe 2,8
| Bauteil | Maße (m) | Lage | Material | Prio |
|---|---|---|---|---|
| Boden | Dielen längs Z | X 0…8, Z −12…0 | Dielen Laden | Muss |
| Decke + 4 Balken | Balken 0,18 × 0,22 quer | Z −2, −5, −8, −11; Y 2,58…2,80 | Wand creme, Balken | Muss |
| Theke (L-Form), Front mit 3 Kassetten | Längsteil 0,7 × 0,95 × 4,0; Kopfteil 2,0 × 0,95 × 0,6; Platte 0,05 mit 0,03 Überstand | Längsteil X 2,2…2,9, Z −8…−4; Kopfteil X 0,9…2,9, Z −4,6…−4 | Korpus grün, Platte Eiche | Muss |
| Kasse | 0,45 × 0,4 × 0,4, Aufsatz mit Bogen | (2,5, 0,97, −4,35) | Messing | Muss |
| Rückwand mit Glasregal, Tafel, Innenschild | Wand 2,9 × 2,8; Regal 1,6 × 2,0 × 0,3; Tafel 0,8 × 1,1; Schild 1,8 × 1,0 mit Anker | Wand Z −8, X 0…2,9 (dahinter Lager, zu) | Holz, Canvas | Muss (Wand, Regal), Schön (Schild) |
| Wandregal Ost, 5 Böden | 0,5 tief × 2,4 hoch × 10 lang | X 7,5…8, Z −11…−1 | Regalholz; Ware = Canvas-Rückwand + ~20 Instanzen vorn | Muss |
| Obstkisten-Stufenregal am Schaufenster | 1,1 × 1,0 × 2,2, 3 Stufen | X 0,3…1,4, Z −2,6…−0,4 | Rohholz, Obst als Halbkugeln | Muss |
| Pendelleuchten (3) | Schirm Ø0,45 emailliert grün, innen creme | (2,5, 2,2, −5), (2,5, 2,2, −7), (4, 2,2, −2) | 1 echtes Licht, Rest emissiv | Muss |
| Hintertür mit 7-teiligem Oberlicht | lichte Breite 1,6, Flügel öffnen nach innen | X 3,2…4,8, Z −12 | Türrahmen innen | Muss |
| Auslage Ost (Brotkörbe), Läufer, Hocker | 0,6 × 0,9 × 4; 1,4 × 5; 0,35 × 0,6 | X 6,9…7,5, Z −7…−3; X 3,3…4,7, Z −9…−4; (6,6, 0, −8) | Rohholz, Läufer | Schön |
| **Regel** | Mittelgang frei zwischen X 2,9 und 6,9 = 4,0 (Soll ≥ 1,6, Z. 125) | Sichtachse Vordertür → Hintertür → Werkstatttor bei X=4 freihalten (= Bild 04-M) | – | Muss |

### 2.4 Treppenhaus (kein Referenzbild, aus dem Hausstil abgeleitet) · innen X 8,2…11,8, Z −7,8…−0,2
| Bauteil | Maße (m) | Lage | Material | Prio |
|---|---|---|---|---|
| Podest je Etage (Süd) | 3,6 × 2,4 | Z −2,6…−0,2, Y 0/3/6/9 | EG Fliese `#C9B79A`/`#3B5248` Schachbrett 0,2; oben Dielen | Muss |
| Galerie je Etage (West) | 1,2 breit | X 8,2…9,4, Z −5,8…−2,6 | Dielen | Muss (führt zur Wohnungstür Z=−5) |
| Lauf 1 aufwärts (Ost) | 1,15 breit, 9 Steigungen 0,167, 8 Auftritte 0,30 = 2,4 Lauflänge; Kollision = unsichtbare Rampe 1,5 auf 2,4 (Z. 126) | X 10,65…11,8, Z −5,0…−2,6 | Stufen `#6E4F3A`, Kante `#83634A` | Muss |
| Zwischenpodest (Nord) | 2,4 × 2,8 | X 9,4…11,8, Z −7,8…−5,0, Y 1,5/4,5/7,5 | Dielen | Muss |
| Lauf 2 aufwärts (Mitte) | wie Lauf 1 | X 9,45…10,6, Z −5,0…−2,6 | wie Lauf 1 | Muss |
| Geländer | Stäbe 0,02 alle 0,15, Handlauf Holz 0,05 bei 0,95 | an Läufen und Galerie | `#1E2A26`, Handlauf `#5A3E2D` | Muss (Handlauf), Schön (Stäbe) |
| Wand | Ölsockel bis 1,2 `#2E4A3C`, darüber `#E9DDC2`, Trennleiste 0,04 | umlaufend | matt | Muss |
| Fenster zur Straße, Briefkästen, Deckenlampe | 1,1 × 1,75 je Etage; 3 Kästen 0,3 × 0,35; Kugel Ø0,2 | Achse X 10,5; Ostwand EG; je Podest | wie Fassade; Messing; emissiv `#FFD9A0` | Schön |
| **Regel** | Dieses Schema hält die Wohnungstür bei (8, 9, −5) frei von Stufen und vermeidet Kopfhöhen unter 2 m am Eingang | – | – | – |

### 2.5 Dachwohnung „vorher“ (04-N oben links, 06-A unten rechts) · X 0…8, Z −7…−3, Y 9
| Bauteil | Maße (m) | Lage (Höhen ab Y 9) | Material | Prio |
|---|---|---|---|---|
| Raumhülle (eigene Innenhülle, muss nicht zur Außenmansarde passen) | 8 × 4, Decke 2,8; Südseite Kniestock 1,1 dann Schräge 60°, Nordseite Kniestock 1,9 dann Schräge 60° | – | Putz vorher (Canvas 512², 15–20 Flecken) | Muss |
| Sparren sichtbar | 0,16 × 0,20, folgen der Schräge | X 1,6 beidseitig (Muss); X 4,4 und 7,2 (Schön) | Balken | Muss |
| Fenster, 2 Flügel je 2×3 Scheiben | 2,2 × 1,4, Brüstung 0,9 (bleibt unter der Südschräge) | Westwand, Z −6,1…−3,9 | Rahmen grün abgeblättert | Muss |
| Fensterbank mit drei Töpfen (Bodenzeichen) | Bank 2,4 × 0,05 × 0,35 bei 0,9; Töpfe Ø0,16 × 0,15 | Töpfe Z −5,6 / −5,0 / −4,4 | Holz, Tontopf, 001 in drei Stufen | Muss |
| Heizkörper, 12 Rippen | 1,3 × 0,6 × 0,14, 0,12 über Boden | unter dem Fenster | Heizkörper | Muss |
| Bett (Matratze auf Rahmen), Nachttisch mit Lampe | 2,0 × 0,95 × 0,45; 0,45³ | X 0,5…2,5, Z −3,95…−3,0; (2,8, 0, −3,3) | Karo `#B9A58A`/`#8E7B66`, Decke `#6E6A68`, Licht `#FFC77A` | Muss |
| Küchenzeile, Fliesenspiegel, 2 Borde | Schränke 2,7 × 0,9 × 0,6; Fliesen 0,15 bis Höhe 1,5 | X 0,3…3,0, Z −7…−6,4 | Küche vorher, Töpfe grau `#8C8A84` | Muss |
| Tisch (Arbeitsplatz M05) | 1,4 × 0,75 × 0,7 | X 4,3…5,7, Z −7…−6,3 (Innenwand Nord) | Rohholz | Muss |
| Spiegel (M02), rechts vom Eintritt | 0,6 × 1,5, angelehnt | Nordwand, X 6,9…7,5 | Rahmen dunkel, Fläche siehe Kap. 6 | Muss |
| Wohnungstür | 0,9 × 2,05 | Ostwand X 8, Mitte Z −5 | Tür grün abgeblättert, Griff Messing | Muss |
| Pendelleuchte | Schirm Ø0,5 | (4, 2,3, −5) | Metall dunkel, innen emissiv | Muss |
| Koffer | 0,7 × 0,45 × 0,25 | neben der Tür | `#6B4A36` | Muss |
| Umzugskartons (5), drei Hafenbilder, verdecktes Fach | Karton 0,5 × 0,4 × 0,4; Bilder 0,2–0,35; loses Brett 0,6 × 0,6 | Ecken Ost und SW; Südschräge über dem Bett; Süd-Kniestock X 3,0…3,6 | `#B98A56`; Canvas sepia; leicht anderer Putzton | Schön |

### 2.6 Gasse (kein Referenzbild) · X −3…0, Z −15…0
| Bauteil | Maße (m) | Lage | Material | Prio |
|---|---|---|---|---|
| Boden mit Mittelrinne | 3 × 15, Rinne 0,3 | Rinne bei X −1,5 | Hofpflaster, Rinne Granit, 2 Asphalt-Flicken | Muss |
| Ostwand = Ladenwestwand | 12 × 9 | X 0 | Backstein Eck 24 | Muss |
| Westwand = Seitenwand Haus A | 12 × 6, dann Mauer 3 hoch bis Z −15 | X −3 | Putz gelb mit Schmutzfahnen | Muss |
| Wandlaterne (Gasse bleibt nachts lesbar) | Arm 0,5, Kopf wie Straßenlaterne | (−0,1, 3,2, −7) | Mast, emissiv | Muss |
| Wegschild „Hof · Fahrradwerkstatt →“ | 0,9 × 0,3 | Hausecke (0, 2,3, 0,1) | Schildfeld | Muss (Orientierung zweiter Weg) |
| Mülltonnen (2), Getränkekisten, Efeu | 0,6 × 0,7 × 1,1; 3 × (0,4 × 0,3 × 0,3); Fläche 2 × 3 | Westwand Z −6 und −6,8; Ostwand Z −10; Westmauer Z −14…−12 | `#3B4A44`, Kisten grün, Efeu | Schön |
| **Regel** | Durchgang überall ≥ 1,6 frei, keine Tür, kein Tor | immer offen (Z. 128) | – | Muss |

### 2.7 Hof mit Bennos Platz (04-M Durchblick) · X −3…12, Z −20…−12
| Bauteil | Maße (m) | Lage | Material | Prio |
|---|---|---|---|---|
| Boden | 15 × 8, Kopfstein 0,14 × 0,2 (Canvas) | – | Hofpflaster | Muss |
| Mauern West / Ost, Lampe über der Hintertür | West 3 hoch; Ost Brandwand 9 hoch; Lampe Ø0,3 | X −3; X 12; (4, 2,9, −12,1) | Backstein Hof | Muss |
| Bennos Kistenstapel (er lehnt daran, Z. 184) | 2 grüne Kisten 0,6 × 0,4 × 0,3 + Holzkiste mit Äpfeln, Oberkante 0,9 | (5,6, 0, −16,2); Benno bei (5, 0, −16), Blick Süd | Kisten grün, Rohholz | Muss |
| Elses Bank (Z. 407) | 1,5 × 0,45 Sitz, Lehne bis 0,85 | X 0,9…2,4, Z −12,5…−12,05 | Holz `#9B6B3A` | Muss |
| Hofbaum | Stamm Ø0,4, 15° nach Osten geneigt, Krone r 3,5 bei Y 5–8 | (−1,6, 0, −18,3) | Laub | Muss (Blätterschatten prägt 04-M) |
| Fahrradständer mit 3 Rädern | Bügel 1,8 lang | X 6,2…8,0, Z −19,3 | `#1E2A26` | Schön (1 Rad = Muss, Z. 966) |
| Hortensienkübel, Kisten am Rand | Kübel 0,6³ mit 5 Blütenkugeln; 3 Stapel | (2,9, 0, −12,5); Ostwand (11,3, 0, −14) | Rohholz, Hortensie, Kisten grün | Schön |
| **Regel** | Hintertür X=4 und Gassenmündung X −3…0, Z −15…−12 enden sichtbar im selben Hof | – | – | Muss |

### 2.8 Werkstatt-Front (04-M Durchblick) · Wand bei Z=−20, X 0…8
| Bauteil | Maße (m) | Lage | Material | Prio |
|---|---|---|---|---|
| Frontwand + Anschlussmauern | 8 × 4,5; Mauern X −3…0 und 8…12 je 3 hoch | Z −20 | Backstein Hof | Muss |
| Torbogen (Segmentbogen) | Öffnung 2,4 breit, 2,6 bis Kämpfer, Stich 0,5; Rollschicht 0,25 (9 Keile oder Textur) | X 2,8…5,2 (Tor bei X=4, Z. 130) | Rollschicht | Muss |
| Schildfeld im Bogen | 2,4 × 0,9: Rad-Liniensymbol + „Fahrradwerkstatt“ (Canvas 512×192) | Y 2,2…3,1 | `#1D4A3E`, Schrift `#EAD9A8` | Muss |
| Torflügel (2) | je 1,2 × 2,2, obere Hälfte 2×4 Scheiben, 100° nach außen offen | – | `#1D4A3E` | Muss |
| Hängelampe über dem Bogen | Schirm Ø0,35 | (4, 3,6, −19,8) | emissiv `#FFB34F` | Muss |
| Innenraum „erkennbar“ (Z. 130) | Kulisse 8 × 3 tief: Werkbank 2,4 × 0,9 × 0,7, Lochwand mit Werkzeug-Umrissen (Canvas), 1 Rad am Ständer, 2 Pendelleuchten | Z −23…−20 | Boden `#8A8580`, Holz | Muss (einfach) |
| Rundbogenfenster, Efeu beidseits | 1,0 × 1,4 mit grünen Sprossen; 2 Flächen 1,5 × 3,5 | Fenster X 0,8…1,8, Y 1,0…2,4 | emissiv warm, Efeu | Schön |

## 3. Fassadenmodul 3 m (OG) – ein Fensterfeld
| Teil | Maße (m), Höhen ab Geschossboden | Bauweise |
|---|---|---|
| Feld | 3,0 breit × 3,0 hoch | Wand bleibt eine große Box pro Haus, Module sind nur Aufsätze |
| Fensteröffnung | 1,10 × 1,75 (Verhältnis 1 : 1,6), Brüstung 0,85, Sturz bei 2,60, mittig | Glas 0,12 zurückgesetzt (dunkle Laibung) |
| Fasche und Sohlbank | Fasche 0,14 breit umlaufend, 0,04 vor der Wand; Sohlbank 1,40 × 0,08 × 0,16 mit 0,10 Überstand | 1 extrudierter Rahmen + 1 Box |
| Rahmen, Sprossen, Glas | Rahmen 0,06; Kämpfer bei 2/3 Höhe; darunter 2 Flügel, darüber Oberlicht (2 Spalten × 3 Reihen) | Rahmen als Geometrie, Sprossen in der Glas-Textur; Glas = 1 Quad, an/aus je Instanz über `instanceColor`, zeitversetzt (Z. 39) |
| Blumenkasten | 1,0 × 0,18 × 0,20 auf der Sohlbank, `#6B4A36` | Box + 6 Geranien-Klumpen (Ikosaeder, rot/orange/grün) |
| Geschossgesims | 0,15 hoch, 0,10 Vorsprung, Unterkante Fase 0,05 (Z. 41: eine Fase), bei 2,85…3,00 | Profil über die ganze Hausbreite extrudieren |
| Variation | jeder 3. Kasten leer, Vorhangfarbe in 3 Tönen, Schmutzfahne unter jeder 2. Sohlbank | Zufall aus fester Saat |
| Ziel | ≤ 150 Dreiecke je Feld; alle Felder des Blocks in ≤ 6 Zeichenaufrufen (Wand, Stein, Rahmen, Glas, Kasten, Blüten) | EG der Nachbarhäuser: gleiches Modul mit Sockel 0,45, Fenster 1,10 × 1,90, ohne Kasten |

## 4. Licht je Tageszeit (Baubuch Z. 32–39 + Bildbefund)
| Zeit | Himmel | Umgebung | Schatten | Straße | Fenster | Richtung zur Lichtquelle (X, Y, Z) | Was die Bilder zeigen |
|---|---|---|---|---|---|---|---|
| Tag 09–17 | `#87BCE0` | `#FFF0D5` | `#607581` | `#A89C89` | `#FFE3AA` | Südwest, 37° hoch: (−0,55, 0,60, 0,58) | 05-S, 03-B: Südfassade voll in der Sonne, lange Blätterschatten quer über den Gehweg, Schaufenster schon bernsteinfarben |
| Abend 17–21 | `#EC9671` | `#FFB46B` | `#634D58` | `#986D50` | `#FFB34F` | West, 12° hoch: (−0,95, 0,21, 0,22) | 03-B, 01-A: Sonne hinter den Kränen, Schatten laufen die Straße entlang auf die Kamera zu, Backstein glüht orange |
| Nacht 21–05 | `#101F39` | `#45658A` | `#101B29` | `#283544` | `#FFAA42` | Mond Südost, schwach: (0,4, 0,7, 0,6) | 03-B, 04-I: Laternen `#FF9B42`, warme Lichtbahnen auf dem Pflaster, rote Kranlichter, Bahn innen hell |
| Regen (Gewicht 0–1) | `#647D91` | `#A4B6C5` | `#354958` | `#455361` | `#FFD18A` | Sonne × 0,35, kein harter Schatten | 03-B, 03-A: entsättigt, Boden spiegelt Fenster und Laternen als senkrechte Streifen |

- Zuordnung in three.js: Himmel → Hintergrund und Nebel; Umgebung → Farbe des gerichteten Lichts; Schatten → Bodenfarbe des Halbkugel-Lichts und Kran-Ton; Straße → Soll-Farbe des beleuchteten Gehwegs im Bildschirmfoto (Prüfwert); Fenster → Emissiv-Farbe.
- Morgen 05–09 hat keinen eigenen Baubuch-Wert: Nacht → Tag mischen, Sonne flach aus Osten (0,9, 0,25, 0,35). Übergänge 30 Spielminuten, Türhelligkeit 0,4 s (Z. 39). Prolog M01: Regen 1,0 in der Dämmerung, Dachfenster erleuchtet (Z. 244).
- Warmes Fensterlicht: Schaufenster sind **immer** an (auch tags, in allen Bildern). OG-Fenster schalten zeitversetzt. Je Bild höchstens 3 echte Punktlichter, die zu den nächsten Lampen wandern; alles andere emissiv + Leuchtscheibe. Muster zum Nachbauen (Classic nicht ändern): `krautkiez/js/view.js:242` (wandernde Punktlichter), `krautkiez/js/fx.js:8` (`glowTex`), `krautkiez/js/view.js:71` (`worldUV` für gekachelte Canvas-Böden).
- Nasse Straße: eine gemeinsame Nässe-Maske senkt die Rauheit von Gehweg, Pflaster, Asphalt von 0,85 auf 0,35 (Z. 39, 41) und dunkelt die Farbe um 25 % ab. Spiegelung fälschen: unter jedes leuchtende Fenster und jede Laterne ein in Z gestrecktes additives Quad (0,6 × 4 m) auf den Boden, Deckkraft = Nässe × Lichtstärke. Keine Spiegelkamera.
- Blätterschatten (Markenzeichen von 05-S, 03-B, 04-M): nicht aus echten Blättern rechnen. Kachelbare Fleck-Textur (Canvas 256²) als Abdunklung auf Gehweg, Hof und Ladenboden nahe Tür/Fenster, langsam verschoben (Wind), Stärke = Sonnenstärke × (1 − Regen).
- Echter Schatten nur für Figur, Bahn, Markise, Kisten im Nahbereich (Radius ~14 m, Z. 39); Fassadentiefe über eingebackene Abdunklung (Vertex-Farbe) unter Gesimsen, Markise, in Laibungen. ACES-Tonemapping wurde in Classic verworfen (Tag zu blass, Nacht überstrahlt): ohne beginnen und gegen die Straßen-Sollfarbe prüfen.

## 5. Zehn Details, die den Kiez glaubwürdig machen
| # | Detail | Lage | Fundstelle |
|---|---|---|---|
| 1 | Schwarzes Fahrrad mit braunem Sattel, an die Ladenfront gelehnt | (6,6, 0, 0,5) | 05-S rechts unten, 03-B alle vier Felder, 01-A rechts |
| 2 | Grüne Kistenstapel mit Holzkiste voll Äpfel obenauf | vor Schaufenster West (2,4, 0, 0,6) und im Hof bei Benno | 03-A rechts, 03-B, 01-A |
| 3 | Kalle-Tafel: weiße Möwen-Linie auf dunkelgrünem Feld | Front links | 03-B links vom Schaufenster, 04-I oben, 01-A Mitte |
| 4 | Kreidetafel „Regional · Feinkost · Obst & Gemüse · Kaffee“ | Rückwand hinter der Theke | 04-M Mitte |
| 5 | Messing-Registrierkasse + Papiertüten „ECK 24“ mit Anker im Weidenkorb | Theke, Korb davor | 04-M Mitte unten |
| 6 | Rote Geranienkästen an jedem OG-Fenster und jeder Gaube | Fassade | 05-S, 01-A oben rechts, 04-I |
| 7 | Blaue Hortensien im Zinkeimer bzw. Holzkübel | Schaufenster innen, Hof | 04-M links unten und Hofdurchblick |
| 8 | Sitzbank vor dem Schaufenster, Bistrotisch mit zwei Stühlen vor dem Nachbarhaus | (1,4, 0, 0,5); (−5, 0, 1,2) | 05-S Mitte, 03-B (Leute auf der Bank) |
| 9 | Grün-cremefarbene Bahn mit Linienanzeige „3 Hafen“ und zwei runden Scheinwerfern | Gleis 1 | 01-A links, 05-S, 03-A (Lichter an) |
| 10 | Drei kleine Hafenbilder an der Schräge, Leselampe auf dem Nachttisch, Töpfe am Küchenbord | Dachwohnung | 04-N oben links; Pizza-Karton und Kalle am Sims: 06-A unten rechts |
| + | Zugabe bei freiem Budget: Ankerfahne am Nachbarbalkon, Gussrost um den Baum, rote Kranlichter nachts, Messingschild an Elses Bank | – | 01-A, 05-S, 03-B, Baubuch Z. 407 |

## 6. Nicht nachbauen
| Nicht | Stattdessen |
|---|---|
| Hunderte einzelne Gläser, Flaschen, Dosen in Regalen und Schaufenstern (04-M, 05-S) | Canvas-Regalbild als Rückwand + ~20 instanzierte Zylinder/Boxen an der Vorderkante |
| Einzelblätter, Efeuranken, Blütenblätter als Geometrie; Backstein-, Putz-, Pflasterrelief oder Normalmaps je Stein | Kugel-Klumpen, Alpha-Flächen, Blätterschatten-Textur; flache Canvas-Texturen über Weltkoordinaten, Abplatzer als Farbflecken |
| Echte Pfützenspiegelung, Bildschirmraum-Reflexion, Lichtstrahlen im Dunst, ein Licht pro Fenster, echter Spiegel mit zweiter Kamera | Kap. 4 (Streifen-Quads, Emissiv, 3 Punktlichter); Spiegel = dunkle, leicht glänzende Fläche, die Figur erscheint im Editor-Bild (M02) |
| Gusseisen-Zierrat an Laternen, Balkongittern, Kasse; Fachwerk der Kräne; Stadt und Schiffe am anderen Ufer als Modelle | Zylinder, Stäbe, 10–12 Boxen je Kran, 1 Umriss-Streifen |
| Passantenmenge wie in 05-S (15+), Leute am Bistrotisch | Etappe 1: nur Benno, Mo, Kalle; Bahn ohne sichtbare Fahrgäste |
| Bahn innen, zweiter Wagen, bewegter Stromabnehmer | Außenhülle mit dunklen, nachts emissiven Fenstern (Bahn innen ist P1) |
| Renovierte Wohnung (04-N oben rechts), Supermarkt (04-N unten rechts), Räume hinter den OG-Fenstern | nicht in Etappe 1; OG-Fenster nur emissiv, Fensterposition der Wohnung schon endgültig setzen |
| Faltenwurf von Decke, Markise, Vorhängen; fotorealistische Einzelstücke neben einfacher Kulisse, Neonränder, dicke Umrisse (Z. 41) | eine Detailstufe für alles: starre Formen, klare Kanten, eine Fase, matte Flächen |
| Mehr als das Startbudget (Z. 1004–1011) | Gebäude 55.000, Straßendetails 20.000, Pflanzen 15.000 Dreiecke je Bild; gesamt 200.000 und höchstens 300 Zeichenaufrufe; Pixeldichte höchstens 1,5 |
