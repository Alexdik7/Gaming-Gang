# Ausbau-Plan: Menü, Akademie, Sofort-Affen, Goldnüsse, Karten

Wunsch des Nutzers vom 26.12. Was fertig ist, steht in Abschnitt 7.

## 1. Was es schon gibt und was neu ist

| Wunsch | Heute im Spiel | Neu |
|---|---|---|
| Akademie mit Affenweisheiten | Wissensbaum mit 42 Feldern, 1 Punkt je Level | Eigener Bereich „Akademie“ mit 162 Feldern in drei Kursen je Ast, Punkte heißen „Weisheiten“ |
| Dauerwährung wie Affen-Dollar | Goldnüsse für Siege und Level | Goldnüsse auch für jede geschaffte Runde, mehr zum Ausgeben |
| Helden freikaufen | alle 10 sind offen | ein Teil kostet Goldnüsse |
| Sofort-Affen | gibt es nicht | komplett neu |
| Startmenü mit Reitern und Übergängen | vier Knöpfe, Fenster klappen auf | ganze Seiten mit Reitern, Blätter-Vorhang als Übergang |
| Ausgefallene Karten | 10 Karten, 2 weitere geplant | 8 neue mit besonderen Wegen |

Es bleibt bei **einer** Dauerwährung, den Goldnüssen. Zwei nebeneinander wären verwirrend.

## 2. Goldnüsse

| Quelle | Leicht | Mittel | Schwer |
|---|---:|---:|---:|
| jede geschaffte Runde | 1 | 2 | 3 |
| erster Sieg auf einer Anfänger-Karte (wie heute) | 100 | 200 | 300 |
| Level-Aufstieg | 50 (heute 20) | 50 | 50 |

Der Runden-Lohn bleibt auch, wenn die Partie später verloren geht. Schwerere Karten zahlen wie heute mehr.

## 3. Helden freikaufen

- Von Anfang an offen: Kiko, Pepita, Professor Zwirbel.
- 500 Goldnüsse: Käpt’n Koralle, Suri, Bruno Brocken · 1.000: Mambo, Echo, Luna · 1.500: Pip und Pop.
- Helden aus gespeicherten Partien bleiben offen, niemand verliert eine laufende Partie.

## 4. Akademie

- Die sechs Äste bleiben, alles Gelernte bleibt. Je Ast kommen 20 neue Felder dazu (Wunsch des Nutzers), alle stehen in `docs/WISSEN-PLAN.md`.
- Grundkurs: Die ersten beiden Felder je Kette kosten nur noch eine Weisheit, das dritte und die Krone zusätzlich Goldnüsse wie heute. Aufbau- und Meisterkurs kosten immer beides.
- Weisheiten gibt es je Level und neu je Medaille.
- Die Funktionen denkt Claude aus, ChatGPT zeichnet nur.
- **Affen bleiben stehen (Nutzer, 26.12.):** Ein gestellter Affe lässt sich nie umstellen, auch nicht über ein Feld der Akademie. „Umzugswagen“ und „Neuer Platz“ sind deshalb durch „Eingespielt“ und „Ansporn“ ersetzt. Einzige Ausnahme mit Zustimmung: „Pop umstellen“ bei Pip und Pop.

## 5. Sofort-Affen

Ein Sofort-Affe ist eine Karte mit fertig ausgebautem Affen, zum Beispiel 4-0-2. Er lässt sich kostenlos aufstellen und ist danach verbraucht. Die Sammlung liegt im Menü, in der Partie öffnet ein eigener Knopf in der Leiste.

| Woher | Stufen | Seltenheit |
|---|---|---|
| jedes Level | bis 2 (z. B. 2-0-1) | Bronze |
| jedes fünfte Level | 3 (z. B. 3-2-0) | Silber |
| Sieg auf Leicht | 2 bis 3 | Bronze oder Silber |
| Sieg auf Mittel | 3 | Silber |
| Sieg auf Schwer | 4 (z. B. 4-0-2) | Gold |
| Sieg auf Schwer, Karte Schwer oder Experte | 4, selten 5 | Gold oder Kristall |

- Beim ersten Sieg immer ein Sofort-Affe, danach jedes Mal eine Chance von 1 zu 3.
- Je Partie höchstens drei. In der Sonderregel „Ein Leben“ sind sie aus, damit die Medaille etwas wert bleibt.
- Stufe 5 gibt es weiterhin je Pfad nur einmal auf der Karte.

## 6. Karten mit besonderen Wegen

| Karte | Stufe | Besonderer Weg |
|---|---|---|
| ✅ Schneckenhaus | Anfänger | Spirale von außen in die Mitte |
| ✅ Zuckerbäckerei | Anfänger | große Runde außen herum, dann teilt sich der Weg an der Torte |
| ✅ Brezelbahn | Fortgeschritten | Brezelform, der Weg läuft auf Brücken über sich selbst |
| ✅ Weichenbahnhof | Fortgeschritten | eine Weiche stellt nach jeder Runde um, der Weg wechselt |
| ✅ Piratenbucht | Fortgeschritten | über Strand, Schiffsdeck und Planke |
| ✅ Maulwurfshügel | Schwer | drei Tunnel, unter der Erde sind Gelees nicht zu treffen, ein Erdhaufen zeigt, wo sie laufen |
| ✅ Gletschergipfel | Schwer | auf Eisstücken rutschen Gelees schneller |
| ✅ Vier Winde | Experte | vier Eingänge, alle Wege enden im Strudel in der Mitte |
| ✅ Wipfelbrücken | Experte | zwei Hängebrücken kreuzen sich, gebaut wird nur auf Plattformen |
| ✅ Gelee-Fabrik | Experte | zwei Rohre, Förderband: alle 12 Sekunden 4 Sekunden Eilgang |

Zusammen sind es 20.

## 7. Reihenfolge

1. ✅ v0.17.0: Goldnüsse je Runde, Helden freikaufen, Sofort-Affen
2. ✅ v0.18.0: Akademie mit Aufbaukurs (42 Felder), Bildschirm nach Bild 47 und 48, Lernen und Kurswechsel animiert (Nr. 3 und 4 in `ANIMATIONEN.md`)
3. ✅ v0.19.0: Startmenü, Album, Heldenhalle, Belohnung und Übergänge nach Bild 45 bis 54 (Nr. 1, 2, 5 bis 8 in `ANIMATIONEN.md`). Der Reiter „Laden“ kam mit v0.28.0 dazu
4. ✅ v0.25.0: Ausbaufenster, Affenleiste und untere Zeile nach Bild 73 bis 80
5. ✅ v0.20.0: Meisterkurs (78 Felder) mit fünf Knöpfen, die es je Partie einmal gibt, Heldenwechsel und Kartenwahl in der Truhe. Die Symbole der Akademie (Bild 65 bis 72) kommen, sobald die Zeichnungen da sind
6. Neue Karten in drei Etappen nach Bild 55 bis 64: ✅ v0.21.0 Schneckenhaus, Zuckerbäckerei, Brezelbahn und Kartenauswahl mit Reitern · ✅ v0.22.0 Weichenbahnhof, Piratenbucht, Maulwurfshügel · ✅ v0.23.0 Gletschergipfel, Vier Winde, Wipfelbrücken, Gelee-Fabrik
   Dazu ✅ v0.26.0: die zehn älteren Karten nach Bild 81 bis 90, Hindernisse nach Bild 91. ✅ v0.27.0: alle übrigen Fenster und die Fähigkeits-Symbole nach Bild 92 bis 104. ✅ v0.28.0: Aussehen-Laden mit 32 Kostümen nach Bild 105 bis 115
7. Alle noch fehlenden Zeichnungen (65 bis 117) stehen in `BILDER-AUFTRAG-5.txt`, der ersetzt Auftrag 3 und 4: Kampfanzeige 73–80, die zehn älteren Karten neu gemalt 81–91, Akademie-Symbole 65–72, übrige Fenster und Fähigkeits-Symbole 92–104, Laden und 32 Kostüme 105–115, Zusammen spielen 116–117. Weg und Plätze der älteren Karten bleiben gleich (`tools/bauplan.mjs` zeichnet die Vorlagen), weil alte Spielstände darauf aufbauen.
   ✅ v0.28.1: enger bauen, auf Wunsch des Nutzers. Platzbedarf je Affe in `BAL.raum`, Gelees laufen vor den Figuren
8. ✅ v0.29.0 Schritt 8: die sieben weiteren Endformen nach Bild 38 bis 44, Fähigkeits-Symbole aus Bild 104
9. ✅ v0.30.0 Schritt 9: Zusammen spielen nach Bild 116 und 117, bis zu vier Spieler. Damit sind alle Zeichnungen 1 bis 117 eingebaut und alle neun Schritte fertig
10. ✅ v0.31.0: Vorspann mit Ladebalken und „Tippen zum Starten“ (Nutzer-Wunsch vom 26.12.), Bild 04
11. ✅ v0.32.0: Freies Spiel nach dem Sieg bis zur Niederlage, mit Rekord je Karte und Schwierigkeit; Heldenhalle mit Kacheln statt Gedränge; Braumeister heißt jetzt Alchemist und sieht auch so aus (Nutzer-Wünsche vom 27.12.)
12. Neue Figuren (Nutzer-Wunsch vom 27.12.: mehr Rollen wie bei Bloons TD 6, aber eigene Figuren): sechs Helden (Flocke, Oma Moos, Frieda Funke, Glimmer, Rollo Walze, Mimi Schlummer) und vier Affen (Taucher, Tierpfleger, Drachenflieger, Lassowerfer), dazu der Alchemist mit Kittel und Destille. Alles ausgedacht in `docs/BILDER-AUFTRAG-6.txt` (Bild 118 bis 130). Zeichnungen sind seit dem 27.12. da (`docs/vorlagen/118-…` bis `130-…`). Je Etappe zwei bis drei Figuren, Helden zuerst:
    - ✅ v0.33.0: Flocke, Oma Moos, Frieda Funke
    - ✅ v0.34.0: Glimmer, Rollo Walze, Mimi Schlummer (alle 16 Helden da)
    - ✅ v0.35.0: Alchemist nach Bild 124, Taucher, Lassowerfer (24 Affen)
    - ✅ v0.36.0: Drachenflieger und Tierpfleger (26 Affen, 78 Pfade, 390 Ausbauten). Damit sind alle Figuren aus Auftrag 6 im Spiel
    - Entschieden vom Nutzer (27.12.): Die neuen Figuren brauchen keine Kostüme, „nicht jeder Affe braucht ein Kostüm“. Kein Auftrag dafür
13. ✅ v0.37.0 (Nutzer-Wunsch vom 27.12.): Informationsleiste oben beim Antippen eines Affen, kurze Bewegung beim Freischalten einer Stufe mit EP, Schlösser im Ausbaufenster wieder klein
14. ✅ v0.37.1 (Meldung vom iPhone am 27.12.: weißer Bildschirm und Neustart um Runde 53, Mittel, erste fortgeschrittene Karte): Speicherleck bei den Vorschaubildern behoben
15. ✅ v0.38.0 (Nutzer-Wunsch vom 27.12.): Geld-Affen schwächer, App durchgesehen und leichter gemacht, Ideen für mehr Bloons-Gefühl gesammelt (Abschnitt 8)
16. ✅ v0.39.0 (Nutzer-Meldung vom 27.12., erster Versuch mit zwei echten Handys): Gastgeber blieb beim Start am Lagerfeuer hängen, behoben. Autodurchlauf als Schalter in der Leiste
17. ✅ v0.40.0 (Nutzer-Wunsch vom 28.12.): Durchsicht des ganzen Spiels. Gemessen: Bewegung aller 42 Figuren in Ruhe und im Angriff, alle 74 Fähigkeiten, 8 Endformen, Gelee-Wege auf 20 Karten, Bauzonen, alle Fenster, 863 Texte in vier Größen. Behoben: Sprung am Wegende, Wasserwerfer und Doppeldecker ohne Rückstoß, harter Jubel, springende Blasen (Alchemist, Titan), abgeschnittene Texte und das Siegfenster auf 568
18. ✅ v0.41.0 (Nutzer-Wunsch vom 29.12.: „auf ein neues Level bringen“, Langzeitziele, Punkt 6 der Liste): **Erfolge**. 24 Ziele mit bis zu fünf Stufen, 16 Kniffe (drei davon geheim), Abzeichen in vier Stufen für alle 42 Figuren, 12 Ränge aus Pokalen. Lohn: Goldnüsse und Sofort-Affen. Daten in `js/data/erfolge.js`, Zählen und Auszahlen in `js/erfolge.js`, Bildschirm in `js/ui/erfolge.js`
19. ✅ v0.42.0 (Punkt 6, zweite Etappe): **Joker**, acht einmalige Helfer für Goldnüsse (15 bis 60 Stück). Heißen „Joker“, weil „Helfer“ schon eine Affenklasse ist. Regeln in `js/sim/joker.js`, Daten in `js/data/joker.js`, eigene einfache 3D-Modelle in `js/render/joker.js` (daraus auch die Kartenbilder, `tools/joker-bilder.cjs` und `.py`), Fenster und Laden in `js/ui/joker.js`. Bricht die App mitten in der Runde ab, kommen eingesetzte Joker zurück. Kniffe zählen nur ohne Joker. Neues Ziel „Volle Trickkiste“. Nebenbei behoben: Nach einem Sofort-Affen im Zusammenspiel hielten sich beide Geräte kurz für verschieden und glichen unnötig ab
20. ✅ v0.43.0 (Punkt 6, dritte Etappe): **Expedition**, sechs Reisen über drei bis fünf Karten und eine ohne Ende. Held und sechs Affenarten, gemeinsame Leben, zwölf Fundsachen am Lagerfeuer, eine zweite Chance. Höchstens zwei Joker und zwei Sofort-Affen je Etappe. Nur allein spielbar (im Zusammenspiel hat der Nutzer sich auf Weiterspielen und Geld schicken beschränkt). Drei neue Ziele in den Erfolgen. Stärke geprüft mit `tools/reise.mjs`, Ergebnis in `BALANCE.md`
21. Danach: Rückmeldung vom iPhone abwarten (Verbindung zwischen echten Geräten, Leistung mit vielen Affen, Schwierigkeit), dann nachstellen

## 8. Ideen für mehr Bloons-Gefühl (27.12., noch nicht beschlossen)

Durchgang vom 27.12. gegen Bloons TD 6. Der Nutzer entscheidet. Beschlossen am 29.12.: Erfolge, Kräfte (als „Helfer“) und Expedition. Bereits abgelehnt und deshalb nicht dabei: Wellenvorschau, Boss-Modus, Tagesaufgabe, Testplatz.

| Idee | Warum | Umfang |
|---|---|---|
| **Runde wiederholen** nach einer Niederlage | Heute beginnt „Nochmal“ immer bei Runde 1. Bloons lässt den Anfang der verlorenen Runde neu spielen. Nicht bei Medaillen-Regeln wie „Ein Leben“ | klein |
| **Kräfte** ✅ v0.42.0 als „Joker“: einmalige Helfer für Goldnüsse, zum Beispiel Münzregen, Klebefalle auf dem Weg, Zeitlupe | fehlt ganz, gibt Goldnüssen einen dauernden Zweck | mittel |
| **Erfolge** ✅ v0.41.0 | Langzeitziel neben Level und Medaillen | mittel |
| **Gelee-Buch**: jede Gelee-Art mit Eigenschaften und Gegenmittel | erklärt Tarnung, Blech und Brocken, wie die Bloon-Übersicht | klein |
| **Expedition** ✅ v0.43.0: mehrere Karten hintereinander mit begrenzter Affen-Auswahl und gemeinsamen Leben | Vorbild Odyssee | groß |
| **Platz-Effekte und Trophäen**: andere Platzer, Deko, Rahmen, nur erspielt | passt zu „Aussehen nur erspielt“ | mittel |
| **Eigenleben der Affen** (28.12.): kleine Gesten, wenn gerade kein Gelee da ist (umsehen, gähnen, winken, Nachbarn anstupsen) | Bei der Messung bewegten sich mehrere Figuren in der Ruhe kaum, vor allem Dorfältester, Angler, Titan, Kiko, Koralle, Luna und Zwirbel | mittel |
| **Abrechnung nach der Partie** (28.12.): bester Affe, meiste Schichten, verdiente Münzen als Rangliste | Das Siegfenster zeigt nur drei Zahlen | klein |
| **Kartenränder** (28.12.): eigene Bilder für den Rand statt gespiegelter Kanten | Auf breiten iPhones spiegelt sich der Kartenrand, sichtbar bei Seen (Höhle, Sumpf) | mittel, braucht Bilder |
| **Lebendige Karten**: antippbare Kleinigkeiten auf jeder Karte | Überraschungen wie in Bloons | klein je Karte |
