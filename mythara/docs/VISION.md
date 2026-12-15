# MYTHARA – Das Erbe der Sturmwächter

Neues Kreaturen-Abenteuer, komplett eigenständig (eigene Welt, Kreaturen, Grafik, Technik). Kein Fork von Sternflut.
Messlatte: Es soll sich anfühlen wie ein großes Handheld-Abenteuer – aber mit eigenem, modernem Look.

## Stil („HD-Pixel“)
- Welt in Pixel-Art (16er-Kacheln, ganzzahlig skaliert), darüber **scharfes HUD, weiches Licht und Schatten in voller Bildschirmauflösung**.
- Licht: Tageszeiten, Fenster und Laternen leuchten nachts, Wolkenschatten ziehen, Blätter wehen, Wasser glitzert.
- Figuren 24×32 mit Lauf-, Renn-, Reit- und Surf-Animation; Markenzeichen der Hauptfigur: ein wehender Schal.
- Kreaturen sind **aus Teilen gebaut und leben**: atmen, blinzeln, wedeln, holen zum Angriff aus (statt starrer Bilder).
- Feldkräfte (Schneiden, Reiten, Surfen …) führt die eigene Kreatur sichtbar aus.

## Welt: Kontinent Vaelis
Sieben Provinzen mit eigenem Gesicht statt gleichförmiger Inseln: Lindenmark (Wald), Kupferküste (Hafenstädte),
Glasmoor (Sumpf, Nebel), Aschgrat (Vulkan, Bergbau), Firnhöhen (Schnee), Dornensteppe (Savanne), Sturminseln (Finale).
Wege verzweigen, Orte werden mehrfach und aus neuen Richtungen besucht, Abkürzungen öffnen sich durch Feldkräfte.

## Story-Gerüst
Die Sturmwächter – uralte Mythen, die das Wetter Vaelis' halten – verstummen einer nach dem anderen.
Drei Parteien ringen um die Ursache, keine ist einfach „böse“:
- **Hüter-Gilde** (Ranger, schützen Mythen – aber verschweigen einen alten Fehler),
- **Konsortium Helix** (Händler und Ingenieure, ernten Ätherkraft – bringen Wohlstand und Schaden),
- **Die Freien** (Schmuggler, Wilderer, Ausgestoßene – manche nur verzweifelt).
Hauptfiguren: Mentorin Maelis (Gilde), Freund/Rivale Tovin (wechselt die Seiten je nach deinen Taten),
Händler Brakk (Helix), die Maskierte „Ruß“ (Freie).

## Kern-Idee: Nebengeschichten verändern die Hauptgeschichte
- **Ruf** bei den drei Parteien (`rep.gilde/helix/freie`) + **Weltzustand** (`world.*`-Flags).
- Jede größere Nebenquest hat eine echte Entscheidung mit Folgen in *anderen* Städten:
  wer dir später hilft, welche Wege offen sind, welches Team ein Gegner hat, wie ein Kapitel endet.
- Hauptquests verlangen Lösungen über mehrere Orte (Zeugen, Beweise, Verbündete), nicht „hinter der Stadt wartet der Gegner“.

## Fahrplan
- **M1 (jetzt):** Technik, Grafikstil, Oberwelt mit Licht/Wetter, Figuren + Reiten/Schneiden, HUD, Dialoge, Lindenhain + Lindenpfad.
- **M2:** Kampfsystem mit lebenden Kreaturen, Fangen, Team, Beutel, Speichern.
- **M3:** Kapitel 1 komplett (Lindenmark: 3 Orte, erste Entscheidung mit Folgen, erster Wächter-Schrein, erste Arena).
- **M4–M9:** je eine Provinz + Systeme (Surfen, Klettern, Tauchen, Zucht, Hüter-Rang, Händlerwege).
- **M10:** Sturminseln, Finale mit mehreren Enden nach Ruf/Entscheidungen.
