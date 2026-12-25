MASTERPROMPT JUNGLE POP DEFENSE – TEIL 1
==========================================

**Dein Auftrag an Claude Code · Die Lichtung, Leicht, Runde 1 bis 40**

Baue und teste jetzt den vollständigen ersten spielbaren Abschnitt. Du darfst im Projekt Dateien anlegen und den vorhandenen Spielcode gezielt ändern. Sprich mit dem Eigentümer kurz auf Deutsch. Er möchte das Spiel auf dem iPhone ausprobieren können. Eine reine Planung oder eine Grafikdemo erfüllt den Auftrag nicht.

## 1 · Vom Ordner zur spielbaren Partie

1. Prüfe zuerst die vorhandene Projektstruktur, lokale Anweisungen, offene Änderungen, Tests und den eingerichteten Veröffentlichungsweg. Schütze fremde Änderungen. Wenn nur dieses Paket vorliegt, lege das neue Spiel im Unterordner „spiel“ an. Lass den Auftrag und die Vorlagen außerhalb des öffentlich ausgelieferten Ordners.
2. Lies die Bildvorlagen 01 bis 05 lokal. Übernimm aus einem vorhandenen eigenen Vorgängerprojekt nur geeignete, freigegebene Teile für Simulation, Ton, Speichern und Tests, wenn verfügbar. Sonst baue sie selbst. Erstelle ein eigenständiges Spiel mit eigenen Figuren, Karten, Begriffen und Klängen. Gegner sind Gelees. Keine Ballons oder kopierten Spielinhalte.
3. Verwende Vanilla-JavaScript als ES-Module, lokal eingebundenes three.js mit Lizenzhinweis, HTML und CSS. Kein Build-Schritt für das Spiel, keine externen Laufzeitdienste, keine kostenpflichtigen Dienste. Verwende nur Material mit geklärten Rechten. Erzeuge die kurzen Geräusche selbst mit Web Audio. Lokal über HTTP testen, online über HTTPS. Nach einem vollständigen ersten Laden muss die Partie offline funktionieren.
4. Baue zuerst eine durchgängige Runde mit Aufstellen, Angriff, Schadensabrechnung, Sieg und Wiederladen. Vervollständige anschließend alle folgenden Tabellen, Eingaben, Effekte und Tests. Höre nach dem Zwischenschritt nicht auf.
5. Liefere genau die vier Startaffen mit je drei Pfaden und fünf Stufen, sechs Grundgelees und eine Karte. Alle 60 Ausbauten sind in diesem Abschnitt ohne Erfahrungssperren verfügbar. Keine Helden, Spezialgelees, Endformen, zusätzlichen Modi, Käufe, Werbung, Echtgeld, Konten oder Serverfunktionen. Kein Boss-Modus, keine Tagesaufgabe, kein Testplatz, kein Endlosmodus. Runde 40 endet mit dem Ergebnis.
6. Halte Simulation und Darstellung getrennt. Plane stabile Spieler- und Objektkennungen sowie zeitlich geordnete Befehle für späteren Koop ein. Baue jetzt keinen Netzbetrieb. Der nächste Abschnitt kann auf den Daten aufbauen.

## 2 · Bildregie und Modelle

![Die vier Startaffen von links nach rechts](Bilder/01-Affen.png)

Orientiere dich bei Kopf, Farben und Körperhaltung an diesem Blatt. Ein Kopf nimmt ungefähr die halbe Figurenhöhe ein. Verwende leicht abgeflachte Kugeln für Kopf, Schnauze und Ohren, Kapseln für Arme und Beine, gebogene Segmente für Schwanz und Haarbüschel. Augen mit einem gemeinsamen Lichtpunkt, deutliche Brauen, freches Lächeln. Auch bei 40 Pixeln Höhe müssen Silhouette und Werkzeug die Aufgabe verraten. An pechschwarzen Konturen und kleinteiligem Fell würde die Lesbarkeit leiden. Nutze breite Farbflächen.

- **Nusswerfer** mit honigbraunem Fell, cremefarbener Gesichtsmaske, drei geschwungenen Haarspitzen, grüner Blätterweste und Eichel mit brauner Kappe. Beim Wurf schwingt der Arm über die Schulter.
- **Trommler** mit orangefarbener Mähne aus radialen Tropfen, breiter Holztrommel mit türkisfarbenen Ringen und gelbem Zickzack auf Rot. Zwei kurze Schlägel mit kugeligen Köpfen wechseln sich ab.
- **Böllerwerfer** mit anthrazitfarbenem Fell, hohem Schopf, orangefarbener Schutzbrille, gelber Tasche und roten, runden Knallfrüchten mit grünem Kelch. Die freie Hand greift beim Nachladen zur Tasche.
- **Eisverkäufer** mit silberweißen Wangenbüscheln, blaugrauem Gesicht, weißem Papierschiffchen mit Korallstreifen, Minzschürze und Waffelkanone. Rosa Kugel in der Mündung, kurzer Rückstoß beim Schuss.

![Stufen 0 bis 5 des Nusswerfers auf Pfad A](Bilder/03-Nusswerfer.png)

Verwende diese sechs Ansichten als Vorgabe für den A-Pfad. Rechts ist Stufe 5, keine Verschmelzung. Behalte in der Spielsituation dieselbe Standfläche bei. Die stärkste Figur darf bis zu 18 % höher erscheinen. Hebe die Nuss beim Angriff an, damit sie benachbarte Türme in Ruhe nicht verdeckt.

Erzeuge aus Kopf, Körper, Werkzeug, Rücken, Gürtel und Armteilen wiederverwendbare Modellgruppen. Jeder Kauf ändert mindestens eine aus der Spielkamera sichtbare Form. Nebenpfade behalten eigene kleine Merkmale. Bei überlappenden Teilen integriere deren Farbe oder Form sichtbar in das größere Teil. Ein Stufenwechsel darf keine vollständige Figur nachladen.

## 3 · Verbindliche Rechenregeln für die erste Fassung

Alle Beträge, Zeiten und Kampfwerte sind begründete Startwerte. Implementiere sie in zentralen Datentabellen, protokolliere spätere Änderungen und prüfe sie mit denselben Partien. Entscheidungen über Spielumfang, Plattform und Bedienprinzip bleiben bestehen.

**Start** mit 150 Leben und 650 Spielgeld. Keine Zinsen. Wer am Ausgang vorbeikommt, kostet je verbliebener Schicht ein Leben. Bei null Leben verliert der Spieler sofort. Bei gleichzeitigem letzten Ausbruch und Rundenende hat die Niederlage Vorrang.

**Geld** gibt es für tatsächlich entfernte Schichten. In Runde 1–20 gibt jede Schicht 1 Geld, in 21–30 jede zweite, in 31–40 jede dritte. Führe dafür einen gemeinsamen Restzähler innerhalb jeder Runde. Zahle beim Erreichen der Schwelle sofort aus und verwerfe den Rest erst beim Rundenabschluss. Keine Bezahlung für Übertreffer oder entkommene Schichten. Der Abschluss bringt einmalig 70 + 2 × Rundennummer. Zeige den Bonus separat. Spielgeld gilt nur für diese Partie. Verkaufen gibt abgerundet 70 % der tatsächlich gezahlten Summe aus Kauf und Ausbauten zurück.

**Kampfzeit** läuft in Schritten zu 20 ms. Verwende ganzzahlige Zeitpunkte, eine feste Befehlsreihenfolge und eine von der Bildrate unabhängige Simulation. Runde zeitliche Schwellen auf den ersten erreichbaren Schritt auf. Runde berechnete Angriffsintervalle einmalig auf das nächste Vielfache von 20 ms, bei Gleichstand nach oben. Der erste Angriff einer Runde ist bereit. Ohne Ziel verfällt die Bereitschaft nicht. Bei Umbau bleibt der prozentuale Ladefortschritt erhalten. Kein Doppelschuss durch Kaufen oder Pausieren.

**Reihenfolge pro Schritt** ist Eingaben, fällige Gegner erzeugen, abgelaufene Zustände entfernen, zeitgebundene Treffer ausführen, Affen nach Baufolge handeln lassen, überlebende Gelees bewegen, Ausbrüche und Rundenstatus prüfen. Bei gleicher Fälligkeit entscheide nach Erstellungsreihenfolge. Der Schaden gilt im Auslöseschritt, sofern keine Verzögerung genannt ist. Spiele kurze Wurfbewegungen voraus, sobald die Ladezeit es erlaubt. Treffer bleiben unabhängig von Zeichnung und Ton. Fixiere den Einschlagpunkt für spätere Flächentreffer.

**Zielwahl** sucht innerhalb der Reichweite nach Wegfortschritt. Erster = längste gelaufene Strecke, Letzter = kürzeste, Nächster = kleinster Luftlinienabstand zum Affen, Stärkster = höchste verbleibende Schichtzahl. Bei Gleichstand zuerst weiter vorn, dann kleinere Gegnerkennung. Voreinstellung Erster. Das Hauptziel zählt zur Treffergrenze. Weitere Opfer kommen nach größtem Wegfortschritt, dann kleinerer Kennung. Jeder Einzelimpuls trifft jedes Gelee höchstens einmal. Getrennte Folgeimpulse dürfen erneut treffen. Schaden entfernt bis zur angegebenen Zahl Schichten am selben Gegner. Ein Gelee behält beim Farbwechsel seine Kennung und seinen Ort.

**Ausbau** folgt den Pfaden A, B und C. Beide zuerst gewählten Pfade dürfen bis Stufe 2 wachsen. Ab dem ersten Kauf auf einem zweiten Pfad ist der dritte gesperrt. Ab Stufe 3 ist der Hauptpfad fest. Kaufe lückenlos und nur bei genügend Geld. Jede Kombination aus Affenart und Pfad darf auf der Karte nur einmal Stufe 5 haben. Der Verkauf gibt den Platz frei. Ein 5/2/0 und ein 2/5/0 derselben Art sind gleichzeitig erlaubt. Prüfe die Regeln in der Simulation und im Fenster. Doppeltippen darf keinen Kauf doppelt buchen.

**Werte lesen** · R ist die Reichweite des Affen, I die Zeit zwischen Angriffen in Sekunden, D der Schaden je Ziel, Z die maximale Zahl verschiedener Ziele pro Impuls, F der Flächenradius um den Einschlag. Radien und Strecken sind in Kartenpunkten gemessen. Preise sind einzelne Kaufpreise. Änderungen bleiben erhalten, bis eine Zeile sie ersetzt. Werte eines Hauptpfads gelten allein. Wende danach die gekauften Nebenpfadregeln aus dem Absatz unter der jeweiligen Tabelle genau einmal an. Ein Faktor der Stufe 2 ersetzt den der Stufe 1, wenn beide dieselbe Größe verändern. In den Tabellen bezeichnet eine Kennung wie A3 die Stufe 3 auf Pfad A.

| Grundaffe | Preis | R | I | D | Z | Geometrie und Schaden |
|---|---:|---:|---:|---:|---:|---|
| Nusswerfer | 280 | 160 | 0,50 | 1 | 1 | Spitz auf das gewählte Ziel |
| Trommler | 380 | 125 | 1,30 | 1 | 7 | Magie im gesamten Kreis um seine Füße |
| Böllerwerfer | 520 | 180 | 1,60 | 2 | 6 | Explosion mit F 56 |
| Eisverkäufer | 420 | 145 | 1,20 | 1 | 4 | Eis mit F 38 und 0,40 s Stillstand |

Ein Flächentreffer darf jenseits der Suchreichweite wirken. Beim Trommler legt die Zielwahl fest, welches Gelee sicher getroffen wird, wenn der Kreis mehr Ziele enthält als der Schlag treffen kann. Trefferquellen kennen genau Spitz, Explosion, Eis, Hitze und Magie. Alle sechs Grundfarben sind für alle fünf Arten anfällig.

## 4 · Die 60 Ausbauten

### Nusswerfer · Rollen, Wurftempo oder Volltreffer

| Pfad | Stufe | Name | Preis | Wirkung | Sichtbare Veränderung |
|---|---:|---|---:|---|---|
| A | 1 | Blattkappe | 140 | Ein zweites Ziel in F 44 erhält 1 Schaden. | Grünes Blatt auf der Eichel, Seilgürtel und braune Handwickel |
| A | 2 | Goldkern | 220 | Das Hauptziel erleidet 2 Schaden, das zweite weiterhin 1. | Goldband an der Eichel, türkises Stirnband und grüne Armschienen |
| A | 3 | Kurvenroller | 620 | Die Nuss rollt vom Ziel 140 Wegpunkte Richtung Eingang und trifft insgesamt bis zu 4 Ziele mit D 2 bei I 0,82. | Helle Kegelstacheln und zwei Blattschultern |
| A | 4 | Dornenwalze | 1250 | Die Bahn steigt auf 240 Punkte mit Z 6 und D 3 bei I 0,86. | Goldspitzen, grüner Fächer und türkiser Leuchtring |
| A | 5 | Meister der Stachelnuss | 2980 | Eine riesige Nuss räumt ab dem Ziel 470 Punkte entgegen der Laufrichtung mit Z 22 und D 4 bei I 0,98 ab. | Rieseneichel mit Leuchtzacken, goldenes Stirnjuwel und hoher Blattkranz |
| B | 1 | Lockere Schulter | 130 | Das Grundintervall sinkt auf den Faktor 0,88. | Rotes Schulterband |
| B | 2 | Flinke Finger | 200 | Das Grundintervall sinkt auf den Faktor 0,75. | Zweite kleine Eichel an der Hüfte |
| B | 3 | Doppelgriff | 560 | Alle 0,44 s wirft der Affe zwei Nüsse mit je D 1 im Abstand von 0,10 s und sucht jedes Mal neu. | Nuss in jeder Hand und rot gefärbte Fingerwickel |
| B | 4 | Astfeder | 1120 | Er wirft drei Nüsse mit je D 1 alle 0,42 s im Abstand von 0,08 s. | Zwei gebogene Federarme auf dem Rücken |
| B | 5 | Kronenhagel | 3080 | Er feuert acht Würfe mit D 2 alle 0,08 s und beginnt nach 0,40 s Erholung ab dem letzten Wurf die nächste Serie. | Rotgoldenes Wurfgestell mit acht kleinen Kappen |
| C | 1 | Höhenblick | 120 | R steigt um 35. | Breit nach vorn ragender Blattschirm |
| C | 2 | Sicherer Griff | 230 | Jeder vierte ausgelöste Grundangriff verursacht am Hauptziel 2 Zusatzschaden. | Bernsteinfarbene Linse über einem Auge |
| C | 3 | Kerntreffer | 640 | Jeder Wurf richtet D 2 an und der Bonus von 2 gilt nun bei jedem dritten Wurf. | Große Doppellinse mit gelbem Rahmen |
| C | 4 | Wipfelspäher | 1190 | R steigt auf 265 und jeder zweite Wurf trifft mit 4 Zusatzschaden sowie bis zu drei weitere Ziele in F 58 mit D 2. | Aufgeklapptes Fernrohr und gelber Rückenfächer |
| C | 5 | Goldener Winkel | 3050 | Alle 0,80 s trifft ein Präzisionswurf bei R 360 das Hauptziel mit D 6 und springt danach bis zu sechsmal je 100 Punkte zum stärksten noch ungetroffenen Gelee mit D 4. | Goldvisier, ausladender Blattumhang und sechseckige Kristallnuss |

**Nebenpfade.** A1 fügt bei B und C jedem Wurf einen Nebentreffer mit D 1 in F 44 hinzu. A2 erhöht zusätzlich den direkten Ersttreffer jeder Nuss um 1. Der Nebentreffer zählt nicht als Sprung und darf kein bereits vom Wurf getroffenes Ziel treffen. B1 und B2 skalieren bei A und C das jeweilige Hauptintervall mit 0,88 oder 0,75. Für A5 ergeben sich 0,86 oder 0,74 s. C1 gibt A und B 35 Reichweite. C2 verstärkt jede vierte einzelne Nuss am ersten Opfer um 2, auch innerhalb einer Serie. Zähle ausgelöste Würfe, keine leeren Suchvorgänge. Auf A3–A5 folgt die Walze dem tatsächlichen Weg. Der Rollbereich reicht vom Hauptziel bis höchstens zum Eingang, nie quer über eine Kehre.

### Trommler · Feuerflächen, Klangkontrolle oder Wirbel

| Pfad | Stufe | Name | Preis | Wirkung | Sichtbare Veränderung |
|---|---:|---|---:|---|---|
| A | 1 | Warmer Rand | 150 | Die Welle trifft bis zu 10 Gegner. | Kupferreifen am Trommelrand |
| A | 2 | Glutschlag | 240 | Jeder dritte Schlag erzeugt nach 0,30 s einen zusätzlichen Hitzeimpuls mit D 1 und Z 10 im Kreis. | Glühende Schlägelköpfe |
| A | 3 | Feuerfell | 610 | Jeder Schlag verursacht D 2 als Hitze und jeder dritte behält den Glutimpuls. | Rotgoldenes Trommelfell und Flammenmuster |
| A | 4 | Kohlenreigen | 1250 | Jeder Schlag erzeugt statt des dritten Glutimpulses nach 0,30 und 0,60 s je eine Hitzewelle mit D 1 und Z 14, auch der Hauptschlag erhält Z 14. | Drei glimmende Kohlenschalen am Gürtel |
| A | 5 | Tanz der Feuerkreise | 3100 | Alle 2 s entstehen statt der Schläge zwei Feuerfelder um den Affen und sein Ziel mit je Radius 110, die viermal im Abstand von 0,50 s bis zu 16 Gegner mit D 2 treffen. | Zwei schwebende Kupfertrommeln und ein kurzer Flammenkranz |
| B | 1 | Hohler Stamm | 135 | R steigt um 20. | Verlängerter Trommelkörper aus hellem Holz |
| B | 2 | Tiefer Ton | 225 | Jeder Hauptschlag verlangsamt getroffene Gelees um 18 % für 0,70 s. | Zwei blaue Resonanzscheiben |
| B | 3 | Schallbogen | 625 | R steigt auf 165 und ein Schlag mit Z 12 bremst um 30 % für 1 s. | Blaues Halbkreisgestell hinter dem Kopf |
| B | 4 | Gegenwelle | 1180 | Jeder dritte Hauptschlag drückt die getroffenen Gelees 38 Wegpunkte zum Eingang zurück. | Breiter silberblauer Schalltrichter |
| B | 5 | Klangsturm | 2950 | Bei R 190, I 1,10 und Z 20 erzeugt der Affe zusätzlich auf Knopfdruck vier Sturmwellen im Abstand von 0,50 s mit je D 2 und 25 Punkten Rückstoß auf bis zu 32 Ziele im Kreis. | Drei große Saphirringe um eine Doppeltrommel |
| C | 1 | Federholz | 125 | I sinkt auf den Faktor 0,88. | Zwei kurze türkisfarbene Griffwickel |
| C | 2 | Wechselschlag | 210 | I sinkt auf den Faktor 0,74. | Zweites Paar kleiner Schlägel am Gürtel |
| C | 3 | Doppeltakt | 570 | Alle 1,10 s treffen zwei Schläge im Abstand von 0,22 s je 9 Ziele mit D 1. | Zwei kleine seitliche Trommelfelle |
| C | 4 | Dreiertanz | 1150 | Alle 1,08 s treffen drei Schläge im Abstand von 0,18 s je 12 Ziele mit D 1. | Drittes Fell und gestreiftes Stirnband |
| C | 5 | Wirbelkrone | 3020 | Bei Feindkontakt spielt er acht Schläge mit D 1 und Z 16 im Abstand von 0,16 s, danach folgt eine Pause von 0,60 s ab dem letzten Schlag. | Vier radial angeordnete Trommeln und eine türkise Federkrone |

**Nebenpfade.** A1 gibt B und C je 3 zusätzliche Zielplätze pro Hauptschlag. A2 fügt jedem dritten Hauptschlag einen Glutimpuls mit D 1 und Z 10 nach 0,30 s hinzu. B1 gibt A und C 20 Reichweite, bei A5 zusätzlich 20 Feldradius. B2 bremst die Opfer jedes direkten Schlags oder Feuerfeldimpulses für 0,70 s um 18 %. C1 und C2 verkürzen bei A und B den Abstand der Hauptangriffe auf Faktor 0,88 oder 0,74. Bei A5 kürzen sie den Abstand zwischen Feldpaaren und den Abstand ihrer vier Impulse proportional. Der erste Feldimpuls erfolgt sofort. Überlappende Felder desselben Paares treffen pro Zeitpunkt nur einmal. Einzelne Schläge eines Wirbels zählen als Hauptschläge. Nachimpulse zählen nicht erneut. Klangsturm hat 24 s Wartezeit. Rückstoß endet am Eingang und bringt kein Geld.

### Böllerwerfer · Große Radien, schwere Ziele oder Streuung

| Pfad | Stufe | Name | Preis | Wirkung | Sichtbare Veränderung |
|---|---:|---|---:|---|---|
| A | 1 | Saftkammer | 160 | F steigt auf 75. | Breiter roter Fruchtkörper mit zweitem Blatt |
| A | 2 | Splitterschale | 240 | Z steigt auf 10. | Gelbes Schalenband mit roten Noppen |
| A | 3 | Platzpatrone | 660 | D steigt auf 3 für alle getroffenen Ziele. | Doppelt so große Knallfrucht mit schwarzem Äquatorband |
| A | 4 | Donnermelone | 1200 | Die Explosion erfasst mit F 96 bis zu 16 Gegner mit D 4. | Gestreifte Melone und gepolsterte Schulterplatte |
| A | 5 | Sonnenknall | 3200 | Alle 1,76 s löst der Werfer einen gewaltigen Ring mit F 125, Z 30 und D 5 um das gewählte Ziel aus. | Goldorange Kugelfrucht mit Sonnenrippen und zwei breiten Schutzschilden |
| B | 1 | Fluggleiter | 145 | R steigt um 30. | Zwei Blattflossen an der Frucht |
| B | 2 | Kernzünder | 245 | Das Hauptziel erleidet vor der Explosion zusätzlich 1 spitzen Schaden. | Metallkegel auf der Fruchtnase |
| B | 3 | Fruchtrakete | 630 | Die Rakete trifft bei R 260 mit 3 direktem Spitzschaden und explodiert mit F 48, D 2 und Z 6. | Kurzes Startröhrchen und flache Rückenflossen |
| B | 4 | Doppelstart | 1280 | Zwei Raketen starten im Abstand von 0,16 s je Intervall und suchen für den zweiten Schuss bevorzugt ein anderes lebendes Ziel. | Zwei parallele Rohre mit gelben Spitzen |
| B | 5 | Gipfeljäger | 3150 | Alle 2 s startet bei R 340 eine Serie von vier Raketen im Abstand von 0,16 s mit je 5 direktem Schaden und D 3 in F 66 bei Z 8. | Vierfachgestell mit goldener Zielscheibe und ausladenden Flossen |
| C | 1 | Flinker Docht | 140 | I sinkt auf den Faktor 0,84. | Türkisfarbene kurze Lunte |
| C | 2 | Griffschlaufe | 230 | I sinkt auf den Faktor 0,70. | Zweite quer getragene gelbe Tasche |
| C | 3 | Zwillingsplatzer | 600 | Bei I 1,12 erzeugt jede Explosion nach 0,18 s zwei zusätzliche Treffer 42 Wegpunkte vor und hinter dem Einschlag mit je F 34, D 1 und Z 4. | Zwei kleine Seitenfrüchte an einer Klammer |
| C | 4 | Streukorb | 1240 | Vier Nebenexplosionen bei Wegversatz −84, −42, +42 und +84 treffen jeweils mit F 40, D 2 und Z 5. | Geflochtener Rückenbehälter mit vier roten Früchten |
| C | 5 | Knallfruchtregen | 3050 | Statt des Einzelwurfs verteilt er alle 1,40 s sieben Explosionen in Schritten von 45 Wegpunkten von −135 bis +135 um das Ziel mit je F 46, D 3 und Z 8. | Aufgeklappter siebenarmiger Blattfächer mit Knallfrüchten |

**Nebenpfade.** A1 erhöht bei B und C den Radius jeder Hauptexplosion um 19 und jeder Nebenexplosion um 10. A2 erhöht Z der Hauptexplosionen um 4 und der Nebenexplosionen um 2. B1 gibt A und C 30 Reichweite. B2 gibt pro Hauptwurf genau einen vorherigen spitzen Schaden auf das Primärziel, auch bei C5. C1 und C2 skalieren bei A und B das Wurf- oder Serienintervall mit 0,84 oder 0,70. A5 erreicht 1,48 oder 1,24 s. Der Abstand innerhalb einer Raketenserie bleibt gleich. Raketen suchen pro Start neu nach Zielwahl. Beim Abschuss der ersten Rakete eines B5-Angriffs markiere außerdem den stärksten Gegner in R für den zweiten Schuss, sofern noch vorhanden. Die erste Explosion bleibt auch bei zerstörtem Primärziel am ursprünglichen Ort. Bei C5 ist die mittlere Explosion die Hauptwirkung. Die sechs anderen folgen nach 0,18 s. Jede Nebenposition außerhalb des Wegs entfällt. Pro Streuwurf treffen höchstens zwei Nebenexplosionen dasselbe Gelee.

### Eisverkäufer · Brüchige Schichten, Schneesturm oder Eiszapfen

| Pfad | Stufe | Name | Preis | Wirkung | Sichtbare Veränderung |
|---|---:|---|---:|---|---|
| A | 1 | Tiefkühlkern | 145 | Der Stillstand dauert 0,60 s. | Eisblauer Kühlring an der Mündung |
| A | 2 | Haarriss | 235 | Nach dem Eistreffer bekommt das Ziel für 1,60 s eine Marke für 1 Zusatzschaden beim nächsten Treffer eines anderen Affen. | Gezackte weiße Verzierung auf der Eiskugel |
| A | 3 | Knuspereis | 590 | Die Kugel gibt bei F 52 und Z 7 nun zwei Marken pro Opfer für 2 s. | Zweigeteilter Waffellauf und weiße Kristallschale |
| A | 4 | Splitterherz | 1190 | Wird eine Marke verbraucht, trifft ein Eissplitter zusätzlich bis zu drei andere Gegner in F 44 mit D 1. | Drei große Kristallspitzen am Tank |
| A | 5 | Glasurbruch | 2920 | Bei I 1,50 markiert die Salve mit F 86 und Z 18 jedes Opfer für 3 s mit drei Marken, deren Verbrauch je 2 Zusatzschaden und einen Splitterstoß mit D 2 und Z 6 in F 60 auslöst. | Durchsichtiger Kristallkessel und goldgefasster Eiskranz |
| B | 1 | Breiter Löffel | 130 | F steigt um 18. | Breiter minzfarbener Trichter |
| B | 2 | Familienportion | 210 | Z steigt um 4. | Zweiter Waffelbecher auf dem Rücken |
| B | 3 | Schneeschauer | 580 | Der Einschlag hinterlässt für 1,40 s eine Fläche mit F 65, die alle Gelees darin um 25 % bremst. | Kleine Schneewolke über dem Kanonentrichter |
| B | 4 | Kaltfront | 1220 | Der Einschlag erfasst mit F 82 und Z 14 eine Zone, die für 2 s um 35 % bremst. | Breiter weißer Schulterumhang und Doppeldüse |
| B | 5 | Inselwinter | 3100 | Zusätzlich zur Kaltfront löst der Knopf einen 4 s langen Sturm auf dem ganzen Weg aus, der um 45 % bremst und zu Beginn jeder Sekunde alle aktiven Gelees mit D 1 trifft. | Großer schwebender Schneestern und hellblauer Mantel |
| C | 1 | Schnellkurbel | 125 | I sinkt auf den Faktor 0,85. | Korallrote Kurbel an der Kanone |
| C | 2 | Langer Lauf | 215 | R steigt um 35. | Verlängertes Waffelrohr mit weißem Rand |
| C | 3 | Zapfenspitze | 620 | Alle 0,86 s tritt an die Stelle der Kugel ein gerader Eiszapfen mit D 2, Z 6 und 0,20 s Stillstand. | Statt der Kugel ragt eine kristallblaue Spitze heraus |
| C | 4 | Gabelspitze | 1260 | Alle 0,82 s fliegen drei Zapfen unter −12°, 0° und +12° mit jeweils D 2 und Z 7. | Dreifachmündung und spitze Eiskappen |
| C | 5 | Polarstern | 2990 | Alle 1,10 s strahlen zwölf Zapfen im Abstand von 30° vom Affen aus und treffen bis zu seiner Reichweite je 9 Ziele mit D 3 und 0,20 s Stillstand. | Zwölf breite Kristallzacken am drehbaren Rückenteller |

**Nebenpfade.** A1 verlängert bei B und C den direkten Stillstand um 0,20 s. A2 vergibt bei direkten Treffern je eine Haarrissmarke für 1,60 s. B1 erweitert A um 18 Flächenradius und C um 8 Halbbreite pro Strahl. B2 erhöht bei A das Zielmaximum um 4 und bei C um 4 je Strahl. C1 verkürzt bei A und B das Grundintervall auf Faktor 0,85. C2 gibt zusätzlich 35 Reichweite. Globale Sturmimpulse lösen weder Markenvergabe noch Stillstand aus.

**Kontrollregeln.** Schaden entsteht vor neuen Marken. Dieselbe Marke zählt einmal und gehört ihrem Erzeuger. Neue Marken ersetzen den Bestand, wenn sie stärker sind, bei gleicher Stärke gilt die höhere Restanzahl mit erneuerter Dauer. Werte dafür zuerst Zusatzschaden, dann maximale Anzahl. Schwächere Treffer überschreiben nichts. Ein fremder direkter Treffer verbraucht höchstens eine Marke. Buche tatsächlichen Bonusschaden beim Eisverkäufer. Ein Splitterstoß erzeugt und verbraucht keine Marken. Bei einem tödlichen Treffer auf ein markiertes Ziel entsteht der Splitterstoß am letzten Ort, ohne Übertreffer zu vergüten.

Jeder Stillstand endet spätestens 0,80 s nach Beginn. Währenddessen ist keine Verlängerung möglich. Danach ist das Gelee für 0,80 s gegen erneutes Anhalten geschützt. Schaden bleibt möglich. Von mehreren Verlangsamungen gilt nur die stärkste, auch im Sturm. Nach dem Stillstand gelten noch aktive Bremsen weiter. Eisstrahlen starten am Affen, der erste zeigt zum gewählten Ziel. Grundhalbbreite 12, Länge R, Reihenfolge je Strahl nach Entfernung. Pro Salve kann ein Gegner höchstens zwei Strahlen abbekommen. Inselwinter hat 30 s Wartezeit.

**Gemeinsame Fähigkeiten.** Nur Klangsturm und Inselwinter benötigen in Teil 1 einen Knopf. Nach Erwerb sind sie einmal sofort verfügbar. Eine Fähigkeit startet nur während einer aktiven Runde mit gültigen Zielen. Die Wartezeit zählt in Kampfsekunden und bleibt über Rundengrenzen erhalten. Beim Verkaufen bleibt die Restwartezeit je Art und Pfad bestehen. Unverbrauchte Serien, Zonen und Effekte enden bei Rundenabschluss. Entferne beim Verkauf auch alle noch ausstehenden Angriffe dieser Figur. Für alle übrigen Pfade läuft die vollständige Wirkung automatisch.

## 5 · Die sechs Gelees

![Gelee-Familie, in diesem Abschnitt nur die oberste Reihe verwenden](Bilder/02-Gelees.png)

Die sichtbare Schicht bestimmt sofort Geschwindigkeit, Gesicht und Farbe. Die Schichten liegen in der folgenden Reihenfolge von innen nach außen. Ein Treffer mit D 2 macht aus Traube direkt Limette. Spiele nur einen gemeinsamen Spritzer mit einer zweiten kleinen Farbkante, vergüte beide Schichten. Bei der letzten Schicht verschwindet das Gelee. Nutze keine Lebensbalken für diese sechs Farben.

| Farbe | Schichten | Punkte/s | Bewegung und Gesicht | Platzen |
|---|---:|---:|---|---|
| Kirsche · #F02746 | 1 | 64 | Gemütliches Wippen, ein Auge schmal, Zunge heraus | Drei runde Tropfen springen radial weg und schrumpfen. |
| Orange · #FF8611 | 2 | 72 | Rollt optisch leicht zur Seite und zwinkert | Ein orangener Halbkreis klappt auf und zeigt den roten Kern. |
| Zitrone · #FFDC19 | 3 | 80 | Kurzes Hüpfen, weit offene Augen und lachender Mund | Zwei gelbe Bögen schnellen nach oben, darunter federt Orange hervor. |
| Limette · #83D913 | 4 | 88 | Kippt nach vorn, eine Braue hoch, breites Zahngrinsen | Drei längliche grüne Spritzer ziehen sich vom gelben Kern weg. |
| Blaubeere · #148CFA | 5 | 96 | Flaches schnelles Federn, schräge Brauen und schiefes Lächeln | Ein niedriger blauer Ring zerfällt in vier kleine Tropfen. |
| Traube · #A635ED | 6 | 104 | Ruhiger Blick mit halb geschlossenen Lidern, kräftige seitliche Welle | Die violette Hülle öffnet sich in vier breiten Blättern um den blauen Kern. |

Bewegungen sind optisch. Die Trefferprüfung verwendet die Wegmitte und den unveränderten Fortschritt. Bei dichten Gruppen verschiebe die Darstellung in drei festen, leicht versetzten Spuren um −12, 0 und +12 Punkte. Verwende dafür die Gegnerkennung. Bei sehr hoher Dichte zeichne weniger Gesichter und Spritzer, erhalte aber jede logische Einheit. Kein Zusammenlegen von Gegnern in der Simulation.

## 6 · Rundenplan

Die lokale Datei [Runden-01-40.json](Runden-01-40.json) enthält denselben Plan mit ganzzahligen Millisekunden. Verwende diese Datei nach Validierung als Datenquelle. Kopiere sie bei Bedarf in den Spielordner. Die Gruppen einer Zeile folgen von links nach rechts. Der erste Gegner erscheint bei 0 ms. Der Abstand in Klammern gilt zwischen zwei Gegnern derselben Gruppe. Der erste der nächsten Gruppe erscheint genau 1000 ms nach dem letzten der vorigen. Berechne absolute Sollzeiten vor dem Rundenstart. Bei 70 ms Abstand sind die Sollzeiten 0, 70, 140, 210 ms und die Ausführungszeiten 0, 80, 140, 220 ms. So entsteht kein schleichender Zeitversatz.

Die Spalte „Ziel“ beschreibt die Lernabsicht für die Gestaltung. Verwende sie intern, ohne 40 Erklärfenster einzublenden. Die Runde endet erst, wenn alle Gruppen erschienen und keine Gegner mehr übrig sind.

| Runde | Gruppen mit Abstand in ms | Gegner | Schichten | Ziel |
|---:|---|---:|---:|---|
| 1 | 12 × Kirsche (850) | 12 | 12 | Ein einzelner Nusswerfer kann den Eingang sichern. |
| 2 | 16 × Kirsche (740) | 16 | 16 | Mehr Kirschen zeigen, wie lange ein Ziel in Reichweite bleibt. |
| 3 | 8 × Kirsche (700) → 6 × Orange (920) | 14 | 20 | Die erste Orange gibt beim Treffer eine Kirsche frei. |
| 4 | 10 × Orange (800) → 8 × Kirsche (450) | 18 | 28 | Ein Rest roter Gegner zeigt, warum der zweite Treffer zählt. |
| 5 | 20 × Kirsche (290) → 8 × Orange (760) | 28 | 36 | Der erste Pulk belohnt einen Trommler an der Kehre. |
| 6 | 14 × Orange (640) → 4 × Zitrone (900) | 18 | 40 | Zitrone macht den Unterschied zwischen Schaden und Tempo sichtbar. |
| 7 | 8 × Kirsche (380) → 8 × Zitrone (720) → 8 × Kirsche (380) | 24 | 40 | Ein zweiter Abschnitt fängt übrig gebliebene Kirschen ab. |
| 8 | 22 × Orange (420) | 22 | 44 | Gleichmäßiger Druck macht kurze Ladezeiten wertvoll. |
| 9 | 12 × Zitrone (560) → 10 × Orange (350) | 22 | 56 | Gelbe Gelees kommen weiter als die orange Nachhut. |
| 10 | 16 × Orange (300) → 10 × Zitrone (540) | 26 | 62 | Der erste Ausbau auf Stufe 3 sollte jetzt spürbar sein. |
| 11 | 8 × Zitrone (600) → 6 × Limette (780) | 14 | 48 | Limette läuft schneller und trägt vier Schichten. |
| 12 | 28 × Kirsche (180) → 12 × Zitrone (480) | 40 | 64 | Die kurze rote Welle zeigt die Grenze der Ziele pro Treffer. |
| 13 | 15 × Orange (280) → 12 × Limette (510) | 27 | 78 | Stärkster kann die grünen Gelees zuerst abschälen. |
| 14 | 28 × Zitrone (290) → 12 × Kirsche (160) | 40 | 96 | Eine schnelle Nachhut nutzt lange Nachladezeiten aus. |
| 15 | 18 × Limette (380) → 20 × Orange (220) | 38 | 112 | Vergleiche hohe Einzelschäden mit vielen kleinen Treffern. |
| 16 | 22 × Orange (180) → 22 × Zitrone (260) → 8 × Limette (430) | 52 | 142 | Drei Gruppen prüfen, ob die Verteidigung durchgehend arbeitet. |
| 17 | 12 × Limette (400) → 8 × Blaubeere (620) | 20 | 88 | Blaubeere belohnt einen zweiten Angriffspunkt weiter hinten. |
| 18 | 20 × Zitrone (240) → 15 × Limette (300) → 10 × Zitrone (240) | 45 | 150 | Verlangsamen hält den grünen Kern in der Trommelreichweite. |
| 19 | 12 × Blaubeere (500) → 28 × Orange (160) | 40 | 116 | Nach den blauen Vorreitern lohnt sich wieder Flächenschaden. |
| 20 | 25 × Limette (260) → 12 × Blaubeere (380) | 37 | 160 | Ein guter erster Pfad und ein günstiger Nebenpfad ergänzen sich. |
| 21 | 20 × Zitrone (170) → 13 × Blaubeere (320) → 7 × Traube (480) | 40 | 167 | Traube zeigt erstmals alle sechs Schichten an einem Gegner. |
| 22 | 66 × Kirsche (70) → 46 × Orange (110) → 23 × Zitrone (190) | 135 | 227 | Viele schwache Ziele belohnen eine hohe Treffergrenze. |
| 23 | 20 × Blaubeere (230) → 20 × Limette (170) → 10 × Traube (390) | 50 | 240 | Eine späte violette Gruppe verlangt Reserve am Ausgang. |
| 24 | 43 × Zitrone (120) → 36 × Limette (150) | 79 | 273 | Ein langer Pulk zeigt den Wert der rollenden Nuss. |
| 25 | 23 × Limette (180) → 20 × Blaubeere (190) → 16 × Traube (300) | 59 | 288 | Die Schichten steigen in drei Stufen, plane den nächsten Kauf. |
| 26 | 53 × Orange (70) → 30 × Blaubeere (180) → 16 × Limette (150) | 99 | 320 | Die orange Vorhut kann langsame Großangriffe binden. |
| 27 | 23 × Traube (280) → 40 × Zitrone (110) | 63 | 258 | Erst dicke Schichten, dann ein breiter gelber Schwarm. |
| 28 | 36 × Blaubeere (160) → 23 × Limette (130) → 13 × Blaubeere (150) | 72 | 337 | Die zweite blaue Welle prüft die hintere Verteidigung. |
| 29 | 13 × Traube (250) → 53 × Limette (110) → 16 × Traube (250) | 82 | 386 | Die mittlere Gruppe darf nicht alle Fähigkeiten binden. |
| 30 | 54 × Limette (90) → 43 × Blaubeere (110) → 30 × Traube (170) | 127 | 611 | Der erste große Belastungstest belohnt zwei starke Standorte. |
| 31 | 103 × Zitrone (60) → 52 × Blaubeere (100) | 155 | 569 | Sehr kleine Abstände machen einen zu engen Explosionsradius sichtbar. |
| 32 | 43 × Traube (150) → 52 × Limette (70) | 95 | 466 | Violette Vorhut und grüne Masse verlangen verschiedene Trefferarten. |
| 33 | 39 × Blaubeere (100) → 39 × Traube (140) → 39 × Blaubeere (100) | 117 | 624 | Der starke Mittelteil belohnt einen gezielten Wechsel der Zielwahl. |
| 34 | 103 × Limette (60) → 52 × Traube (140) | 155 | 724 | Wer auf Stufe 5 spart, braucht bis dahin genügend Flächenschaden. |
| 35 | 81 × Blaubeere (70) → 76 × Traube (100) | 157 | 861 | Eine erste Stufe 5 oder mehrere starke Stufen 4 sollen sich auszahlen. |
| 36 | 65 × Traube (100) → 97 × Zitrone (40) → 54 × Blaubeere (70) | 216 | 951 | Zwischen zwei starken Gruppen liegt ein sehr dichter gelber Pulk. |
| 37 | 65 × Blaubeere (70) → 97 × Traube (90) | 162 | 907 | Lange violette Serien prüfen dauerhaft verfügbaren Schaden. |
| 38 | 156 × Limette (40) → 117 × Blaubeere (50) → 65 × Traube (80) | 338 | 1599 | Frühes Bremsen kann mehrere Gruppen vor einer Kehre sammeln. |
| 39 | 65 × Traube (70) → 156 × Blaubeere (40) → 78 × Traube (70) | 299 | 1638 | Zwei violette Blöcke belohnen eine gut getimte zweite Fähigkeit. |
| 40 | 108 × Limette (40) → 108 × Blaubeere (40) → 108 × Traube (60) → 108 × Traube (40) | 432 | 2268 | Die schnellere letzte Traubengruppe verlangt Reserven bis zum Schluss. |

**Kontrollrechnung.** 3.485 Gegner und 15.122 Schichten. Bei vollständiger Abwehr ergeben sich 1.408 + 1.551 + 3.534 = 6.493 Geld aus Treffern sowie 4.440 aus Rundenabschlüssen. Mit Startgeld stehen insgesamt 11.583 zur Verfügung. Vor Runde 10 sind es 1.662, vor Runde 21 sind es 3.878. Ein fehlender oder doppelter Abschlussbonus muss im Test auffallen.

## 7 · Karte Lichtung

Konstruiere eine helle tropische Wiese von 1000 × 560 Kartenpunkten. Der Ursprung liegt links oben, x läuft nach rechts, y nach unten. Verwende eine orthografische Kamera leicht schräg von oben, etwa 58° über dem Boden ohne seitliche Drehung. Projiziere Eingaben mit einem Strahl auf die Bodenebene. Passe den gesamten begehbaren Bereich in die nutzbare Fläche zwischen Statusleiste und unterem Rand ein. Bei abweichendem Seitenverhältnis zeige am Rand mehr Vegetation. Der Weg, die Standflächen und die Reichweiten bleiben unverzerrt.

**Wegmitte von links nach rechts**

(0,145) → (245,145) → (245,393) → (469,393) → (469,121) → (759,121) → (759,363) → (1000,363)

- Kürze an jeder inneren Ecke beide angrenzenden Geraden um 48 Punkte. Verbinde die Schnittpunkte durch eine quadratische Bézierkurve mit der ursprünglichen Ecke als Kontrollpunkt. Unterteile jede Kurve in 16 gleich große Parameterschritte. Addiere die Segmentlängen für eine Wegtabelle mit gleichmäßigem Abstand. Erwartete Länge rund 1653,3 Punkte. Bewege Gelees mit konstanter Weggeschwindigkeit. Nutze dieselbe Mittellinie für Grafik, Bauprüfung und Rollnüsse.
- Sandweg 60 Punkte breit, weicher Rand aus heller Erde, zwei dezente Richtungspfeile beim Aufstellen. Der Eingang ist ein grüner Blätterbogen links. Rechts markiert ein offenes Holztor den Ausgang. Bei Lebenverlust wackelt sein Riegel. Kein unpassierbares Tor vor dem Ziel.
- Einheitlicher Standradius 32. Mittelpunkt mindestens 66 Punkte von der Wegmitte und 32 vom Kartenrand entfernt, Türme mindestens 68 Punkte voneinander entfernt. Prüfe gegen alle geraden und abgerundeten Segmente. Schnappe an gültige Punkte höchstens 10 Kartenpunkte entfernt, wenn die Vorschau dorthin springt. Keine unsichtbaren Hindernisse.
- **(151,228)** ist die erste Empfehlung für den Nusswerfer. Er deckt den Einlauf und die erste Abwärtsstrecke ab. **(357,321)** ist die enge Doppelseite für den Trommler. **(630,224)** lässt die Knallfrüchte auf der oberen und der rechten Strecke einschlagen. **(556,257)** liegt an der Aufwärtsstrecke und eignet sich für den Eisverkäufer. **(850,270)** ist ein Fangplatz vor der letzten Geraden. Halte diese fünf Punkte baubar und teste die tatsächlichen Reichweiten.
- Zwei Palmen bei (48,56) und (952,495), große rote Blüten am unteren linken Rand, Farne oben rechts und ein ferner Wasserfall außerhalb des Wegs. Baue flache Blätter am Spielfeldrand, hohe Stämme nur außerhalb der bebaubaren Zone. Deko innerhalb der Zone weicht der Figur optisch und blockiert nie. Schatten als weiche, flache Flecken unter Figuren. Warmes Licht von links oben, kühle Aufhellung aus der Gegenrichtung, leuchtende Gesichter.
- Blätter bewegen sich um höchstens 3° über 4,8 s, ein Schmetterling schwebt alle 16 s höchstens 2 s am Rand. Eine kurze Lichtreflexion läuft alle 7 s über den Wasserfall. Bei niedriger Bildrate zuerst diese Bewegungen auslassen.

## 8 · Bedienung im iPhone-Querformat

Arbeite in CSS-Pixeln. Plane die Referenzansicht bei 844 × 390 und prüfe zusätzlich 667 × 375, 812 × 375 und 932 × 430 in beiden Querformatlagen. Nutze die tatsächlich sichtbare Fläche, dynamische Browserleisten und alle vier sicheren Ränder. Rechne die folgenden Außenabstände ab der sicheren Fläche. Jedes interaktive Ziel ist mindestens 44 × 44 groß. Blende im Hochformat „Bitte drehe dein iPhone“ ein, pausiere und warte nach dem Drehen auf „Weiter“. Keine erzwungene Drehung voraussetzen.

Oben 48 Höhe für den Status. Rechts 86 Breite für die Affenleiste, bei wenig Platz 72. Die nutzbare Karte endet links der Leiste. Fähigkeiten liegen auf einem unkritischen Wiesenrand, nie vor einem zwingenden Bauplatz. Preis und Lebenszahl stehen auf ruhigen, dunkelgrünen Flächen mit heller, kontrastreicher Schrift. Symbole erhalten deutsche zugängliche Namen. Spieltexte bleiben auch ohne Ton verständlich.

| Element | Platz und Größe | Reaktion |
|---|---|---|
| Spielen | Über dem unteren Rand des Titelbilds, mittig, 164 × 52 | Startet die Lichtung, schaltet Ton nach der Berührung frei und öffnet die Bauphase. |
| Fortsetzen | Bei vorhandenem Spielstand an Stelle von Spielen, 164 × 52 | Lädt den letzten vollständigen Stand in die Bauphase. |
| Neue Partie | Neben Fortsetzen, 144 × 52 | Fragt vor dem Ersetzen eines vorhandenen Spielstands nach. |
| Leben und Geld | Links oben, 8 Abstand, je 88 × 44 | Reine Anzeigen, keine Taste. Abzug färbt die Zahl kurz korallrot, Einnahmen lassen sie einmal federn. |
| Rundenzahl | Oben mittig, 112 × 44 | Zeigt vor dem Start „Runde 1/40“, danach immer die aktive oder nächste Runde. |
| Pause | Oben rechts, 48 × 48 | Stoppt Kampfzeit, Fähigkeiten und Ton sofort und öffnet das Pausenfenster. |
| Vier Affenkarten | Rechte Leiste ab Höhe 52, je 76 × 64 mit 4 Abstand, kompakt 64 × 56 | Bild und Preis sind gemeinsam antippbar. Tippen wählt die Figur, Ziehen nach links startet das Platzieren. Bei Geldmangel steht dort der Fehlbetrag. Vertikales Wischen scrollt die Liste. |
| Start und Tempo | Unten rechts, 68 × 60, kompakt 60 × 52 | Startet die angezeigte Runde. Während der Runde schaltet jedes Tippen 1× → 2× → 3× → 1×. Die Wahl bleibt für die nächste Runde erhalten. |
| Auto | Links neben Start, 58 × 44 | Schaltet automatischen Rundenstart ein oder aus. Anfangs aus. Beim Einschalten startet eine noch ungestartete erste Runde erst nach Start. |
| Klangsturm und Inselwinter | Unten links, je 52 × 52 mit 8 Abstand | Erscheinen nach dem jeweiligen Kauf. Zeigen Symbol, ablaufenden Ring und aufgerundete Restsekunden. Bei Bereitschaft auslösen, bei fehlendem Ziel kurz „Kein Ziel“ anzeigen. |
| Bauen abbrechen | Bei aktiver Platzierung an Stelle von Auto, 58 × 48 | Verwirft die Vorschau kostenfrei und stellt die vorherige Bedienung wieder her. |
| Figur auf Karte | Projizierte Figur mit mindestens 44 × 44 Trefferfläche | Öffnet das Ausbau-Fenster und ihren Reichweitenring. Bei überlappenden Trefferflächen gewinnt der nächste projizierte Fußpunkt. |
| Fenster schließen | Im Ausbau-Fenster oben außen, 44 × 44 | Schließt Fenster und Ring. Ein Tipp auf freie Wiese schließt ebenfalls, eine andere Figur wechselt die Auswahl. |
| Zielwahl | Fensterkopf, 128 × 44 | Öffnet vier Zeilen à 156 × 44 für Erster, Letzter, Nächster, Stärkster. Ein Tipp übernimmt die Wahl sofort. |
| Pfad A, B oder C | Drei Zeilen untereinander, je mindestens 248 × 56 | Das Bild mit 48 × 48 und der Name zeigen beim Antippen die Wirkung, fünf Punkte den Fortschritt. Der Preisknopf rechts mit 76 × 48 kauft nur die nächste Stufe. |
| Verkaufen | Fensterfuß, 134 × 46 mit Rückbetrag | Zeigt „Für … verkaufen?“ mit dem konkreten Betrag sowie Bestätigen und Abbrechen, je 120 × 48. Nur Bestätigen entfernt den Affen. |
| Weiter | Im Pausenfenster mittig, 160 × 48 | Schließt die Pause, verwirft veraltete Gesten und setzt das vorherige Tempo fort. |
| Ton | Unter Weiter, 160 × 48 | Schaltet Geräusche ein oder aus und speichert die Wahl lokal. |
| Bildrate | Unter Ton, 160 × 48 | Schaltet die kleine Messanzeige links unter dem Status um. Sie fängt keine Berührungen ab. |
| Neu starten | Unter Bildrate, 160 × 48 | Öffnet die Rückfrage „Partie neu starten?“ mit Neu starten und Abbrechen, je 120 × 48. |
| Nochmal und Zum Titel | Im Ergebnisfenster, nebeneinander, je 132 × 48 | Starten eine frische Partie oder kehren zum Titel zurück. Zeige Sieg oder Niederlage, erreichte Runde, Restleben und entfernte Schichten. |

**Platzieren.** Erfasse den aktiven Finger über Pointer Events. Ab 8 px überwiegend vertikaler Bewegung in der Leiste scrollen, bei Bewegung in die Karte ziehen. Ein kurzer Tipp aktiviert alternativ „Affe wählen, Bauplatz tippen“. Beim Ziehen liegt der projizierte Fußpunkt 56 px oberhalb des Fingers. Reduziere den Versatz am oberen Rand, damit alle Plätze erreichbar bleiben. Ring und Häkchen werden bei gültigem Ort grün, Kreuz und Ring sonst rot. Das Loslassen auf dem gezeigten gültigen Ort baut genau einmal. Beim alternativen Tippen gilt der angetippte Ort direkt. Im Abbruchfall, bei zweitem Finger, unterbrochener Geste, Drehung oder ungültigem Ort kein Geld abziehen. Zoomen und Seitenscrollen nur auf der Spielfläche unterdrücken. Während des Bauens dürfen Kampf und Geldfluss weiterlaufen. Prüfe beim Buchen erneut.

**Ausbau-Fenster.** Der angetippte Affe steht links der Kartenmitte, also öffnet das Fenster rechts und ersetzt dort die Leiste. Steht er rechts, öffnet es links. Breite 280 bis 324, auf schmalen Geräten höchstens 48 % der sicheren Breite. Nutze die volle sichere Höhe unter dem Status und bei Bedarf internes Scrollen. Zeige im Kopf Porträt, Name, entfernte Schichten und Zielwahl. In der Zeile bleiben Preis und Stufen immer sichtbar. Zeige bei gesperrten Käufen den konkreten Grund „Zwei Pfade belegt“, „Nebenpfad endet bei 2“, „Stufe 5 steht schon“ oder den fehlenden Geldbetrag. Stufe 5 zeigt nach Kauf „Voll ausgebaut“. Ein geöffnetes Fenster darf die Kontrolle über Start und Pause nicht verlieren. Bei Bedarf verlege Start in den Fensterfuß. Blende verdeckte Fähigkeitstasten oberhalb des freien gegenüberliegenden Kartenrands ein.

**Automatik und Sicherung.** Bei Auto beginnt nach 1,50 echten Sekunden die nächste Runde. Zeige eine ablaufende Linie im Startknopf. Offene Kaufdialoge, aktives Ziehen und Pause halten den Countdown an. Bei Wechsel in den Hintergrund pausieren, Ton ausblenden, keine verstrichene Zeit nachsimulieren. Nach jedem erfolgreichen Abschluss erst Bonus verbuchen, dann den vollständigen Spielstand sichern, dann Auto zulassen. Speichere auch Änderungen in der Bauphase. Für den Start einer Runde sichere den Zustand nach den letzten Baukäufen vor dem ersten Gegner. Bei Abbruch mitten im Kampf setze an diesem Rundenanfang wieder an. Keine während der Runde verdienten Beträge oder gekauften Ausbauten doppelt übernehmen.

Speichere versioniert mit zwei wechselnden lokalen Ständen, prüfe sie beim Laden und nutze bei beschädigtem letzten Stand die ältere gültige Fassung. Sichere Runde, Phase, Leben, Geld, Positionen, Kennungen, Kaufkosten, Stufen, Zielwahl, Trefferzähler, relevante Angriffszyklen, Restwartezeiten, Zufallszustand falls verwendet, Auto und Tempo. Behalte Tonwahl getrennt. Bei nicht verfügbarem Speicher zeige „Speichern gerade nicht möglich“ und lasse die Partie spielbar. Markiere abgeschlossene oder verlorene Partien eindeutig. Runde 41 darf hier niemals starten.

## 9 · Spielgefühl, Ton und Einstieg

Zeiten für Angriffe gelten bei 1×. Kampfeffekte folgen dem Spieltempo, kurze Eingaberückmeldungen und Töne der Echtzeit. Keine grafische Animation entscheidet über Schaden oder Kontostand.

| Ereignis | Ablauf |
|---|---|
| Aufstellen | Nach 0,00 s bestätigen, bei 0,06 s auf 112 % wachsen, bei 0,16 s weich bei 100 % ankommen. Ein kurzer Holzklack mit fallender Tonhöhe begleitet das Aufsetzen. |
| Angriff | Bis zu 0,10 s vor einem erwarteten Angriff ausholen, bei 0,00 s zuschlagen oder werfen, bis 0,12 s zurückfedern. Reine Flugspuren dürfen höchstens 0,08 s nachlaufen. Bei sofortigem Erstschuss das Ausholen auslassen. |
| Treffer | Bei 0,00 s Schicht abrechnen und Gelee auf 118 % Breite und 78 % Höhe stauchen. Bei 0,04 s alte Hülle ablösen, bei 0,09 s neuen Kern auf 108 % Höhe strecken, bei 0,16 s in Ruhelage. Füße beziehungsweise Unterkante bleiben auf dem Weg. |
| Plopp | Eine kurz gefilterte Sinuswelle steigt in 0,025 s von 320 auf 510 Hz, fällt bis 0,075 s auf 235 Hz und klingt in 0,095 s aus. Letzte Schicht bekommt einen zweiten leisen Luftimpuls von 0,03 s. |
| Kette | Bei weiteren Treffern binnen 0,16 s Echtzeit die nächste Plopp-Frequenz je Ereignis um 5 % anheben, höchstens acht Schritte. Nach 0,24 s Ruhe zurücksetzen. Dazwischen die Stufe beibehalten. Treffer innerhalb 0,04 s bündeln, höchstens sechs gleichzeitige Stimmen, Ausgabe begrenzen. |
| Waffen | Die Nuss macht ein kurzes trockenes Tock, die Trommel einen 0,12 s langen gedämpften Impuls von 150 auf 75 Hz, die Frucht 0,13 s tief gefiltertes Rauschen und das Eis ein 0,09 s helles Klicken. Alle bleiben leiser als die Plopps. |
| Ausbau | Kauf sofort buchen. Bei 0,05 s Figur kurz zusammendrücken, bei 0,12 s Ausrüstung tauschen, bis 0,22 s auf 112 % aufrichten und bis 0,34 s normalisieren. Ein heller Doppelklick und ein Ring in der Pfadfarbe bestätigen den Kauf. |
| Leben verloren | Riegel und Lebensanzeige wackeln 0,15 s um höchstens 3 px. Spiele einen gedämpften, fallenden Impuls. Bei mehreren Verlusten in 0,25 s nur eine Rückmeldung mit Summe. |
| Rundenende | Bei 0,00 s Ergebnis prüfen und sichern. Nach 0,12 s Bonuszahl einblenden, nach 0,36 s in die Geldanzeige ziehen, bei 0,70 s ausblenden. Bei manuellem Start bleibt der Knopf sofort bedienbar. |
| Sieg | Nach dem letzten beseitigten oder entkommenen Gelee der Runde 40 bei Restleben über null das Spiel abschließen. Affen jubeln versetzt über 0,60 s. Nach 0,80 s erscheint das Ergebnis. Keine anschließende Kampfphase. |

**Die ersten fünf Minuten.** Nutze Ereignisse als Auslöser. Die Zeitfenster zeigen das gewünschte Tempo bei 1×. Wer schneller lernt, wird nicht aufgehalten. Alle Hinweise nur einmal, höchstens einer gleichzeitig und durch passende Handlung sofort ausblenden.

- **0:00–0:25** – Ein animierter Rand um den Nusswerfer und ein heller Baukreis bei (151,228). Ein Satz „Zieh mich auf die Wiese.“ Der Spieler darf stattdessen einen anderen Affen wählen.
- **0:25–1:00** – Nach dem Bau pulsiert Start zweimal. Beim ersten Treffer sind Hülle und Farbwechsel gut sichtbar. Keine automatische Kamerafahrt und kein erzwungener Kauf.
- **1:00–2:00** – Sobald Geld für den Trommler reicht, blinkt der Platz (357,321) kurz mit „Hier treffe ich beide Seiten.“ Nur zeigen, wenn er noch frei ist. Beim ersten orangefarbenen Gelee „Orange hat zwei Schichten.“
- **2:00–3:00** – Bei einem bezahlbaren Ausbau den gewählten Affen kurz hervorheben. „Tippe mich zum Ausbauen an.“ Bei der ersten zweiten Pfadwahl die spätere Sperre vor dem Kauf im Fenster anzeigen.
- **3:00–4:00** – Erreicht ein Gegner die hintere Hälfte, kurz „Erster schützt den Ausgang“ direkt neben der Zielwahl zeigen. Wird alles früh abgefangen, stattdessen die Tempotaste einmal hervorheben.
- **4:00–5:00** – Beim ersten bezahlbaren dritten Ausbau seinen Effekt im Fenster vorführen. Bei gewähltem A-Pfad die Rollrichtung als kleine Linie auf dem Weg zeichnen. Danach keine weiteren Pflichttexte. Keine Bedienung wird durch einen Hinweis blockiert.

## 10 · Speicherbedarf, Bildrate und Offline-Betrieb

- Halte die Simulation frei von DOM, three.js, Audio und Echtzeituhr. Ein Spielbefehl trägt Simulationsschritt, Spielerkennung, laufende Nummer, Aktion und Parameter. Leite Grafiken und Töne aus Ergebnisereignissen ab. Dieselbe Eingabefolge muss bei 1×, 2× und 3× denselben Endzustand ergeben.
- Verwende einen Zeitakkumulator und simuliere in 20-ms-Schritten. Bei Rückstand reduziere Zeichenaufwand, überspringe keine Kampfberechnungen. Berechne beim Zeichnen eine weiche Zwischenposition. Entferne beim Pausieren die vergangene reale Pausenzeit aus dem Akkumulator.
- Nutze für Gelees eine gemeinsame leicht abgeflachte Kugelgeometrie mit Instanzen. Realisiere Glanz über einfache Farbverläufe, Randlicht und einen hellen Reflex. Simuliere Durchsichtigkeit ohne kostspielige Lichtbrechung. Gesichter über ein eigenes kleines, selbst erzeugtes Texturatlas oder instanzierte Flächen. Nutze feste Speicherpools und gemeinsame Materialien für Spritzer, Schatten, Geschosse und Reichweiten. Keine eigene Lichtquelle je Effekt.
- Verwende eine Wegtabelle mit Streckenwerten und ein räumliches Raster für Zielsuche. Bei statischen Türmen lassen sich die erreichbaren Wegabschnitte vorab bestimmen. Vermeide pro Turm und Bild neu sortierte Kopien aller Gegner. Bei dichtem Gedränge priorisiere die vordersten Gesichter und die tatsächlich getroffenen Gegner.
- Starte mit Pixeldichte höchstens 1,5, höchstens 80 aktiven Spritzern und 40 kurzen Flugspuren. Bei unter 35 Bildern/s über 2 s zuerst Dekobewegung abschalten, dann Spritzer auf 32 begrenzen und Pixeldichte bis 1,0 senken. Erst nach 8 s stabil über 50 Bildern/s stufenweise wieder erhöhen. Erhalte Reichweiten, Farben, Gesichter an der Front und Eingabe.
- Miss Bildrate, 95. Perzentil der Framezeit, aktive Gegner, Zeichenaufrufe und Simulationsrückstand. Ziel sind möglichst 60 Bilder/s und wenigstens 30 im dichten Finale auf dem tatsächlich geprüften iPhone. Protokolliere Gerät, System, Browser, Tempo und Rundennummer. Eine Desktop-Simulation oder ein emulierter Bildschirm belegt keine iPhone-Leistung.
- Richte ein lokales Web-App-Manifest mit Querformatwunsch, eigenem App-Symbol und einem versionsgebundenen Service Worker ein. Speichere Startseite, lokale Module, three.js-Bibliothek, Rundendaten, Schriften soweit verwendet, Titelbild und Symbol vollständig im Offline-Cache. Zeige „Offline bereit“ erst nach erfolgreicher Prüfung. Tausche die Cache-Version zwischen Partien aus, vermeide gemischte Modulversionen. Kein Laden der großen Figurenblätter im Spielbetrieb.
- Teste Fehlerpfade bei fehlender Grafikunterstützung, verlorenem WebGL-Kontext und abgebrochenem Laden. Stelle Ressourcen aus dem Spielzustand wieder her oder biete einen Neustart ab der zuletzt gesicherten Runde mit verständlichem Fehlertext an.

## 11 · Prüfen und ausbalancieren

### Zwei konkrete Referenzpartien

Für diese Fassung wurde vorab ein vereinfachtes Rechenmodell mit genau den unten aufgeführten Käufen ausgeführt. Es bildet drei Affen, Weg, direkte Treffer, Walzen und Explosionsradien ab. Es enthält keine vollständige Browserdarstellung, keine Eiszustände und keinen iPhone-Test. Die Resultate dienen zur Fehlersuche. Spiele beide Folgen in der tatsächlich gebauten Simulation erneut durch. Nutze 150 Leben und alle Ziele auf Erster. Kaufe vor jeder Runde in der angegebenen Reihenfolge so viele nächste Einträge wie bezahlbar, überspringe keinen Eintrag und kaufe während der Runde nichts.

| Vor Runde | Gemeinsame Käufe beider Partien |
|---:|---|
| 1 | Nusswerfer bei (151,228) |
| 2 | Trommler bei (357,321) |
| 3 | Nusswerfer A1 |
| 5 | Nusswerfer A2 |
| 10 | Nusswerfer A3 |
| 14 | Böllerwerfer bei (630,224) |
| 15 | Böllerwerfer A1 |
| 16 | Böllerwerfer A2 |
| 19 | Böllerwerfer A3 |

| Variante | Fortsetzung der Kaufreihenfolge | Ergebnis im vereinfachten Modell |
|---|---|---|
| Große Nuss | Vor 24 Nusswerfer A4, vor 34 Nusswerfer A5 und B1, vor 35 Nusswerfer B2 | Sieg, 140 Leben und 3.800 Geld übrig |
| Große Explosion | Vor 24 Böllerwerfer A4, vor 35 Böllerwerfer A5 und C1, vor 36 Böllerwerfer C2, vor 38 Nusswerfer A4 | Sieg, 144 Leben und 2.341 Geld übrig |

Im Vorabmodell wurden für Reichweiten die jeweils abgerundeten Wegpunkte benutzt. Geld floss für diese beiden Tests erst zur nächsten Bauphase, weil während des Kampfs nichts gekauft wurde. Geringe Abweichungen sind möglich. Prüfe bei größeren Abweichungen zuerst Zeitrundung, Trefferrichtung, Zielgrenzen und Mehrfachbelohnungen. Erzeuge kein Skript, das die erwarteten Ergebnisse unabhängig von der wirklichen Simulation meldet.

### Ausgleich der Schwierigkeitskurve

Behalte eine gut gesetzte, einfache Eröffnung in Runde 1–3 bei. Runde 5 soll einen zweiten Affen oder eine Verbesserung sinnvoll machen. Mit zwei Affen und gezieltem Sparen soll Stufe 3 um Runde 9–11 möglich sein. Der erste spürbare Druck soll zwischen Runde 15 und 20 entstehen. Stufe 5 soll bei konzentrierten Käufen ungefähr in Runde 31–36 erreichbar sein. Gute Platzierung darf auf Leicht einen deutlichen Vorteil geben. Die Schlussgruppe muss trotz dieses Vorteils als Welle erkennbar bleiben.

Die Vorabpartien behalten viel Geld. Prüfe deshalb, ob der Unterschied zwischen guten und schlechten Käufen groß genug ist. Verändere bei Bedarf zuerst einzelne Preise, Treffergrenzen oder Gruppenabstände um 5–10 % und wiederhole alle Tests. Ändere pro Vergleich nur eine Einflussgröße. Dokumentiere Ausgangswert, neuen Wert, beabsichtigtes Spielgefühl und gemessene Wirkung. Synchronisiere geänderte Rundendaten mit der tatsächlich ausgelieferten Tabelle. Die spätere Endform soll auf Schwer ab Runde 60–65 finanzierbar sein. Halte die Einkommensregeln pro Rundenbereich konfigurierbar, ohne diese Endform jetzt zu bauen.

### Abnahme vor der Übergabe

- [ ] Prüfe mit automatisierten Tests 4 Grundaffen, 12 Pfade, 60 eindeutige Käufe, 40 fortlaufende Rundennummern, 6 Grundfarben und die Ausgangssummen vor dem Balancing. Zeige bei einer Differenz die erste abweichende Runde.
- [ ] Teste für jeden der zwölf Hauptpfade Stufe 5 allein und mit beiden erlaubten Nebenpfaden jeweils auf Stufe 1 und 2. Das ergibt 60 Endkonfigurationen. Prüfe zusätzlich beide Kaufreihenfolgen für denselben Endzustand, die Sperre des dritten Pfads, eine zweite Stufe 3, eine doppelte Stufe 5, Verkauf und Wiederkauf.
- [ ] Prüfe, dass ein einzelner Treffer mit D 9 auf ein Kirschgelee exakt eine Schicht vergütet. Traube nach D 2 ist Limette mit Tempo 88. Eine entkommene Blaubeere kostet fünf Leben. Ein Ausbruch bei genau null verbleibenden Leben zählt als Niederlage.
- [ ] Prüfe Zielwechsel bei gleich weit gelaufenen Gelees, Walzen in der Kehre, gleichzeitige Zonen, Rückstoß am Eingang, zwei Eisverkäufer, ablaufende Marken, Sturm bei Pause und einen Verkauf während einer Schussserie. Niemand darf dauerhaft eingefroren bleiben.
- [ ] Spiele beide Referenzfolgen sowie eine Kombination aus Eisverkäufer A3 und Trommler C3 mit späteren eigenen Käufen. Protokolliere das Ergebnis. Suche mindestens drei gewinnbare Strategien, darunter eine mit Eis. Prüfe als Gegenprobe eine Partie komplett ohne Türme und eine ohne jeden weiteren Kauf nach dem ersten Nusswerfer.
- [ ] Simuliere zusätzlich je Strategie 25 reproduzierbare Varianten mit leicht verschobenen, gültigen Standorten und veränderten Kaufzeitpunkten. Vergleiche Siegquote, erste verlorene Leben, Restgeld, erste Stufen 3 und 5. Änderungen am Schwierigkeitsgrad dürfen nicht nur eine einzige ideale Aufstellung belohnen.
- [ ] Spiele identische Befehlsfolgen in allen drei Geschwindigkeiten ab. Vergleiche pro Runde Gegnerzahl, Leben, Käufe, Geld, Treffer, Positionen und Wartezeiten. Sichere und lade vor Runde 10, 21, 31 und 40 sowie nach dem Sieg. Kein doppeltes Geld, keine Runde 41.
- [ ] Prüfe auf jeder Zielgröße die vier Affenkarten, Wisch- und Zieherkennung, Alternativtippen, Abbruch, alle vier Zielarten, Pfadkauf mit leerer Kasse, Verkauf, Pause, Tempo, Auto und beide Fähigkeiten. In keiner Lage darf eine sichere Bildschirmkante einen Knopf abschneiden. Teste eine Drehung während des Ziehens.
- [ ] Vergleiche die vier Grundsilhouetten bei kleiner Darstellung mit Bild 01. Prüfe für jede der 60 Stufen einen sichtbaren Vorher-Nachher-Unterschied und bei Nusswerfer A den Verlauf von Bild 03. Jede Farbe soll bei ausgeschaltetem Ton erkennbar platzen.
- [ ] Führe in den internen Tests einen Belastungslauf mit 400 gleichzeitig aktiven Gegnern aus. Dies bleibt ein Entwicklertest außerhalb des Spielmenüs. Miss zusätzlich Runde 40 bei 1× und 3×, zehn Neustarts, Speicherauslastung und Tonspitzen. Prüfe den echten Offline-Neustart nach einem vollständigen Online-Aufruf.
- [ ] Veröffentliche den fertigen Schritt über den vorhandenen autorisierten Projektweg, wenn Zugang und Ziel eingerichtet sind. Prüfe die Zieladresse nach Veröffentlichung, spiele die erste Runde dort und kontrolliere das Laden ohne Netz. Falls Zugang, Gerät oder Ziel fehlen, liefere den vollständig getesteten lokalen Stand mit genauer Startanleitung und nenne offen den ausstehenden Nachweis. Keine erfundene URL oder erfundenen Messwerte.

**Abschluss für den Eigentümer.** Fasse in wenigen deutschen Sätzen zusammen, wo er spielen kann, wie er auf dem iPhone startet, welche Strategien gewonnen haben, welche Werte du verändert hast und was noch offen ist. Lege die ausführlichen Testresultate im Projekt ab. Beende die Arbeit nach diesem Abschnitt und warte auf den nächsten Auftrag.

## 12 · Bilddateien und ihre Verwendung

Die relativen Verweise funktionieren aus dem entpackten Ordner. Lies die Bilddateien direkt, wenn dein Editor keine Markdown-Vorschau anzeigt. Die ersten drei Referenzen stehen in Abschnitt 2 und 5.

### Direkt im Spiel verwenden

![Titelbild der Lichtung](Bilder/04-Titel.png)

Nutze für den Titel die freie Himmelsfläche oben mittig. Setze „Jungle Pop Defense“ als getrennten Schriftzug über das Bild. Passe die Illustration proportional ein. Bei breiteren Bildschirmen verlängere die Randfarbe oder Vegetation, ohne Köpfe anzuschneiden. Das Titelmotiv zeigt Kiko als Vorschau. Er ist in diesem Abschnitt noch nicht spielbar.

![Quadratisches App-Symbol](Bilder/05-Icon.png)

Nutze die quadratische Vorlage ohne vorgestanzte Rundungen für App-Symbol und lokale Icon-Varianten. Bewahre die Originaldatei unverändert. Leite benötigte kleinere Bildgrößen einmalig beim Erstellen des Projekts ab. Das Spiel benötigt dafür keinen Build-Schritt.

### Für spätere Aufträge aufbewahren

Die folgenden Referenzen gehören nicht zum Spielumfang von Teil 1. Lade sie weder beim Start noch während einer Partie. Sie legen die gemeinsame Gestaltung der späteren Figuren fest.

![Die drei Magier und der Himmelsweber mit Sternenrochen](Bilder/06-Himmelsweber.png)

![Kiko, Pepita, Bruno Brocken, Suri und Professor Zwirbel](Bilder/07A-Helden.png)

![Käpt’n Koralle, Luna, Mambo, Echo und das Duo Pip und Pop](Bilder/07B-Helden.png)
