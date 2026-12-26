# Jungle Pop Defense · Animationen und Übergänge

## Auftrag an Claude Code

Ergänze die bestehende iPhone-Querformatversion um die folgenden acht Animationen. Prüfe zuerst, welche davon bereits vorhanden sind. Nutze das vorhandene Menü, die Figurenmodelle, den Spielzustand und die lokale Grafiktechnik weiter. Bewahre Spielregeln, Preise, Spielstände und Freischaltungen. Die Zeiten sind Startwerte in Millisekunden. Teste die Abläufe bei normalem und schnellem Tippen.

Die Bilder liegen in den separaten Paketen für das Menü (45–54) und die Karten (55–64). Die Nummern beziehen sich auf die Dateinamen. Die Entwürfe 45, 47, 49, 50 und 51 zeigen das gewünschte Ergebnis. Ihre Knöpfe, Figuren und Texte sind fest ins Bild gemalt. Verwende sie als Vorlagen. Baue bedienbare Elemente und bewegliche Objekte separat auf. Die Hintergründe 46 und 48 sind leer. Bild 52 liefert leere Bedienelemente, 53 die Symbole und 54 den transparenten Vorhang. Verwende echte Werte aus dem Spiel. Alle Zeitangaben unten sind unabhängig von der Kampfgeschwindigkeit.

## 1 · Das Dorf lebt

Orientiere dich an Bild 45 und lege den gewählten Helden als eigenes 3D-Modell vor das Dorf aus Bild 46. Bei Kiko bewegt sich die Schwanzspitze in 2,8 Sekunden einmal locker hin und zurück. Drehe zwei bis drei Schwanzsegmente nacheinander um höchstens 5 Grad. Die Füße bleiben stehen. Andere Helden nutzen ihre eigene Ruhebewegung.

Lass zwei oder drei separate Blätter am Bildrand um ihren Stiel schwingen, jeweils um 2 bis 3 Grad in 4 bis 6 Sekunden. Die Gelees rechts blinzeln unabhängig voneinander alle 3 bis 7 Sekunden. Die Augen schließen sich in 60 ms und öffnen sich in 90 ms. Halte die Fläche um „Spielen“ frei. Pausiere die Bewegungen, sobald das Dorf verborgen ist.

## 2 · Der Blättervorhang wechselt den Bereich

Teile Bild 54 an seiner senkrechten Mitte in zwei separat verschiebbare Hälften. Im Original mit 1846 × 852 Pixeln beginnt die rechte Hälfte bei x = 923. Nutze zwei Ausschnitte derselben Textur. Hänge die Außenkanten bündig an den Bildschirmrand und clippe alles außerhalb der Ansicht.

- **0–250 ms** · Links schieben sich Blätter von links nach rechts, rechts von rechts nach links. Die Bewegung läuft zur Mitte hin weich aus.
- **Bei 250 ms** · Tausche die Ansicht erst bei vollständig verdecktem Bildschirm. Das Originalbild hat in der Mitte einen durchsichtigen Spalt. Verlängere jede Hälfte auf etwa 88 % der Bildschirmbreite und lasse die inneren Ränder überlappen. Blende von 170 bis 250 ms direkt unter den Blättern eine dunkelgrüne Fläche bis zur vollständigen Deckung ein. So bleibt auch bei kleinen Lücken der Wechsel unsichtbar.
- **250–550 ms** · Beide Hälften gleiten nach außen. Blende die grüne Fläche in den ersten 80 ms dieser Bewegung aus. Entferne danach die unsichtbare Ebene aus der Eingabeverarbeitung.

Bereite die Zielansicht vor dem Schließen vor. Bei längerer Ladezeit bleibt der Vorhang bis zum ersten fertigen Bild geschlossen. Bei einem Ladefehler öffnet er sich wieder zur bisherigen Ansicht. Nutze ihn für große Bereichswechsel. Für Kurse, Karten im Album und Helden genügt die jeweilige kurze Bewegung unten.

## 3 · Lernen in der Akademie

Lege in Bild 48 die sechs Äste und die Kurswahl als eigene Elemente an, wie in Bild 47. Zeige im Grund- und Aufbaukurs jeweils zwei Ketten mit drei Feldern und einer gemeinsamen Krone. Der Meisterkurs zeigt drei Ketten mit vier Feldern und einer gemeinsamen Meisterkrone. Jeder Kurs passt ohne Scrollen auf eine Seite.

Das ausgewählte lernbare Feld pulsiert in 1,6 Sekunden sanft zwischen 100 und 104 % Größe. Nach einem bestätigten Kauf leuchtet es 120 ms golden auf. In den nächsten 280 ms wandert ein Lichtpunkt entlang der Verbindung zum nächsten Feld. Dessen Ring leuchtet zum Abschluss 120 ms auf. Behalte das Gold für gelernte Felder und die Schlösser für gesperrte Felder bei.

Leite die Freigabe immer aus dem gespeicherten Zustand ab. Die Krone öffnet sich erst nach allen Kettenenden. Nach dem vierten gelernten Feld im Grund- oder Aufbaukurs leuchtet der neu verfügbare Kursreiter kurz auf, ohne die Seite automatisch zu wechseln. Bei fehlenden Mitteln bleibt die Verbindung unverändert. Hebe nur die fehlende Währung hervor.

## 4 · Kurse wechseln

Die Wissensfelder gleiten bei einem Wechsel zum nächsten Kurs innerhalb von 200 ms nach links. Gleichzeitig kommt die neue Gruppe von rechts herein. Beim Zurückwechseln kehrt sich die Richtung um. Ein Weg von 12 % der Breite des mittleren Bereichs reicht in Verbindung mit einer weichen Überblendung aus. Beschneide die Bewegung auf den mittleren Bereich. Astwahl, Kursschalter und Guthaben bleiben stehen. Ersetze den Inhalt der Detailtafel passend zum neuen Kurs und verhindere Käufe für das zuvor angewählte Feld.

## 5 · Im Sammelalbum blättern

Nutze den Aufbau aus Bild 49. Eine Seite mit vier Karten dreht sich innerhalb von 350 ms um den inneren Buchrand. Vorwärts blättert die rechte Seite nach links, rückwärts die linke nach rechts. Lasse einen weichen Schatten am Falz mitwandern. Tausche die sichtbare Kartenseite beim Erreichen der Kante nach 175 ms aus. Rückseiten tragen keine spiegelverkehrten Zahlen. Rahmen, Ausbaustufen und Anzahl bleiben an der richtigen Karte. Mit nur einer Doppelseite entfällt das Blättern.

## 6 · Helden auf das Podest holen

Verwende Bild 51 als Orientierung. Der Spieler tippt ein Podest an. Die ausgewählte Figur geht 50 ms leicht in die Knie, springt 200 ms in einem kleinen Bogen zum mittleren Podest und federt dort 50 ms ab. Die höchste Stelle liegt etwa 8 % der Bildhöhe über der direkten Verbindung. Die vorige Figur kehrt gleichzeitig auf ihren Platz zurück. Bei den Zwillingen bewegen sich beide gemeinsam.

Bei gesperrten Helden ist die farbige Mitte eine Vorschau. Auf dem kleinen Podest bleiben Schloss und Preis. Nur ein erfolgreicher Kauf schaltet den Helden frei. Name, Fähigkeiten und Kaufknopf gehören jederzeit zur angezeigten Figur.

## 7 · Eine Belohnung aus der Truhe holen

Orientiere dich an Bild 50. Verwende Truhenkörper und Deckel als getrennte Teile mit Scharnier oder wechsle zwischen den beiden Truhensymbolen aus Bild 53. Verwende die tatsächlich gewonnene Karte aus dem Spiel.

- **0–160 ms** · Die geschlossene Truhe wackelt zweimal leicht um höchstens 3 Grad.
- **160–320 ms** · Der Deckel klappt auf. Ein warmer Lichtschein wird sichtbar.
- **320–700 ms** · Die Karte steigt um rund ein Viertel der Bildhöhe aus der Truhe, wächst von 65 auf 100 % und richtet sich gerade aus. Bis zu acht Goldnüsse fliegen zeitversetzt in kurzen Bögen zum Zähler.
- **700–850 ms** · Die Karte kommt sanft zur Ruhe. Der Knopf „Einsammeln“ ist deutlich sichtbar. Ein früher Tipp darf den Ablauf direkt zum Endzustand springen lassen.

Verwende pro Belohnung eine stabile Kennung. Tippen, Überspringen und Neuladen dürfen dieselbe Belohnung nur einmal verbuchen. Falls „Qual der Wahl“ zwei Karten anbietet, zeige beide zur Auswahl. Die Entscheidung bleibt beim Spieler.

## 8 · Von der Kartenwahl in die Partie

Verwende die gewählte Karte aus 55–64 oder eine vorhandene Karte. Starte die Bewegung, sobald das Spielfeld bereit ist. Die Kamera fährt in 420 ms von einer leicht erhöhten Übersicht zur normalen Spielansicht. Bei einem flachen Kartenbild wächst alternativ die Kartenkachel aus ihrer Position in der Auswahl passgenau in die freie Spielfläche. Behalte die Proportionen bei. Ein- und Ausgänge bleiben sichtbar.

Ab 180 ms gleiten Statusleiste, Affenleiste und untere Bedienelemente vom jeweils nächsten Rand heran. Nach insgesamt 420 ms sind Kamera und Trefferflächen an ihren endgültigen Positionen. Vermeide einen zusätzlichen Vorhang während dieser Kamerafahrt. Die erste Runde folgt der bestehenden Startregel. Die Animation darf weder einen Kauf noch eine Runde auslösen.

## Abnahme auf dem iPhone

- Teste bei 844 × 390 Punkten im Querformat und mit abweichenden Seitenverhältnissen. Beachte die tatsächlichen sicheren Bildschirmränder. Bewegte Verzierungen dürfen keine Berührungen abfangen.
- Prüfe zehn schnelle Wechsel zwischen Dorf, Akademie und Album. Nach jedem Wechsel ist genau eine Ansicht aktiv. Keine alten Timer, Gesten, Figuren oder unsichtbaren Sperrflächen bleiben zurück.
- Schalte während eines Kurswechsels und während einer Belohnung kurz in den Hintergrund. Nach der Rückkehr stimmen Anzeige, Kartenbestand und Guthaben. Jeder Kauf wird höchstens einmal ausgeführt.
- Bei reduzierter Bewegung ersetze Sprünge, Zoom, Pulsieren und Vorhang durch eine Überblendung von höchstens 100 ms. Die gleichen Informationen und Schaltflächen bleiben erreichbar.
- Verwende vorhandene lokale Ressourcen, zeitbasierte Animation und wiederverwendbare Objekte. Prüfe die Bildrate auf dem tatsächlichen Gerät, soweit verfügbar. Berichte kurz, was umgesetzt wurde, was getestet wurde und welche Prüfungen noch offen sind.
