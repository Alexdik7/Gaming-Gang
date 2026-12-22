# Styleguide – MECHA BLAST

## Bildsprache
- **3D-Cartoon:** klare Grundformen, abgeschrägte Kanten, kräftige Flächenfarben. Roboter mit Lack-Glanz
  und weichen eingebackenen Schatten, Gegner ebenso, aber kantiger und in Eisen + einer Warnfarbe je Typ; leuchtende Energieteile.
- **Lesbarkeit zuerst:** Jede Roboterklasse hat eine Leitfarbe und eine eigene Silhouette.
  FLITZ = Cyan/Weiß, BOLLWERK = Orange/Anthrazit, FUNKE = Grün/Creme, LUCHS = Rosa/Flieder. Gegner = Rost, Violett, Rot.
- **Pfadfarben:** A = Gelb `#ffd23f`, B = Rot `#ff5a4e`, C = Cyan `#3fe0ff`. Bauteile eines Pfads tragen dessen Akzent.
- **Schaden ohne Blut:** Funken, Rauch, Öl, Schrauben und Platten, Explosionen, Lichtbögen.

## Oberfläche
- Farben: Grund `#0b1020`, Fläche `#131c36`, Linie `#2b3a66`, Text `#e9f1ff`, Akzent `#3fe0ff`, Gold `#ffd23f`, Gefahr `#ff5a4e`, Gut `#59f08a`.
- Schrift: System-Schrift, fett und gesperrt für Überschriften (offline-fähig, keine Schrift-Downloads).
- Form: abgeschnittene Ecken (Sci-Fi-Panel), 2 px Leuchtkante, dunkles Glas.
- Karte bleibt frei: schmale Leiste oben, schmale Roboterleiste am Rand, Upgrade-Fenster nur bei Auswahl und
  auf der dem Roboter abgewandten Seite.
- Jede Schaltfläche: Hover, Druck (skaliert 0,96), aktiv, gesperrt (entsättigt), Ton.
- Kleinste Schrift 11 px, kleinste Tippfläche 40 px.

## Bewegung
- Roboter landen als Kapsel und entfalten sich (0,9 s).
- Upgrades: Bauteil fährt federnd aus, Funken, Ring in Pfadfarbe.
- Angriffe: Vorlauf (Zielen) → Abschuss mit Rückstoß → Nachlauf. Projektil startet an der Mündung.

## Ton
Alles per WebAudio erzeugt. FLITZ: helle, kurze Impulse. BOLLWERK: tiefe Schläge und Zischen. FUNKE: weiche Sinus-Klänge. LUCHS: harter, kurzer Knall.
