# Ausbau-Plan: Menü, Akademie, Sofort-Affen, Goldnüsse, Karten

Wunsch des Nutzers vom 26.12. Noch nichts davon ist gebaut. Die Zahlen sind Vorschläge.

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
| Schneckenhaus | Anfänger | Spirale von außen in die Mitte |
| Zuckerbäckerei | Anfänger | zwei Runden um eine riesige Torte |
| Brezelbahn | Fortgeschritten | Brezelform, der Weg läuft auf Brücken über sich selbst |
| Weichenbahnhof | Fortgeschritten | eine Weiche stellt nach jeder Runde um, der Weg wechselt |
| Piratenbucht | Fortgeschritten | über Strand, Schiffsdeck und Planke |
| Maulwurfshügel | Schwer | Tunnel, unter der Erde sind Gelees nicht zu treffen |
| Gletschergipfel | Schwer | auf Eisstücken rutschen Gelees schneller |
| Vier Winde | Experte | vier Eingänge, alle Wege treffen sich in der Mitte |

Dazu kommen die beiden schon geplanten: Wipfelbrücken und Gelee-Fabrik (beide Experte). Zusammen sind es dann 20.

## 7. Reihenfolge

1. ✅ Goldnüsse je Runde, Helden freikaufen, Sofort-Affen (v0.17.0), danach die Akademie mit 120 neuen Feldern in zwei Etappen (Aufbaukurs, Meisterkurs), alles erst mit einfachem Aussehen
2. Startmenü, Reiter und Übergänge nach den Zeichnungen (Bild 45 bis 54) und Symbole der Akademie (Bild 65 bis 72)
3. Neue Karten in drei Etappen nach den Zeichnungen (Bild 55 bis 64)
4. Danach weiter mit Schritt 8 (restliche Endformen, Aussehen-Laden, Feinschliff) und Schritt 9 (Koop)
