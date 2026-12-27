# JUNGLE POP DEFENSE – Bauplan

Stand: 25.12.2026 · Ergebnis aus Recherche und Interview · Noch kein Spielcode vorhanden.

## 1. Was du entschieden hast

| Thema | Entscheidung |
|---|---|
| Basis | Ganz neues Spiel, eigener Ordner `junglepop/`. Mecha Blast bleibt unverändert bestehen. |
| Name | Jungle Pop Defense (änderbar), Spieltexte auf Deutsch |
| Türme | Eigene Affen, knuffig und frech: großer Kopf, große Augen, kurze Beine |
| Gegner | Gelee-Monster, die Schicht für Schicht zerplatzen |
| Look | Hell und bunt, 3D, Kamera schräg von oben |
| Format | iPhone, nur quer |
| Umfang | Groß: über 20 Affen, 10 Helden, 12 Karten, Endformen |
| Fortschritt | Turm-Erfahrung, Spieler-Level, Wissensbaum, Münzen und Aussehen (nur erspielt, kein echtes Geld) |
| Spielarten | Leicht, Mittel, Schwer und Sonderregeln je Karte |
| Koop | Technik vorbereiten, später bauen (✅ v0.30.0) |
| Ablauf | Nach jedem Schritt spielbar und online |
| Bilder | Du erstellst mit ChatGPT Figuren-Entwürfe und Titelbild, Texte dazu in `CHATGPT-AUFTRAG.txt` |

**Nicht gewählt und deshalb nicht eingeplant:** Boss-Modus, Tagesaufgabe, Testplatz. (Der Endlosmodus war zuerst auch abgewählt, seit v0.32.0 gibt es auf Wunsch des Nutzers das freie Spiel nach dem Sieg.)

**Grenze:** Von Bloons TD 6 übernehmen wir Spielregeln und Aufbau. Namen, Figuren, Bilder, Töne, Texte und Karten sind eigene.

## 2. Was Bloons TD 6 ausmacht und was wir daraus machen

| Bloons TD 6 | Jungle Pop Defense |
|---|---|
| 26 Türme in 4 Klassen | 26 Affen in 4 Klassen |
| 3 Pfade × 5 Stufen, ein Pfad bis 5, ein zweiter bis 2 | gleich, das ist der Kern des Ausbaus |
| Jede Stufe 5 nur einmal gleichzeitig auf der Karte | gleich, dadurch zählt die Auswahl |
| Endform: drei Türme mit Stufe 5 verschmelzen, Grad 1–100, alle 20 Grade neues Aussehen | gleich, mit eigenen Endformen (Abschnitt 5) |
| 18 Helden, einer pro Partie, Level 1–20, steigen je Runde oder gegen Geld auf | 10 eigene Helden, gleiches Prinzip |
| Schichten statt Lebensbalken, Farbe zeigt die Stärke | Gelee-Schichten in Regenbogen-Reihenfolge |
| Schadensarten und Immunitäten | 5 Schadensarten (Abschnitt 4) |
| Zielwahl: Erster, Letzter, Nächster, Stärkster | gleich |
| Leicht 40, Mittel 60, Schwer 80 Runden | gleich, Spielstand wird nach jeder Runde gesichert |
| Sondermodi und Medaillen je Karte | gleich, mit eigenen Regeln |

## 3. Die 26 Affen

Jeder Affe hat 3 Pfade mit je 5 Stufen, zusammen 390 Ausbauten. Jede Stufe verändert die Figur sichtbar. Die Tabelle nennt die Richtung der Pfade. Namen, Wirkung und Aussehen aller 240 noch fehlenden Ausbauten, der neun weiteren Helden (Level 1–20) und der sieben weiteren Endformen stehen in `BILDER-AUFTRAG-2.txt`. Die Zahlen dort sind Startwerte, geprüft wird beim Bau.

### Dschungel – günstig, solide Grundlage
| Affe | Aufgabe | Pfad A | Pfad B | Pfad C |
|---|---|---|---|---|
| Nusswerfer | Allrounder | rollende Riesennüsse | Wurftempo | Weitblick und Volltreffer |
| Zwillenschütze | Abpraller | springende Kiesel | Dauerfeuer | schwere Brocken gegen Große |
| Trommler | Rundum-Welle | Feuertrommel | Klangsturm | Trommelwirbel |
| Böllerwerfer | Fläche | größere Explosion | Raketen gegen Große | Streuböller |
| Eisverkäufer | Einfrieren | sprödes Eis | Schneesturm | Eiszapfen |
| Honigsammler | Verlangsamen | ätzender Honig | Honigregen | Superkleber |
| Lassowerfer | fängt und trifft | springende Hufeisen | Lasso und Sandwirbel | Steckbriefe bringen Münzen |

### Technik – Reichweite und Maschinen
| Affe | Aufgabe | Pfad A | Pfad B | Pfad C |
|---|---|---|---|---|
| Blasrohrschütze | trifft die ganze Karte | Einzelschaden | Querschläger und Nachschub | Schnellfeuer |
| Mörseraffe | Zielpunkt selbst wählen | Riesenknall | Trommelfeuer | Brand und Enttarnen |
| Doppeldecker | kreist über der Karte | Bordgeschütz | Bomben | Zielsuche |
| Wasserwerfer | Strahl folgt dem Finger | Druckstrahl | Raketenwerfer | Sperrfeuer |
| Kapitän | nur auf Wasser | Schnellfeuer-Boot | Kanonen und Enterhaken | Handel bringt Geld |
| Angler | am und auf Wasser | zieht Gelees zurück | Harpune gegen Große | Netze |
| Taucher | nur auf Wasser | Fischtorpedos und Wale | Echolot, spornt alle am Wasser an | Perlen und Geld |
| Drachenflieger | schwebt zum Finger, sein Platz bleibt | Papierpfeile und Klingen | zieht und pustet Gelees zurück, Paketpost | Wassersäcke, Blitze, Dauerregen |

### Magie – stark und besonders
| Affe | Aufgabe | Pfad A | Pfad B | Pfad C |
|---|---|---|---|---|
| Sternenmagier | Zauberschüsse | Sternengeschosse | Kometenfeuer | Mondschatten, erweckt Gelees |
| Blitzschamane | Kettenblitz | Gewitter | Kugelblitz | Zorn, wird bei Gefahr stärker |
| Schattenaffe | schnell, sieht Getarnte | Wurfsterne | Sabotage | Haftladungen |
| Alchemist | stärkt Nachbarn | Kraftgebräu | Verwandlung | Gelee zu Gold |
| Rankenflüsterer | Pflanzen auf dem Weg | Dornen | Würgeranken | Blütenheilung |
| Titan-Gorilla | teuer, extrem stark | Sonnenfäuste | Maschinenrüstung | Nachtwächter |

### Helfer – Geld, Fallen und Verstärkung
| Affe | Aufgabe | Pfad A | Pfad B | Pfad C |
|---|---|---|---|---|
| Obstbauer | bringt Geld | mehr Ernte | Sparkasse | Marktstand |
| Fallensteller | legt Fallen auf den Weg | Stachelminen | Fallenteppich | Dauerfallen |
| Dorfältester | stärkt den Umkreis | Kampfkunst | Späher und Aufruf | Rabatt und Handel |
| Bastler | baut kleine Geschütze | Geschütze | Übertakten | Gelee-Fänger |
| Tierpfleger | lässt Tiere arbeiten | Tukane picken und tragen | Schildkröten und Krokodil auf dem Weg | Elefanten spritzen, stampfen, ziehen durch |

## 4. Gelee-Monster

**Schichten, von schwach nach stark:** Kirsche (rot) → Orange → Zitrone (gelb) → Limette (grün) → Blaubeere (blau) → Traube (violett). Wird Traube getroffen, bleibt Blaubeere übrig und so weiter. Je kräftiger die Farbe, desto schneller.

**Besondere Gelees**
| Gelee | Eigenschaft | Gegenmittel |
|---|---|---|
| Lakritz | Explosionen prallen ab | Spitzes, Magie |
| Frostgelee | lässt sich nicht einfrieren | alles außer Eis |
| Prisma | schluckt Magie | Spitzes, Explosion |
| Dosengelee | Blech hält Spitzes ab | Explosion, Hitze |
| Kandis | harte Schale, braucht viele Treffer | hoher Schaden |

**Zusätze:** Getarnt (durchsichtig, nur mit Weitblick sichtbar) · Nachwachsend (bildet Schichten neu) · Zuckerguss (doppelt zäh)

**Große Brocken (ohne Lebensbalken, der Schaden ist am Körper sichtbar):** Wackelpudding → Puddingberg → Götterspeisen-Koloss; dazu der schnelle, getarnte Schattenpudding und der Gelee-Kaiser am Ende von Schwer. Beim Platzen fallen die nächstkleineren heraus.

**Schadensarten:** Spitz, Explosion, Eis, Hitze, Magie.

## 5. Endformen

- Voraussetzung: drei gleiche Affen, jeder mit Stufe 5 auf einem anderen Pfad. Sie verschmelzen in einer kurzen Szene zu einem.
- Der **Grad von 1 bis 100** ergibt sich aus Zerplatztem, investiertem Geld und zusätzlich geopferten Affen. Höherer Grad: mehr Schaden, Tempo und Durchschlag, kürzere Wartezeit der Fähigkeiten.
- Bei Grad 21, 41, 61 und 81 verändert sich das Aussehen.
- Pro Affenart ist nur eine Endform gleichzeitig möglich.

**Erste Endform: der „Himmelsweber“ (Sternenmagier).** Er sammelt **Sternenstaub** und wechselt zwischen zwei Haltungen: *Ernten* (schwacher Strahl, füllt den Vorrat) und *Entfesseln* (starke Angriffe, leert ihn). Ein Sternenrochen begleitet ihn. Zwei Fähigkeiten: *Sternensturz* verbraucht den ganzen Vorrat auf einmal, *Sternengewand* verwandelt ihn für kurze Zeit.

**✅ v0.29.0: alle acht Endformen.** Jede hat eine eigene Besonderheit, zwei Fähigkeiten und fünf Aussehen (Grad 1, 21, 41, 61, 81):

| Endform | aus | Besonderheit | Fähigkeiten |
|---|---|---|---|
| Himmelsweber | Sternenmagier | Sternenstaub ernten und entfesseln | Sternensturz, Sternengewand |
| Ur-Nusskönig | Nusswerfer | Seine Nüsse bleiben liegen und keimen | Weltennuss, Waldwuchs |
| Sprungmeister Kristall | Zwillenschütze | Kiesel springen, jeder vierte Sprung zerspringt in Farben | Prismenschuss, Spiegelbild |
| Mitternachtsschatten | Schattenaffe | Schlägt überall auf der Karte zu | Tausend Schatten, Mondfinsternis |
| Gezeitenadmiral | Kapitän | Kleine Flotte, Münzen je Runde, steht im Wasser | Volle Breitseite, Seedrache |
| Werkstattkoloss | Bastler | Baut selbst Riesengeschütze | Großbaustelle, Notstrom |
| Himmelsfalke | Doppeldecker | Kreist und wirft Früchte | Sturzflug, Morgenröte |
| Hüter des ersten Eises | Eisverkäufer | Friert alles ein, auch Brocken | Stillstand, Polarlicht |

**Wichtig für die Balance:** In Bloons entstehen Endformen oft erst nach dem eigentlichen Sieg im freien Weiterspielen. Das freie Spiel gibt es bei uns seit v0.32.0 auch, die Endformen sollen aber schon vor dem Sieg erreichbar sein. Deshalb müssen Kosten und Einnahmen so passen, dass eine Endform auf Schwer etwa ab Runde 60–65 erreichbar ist. Das wird mit simulierten Partien geprüft.

## 6. Die Helden (zuerst 10, seit v0.33.0 sind es 13)

Einer pro Partie, Level 1–20. Erste Fähigkeit auf Level 3, zweite auf Level 10, neues Aussehen auf Level 5, 10, 15 und 20.

| Held | Stil |
|---|---|
| Kiko | Allrounder mit Zwille, Held für den Anfang |
| Pepita | Chili-Köchin, Feuer und Brandflächen |
| Bruno Brocken | riesig, wirft Gelees zurück und drückt Große fest |
| Suri | Säbeltänzerin, stark auf kurze Distanz |
| Professor Zwirbel | Erfinder, bringt Geld und verbessert Maschinen |
| Käpt’n Koralle | macht Affen auf dem Wasser stärker |
| Luna | wechselt zwischen Tag (Schaden) und Nacht (Tarnung aufdecken, bremsen) |
| Mambo | fahrender Händler mit eigenem Laden voller Gegenstände |
| Echo | Musiker, gibt Affen in der Nähe den Takt vor |
| Pip & Pop | Zwillinge, werden an zwei Stellen aufgestellt und greifen verbunden an |
| Flocke | warmer Zuber, Schneebälle bremsen und treffen Gruppen, Winterschlaf hält alles an |
| Oma Moos | Gärtnerin, ihr Blumenbeet am Weg schnappt nach jedem Gelee |
| Frieda Funke | Feuerwerkerin, Raketen mit großer Reichweite in dichte Gruppen |
| Glimmer | Laternenwächter, sein Glühwürmchenschwarm sucht sich selbst Ziele und deckt Getarnte auf |
| Rollo Walze | Dampfwalze, Kokosnüsse rollen den Weg zurück, stark gegen große Brocken |
| Mimi Schlummer | Traumblasen, kleine Gelees schlafen ein oder laufen verwirrt zurück |

## 7. Bedienung im Querformat

Vom Nutzer am 25.12. freigegeben (Vergleich in `VERGLEICH-BEDIENUNG.md`), eingebaut seit v0.2.0. Nicht wieder nach oben legen.

- **Eine Zeile unten:** links die Fähigkeiten mit Ring und Sekunden, rechts Leben, Geld, Runde und Pause. Auf der Karte liegt nichts.
- **Rechts:** Affenleiste mit Bild und Preis, Held ganz oben, nach Klassen sortiert, scrollbar
- **Unten rechts:** großer Startknopf, wird während der Runde zu Tempo 1×/2×/3×; Autostart im Pausemenü
- **Ausbau-Fenster:** öffnet sich auf der Seite, auf der der angetippte Affe *nicht* steht. Die drei Pfade untereinander mit großem Bild, Stufenpunkten und Preis; dazu Zielwahl, zerplatzte Schichten und Verkaufen
- **Aufstellen:** Affen aus der Leiste ziehen, die Figur erscheint über dem Finger, Reichweite sofort sichtbar, Standkreis grün mit Haken oder rot mit Kreuz. Auf Rot losgelassen bleibt sie liegen und lässt sich mit einem Drittel der Fingergeschwindigkeit fein schieben
- **Fähigkeiten:** jeder Affe ab Stufe 4 im mittleren Pfad, Stufe 5 verstärkt sie, Start mit einem Drittel Wartezeit

**Spielgefühl:** Jeder Treffer federt und spritzt in der Gelee-Farbe, Plopp-Töne steigen bei Ketten in der Tonhöhe, große Brocken wackeln vor dem Platzen, jeder Ausbau hat eine kurze Verwandlung.

## 8. Karten und Sonderregeln

| Schwierigkeit | Karten |
|---|---|
| Anfänger | Lichtung · Bananenstrand · Baumhausdorf · Schneckenhaus · Zuckerbäckerei |
| Fortgeschritten | Flussschleife · Alter Tempel · Pilzwald · Brezelbahn · Weichenbahnhof · Piratenbucht |
| Schwer | Wasserfall · Vulkanhang · Nebelsumpf · Maulwurfshügel · Gletschergipfel |
| Experte | Kristallhöhle · Vier Winde · Wipfelbrücken · Gelee-Fabrik |

Fertig: Lichtung, Bananenstrand, Baumhausdorf, Flussschleife, Alter Tempel, Pilzwald, Wasserfall, Vulkanhang, Nebelsumpf, Kristallhöhle, Schneckenhaus, Zuckerbäckerei, Brezelbahn, Weichenbahnhof, Piratenbucht, Maulwurfshügel, Gletschergipfel, Vier Winde, Wipfelbrücken, Gelee-Fabrik. Alle 20 Karten sind im Spiel.

Besonderheiten: Wasserflächen (✅), wegräumbare Hindernisse gegen Geld (✅), mehrere Wege (✅), Sichtblocker (✅), Lava (✅), Nebel als Tarnung (✅), Brücken über den eigenen Weg (✅), Ziel mitten auf der Karte (✅), gemeinsame Wegstücke (✅), Weiche (✅), Tunnel (✅), Schiffsdeck mit Wasser rundherum (✅), Eis (✅), vier Eingänge (✅), Bauen nur auf Plattformen (✅), Förderband mit Eilgang (✅).

**Sonderregeln (✅ v0.12.0, je Karte eine Medaille):** Nur eine Klasse · Volle Kasse (festes Startgeld ohne Einnahmen) · Rückwärts · Gemischte Runden (schwere Gelees früher) · Knappe Kasse · Zähe Brocken (doppelt) · Ein Leben (kein Verkaufen, kein Held, kein Wissen)

Abweichung: Geplant war „Halbes Geld“. Mit unseren Preisen kam der planende Bot damit in 120 Partien auf Mittel höchstens bis Runde 39 von 60. Deshalb heißt die Regel „Knappe Kasse“ und nimmt 30 % weg.

## 9. Reihenfolge

Jeder Schritt wird getestet, veröffentlicht und ist auf dem iPhone spielbar.

1. ✅ (v0.1.0) **Spielkern:** Karte Lichtung, 4 Affen (Nusswerfer, Trommler, Böllerwerfer, Eisverkäufer) mit allen Ausbauten, alle Gelee-Schichten, 40 Runden, Bedienung und Töne. *Hier entscheidet sich das Spielgefühl.*
2. ✅ (v0.3.0) **Held und Magie:** Kiko, Sternenmagier, Schattenaffe, besondere Gelees und Zusätze, große Brocken, Mittel und Schwer
3. ✅ (v0.4.0) **Erste Endform:** Himmelsweber mit Verschmelzung und Graden
4. ✅ **Fortschritt:** Turm-Erfahrung (v0.5.0), Spieler-Level, Goldnüsse, Wissensbaum mit 35 Feldern und Hauptmenü (v0.10.0). Die dauerhaften Münzen heißen „Goldnüsse“, weil „Münzen“ schon das Geld in der Partie sind. Der Ast „Helfer“ kam mit v0.13.0 dazu, das Aussehen gegen Goldnüsse mit Schritt 8.
   - Zwischenstand v0.6.0: Tempo der Gelees im Verhältnis wie bei Bloons TD 6. Alle Zeichnungen (Bild 10–44) liegen in `docs/vorlagen/`, damit sind die Schritte 5 bis 8 mit Vorlagen versorgt. Schattenaffe, Himmelsweber, Schattenpudding und Gelee-Kaiser sind danach neu gebaut.
5. ✅ **Technik und Wasser:** 6 weitere Affen, 3 Helden, 3 Karten (Zeichnungen: Bild 13–21)
   - ✅ Etappe 1 (v0.7.0): Blasrohrschütze, Mörseraffe, Doppeldecker, Wasserwerfer mit allen 60 Ausbauten, vier Fähigkeiten, Zielpunkt setzen, Strahl am Finger
   - ✅ Etappe 2 (v0.8.0): Kartenwahl, Bananenstrand, Flussschleife und Wasserfall mit Wasserflächen, Kapitän und Angler mit allen 30 Ausbauten und zwei Fähigkeiten, eine gespeicherte Partie und drei Sterne je Karte
   - ✅ Etappe 3 (v0.9.0): Professor Zwirbel, Käpt’n Koralle, Pepita (Bild 19 bis 21) mit je 20 Leveln, fünf Aussehen und zwei Fähigkeiten, dazu die Heldenwahl
6. ✅ **Helfer und Geld:** 4 Affen, 2 Helden, 3 Karten, Sonderregeln und Medaillen (Zeichnungen: Bild 22–27)
   - ✅ Etappe 1 (v0.11.0): Obstbauer, Fallensteller, Dorfältester und Bastler mit allen 60 Ausbauten und vier Fähigkeiten, Körbe einsammeln, Sparkasse
   - ✅ Etappe 2 (v0.12.0): Baumhausdorf (Hindernisse), Alter Tempel (Mauern) und Pilzwald (zwei Wege), sieben Sonderregeln und Medaillen
   - ✅ Etappe 3 (v0.13.0): Mambo mit Laden (acht Gegenstände) und Echo mit je 20 Leveln, fünf Aussehen und zwei Fähigkeiten, Wissens-Ast „Helfer“ (sieben Felder)
7. ✅ **Restliche Affen und Helden:** 6 Affen, 4 Helden, 3 Karten (Zeichnungen: Bild 28–37)
   - ✅ Etappe 1 (v0.14.0): Zwillenschütze, Honigsammler, Blitzschamane, Alchemist, Rankenflüsterer und Titan-Gorilla mit allen 90 Ausbauten und sechs Fähigkeiten
   - ✅ Etappe 2 (v0.15.0): Bruno Brocken, Suri, Luna, Pip und Pop mit je 20 Leveln, fünf Aussehen und zwei Fähigkeiten, Pop bekommt einen eigenen Platz
   - ✅ Etappe 3 (v0.16.0): Vulkanhang (Lava, Berg versperrt die Sicht), Nebelsumpf (Gelees im Nebel getarnt, Nebelblumen wegräumbar), Kristallhöhle (zwei Seiten, großer Kristall), Kartenwahl mit zehn Karten
   - Dazwischen auf Wunsch des Nutzers (Einzelheiten in `AUSBAU-PLAN.md`): ✅ v0.17.0 Goldnüsse je Runde, Helden freikaufen, Sofort-Affen · ✅ v0.18.0 Akademie mit Aufbaukurs · ✅ v0.19.0 Menü nach den Zeichnungen · ✅ v0.20.0 Meisterkurs (162 Felder) · danach neue Karten
8. **Voller Umfang:** ✅ v0.28.0 Aussehen-Laden mit 32 Kostümen (nur Goldnüsse, nur Aussehen), ✅ alle 20 Karten; ✅ v0.29.0 alle acht Endformen
9. ✅ **Koop** mit Freunden (v0.30.0, bis zu vier Spieler über Raumcode, ohne eigenen Server)

## 10. Technik

- Vanilla-JS und three.js wie in Mecha Blast, ohne Build-Schritt. Offline spielbar.
- Übernommen werden erprobte Teile: Simulation ohne Grafik (dadurch testbar und später koop-fähig), Tonerzeugung, Speichern, Testwerkzeuge.
- Neu: Affen-Baukasten mit austauschbarer Kleidung und Ausrüstung, Gelee-Darstellung für mehrere hundert Gegner gleichzeitig.

**Offenes Risiko:** Die Leistung wurde bisher nie auf einem echten iPhone gemessen. Schritt 1 bekommt deshalb eine einblendbare Bildraten-Anzeige.

## Quellen der Recherche

Bloons Wiki (Fandom): [Türme](https://bloons.fandom.com/wiki/Towers), [Helden](https://bloons.fandom.com/wiki/Heroes_(BTD6)), [Paragons](https://bloons.fandom.com/wiki/Paragons), [Magus Perfectus](https://bloons.fandom.com/wiki/Magus_Perfectus), [Runden](https://bloons.fandom.com/wiki/Rounds_(BTD6)); [Schwierigkeiten](https://www.bloonswiki.com/Difficulty), [Zielwahl](https://www.bloonswiki.com/Targeting_option).
