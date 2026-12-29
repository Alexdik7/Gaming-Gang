# Ausbalancieren und Prüfergebnisse

Oben der neueste Schritt, darunter unverändert die älteren.

## v0.43.0: Expedition

Gemessen mit `node tools/reise.mjs <Reise> <Anzahl> <Teil/Teile> <plan|anf>`, ohne Wissen aus der Akademie. „Planer“ baut überlegt und hat alle Ausbauten offen, „Anfänger“ baut nebenbei.

| Reise | Etappen | Runden | Leben | Planer schafft | Anfänger schafft |
|---|---|---|---|---|---|
| Ausflug ins Grüne (Leicht) | 3 | 1 bis 25 | 100 | 6 von 6 | 6 von 6 |
| Süße Spur (Leicht) | 3 | 14 bis 40 | 90 | 6 von 6 | 3 von 6 |
| Immer am Wasser (Mittel) | 4 | 18 bis 52 | 90 | 6 von 8 | 0 von 6 |
| Im Dunkeln (Mittel) | 4 | 22 bis 58 | 80 | 4 von 6 | 0 von 6 |
| Feuer und Eis (Schwer) | 4 | 30 bis 64 | 75 | 7 von 8 | nicht gemessen |
| Zum Gelee-Kaiser (Schwer) | 5 | 32 bis 80 | 75 | 4 von 7 | nicht gemessen |
| Reise ohne Ende | offen | je 8 | 100 | 5, 5, 9, 10, 10 Etappen | 2 bis 4 Etappen |

Kleine Stichproben, also nur eine grobe Einordnung. Das Startgeld einer Etappe ist das 1,75-Fache der Münzen, die die Gelees bis zu dieser Runde gebracht hätten (`startGeld`), sonst war ab Mittel fast jede erste Runde verloren. In der Reise ohne Ende wird es mit jeder Etappe knapper (`knapp`). Mit den drei neuen Zielen gibt es 28 Ziele und höchstens 875 Pokale, „Legende“ braucht weiter 750.

## v0.42.0: Joker

Ein Joker soll eine brenzlige Runde retten, aber keine Partie gewinnen. Gemessen mit dem Anfänger-Spieler auf der Lichtung, je 20 Partien, fünf Joker am Ausgang eingesetzt (dreimal Kokosregen, Siesta-Glocke, Verbandskasten): `JOKER="regen regen siesta regen kasten" node tools/balance.mjs 10 0/1 leicht 1`

| Schwierigkeit | ohne Joker | mit fünf Jokern (270 Goldnüsse) |
|---|---|---|
| Leicht | 9 von 20 Siegen | 12 von 20 |
| Mittel | 0 von 20, im Mittel bis Runde 37 | 0 von 20, bis Runde 38 |

Preise: 15 (Kletten) bis 60 Goldnüsse (Kokosregen). Zum Vergleich: Der erste Sieg auf Leicht bringt 100 bis 250. Mit dem neuen Ziel „Volle Trickkiste“ gibt es 25 Ziele und höchstens 830 Pokale.

## v0.41.0: Lohn der Erfolge

Alle Belohnungen zusammen: 21.770 Goldnüsse (Ziele 10.030, Kniffe 1.450, Abzeichen 10.290) und 815 Pokale, „Legende“ braucht 750. Zu kaufen gibt es Wissen für 27.900, Helden für 13.000 und Kostüme für 16.500. Gerechnet mit einer gemischten Laufbahn:

| Partien | Goldnüsse aus Erfolgen | zum Vergleich aus Runden | Rang |
|---:|---:|---:|---|
| 10 | 1.095 | 920 | 4 Lianenläufer |
| 40 | 4.385 | 4.800 | 7 Baumwächter |
| 150 | 10.205 | 20.400 | 10 Urwaldmeister |

Kniffe mit dem Planer geprüft (je sechs Partien, ohne Wissen): Mittel mit höchstens vier Affen 6/6 Siege, davon 4 ohne ein verlorenes Leben. Mittel nur mit Nusswerfern, Sternenmagiern oder Böllerwerfern je 6/6. Mittel ohne Fähigkeiten 5/6, ohne Helden 1/6. Schwer mit höchstens sechs Affen 3/6. Leicht mit einem einzigen Affen 1/6, das ist deshalb der wertvollste (und geheime) Kniff.

## v0.38.0: Geld-Affen verdienen weniger

Rückmeldung des Nutzers: Das Geld aus den einzelnen Affen war zu stark. Maß ist jetzt Bloons TD 6, dort hat sich eine unausgebaute Farm auf Mittel nach rund 16 Runden bezahlt. Gemessen auf Mittel, Flussschleife, je sechs Runden ab 14, 30 und 46.

| Affe (Stufen) | gezahlt | Münzen je Runde vorher → jetzt | bezahlt nach Runden vorher → jetzt |
|---|---:|---:|---:|
| Obstbauer 0-0-0 | 970 | 80 → 60 | 12,1 → 16,2 |
| Obstbauer 3-2-0 | 4.660 | 400 → 304 | 11,7 → 15,3 |
| Obstbauer 5-2-0 | 26.910 | 2.800 → 1.904 | 9,6 → 14,1 |
| Obstbauer 2-4-0 (Sparkasse) | 9.630 | 998 → 707 | 9,6 → 13,6 |
| Obstbauer 2-0-5 (Markt) | 22.215 | 2.625 → 1.750 | 8,5 → 12,7 |
| Kapitän 0-0-4 | 6.145 | 520 → 340 | 11,8 → 18,1 |
| Kapitän 0-0-5 | 14.700 | 1.500 → 900 | 9,8 → 16,3 |
| Taucher 0-0-4 | 4.580 | 420 → 270 | 10,9 → 17,0 |
| Dorfältester 0-0-4 | 6.695 | 400 → 260 | 16,7 → 25,8 |

- Ebenso gesenkt: Brauer, Bastler, Rankenflüsterer, Lassowerfer (Kopfgeld), Papageienpost, Paketpost, Zahltag, Professor Zwirbel, Mambo (samt Sonderangebot, höchstens 1.000 statt 1.500 gespart), Admiral und Werkstattkoloss.
- Der Hafenkönig verdoppelt die anderen Handelsboote nicht mehr, sie bringen die Hälfte mehr.
- Unverändert: Geld fürs Platzen, Rundengeld, Preise, Rabatte, Akademie. Partien ohne Geld-Affen verlaufen genau wie vorher.

Planer, Lichtung, je 24 Partien, vorher → jetzt. Wert = alles, was am Ende in Affen steckt.

| Plan | Mittel: Siege | Mittel: Wert | Schwer: Siege | Schwer: Wert |
|---|---:|---:|---:|---:|
| ohne Geld-Affen | 24 → 24 | 23.985 → 23.985 | 12 → 12 | 35.261 → 35.261 |
| 35 % Ernte | 24 → 24 | 32.812 → 30.610 | 15 → 10 | 45.135 → 36.325 |
| 35 % Markt | 24 → 24 | 31.411 → 30.342 | 15 → 12 | 43.613 → 36.503 |
| 50 % Ernte, vier Bauern | 23 → 22 | 36.480 → 31.302 | 10 → 6 | 37.868 → 22.499 |

Auf Schwer lohnt sich Sparen für den Planer jetzt nicht mehr von selbst. Bei 24 Partien sind Unterschiede von vier Siegen Zufall. Der Planer ist kein Mensch.

## v0.36.0: Drachenflieger und Tierpfleger

Ein einzelner Affe am besten Platz gegen die Runden 32, 42 und 52 auf Mittel, wie unten bei v0.35.0. Die Zahl sagt, wie viel Prozent der Schichten er aufhält (Hauptpfad A, B, C, dazu 2 Stufen im nächsten Pfad).

| Affe | Stufe 3 | Stufe 4 | Stufe 5 |
|---|---|---|---|
| Drachenflieger | 27 / 17 / 45 | 71 / 47 / 67 | 87 / 100 / 100 |
| Tierpfleger | 20 / 35 / 22 | 61 / 64 / 79 | 82 / 100 / 100 |

- Planer auf Mittel mit einem neuen Affen im Plan: je Pfad 12 von 12 auf Lichtung und Strand. Zu zweit und zu viert (Lichtung) 4 von 4.
- Mittel, 8 Partien, Pfad A/B/C: Maulwurfshügel Drachenflieger 7/7/7, Tierpfleger 8/7/5 (ohne: 4). Vier Winde Drachenflieger 8/8/8, Tierpfleger 6/5/4 (ohne: 6).
- Schwer, Lichtung, 12 Partien: Drachenflieger 7/9/11, Tierpfleger 5/12/11, ohne neue Affen 8. Der Tukan-Pfad ist auf Schwer die schwächste Wahl.
- Der Pfleger als allererster Affe verlor mit dem Dickhäuter-Pfad zuerst jede Partie, weil die ersten beiden Stufen selbst nichts treffen. Er wirft jetzt zwei Früchte auf einmal und gewinnt damit 12 von 12.
- Krokodil und Stampfer hielten auf Stufe 4 zuerst 84 Prozent auf, mehr als jeder andere Affe. Beide sind zurückgenommen.
- Die Partien auf Maulwurfshügel und Vier Winde liefen vor dieser letzten Rücknahme.

## v0.35.0: Lassowerfer und Taucher

Ein einzelner Affe am besten Platz gegen die Runden 32, 42 und 52 auf Mittel. Die Zahl sagt, wie viel Prozent der Schichten er aufhält. Erste Zahl je Feld: Hauptpfad A, B, C.

| Affe | Stufe 3 | Stufe 4 | Stufe 5 |
|---|---|---|---|
| Lassowerfer | 20 / 5 / 23 | 56 / 29 / 38 | 87 / 100 / 65 |
| Taucher (Strand) | 33 / 36 / 37 | 61 / 69 / 56 | 92 / 100 / 100 |
| Zwillenschütze | 35 / 12 / 45 | 54 / 27 / 57 | 77 / 65 / 87 |
| Sternenmagier | 39 / 33 / 17 | 55 / 81 / 30 | 87 / 100 / 70 |
| Schattenaffe | 34 / 8 / 26 | 57 / 11 / 59 | 96 / 32 / 84 |
| Kapitän (Strand) | 23 / 28 / 8 | 56 / 50 / 8 | 84 / 85 / 8 |

- Perlenregen war zu stark (Stufe 3: 56 Prozent). Perlen treffen jetzt ein Gelee weniger und nehmen eine Schicht weniger.
- Der Lasso-Pfad wirkt hier schwach, weil er vor allem aufhält. Allein bringt das wenig, neben anderen Affen mehr.
- Planer auf Mittel mit zwei neuen Affen: je Pfad 12 von 12 auf Lichtung und Strand, 11 von 12 am Fluss. Ohne sie genauso.
- Planer auf Schwer mit zwei Lassowerfern: Pfad A 7 von 8, B 5 von 8, C 8 von 8 (ohne: 6 von 8). Der Steckbrief-Pfad bringt früh Geld und ist damit eine gute Wahl, aber teuer.

## v0.34.0: Glimmer, Rollo Walze, Mimi Schlummer

Planer auf Mittel ohne Wissen, je 12 Partien (gleicher Aufruf wie unten):

| Held | Lichtung | Bananenstrand |
|---|---|---|
| Glimmer | 9 von 12 | 11 von 12 |
| Rollo Walze | 6 von 12 | 10 von 12 |
| Mimi Schlummer | 6 von 12 | 7 von 12 |

- Glimmer und Rollo gewannen zuerst alle 24 Partien. Glimmer sticht jetzt langsamer, Rollo spuckt langsamer und kostet mehr.
- Mimi hält vor allem auf und macht selbst wenig Schaden. Sie braucht starke Affen daneben, das spielt der Bot nur mittelmäßig aus.
- Zurücklaufen endet spätestens am Eingang, ein Gelee kann so nicht verschwinden.

## v0.33.0: Flocke, Oma Moos, Frieda Funke

Planer auf Mittel ohne Wissen, je 12 Partien (`HELD=flocke KARTE=strand node tools/balance.mjs 12 0/4 mittel`, Teile 0 bis 3). Zum Vergleich Helden, die es schon gab:

| Held | Lichtung | Bananenstrand |
|---|---|---|
| Kiko | 12 von 12 | – |
| Suri | 11 von 12 | – |
| Luna | 6 von 12 | 11 von 12 |
| Echo | 4 von 12 | – |
| Flocke | 6 von 12 | 8 von 12 |
| Oma Moos | 7 von 12 | 10 von 12 |
| Frieda Funke | 9 von 12 | 12 von 12 |

- Flocke war zuerst zu schwach (5 und 4 von 12), wirft jetzt rund ein Achtel schneller.
- Zusammen spielen mit Oma Moos (zwei Spieler) und Frieda (drei Spieler): alle sechs Partien gewonnen, kein Auseinanderlaufen.
- Oma Moos trifft vor allem viele Gelees auf einmal, gegen große Brocken ist sie die schwächste der drei.
- Der Bot stellt den Helden erst ab Runde 5 und nicht besonders klug. Wie schwer es sich für Menschen anfühlt, ist offen.

## v0.32.0: Freies Spiel

Nach dem Sieg geht es weiter, bis die Leben weg sind: auf Leicht ab Runde 41, auf Mittel ab 61, auf Schwer ab 81. Die Verschärfung beginnt überall mit Runde 81. Regler in `js/data/frei.js` und `js/config.js`:

| Regler | Wirkung |
|---|---|
| `zaeh(r)` | Die Hüllen der großen Brocken halten jede Runde mehr aus |
| `eile(r)` | Alle Gelees werden schneller |
| `inhalt(c, r)` | Jede Hülle hat nur noch einen Nachfolger statt mehrerer, damit das Handy nicht zu viele Gelees rechnen muss |
| `epTeil(r)` | Nach dem Sieg nur noch ein Drittel der Erfahrung, ab Runde 101 ein Zehntel |
| `BAL.payEvery` | Schichten je Münze: bis Runde 85 neun, bis 100 achtzehn, bis 120 sechsunddreißig, bis 140 fünfundvierzig, danach neunzig |

Ergebnis mit dem planenden Bot (kein Mensch), je vier Partien. Gezählt ist die Runde, in der die Leben weg waren, nur bei Partien mit Sieg:

| Karte | Leicht | Mittel | Schwer |
|---|---|---|---|
| Lichtung | 81 bis 117 | 84 bis 103 | 81 bis 104 |
| Nebelsumpf | 89 bis 102 | 84 bis 94 | 81 und 96 (zwei vorher verloren) |
| Gelee-Fabrik | 81 bis 104 (eine vorher verloren) | 94 (drei vorher verloren) | 89 (drei vorher verloren) |

- Jede Partie endet, höchstens 297 Gelees gleichzeitig.
- Der Bot kennt nur seinen Bauplan für 80 Runden und keine Endformen. Wie weit ein Mensch kommt, ist offen.

## v0.30.0: Zusammen spielen

Planer auf der Lichtung ohne Wissen, je 24 Partien. Zu mehreren baut er abwechselnd für jeden Spieler (`KO=2…4 node tools/balance.mjs 24 0/1 mittel`). Er spricht sich nicht ab und verschenkt nie Münzen, echte Gruppen haben es also leichter.

| Spieler | Mittel | Mittel mit Zuschlag | Schwer |
|---|---:|---:|---:|
| 1 | 24/24 | – | 12/24 |
| 2 | 23/24 | – | 16/24 |
| 3 | 6/24 | 19/24 (+30 %) | mit Zuschlag 6/24 |
| 4 | 4/24 | 21/24 (+40 %) | 0/24, mit Zuschlag 9/24 |

- **Warum ein Zuschlag:** Gelees und Runden sind gleich, das Geld verteilt sich aber auf mehr Kassen, teure Ausbauten kommen später. Die meisten verlorenen Partien enden in Runde 44. Mit +15 % zu dritt und +30 % zu viert waren es nur 10 und 15 von 24, mit +50 % zu viert alle 24.
- Der Zuschlag gilt nur für gemeinsame Münzen (Schichten, Rundenbonus) und richtet sich nach den Anwesenden (`BAL.team`).

## v0.23.0: Gletschergipfel, Vier Winde, Wipfelbrücken, Gelee-Fabrik

Planer mit Kiko ohne Wissen. Die Kristallhöhle ist vom selben Tag und dient als Maß für „Experte“:

| Karte | Stufe | Weg | Tempo | Schwer | Mittel | Leicht | Affen haben Platz |
|---|---|---:|---:|---:|---:|---:|---:|
| Gletschergipfel | Schwer | 2.824, davon 731 Eis | 1,3 | 10/24 | 10/12 | – | etwa 53 |
| Vier Winde | Experte | 628, 328, 592, 316 | 0,48 | 2/24 | 3/12 | 8/12 | etwa 77 |
| Wipfelbrücken | Experte | 1.076 und 1.064 | 0,66 (gemessen bei 0,72) | 1/24 | 2/12 | 4/12 | etwa 42 |
| Gelee-Fabrik | Experte | 2 × 1.245 | 0,8 | 4/24 | 4/12 | – | etwa 54 |
| Kristallhöhle | Experte | 2 × 1.021 | 1 | 4/24 | 2/12 | – | – |

- **Eis** (`BAL.eis`): 1,9-mal so schnell. **Eilgang** (`BAL.eil`): 1,8-mal so schnell, 4 von 12 Sekunden.
- Der Bot verliert auf den Expertenkarten oft schon in Runde 6 bis 9, weil er zwei oder vier Wege gleichzeitig decken muss. Auf den Vier Winden lohnt es sich, rund um den Strudel zu bauen, dort laufen alle Wege zusammen.

## v0.22.0: Weichenbahnhof, Piratenbucht, Maulwurfshügel

Planer mit Kiko ohne Wissen, dazu die alten Karten derselben Stufen vom selben Tag:

| Karte | Stufe | Weg | Schwer | Mittel | Affen haben Platz |
|---|---|---:|---:|---:|---:|
| Weichenbahnhof | Fortgeschritten | 1.160 | 7/24 | 9/12 | etwa 64 |
| Piratenbucht | Fortgeschritten | 1.178 | 7/24 | 8/12 | etwa 57, dazu 25 Boote |
| Flussschleife | Fortgeschritten | – | 5/24 | – | – |
| Alter Tempel | Fortgeschritten | – | 7/24 | – | – |
| Maulwurfshügel | Schwer | 2.408, davon 995 unter der Erde | 6/24 | 9/12 | etwa 75 |
| Nebelsumpf | Schwer | – | 8/24 | – | – |

- **Weichenbahnhof:** Mit normalem Tempo gewann der Bot nur 3 von 24. Auf den Schienen rollen die Gelees deshalb langsamer (`tempo: .82`): 5 von 24 bei 0,9 und 7 von 24 bei 0,82.
- **Maulwurfshügel:** Unter der Erde laufen Gelees 1,8-mal so schnell (`BAL.unten`), damit niemand lange auf sie wartet.

## v0.21.0: Schneckenhaus, Zuckerbäckerei, Brezelbahn

Planer mit Kiko ohne Wissen (`KARTE=schnecke PLAN=1 node tools/balance.mjs 24 0/2 schwer`), die beiden alten Karten zum Vergleich am selben Tag:

| Karte | Stufe | Weg | Schwer | Mittel | Affen haben Platz |
|---|---|---:|---:|---:|---:|
| Schneckenhaus | Anfänger | 3.287 | 17/24 | 12/12 | etwa 46 |
| Zuckerbäckerei | Anfänger | 3.129 | 14/24 | 12/12 | etwa 38 |
| Brezelbahn | Fortgeschritten | 2.857 | 17/24 | 12/12 | etwa 60 |
| Lichtung | Anfänger | 1.653 | 15/24 | – | etwa 70 |
| Pilzwald | Fortgeschritten | 1.758 | 4/24 | – | etwa 60 |

- Die Wege sind fast doppelt so lang. Damit sich die Runden nicht ziehen, laufen die Gelees dort 15 % schneller (`tempo: 1.15`). Auf Schwer kostet das höchstens ein paar Siege: Schneckenhaus 20 → 17, Zuckerbäckerei 16 → 14, Brezelbahn 17 → 17 von 24 (bei 24 Partien ist das kaum mehr als Zufall).
- **Ehrlich:** Die Brezelbahn ist für „Fortgeschritten“ eher leicht, weil fast jeder Platz den Weg zweimal erreicht. Der Pilzwald ist für den Bot dagegen sehr schwer.
- Der Abstand zum Weg ist auf diesen Karten 60 statt 66, weil die gezeichneten Wege schmaler sind.
- „Mittel“ ist ohne das höhere Tempo gemessen, „Schwer“ damit.

## v0.20.0: Meisterkurs

Planer mit Kiko auf Schwer (`KARTE=sumpf WISSEN=alle PLAN=1 node tools/balance.mjs 40 0/2 schwer`). „nichts“ und „Aufbaukurs“ auf Sumpf, Vulkan und Höhle mit 16 Partien, der Rest mit 20:

| Karte | nichts gelernt | Grund- und Aufbaukurs (84) | alle 162 Felder |
|---|---:|---:|---:|
| Lichtung | 12/20 | 17/20 | 20/20 |
| Vulkanhang | 2/16 | 12/16 | 20/20 |
| Nebelsumpf | 3/16 | 11/16 | 20/20 |
| Kristallhöhle | 0/16 | 10/16 | 18/20 |

- **Gedämpft:** Der Meisterkurs „Helden“ allein hob den Bot auf 28 von 28 Siegen, die anderen fünf Äste einzeln änderten wenig. Deshalb: Meilenstein gibt ein halbes statt ein ganzes Level, Altmeister spart 25 statt 50 %, Rampenlicht bringt 15 statt 25 %. Danach 36 von 40.
- **Ehrlich:** Wer wirklich alle 162 Felder hat, gewinnt Schwer als guter Planer fast immer. Dafür braucht man 162 Weisheiten und 27.900 Goldnüsse. „Ein Leben“ bleibt ohne Wissen, „Zähe Brocken“ in der Kristallhöhle verliert der Bot auch dann noch in 3 von 14 Partien (gemessen vor der Dämpfung).
- An den Einmal-Knöpfen liegt es nicht: Auf der Lichtung gewann der Bot auch ohne sie 40 von 40 (`TRUMPF=0`, gemessen vor der Dämpfung).
- Der Bot baut besser als die meisten Menschen. Mit echten Spielern nicht gemessen.

## v0.18.0: Akademie mit Aufbaukurs

Planer mit Kiko auf der Lichtung, Schwer, je 40 Partien (`WISSEN=grund PLAN=1 node tools/balance.mjs 40 0/2 schwer`, dazu `1/2`):

| Gelernt | Siege | Leben am Ende | drei Stufe-5-Affen ab Runde |
|---|---:|---:|---:|
| nichts | 26/40 | 60 | 64 |
| ganzer Grundkurs (42 Felder) | 28/40 | 116 | 61 |
| Grund- und Aufbaukurs (84 Felder) | 37/40 | 123 | 59 |

- Der Aufbaukurs hilft spürbar, nimmt Schwer aber nicht die Spannung: Die drei Niederlagen fallen alle in die letzten zehn Runden. Für alle 84 Felder braucht man 84 Weisheiten und 8.700 Goldnüsse, das dauert viele Partien.
- Gemessen auf der leichtesten Karte. Auf schweren Karten und mit echten Spielern nicht gemessen.

## v0.17.0: Sofort-Affen, Goldnüsse je Runde, Helden freikaufen

**Sofort-Affen:** Planer auf Schwer, Lichtung, mit Kiko: 5 von 8 Siegen ohne, 6 von 8 mit drei Goldkarten gleich zu Beginn (`SOFORT='boeller:402 trommel:240 nuss:402' PLAN=1 node tools/balance.mjs 8 0/2 schwer`). Sie machen den Anfang leichter, entscheiden aber nicht das Ende. Acht Partien sind wenig, der Unterschied kann auch Zufall sein.

| Woher | Karte |
|---|---|
| jedes Level | Bronze (Stufe 1–2) |
| jedes fünfte Level | Silber (Stufe 3) |
| Sieg Leicht | Bronze oder Silber, je zur Hälfte |
| Sieg Mittel | Silber |
| Sieg Schwer | Gold (Stufe 4), auf Karten der Stufe Schwer oder Experte zu 25 % Kristall (Stufe 5) |

Der erste Sieg je Karte und Schwierigkeit und jede neue Medaille geben immer eine Karte, danach jeder dritte Sieg.

**Goldnüsse:** 50 je Level (vorher 20), dazu je Runde 1 / 2 / 3. Eine ganze Partie bringt so 40, 120 oder 240 zusätzlich. Die sieben Helden kosten zusammen 6.000.

## v0.16.0: Vulkanhang, Nebelsumpf und Kristallhöhle

Siege des Planers mit Kiko, je 8 Partien. Der Planer kennt den Nebel nicht und räumt keine Nebelblumen weg.

| Karte | Stufe | Weg | Leicht | Mittel | Schwer |
|---|---|---:|---:|---:|---:|
| Wasserfall (zum Vergleich) | Schwer | 1.105 | – | 6/8 | 5/18 (v0.8.0) |
| Vulkanhang | Schwer | 1.267 | 8/8 | 4/8 | 2/8 |
| Nebelsumpf | Schwer | 1.295 | 8/8 | 6/8 | 2/8 |
| Kristallhöhle | Experte | 2 × 1.021 | 5/8 | 2/8 | 2/8 |

- Die Kristallhöhle ist die schwerste Karte bisher: zwei Eingänge und kurze Wege. Wer verliert, verliert dort oft früh (auf Schwer mehrfach schon in Runde 9 und 10).
- 42 % des Wegs im Nebelsumpf liegen im Nebel. Eine Nebelblume wegzuräumen kostet 850 Münzen auf Leicht.
- Acht Partien je Fall zeigen nur die Richtung. Was ein Mensch daraus macht, zeigen die Bots nicht.
- Zeichenlast: Vulkanhang 24.000, Kristallhöhle 32.000, Nebelsumpf 92.000 Dreiecke für die Landschaft. Der Pilzwald hat 61.000.

## v0.15.0: Bruno, Suri, Luna, Pip und Pop

Siege des Planers. Schwer auf der Lichtung.

| Held | Preis (Leicht) | Mittel, Lichtung | Mittel, Bananenstrand | Schwer, Lichtung |
|---|---:|---:|---:|---:|
| Kiko (zum Vergleich) | 540 | 12 von 12 | – | – |
| Echo (zum Vergleich) | 690 | 4 von 12 | 9 von 12 | – |
| Bruno Brocken | 900 | 10 von 16 | 11 von 12 | 12 von 28 |
| Suri | 620 | 11 von 12 | 12 von 12 | 14 von 16 |
| Luna | 740 | 6 von 12 | 11 von 12 | 7 von 16 |
| Pip und Pop | 680 | 7 von 12 | 9 von 12 | 10 von 16 |

- **Suri ist die stärkste der vier.** Nach der ersten Messung (14 von 16 auf Schwer) schlägt sie etwas langsamer zu. Auf Mittel gewinnt sie danach 11 von 12, auf Schwer wurde nicht noch einmal gemessen. Sie braucht dafür einen Platz dicht am Weg, den der Planer immer findet.
- **Pip und Pop** stehen beim Planer immer so, dass das Seil den Weg kreuzt. Wer das Seil neben den Weg legt, verschenkt fast alles. Deshalb fragt das Spiel nach dem Aufstellen sofort nach dem Platz von Pop.
- Bei 12 bis 16 Partien schwankt das Ergebnis um rund zwei Siege.
- **Heldenwahl:** Die zehn Köpfe stehen jetzt in zwei Spalten. Auf dem flachsten Bild (Safari, 331 Punkte hoch) passten dadurch zuerst drei Fähigkeitstexte nicht mehr, die Spalte dafür ist jetzt breiter.

| Prüfung | Ergebnis |
|---|---|
| Rechentests | 112 von 112 |
| Browser-Test | 3.794 Prüfungen auf fünf Bildschirmgrößen. Im Gesamtlauf 3.791 bestanden, die drei Fehler (Text in der Heldenwahl) sind behoben und nachgeprüft |

## v0.14.0: Die letzten sechs Affen

Planer auf der Lichtung. Der neue Affe wird an einer festen Stelle in den Bauplan geschoben, den Rest baut der Planer wie sonst. Zahlen hinter dem Namen = Hauptpfad.

| Affe | Preis (Leicht) | Mittel | Schwer, erster Aufbau | Schwer, zweiter Aufbau |
|---|---:|---:|---:|---:|
| ohne neuen Affen | – | 12 von 12 | 5 von 8 | – |
| Zwillenschütze | 340 | 24 von 24 | 6 von 8 (A und C) | 5 von 8 (B) |
| Honigsammler | 360 | 24 von 24 | 3 von 8 (A und B) | 5 von 8 (C) |
| Blitzschamane | 520 | 24 von 24 | 7 von 8 (A und B) | 4 von 8 (C) |
| Alchemist | 550 | 24 von 24 | 6 von 8 (A und B) | 5 von 8 (C) |
| Rankenflüsterer | 470 | 24 von 24 | 7 von 8 (A und B) | 6 von 8 (C) |
| Titan-Gorilla | 2.600 | 36 von 36 | 5 von 8 (A) | 5 von 8 (B), 5 von 8 (C) |

- **Zusammen auf Schwer: 69 von 104 Partien gewonnen (66 %), ohne neue Affen 5 von 8.** Bei acht Partien je Zeile schwankt das Ergebnis um rund ein bis zwei Siege, einzelne Zeilen sagen also wenig.
- **Honigsammler:** Er bremst vor allem und platzt wenig selbst. Zwei davon früh im Plan fehlen vermutlich als Schaden, das würde den schwächsten Wert erklären. Er lohnt sich neben Affen, die viel Schaden machen.
- **Kieselhagel** traf im ersten Entwurf immer nur das vorderste Gelee. Jetzt verteilt er sich über alle Gelees auf dem Weg, so wie es der Text sagt.
- **Unten in der Zeile:** Der Platz für die Fähigkeiten wird jetzt auch neu berechnet, wenn Münzen oder Leben mehr Stellen bekommen. Vorher konnte spät im Spiel ein Knopf halb verdeckt sein.
- **Last:** 11.000 bis 16.000 Dreiecke je Affe auf höchster Stufe (vier ältere zum Vergleich: 7.000 bis 14.000), ein bis zwei Zeichenaufrufe. Auf einem echten iPhone weiterhin nicht gemessen.

| Prüfung | Ergebnis |
|---|---|
| Rechentests | 106 von 106 |
| Browser-Test | 3.692 von 3.692 auf fünf Bildschirmgrößen |

## v0.13.0: Mambo, Echo und der Wissens-Ast „Helfer“

Siege des Planers von je 24 Partien. Auf Mittel, wenn nichts anderes dasteht:

| Held | Preis (Leicht) | Lichtung | Bananenstrand | Flussschleife | Lichtung, Schwer |
|---|---:|---:|---:|---:|---:|
| Kiko (zum Vergleich) | 540 | 24 | – | – | 15 (30 von 48) |
| Professor Zwirbel (zum Vergleich) | 850 | 12 | 20 | 13 | 14 |
| Mambo | 780 | 12 | 12 | 10 | 13 |
| Echo | 690 | 11 | 19 | 8 | 11 |

- **Erster Entwurf:** Mambo 0 und Echo 2 von 12. Dafür gab es drei Gründe: Der Planer zündete ihre Fähigkeiten nicht, er sorgte ohne Kiko nicht für genug Sicht auf getarnte Gelees, und Mambos Waren waren zu teuer. Danach bekamen beide etwas mehr Schaden, Echo einen stärkeren Kreis.
- **Der Laden lohnt sich nur gezielt.** Kauft der Planer ständig nach, gewinnt er etwas seltener als ganz ohne Einkäufe (6 statt 8 von 12 auf der Lichtung, 7 statt 10 am Strand). Die Waren sind deshalb schon rund ein Drittel billiger und halten acht statt fünf Runden.
- **Kiko bleibt der einfachste Held.** Er sieht Getarnte selbst und trifft Brocken hart. Mit Mambo braucht man Zaubertinte oder einen Affen mit Sicht, mit Echo bis Level 13 ebenfalls.
- **Nachkauf:** Wer einen noch wirkenden Gegenstand neu kaufte, verlor die restlichen Runden. Jetzt geht es erst in den letzten zwei Runden, und die neuen kommen obendrauf.
- **Wissen:** Der Baum hat jetzt 42 Felder und kostet zusammen 3.900 Goldnüsse und 42 Punkte (Level 43). Planer auf Schwer, Lichtung: 30 von 48 ohne Wissen, 32 von 48 mit allem.

| Prüfung | Ergebnis |
|---|---|
| Rechentests | 99 von 99 |
| Browser-Test | 3.140 von 3.140 auf fünf Bildschirmgrößen |

## v0.12.0: Drei neue Karten und sieben Sonderregeln

**Karten.** Planender Bot je 18 Partien, dazu ein Anfänger, der wahllos baut (Leicht, 36 Partien):

| Karte | Leicht | Mittel | Anfänger, Leicht |
|---|---:|---:|---:|
| Baumhausdorf (Anfänger) | 18 | 17 | 17 |
| Lichtung (Anfänger) | – | – | 15 |
| Alter Tempel (Fortgeschritten) | 18 | 17 | 13 |
| Flussschleife (Fortgeschritten) | 18 | 15 | 6 |
| Pilzwald (Fortgeschritten) | 15 | 7 | 5 |
| Wasserfall (Schwer) | 18 | 14 | 6 |

Der Pilzwald ist für den planenden Bot die schwerste Karte. Er stellt wenige, teure Affen auf, und auf zwei Wegen kommen die Gelees in kleineren Gruppen an. Der erste Entwurf war noch härter (10 und 3 Siege), deshalb sind beide Wege jetzt gut ein Viertel länger. Für den Anfänger liegt er gleichauf mit der Flussschleife.

**Sonderregeln** auf der Lichtung, je 60 Partien mit zufälliger Reihenfolge der Affen:

| Regel | Schwierigkeit | Siege |
|---|---|---:|
| Rückwärts | Mittel | 59 |
| Volle Kasse, 7.000 Münzen | Leicht | 56 |
| Nur eine Klasse, Dschungel | Leicht | 48 |
| Gemischte Runden | Mittel | 24 |
| Knappe Kasse, 30 % weniger | Mittel | 13 |
| Zähe Brocken | Schwer | 12 |
| Ein Leben | Schwer | 1 |

- **Volle Kasse:** Mit 5.500 Münzen waren es 30 von 60 Siegen, mit 4.500 noch 21. Der Anfänger gewinnt mit 7.000 Münzen 40 von 96 Partien.
- **Nur eine Klasse** geht mit jeder: Magie 40 von 40, Technik 31 von 40, Helfer 25 von 40.
- **Halbes Geld** war so nicht zu schaffen: auf Schwer in 140 Partien höchstens Runde 30, auf Mittel in 120 Partien höchstens Runde 39. Bei 40 % weniger gab es auf Mittel keinen Sieg, bei 30 % weniger 11 bis 13 von 60. Daraus wurde „Knappe Kasse“.
- **Ein Leben** ist schaffbar, aber der Bot spielt dafür zu sorglos: Er spart früh auf teure Stufen und lässt dabei einzelne Gelees durch.

**Fehler vor der Veröffentlichung gefunden:** „Nur eine Klasse“ stürzte beim ersten Affen aus Magie oder Helfer ab. Ein Test baut jetzt mit jeder Regel und prüft alle Klassen.

| Prüfung | Ergebnis |
|---|---|
| Rechentests | 94 von 94 |
| Browser-Test | 2.993 von 2.993 auf fünf Bildschirmgrößen |

**Nicht geprüft:** ein echtes iPhone. Die Siege stammen vom Bot, nicht von Menschen.

## v0.11.0: Die vier Helfer

**Obstbauer:** Er hat sich nach 10 bis 12 Runden bezahlt gemacht, egal auf welcher Stufe im Pfad „Mehr Ernte“ oder „Marktstand“ (gemessen über 12 Runden, alle Körbe eingesammelt).

| Pfad „Mehr Ernte“ | insgesamt gezahlt | Münzen je Runde | bezahlt nach |
|---|---:|---:|---:|
| ohne Ausbau | 900 | 80 | 11,3 Runden |
| Stufe 3 | 3.620 | 320 | 11,3 Runden |
| Stufe 5 | 24.220 | 2.240 | 10,8 Runden |

**Früh sparen ist ein Wagnis.** Planender Bot, Schwer, Lichtung, je 24 Partien:

| Plan | Siege | wann verloren | drei Fünfer ab |
|---|---:|---|---:|
| ohne Obstbauer | 15 | meist Runde 71 bis 79 | Runde 64 |
| 35 % der Ausgaben, „Mehr Ernte“ | 16 | meist Runde 26 bis 34 | Runde 56 |
| 35 %, „Sparkasse“ | 13 | meist Runde 24 bis 38 | Runde 57 |
| 35 %, „Marktstand“ | 14 | Runde 26 bis 38 | Runde 56 |
| 50 % der Ausgaben | 8 | Runde 23 bis 36 | Runde 55 |

**Die anderen drei** im selben Plan: Dorfältester 15 bis 16, Fallensteller 12 bis 17, Bastler 10 bis 12 von 24. Bei 24 Partien sind Unterschiede von vier Siegen noch Zufall. Alleinstehend platzen Fallensteller und Bastler je Münze etwa so viel wie die bisherigen Affen.

- Zehn neue feste Strategien auf Leicht: alle gewinnen in allen fünf Varianten.
- Anfänger, der wahllos baut, Leicht: 34 von 72 mit den Helfern, 32 von 72 ohne sie. Mittel 3 von 96.
- **Fehler behoben (seit v0.8.0):** Ein Angler auf Pfad A, Stufe 3 zog Dosengelees immer wieder zurück, ohne ihnen zu schaden. Die Runde endete nie. Jetzt rutscht der Haken an ihnen ab, und kein Gelee lässt sich weiter als anderthalb Weglängen zurückbringen. Ein neuer Test prüft das für jeden Affen und jeden Pfad.

| Prüfung | Ergebnis |
|---|---|
| Rechentests | 82 von 82 |
| Browser-Test | 2.867 von 2.867 auf fünf Bildschirmgrößen |

**Nicht geprüft:** ein echtes iPhone, auch nicht, wie gut sich die Körbe während einer vollen Runde mit dem Finger treffen lassen.

## v0.10.0: Spieler-Level, Goldnüsse und Wissen

**Level:** Für Level L braucht es insgesamt `1500 × (L − 1) + 450 × (L − 1) × (L − 2)` Erfahrung. Jede geschaffte Runde gibt so viel wie bei den Affen (`epRunde`). Allein durch einen Sieg auf Leicht wird aus Level 1 ungefähr Level 6.

**Goldnüsse:** Der ganze Baum kostet 3.250 und 35 Punkte, also Level 36. Alle zwölf ersten Siege bringen zusammen 3.300, die Level bis 36 noch 700.

**Wie viel leichter wird es?** Planender Bot, Schwer, Lichtung:

| Wissen | Siege |
|---|---|
| nichts gelernt (Messung v0.9.0) | 28 von 48 |
| alles gelernt | 32 von 48 |

Der volle Baum hilft also etwas, macht Schwer aber nicht zum Selbstläufer. Der Unterschied ist so klein, dass er bei 48 Partien auch Zufall sein kann. Flussschleife auf Schwer mit allem Wissen: 7 von 12.

| Prüfung | Ergebnis |
|---|---|
| Rechentests | 69 von 69, jedes der 35 Felder ändert messbar etwas, ohne Wissen bleibt alles gleich |
| Browser-Test | 2.628 von 2.628 auf fünf Bildschirmgrößen |

**Nicht geprüft:** ein echtes iPhone und wie lange ein Mensch bis zum vollen Baum braucht.

## v0.9.0: Drei neue Helden

Siege des Planers von je 12 Partien auf Mittel. Kikos Werte am Strand, am Fluss und am Wasserfall stammen aus v0.8.0.

| Held | Preis (Leicht) | Lichtung | Bananenstrand | Flussschleife | Wasserfall | Stärke |
|---|---:|---:|---:|---:|---:|---|
| Kiko | 540 | 12 | 12 | 10 | 8 | Allrounder, macht andere schneller |
| Pepita | 650 | 12 | 12 | 12 | nicht gemessen | Schaden, Brand |
| Käpt’n Koralle | 720 | 7 | 11 | 2 | 4 | Affen auf dem Wasser |
| Professor Zwirbel | 850 | 6 | 12 | 7 | nicht gemessen | Münzen, Technik-Affen |
| ohne Held | – | 3 | 0 | 0 bis 2 | nicht gemessen | |

- Auf Schwer: Lichtung Kiko 7, Pepita 11, Zwirbel mit gemischtem Aufbau 8. Strand Kiko, Pepita und Zwirbel je 12, Koralle 6.
- Zwirbel mit gemischtem Aufbau (`NEU=2`) auf Mittel: Lichtung 7, Strand 8.
- Pepita ist die stärkste für den Bot. Koralle und Zwirbel brauchen den passenden Aufbau, den der Bot nicht gezielt sucht. 12 Partien je Zeile sind wenig, zwei bis drei Siege Unterschied sagen nichts aus.
- Dreiecke je Figur in voller Güte: 15.000 bis 31.000, die schwersten sind die Aussehen auf Level 20. Es gibt nur einen Helden pro Partie.

## v0.8.0: Drei Karten mit Wasser, Kapitän und Angler

| Karte | Stufe | Weg | Planer Mittel | Planer Schwer | Anfänger Leicht |
|---|---|---:|---:|---:|---:|
| Lichtung | Anfänger | 1.653 | 36/36 | 28/48 (58 %) | 64/96 (67 %) |
| Bananenstrand | Anfänger | 2.031 | 12/12 | 12/18 | 32/48 (67 %) |
| Flussschleife | Fortgeschritten | 1.323 | 10/12 | 3/18 | 5/48 |
| Wasserfall | Schwer | 1.106 | 8/12 | 5/18 | 8/48 |

Die Zeile Lichtung stammt aus v0.7.0, dort hat sich nichts geändert.

| Affe | Preis (Leicht) | Reichweite | Stärke | Schwäche |
|---|---:|---|---|---|
| Kapitän | 540 | 205 | viele Nüsse nach beiden Seiten, Münzen im dritten Pfad | nur auf Wasser |
| Angler | 430 | 155 | zieht zurück, hält fest | wenig Schaden für sich allein |

- Baut der Planer bevorzugt Kapitän und Angler, gewinnt er auf Mittel überall 12/12, auf Schwer am Strand 18/18, am Fluss 4/18 und am Wasserfall 6/18. Der Kapitän ist am Bananenstrand also sehr stark.
- Flussschleife und Wasserfall sind auf Schwer fast nur mit gutem Aufbau zu schaffen, das ist so gewollt.
- Was ein Mensch daraus macht, zeigen die Bots nicht.

## v0.7.0: Vier Technik-Affen

| Affe | Preis (Leicht) | Reichweite | Stärke | Schwäche |
|---|---:|---|---|---|
| Blasrohrschütze | 480 | ganze Karte | einzelne Ziele, Brocken | langsame Schussfolge |
| Mörseraffe | 620 | ganze Karte | Gruppen am Zielpunkt | trifft nur dort |
| Doppeldecker | 760 | eigene Flugbahn | Fläche, Bomben | teurer Einstieg |
| Wasserwerfer | 850 | 430, ab A4 ganze Karte | Dauerstrahl durch alle | nur in eine Richtung |

| Bot | nur bekannte Affen | bekannt und neu im Wechsel | fast nur neue |
|---|---:|---:|---:|
| Planer, Schwer | 28/48 (58 %) | 14/24 (58 %) | 9/24 (38 %) |
| Planer, Mittel | 36/36 | 12/12 | 10/12 |

- 32 feste Strategien auf Leicht, davon 12 mit den neuen Affen, je 6 Varianten: 192/192.
- Sechs Partien hintereinander ohne Freischaltung (je 12 Bots): Planer 12, 12, 11, 12, 6, 6. Anfänger 9, 10, 0, 0, 0, 0. Praktisch wie in v0.6.0.
- Anfänger, der wahllos aus allen zehn Affen baut: Leicht 64/96 (67 %, vorher 69 %), Mittel 1/96, Schwer 1/96.
- Wer nur auf Technik setzt, hat es zwischen Runde 22 und 26 schwer (Frostgelee, Getarnte, Prisma). Ein günstiger Affe am Eingang gleicht das aus.
- Rechenzeit mit acht voll ausgebauten Technik-Affen und 272 Gelees: 0,3 ms je Schritt, 29 Zeichenaufrufe, 200.000 Dreiecke, am Rechner gemessen. Auf dem iPhone ist die Leistung weiter ungemessen.
- Wasserstrahlen steuert der Bot auf den vordersten Gegner. Wie gut das mit dem Finger klappt, kann er nicht zeigen.

## v0.6.0: Tempo der Gelees wie bei Bloons TD 6

Kirsche läuft 50 Einheiten je Sekunde (vorher 64), alle anderen im selben Verhältnis dazu wie bei Bloons TD 6 (`js/data/gels.js`).

| Gelee | × Kirsche | | Gelee | × Kirsche |
|---|---:|---|---|---:|
| Kirsche | 1 | | Dosengelee | 1 |
| Orange | 1,4 | | Kandis | 2,5 |
| Zitrone | 1,8 | | Wackelpudding | 1 |
| Limette | 3,2 | | Puddingberg | 0,25 |
| Blaubeere, Traube | 3,5 | | Götterspeisen-Koloss | 0,18 |
| Lakritz | 1,8 | | Schattenpudding | 2,64 |
| Frostgelee | 2 | | Gelee-Kaiser | 0,18 |
| Prisma | 3 | | | |

Traube hat dort kein Gegenstück und läuft wie Blaubeere. Die Werte der Farben und besonderen Gelees sind mit Quellen geprüft, die von Puddingberg, Koloss, Schattenpudding und Kaiser nicht.

**Ausgleich, damit es nicht schwerer wird:** größere Abstände bei Limette, Blaubeere und Traube (Runde 11–40 ×1,2, 41–80 ×1,1), 13 Runden mit weniger Gelees (13, 15, 21, 23, 24, 25, 31, 32, 37, 39, 49, 71, 78), Schattenpudding-Hülle 90 statt 120, Nachwachsen nach 3 statt 2,2 s, Tempo-Aufschlag Mittel ×1,04 (vorher 1,06) und Schwer ×1,08 (vorher 1,12).

| Bot | v0.5.0 | v0.6.0 |
|---|---:|---:|
| Planer, Schwer | 21/36 (58 %) | 28/48 (58 %) |
| Planer, Mittel | – | 36/36 |
| Anfänger, Mittel | 3/36 | 0/48 |
| Anfänger, Leicht | 19/36 (53 %) | 33/48 (69 %) |
| 20 feste Strategien, Leicht, je 12 Varianten | – | 240/240 |

Sechs Partien hintereinander ohne Freischaltung (je 12 Bots, Reihenfolge wie bei v0.5.0): Planer 12, 12, 11, 12, 6, 6. Anfänger 9, 5, 0, 0, 0, 0, bleibt er auf Leicht 9, 5, 6, 6, 7, 8. Mittel ist für planloses Bauen damit eine Spur härter geworden, Leicht etwas milder.

Alles nur mit Bots geprüft. 397 Gelees gleichzeitig: 0,7 bis 1,1 ms Rechenzeit je Schritt, 23 Zeichenaufrufe, 149.000 Dreiecke, am Rechner gemessen.

## v0.5.0: Erfahrung zum Freischalten

- **EP je Runde:** 20 + 20 × Runde bis Runde 20, danach +40, ab Runde 51 +90 je Runde. Leicht bringt zusammen 21.400 EP, Mittel 56.950, Schwer 126.250.
- **Verteilung:** nach dem Geld, das am Ende der Runde in den Affenarten auf der Karte steckt. Endformen zählen zu ihrer Art, der Held zählt nicht mit.
- **Preis je Stufe:** Münzpreis × 0,3 / 0,7 / 1,2 / 2 / 2,6. Das sind rund 40, 160, 750, 2.500 und 8.100 EP, ein Affe komplett kostet rund 35.000. Alle 90 Stufen entsprechen etwa zehn Partien Leicht oder zwei Partien Schwer.

Sechs Partien hintereinander, je 12 Bot-Spieler, Start ohne jede Freischaltung:

| Partie | 1 Leicht | 2 Leicht | 3 Mittel | 4 Mittel | 5 Schwer | 6 Schwer |
|---|---:|---:|---:|---:|---:|---:|
| Planer, Siege | 12 | 12 | 12 | 12 | 7 | 8 |
| Planer, Stufe 4 ab Runde | 29–32 | 25–26 | 25–27 | 25–27 | 27–31 | 27–31 |
| Anfänger (baut zufällig), Siege | 3 | 7 | 0 | 1 | 0 | 0 |

Bleibt der Anfänger auf Leicht, gewinnt er in sechs Partien 3, 7, 4, 6, 5 und 8 von 12.

## Schritt 3: Endform Himmelsweber

- **Verschmelzen:** 3000 Münzen (Mittel 3240, Schwer 3480), dazu drei Sternenmagier mit Stufe 5 auf A, B und C (zusammen 18.460 Münzen auf Leicht).
- **Grad** = 1 + Punkte aus Schichten (höchstens 35, voll bei 150.000), Münzen über den Mindestpreis hinaus (höchstens 45, voll bei 16.000) und Opfern (höchstens 20, je Affe 0,5 + halbe Zahl seiner Stufen). Schichten zählen auch nach dem Verschmelzen weiter. Ohne Opfer ist Grad 100 nicht erreichbar.
- **Sternenstaub:** Ernten füllt je nach Treffern 5 bis 28 % je Sekunde, ein Wurf beim Entfesseln kostet 2,4 % (ab Grad 81 1,5 %). „Von selbst“ entfesselt bei vollem Vorrat und erntet, wenn er leer ist.

**Wie stark?** Ein Affe (bzw. die drei Fünfer) steht allein auf der Karte. Die Zahl sagt, das Wievielfache der echten Gelee-Menge gerade noch gehalten wird.

| Schwer, Runde | 66 | 70 | 73 | 76 | 79 | 80 |
|---|---:|---:|---:|---:|---:|---:|
| drei Fünfer | 6,5 | 6,5 | 4,5 | 6,2 | 4,0 | 1,9 |
| Grad 1 | 6,0 | 7,9 | 4,7 | 5,3 | 5,3 | 5,3 |
| Grad 20 | 8,2 | 10,4 | 6,2 | 6,2 | 5,7 | 6,7 |
| Grad 41 | 14,3 | 18,8 | 10,8 | 12,7 | 13,7 | 11,7 |
| Grad 61 | 18,8 | 23,0 | 13,7 | 16,1 | 19,6 | 17,4 |
| Grad 81 | 24,9 | 32,8 | 18,1 | 21,2 | 25,9 | 24,9 |
| Grad 100 | 26,9 | 34,1 | 20,4 | 23,0 | 28,0 | 26,9 |

**Wann erreichbar?** Ein Bot, der nur darauf spart, verschmilzt auf Schwer in 12 von 12 Partien in Runde 64 (Grad 12 bis 23) und endet bei Grad 73. Auf Mittel stehen die drei Fünfer erst in Runde 58, das Geld zum Verschmelzen reicht dort bis Runde 60 nicht. Auf Leicht ist die Endform nicht erreichbar.

**Auffällig:** Drei gut platzierte Sternenmagier mit Stufe 5 halten Schwer auch ohne Endform. Dieser Bot verliert auf Schwer kein Leben. Der gemischt bauende Bot aus Schritt 2 gewinnt dort 7 von 12.

**Technik:** 325 Gelees samt Himmelsweber Grad 100 mit beiden Fähigkeiten: 0,5 ms Rechenzeit je Schritt, 27 Zeichenaufrufe, 161.000 Dreiecke. Nur am Rechner gemessen, nicht auf einem iPhone.

## Schritt 2: Schwierigkeiten

| | Runden | Leben | Preise | Tempo der Gelees |
|---|---:|---:|---:|---:|
| Leicht | 40 | 150 | ×1 | ×1 |
| Mittel | 60 | 100 | ×1,08 | ×1,06 |
| Schwer | 80 | 75 | ×1,16 | ×1,12 |

Alle drei spielen denselben Rundenplan (`js/data/rounds.js`), Leicht endet nur früher.

**Erstes Auftreten:** Lakritz 20 · Frostgelee 22 · Getarnt 24 · Prisma 26 · Dosengelee 28 · Nachwachsend 30 · Kandis 34 · Zuckerguss 38 · Wackelpudding 40 · Puddingberg 60 · Schattenpudding 71 · Götterspeisen-Koloss 75 · Gelee-Kaiser 80.
Damit hat auch Leicht seit v0.3.0 ab Runde 20 besondere Gelees. Vorher gab es dort nur die sechs Farben.

## Schritt 2: Ergebnis (nur Bot, kein Mensch)

Leicht, je Strategie 12 Varianten. „Leck“ = Runde des ersten Durchbruchs (41 = nie).

| Strategie | Siege | Leben im Mittel | Leck | St. 3 | St. 5 |
|---|---:|---:|---:|---:|---:|
| Nusswerfer A | 12/12 | 147 | 33 | 10 | 36 |
| Nusswerfer B | 12/12 | 150 | 40 | 10 | 34 |
| Nusswerfer C | 12/12 | 150 | 41 | 10 | 35 |
| Trommler A | 12/12 | 149 | 38 | 10 | 35 |
| Trommler B | 12/12 | 148 | 37 | 11 | 36 |
| Trommler C | 12/12 | 150 | 41 | 10 | 34 |
| Böllerwerfer A | 12/12 | 150 | 40 | 19 | 35 |
| Böllerwerfer B | 12/12 | 150 | 41 | 18 | 37 |
| Böllerwerfer C | 12/12 | 150 | 41 | 18 | 36 |
| Eisverkäufer A + Trommler C | 12/12 | 150 | 41 | 16 | 36 |
| Eisverkäufer B + Böllerwerfer A | 12/12 | 150 | 41 | 19 | 39 |
| Eisverkäufer C | 12/12 | 149 | 40 | 16 | 34 |
| Sternenmagier A | 12/12 | 150 | 41 | 17 | 38 |
| Sternenmagier B | 12/12 | 150 | 41 | 17 | 37 |
| Sternenmagier C | 12/12 | 150 | 41 | 17 | 38 |
| Schattenaffe A | 12/12 | 150 | 41 | 17 | 37 |
| Schattenaffe B | 12/12 | 150 | 40 | 17 | 37 |
| Schattenaffe C | 12/12 | 150 | 41 | 17 | 37 |
| Kiko früh | 12/12 | 150 | 41 | 17 | – |
| Viele kleine | 12/12 | 149 | 37 | 29 | – |

| | Leicht | Mittel | Schwer |
|---|---:|---:|---:|
| Planender Bot (baut eine Reihe aus, kauft Kiko, nutzt Fähigkeiten) | 12/12 je Strategie | 12/12 | 7/12 |
| Zufällig bauender Anfänger, 80 Partien je Stufe | 41 | 5 | 1 |
| Anfänger kommt im Mittel bis Runde | 40 | 37 | 36 |

- **Schwer ist wirklich schwer:** Die Niederlagen des planenden Bots fallen alle in Runde 71–76, wenn die Schattenpuddings kommen. Gegen sie helfen nur Affen mit scharfen Augen und Magie, Hitze oder Eis.
- **Drei Fünfer-Affen** stehen auf Schwer ab Runde 64–66. Das passt zur Endform in Schritt 3.
- **Auf Leicht** kommt bei guten Käufen fast nichts mehr durch. Ob das zu leicht ist, entscheidet der Spieltest.
- **Alte Affen unverändert:** Mit den alten Runden liefern sie genau die alten Ergebnisse (Test in `tools/test.mjs`).

## Schritt 2: Held Kiko

540 Münzen, Erfahrung je Runde `40 + 12 × Runde`, Level n braucht insgesamt `107 × (n−1)^1,833`. Neues Aussehen auf Level 5, 10, 15 und 20.

| Fähigkeit | ab Level | Wartezeit | Wirkung |
|---|---:|---:|---|
| Schnellfeuer | 3 | 32 s | 6 s lang viermal so schnell, ab Level 14 9 s |
| Riesenkirsche | 10 | 48 s | rollt den ganzen Weg entlang, Schaden 12, ab Level 17 24 |

Neue Fähigkeiten der Affen: Kometenschauer (Sternenmagier, 30 s), Sabotage (Schattenaffe, 34 s, alle Gelees 6 s lang halb so schnell).

## Schritt 2: Technische Prüfungen

| Prüfung | Ergebnis |
|---|---|
| Rechentests `tools/test.mjs` | 37 von 37 |
| Browser-Test `tools/e2e.cjs`, 5 Bildschirmgrößen | 1.234 von 1.234 |
| 1×, 2×, 3× mit gleichen Käufen | gleicher Endstand |
| 400 Gelees gleichzeitig | rund 2 ms Rechenzeit je Schritt, 25 Zeichenaufrufe, 152.000 Dreiecke |
| Ton im dichtesten Kampf samt neuer Töne | Spitze 0,80–0,86 von 1,0, kein Übersteuern |
| Neustart ohne Netz | funktioniert |

Dabei gefunden und behoben: Beim Ziehen einer Karte konnte die Leiste mitscrollen und danach den nächsten Tipp verschlucken.

**Nicht geprüft:** Bildrate, Akku und Gefühl auf einem echten iPhone.

---

# Schritt 1 (v0.2.0)

Alle Regler stehen in `js/config.js`, Affen in `js/data/towers.js`, Runden in `js/data/rounds.js`.
Ausgangswerte: `docs/MASTERPROMPT-1.md`. Geändert wurde nur, was hier steht.

## Abweichung vom Rechenmodell: echte Flugzeiten

Im Masterprompt trifft jeder Schuss sofort. Im Spiel fliegen Nüsse, Böller und Eiskugeln wirklich (`BAL.fly = true`), sonst platzt ein Gelee, bevor die Nuss ankommt.
Mit `fly: false` rechnet die Simulation wie die Vorlage. Vor den Änderungen unten traf sie damit beide Vergleichspartien (140 Leben/3.800 Rest und 144/2.341).

## Runden

Die Runden 1–35 stimmen Eintrag für Eintrag mit `Runden-01-40.json` überein.

| Runde | Schichten vorher | jetzt |
|---:|---:|---:|
| 36 | 951 | 837 |
| 37 | 907 | 834 |
| 38 | 1.599 | 1.088 |
| 39 | 1.638 | 1.112 |
| 40 | 2.268 | 1.596 |

Ziel: Leicht soll auch ohne perfekten Plan zu schaffen sein, Runde 40 bleibt die mit Abstand größte Welle.
Gemessene Wirkung bei sonst gleichen, schon verstärkten Affen (je 25 Varianten, Anfänger 200 Partien):

| | alte Runden 36–40 | neue Runden 36–40 |
|---|---:|---:|
| Zufällig bauender Anfänger | 8/200 Siege | 56/200 |
| Eisverkäufer C | 15/25, 31 Leben | 20/25, 58 Leben |
| Eisverkäufer B + Böllerwerfer A | 20/25, 98 Leben | 21/25, 109 Leben |
| alle anderen Strategien | 25/25 | 25/25 |

Für geplantes Spiel hätten die stärkeren Affen allein gereicht. Wird Leicht im Spieltest zu leicht, sind diese fünf Runden der erste Regler.

Summen: 3.114 Gegner (vorher 3.485), 13.226 Schichten (15.122), 10.950 Geld im ganzen Spiel (11.583).

## Affen

| Ausbau | vorher | jetzt | Gewolltes Gefühl |
|---|---|---|---|
| Nusswerfer B4 | Schaden 1, Abstand 0,42 s | 2, 0,46 s | Serie soll auch gegen Trauben zählen |
| Nusswerfer B5 | Schaden 2, alle 0,96 s, Abstand 0,08 s | 3, alle 0,76 s, 0,06 s, trifft 1–2 Nachbarn mit | Dauerfeuer statt Kitzeln |
| Nusswerfer C3 | Schaden 2, Volltreffer +2 | 3, +3 | Scharfschütze lohnt sich ab Stufe 3 |
| Nusswerfer C4 | Schaden 2 in der Nähe | 3 | wie C3 |
| Nusswerfer C5 | 6 Sprünge, Schaden 4 | 8, 5, Tempo ×0,7 statt ×0,8 | Kette soll sichtbar durch die Reihe laufen |
| Trommler B4 | Schaden 1 | 2 | Pfad B war reine Verzögerung |
| Trommler B5 | 20 Ziele | 24 | trifft die ganze Traube |
| Eisverkäufer C3/C4 | Schaden 2, Strahlbreite 12 (+8) | 3, 18 (+6) | Strahl trifft auch in der Kurve |

## Fähigkeiten (seit v0.2.0)

Jeder Affe bekommt seine Fähigkeit mit Stufe 4 im mittleren Pfad, Stufe 5 verstärkt sie. Nach dem Kauf läuft zuerst ein Drittel der Wartezeit. Sie zählt nur in der Runde herunter. Werte: `ABIL` in `js/data/towers.js`.

| Fähigkeit | Affe | Wartezeit | Stufe 4 | Stufe 5 |
|---|---|---:|---|---|
| Nussregen | Nusswerfer | 26 s | 30 Nüsse, Schaden 2, trifft 1 Nachbarn mit | 54, Schaden 3 |
| Klangsturm | Trommler | 24 s | 2 Wellen, Schaden 2, 24 Ziele, Stoß 30 | 4, 3, 32, 40 |
| Raketensalve | Böllerwerfer | 28 s | 6 Raketen auf die stärksten Gelees, Schaden 2, 7 Ziele | 12, 3, 9 |
| Inselwinter | Eisverkäufer | 30 s | 2 s Schnee auf der ganzen Karte, Tempo −35 % | 4 s, −45 % |

Vor v0.2.0 hatten nur Trommler und Eisverkäufer eine Fähigkeit, ab Stufe 5 und sofort bereit. Wirkung auf die mittleren Pfade (Leben im Mittel, erster Durchbruch):

| Strategie | vorher | jetzt |
|---|---|---|
| Nusswerfer B | 135, Runde 31 | 148, Runde 37 |
| Trommler B | 130, Runde 33 | 145, Runde 37 |
| Böllerwerfer B | 77, Runde 34 | 126, Runde 35 |
| Eisverkäufer B + Böllerwerfer A | 21/25, 109 | 22/25, 126 |

Alle anderen Strategien und der Anfänger sind unverändert, weil sie keine Stufe 4 im mittleren Pfad kaufen.

## Ergebnis

Je Strategie 25 Varianten mit verschobenen Standorten und späteren Käufen (`node tools/balance.mjs 25`).
„Leck“ ist die Runde des ersten Durchbruchs (41 = nie), „St. 3/5“ die Runde der ersten Stufe 3 oder 5.

| Strategie | Siege | Leben im Mittel | Leck | St. 3 | St. 5 |
|---|---:|---:|---:|---:|---:|
| Nusswerfer A | 25/25 | 137 | 32 | 10 | 34 |
| Nusswerfer B | 25/25 | 148 | 37 | 10 | 33 |
| Nusswerfer C | 25/25 | 71 | 30 | 10 | 33 |
| Trommler A | 25/25 | 150 | 41 | 10 | 34 |
| Trommler B | 25/25 | 145 | 37 | 11 | 35 |
| Trommler C | 25/25 | 150 | 41 | 10 | 33 |
| Böllerwerfer A | 25/25 | 150 | 41 | 16 | 34 |
| Böllerwerfer B | 25/25 | 126 | 35 | 16 | 36 |
| Böllerwerfer C | 25/25 | 150 | 41 | 16 | 35 |
| Eisverkäufer A + Trommler C | 25/25 | 150 | 41 | 13 | 34 |
| Eisverkäufer B + Böllerwerfer A | 22/25 | 126 | 38 | 16 | 33 |
| Eisverkäufer C | 20/25 | 58 | 31 | 13 | 33 |
| Viele kleine Affen, keine Stufe 5 | 25/25 | 150 | 41 | 27 | – |
| Zufällig bauender Anfänger | 56/200 | – | – | – | – |

- Ohne Affen und mit nur einem Nusswerfer ohne Ausbau verliert man.
- Der „Anfänger“ baut an zufälligen Stellen und kauft wahllos. Er kommt im Mittel bis Runde 39–40.
- Auffällig: Mit guten Käufen kommt der erste Durchbruch im Mittel nicht vor Runde 30. Der gewünschte Druck in Runde 15–20 kommt nur bei schwachen Käufen auf. Das ist eine Frage für den ersten echten Spieltest.
- Runde 1–3, Stufe 3 (Runde 9–11 mit Nuss oder Trommel) und Stufe 5 (31–36) liegen im gewünschten Fenster. Böllerwerfer erreichen Stufe 3 später, weil sie in den Testpartien erst in Runde 14 gebaut werden.

## Technische Prüfungen

| Prüfung | Ergebnis |
|---|---|
| Rechentests `tools/test.mjs` | 26 von 26 |
| Browser-Test `tools/e2e.cjs`, 5 Bildschirmgrößen | 1.114 von 1.114 |
| 1×, 2×, 3× mit gleichen Käufen | gleicher Endstand |
| 400 Gelees gleichzeitig | rund 1–2 ms Rechenzeit je Schritt, 25 Zeichenaufrufe, 152.000 Dreiecke |
| Zehn Neustarts | Grafikspeicher wächst nicht |
| Ton im dichtesten Kampf | Spitze 0,81–0,90 von 1,0, kein Übersteuern |
| Neustart ohne Netz | funktioniert |

**Nicht geprüft:** Bildrate und Akku auf einem echten iPhone. Die Messungen stammen aus einem Browser ohne Grafikkarte. Im Spiel unter Pause → Bildrate lässt sich die Anzeige einschalten.

## v0.28.1: enger bauen
Abstand zwischen zwei Affen 50 (vorher 68), zur Wegmitte 46 (vorher 66, auf engen Karten 42 statt 60). Planer-Bot ohne Wissen, Siege alt → neu:

| Karte | Stufe | alt | neu |
|---|---|---|---|
| Lichtung | Schwer | 11 von 16 | 10 von 16 |
| Kristallhöhle | Mittel | 2 von 12 | 3 von 12 |
| Vier Winde | Mittel | 3 von 12 | 7 von 12 |
| Gelee-Fabrik | Schwer | 2 von 12 | 2 von 12 |
| Gletschergipfel | Schwer | 5 von 12 | 5 von 12 |

Preise und Schaden bleiben deshalb gleich. „Vier Winde“ wird etwas leichter, dort war um den Strudel bisher kaum Platz.

## v0.29.0: sieben weitere Endformen
**Allein gegen Schwer:** Jede Endform hält die Runden 56 bis 80 ohne andere Affen, schon mit Grad 1. Das gilt auch für den Himmelsweber.

**Dauerdruck** (immer stärkere Wellen, bis die Karte überläuft, höchstens 145 s, geschaffte Schichten in Tausend, F = mit Fähigkeiten):

| Endform | Grad 1 | Grad 1 + F | Grad 81 | Grad 81 + F |
|---|---|---|---|---|
| Himmelsweber | 78 | 98 | 298 | 323 |
| Ur-Nusskönig | 108 | 164 | 340 | 424 |
| Sprungmeister Kristall | 80 | 185 | 462 | 951 |
| Mitternachtsschatten | 63 | 79 | 867 | 958 |
| Gezeitenadmiral | 114 | 147 | 356 | 395 |
| Werkstattkoloss | 86 | 170 | 303 | 527 |
| Himmelsfalke | 81 | 107 | 551 | 1067 |
| Hüter des ersten Eises | 26 | 72 | 255 | 1015 |

Gesamtpreis der drei Affen samt Verschmelzen (Mittel): Ur-Nusskönig 18.770, Hüter des ersten Eises 19.590, Sprungmeister Kristall 20.280, Mitternachtsschatten 20.640, Himmelsweber 21.460, Werkstattkoloss 25.800, Himmelsfalke 26.080, Gezeitenadmiral 32.600.

**Auffällig:** Mit hohem Grad und Fähigkeiten liegt der Himmelsweber unter Dauerdruck jetzt am Ende. In echten Partien hält er Schwer weiter allein, er wurde deshalb nicht verändert.

**Behoben:** Wer die drei Affen mit Rabatt gekauft hatte, startete beim Grad rechnerisch im Minus. Der erste gekaufte Grad kostete Münzen und brachte nichts. Jetzt zählt jeder, auch in alten Spielständen (`fehlbetrag` in `world.js`).

**Technik:** 325 Gelees und Grad 100 mit beiden Fähigkeiten: 0,3 bis 1,3 ms Rechenzeit je Schritt, nur am Rechner gemessen.
