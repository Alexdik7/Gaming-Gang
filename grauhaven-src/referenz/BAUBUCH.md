# KRAUTKIEZ
# Das Vermächtnis der goldenen Anker

**Baubuch für Claude Code · Grauhaven · Ausgabe 1 · 26. Dezember 2026**

Spielentwurf und Entwicklungsauftrag. Die Zahlen sind Ausgangswerte für Spieltests. Der Stand ist mit dem aktuellen Projekt abzugleichen. Die Kapitel 1 bis 11 enthalten die vollständige Spezifikation für den ersten Bauabschnitt und die Ausbaureihenfolge der Gesamtwelt. Für die spätere Produktion sind weitere Inhalte, Modelle, Töne und Gerätetests erforderlich.

## 1. Entscheidungen auf einen Blick

| Thema | Entscheidung |
|---|---|
| Spiel | Deutschsprachige offene 3D-Hafenstadt mit trockenem Humor, eigenem Betrieb, Beziehungen und Familiengeschichte |
| Einstieg | 2026, Koffer, geerbte Dachwohnung mit Wohnrecht, drei Töpfe und ein Umschlag mit 80 € |
| Gestaltung | Kiezgold. Warme Fassaden, kühle Hafenschatten, glaubwürdige Erwachsene. Kalle mit gelber Mütze und geschwungener Schrift aus 03-E. Der Anker ist das spätere Firmenzeichen. |
| Kamera | E. Freie Wahl zwischen Schulter und Ich, Rückkehr zur vorherigen Wahl nach Interaktionen. |
| Plattform | Installierbare Browser-App, iPhone im Hochformat zuerst. Querformat, Android und Computer mit derselben Simulation. |
| Neubau | Neue räumliche Darstellung, Kamera, Kollision, Eingabe und HUD. Vorhandene Spiellogik und Inhalte komponentenweise prüfen. Version 6 bleibt intakt. |
| Umfang | Erst Einzelspieler, später gemeinsame Welt mit bis zu vier Personen, danach private Server, Besuche, gemeinsame Betriebe, Immobilien und Fahrzeuge. |
| Welt | Durchgehende Wege, begehbare Geschäfte und Innenräume, 12 Viertel, Umland, Land-, Wasser- und Luftverkehr. |
| Lebenslauf | Bedürfnisse einzeln einstellbar, Beziehungen zwischen Erwachsenen, Haustiere, Familie, Erbe, alternde Stadt und Nachfolge. |
| Fortschritt | 6 Kapitel, 12 Ränge, 72 Hauptmissionen mit 6 Enden. Danach frei weiterspielen. |
| Produktion | Konkrete Vorlagen für 20 Grundsorten, 10 Kunden und 17 Bildschirme. Zielumfang 120 Entdeckungen, 41 Kunden aus dem Bestand nach Prüfung und 180 zusätzliche Nebenmissionen. |

**Erste Abnahme.** Die Person bewegt sich selbst vom Gehweg in die Wohnung, kann auf dem Rückweg den Laden durchqueren oder die Gasse wählen, sieht Benno im Hof und besitzt nach einer einzigen Übergabe 93 €, sofern sie nichts gekauft hat. Im Spiel bleibt sie bei Benno. Nur der Klickentwurf springt direkt zur späteren Abrechnung.

**Auflösung von Entwurfsunterschieden.** Für die Dachwohnung besteht ein dauerhaftes Wohnrecht mit vertrautem Zugang. Ein späterer Erwerb eines anderen Apartments kostet Geld. Das Ladenlokal und der Grundbesitz sind getrennt. Das historische Abkommen betrifft drei Parzellen der Goldküste, nicht automatisch das Haus von Benno. Die 12 Kapitelränge sind erzählerisch. Kapitalwerte messen die wirtschaftliche Entwicklung separat. Alle Produkte, Orte, Logos und Persönlichkeiten gehören zur fiktiven Welt. Keine echten Herstellungsverfahren, unblutige Konflikte, ausschließlich erwachsene dargestellte Figuren.

## 2. Styleguide mit allen Werten

### Licht, Oberflächen und Formen

| Situation | Himmel | Umgebung | Schatten | Straße | Fenster |
|---|---|---|---|---|---|
| Tag | #87BCE0 | #FFF0D5 | #607581 | #A89C89 | #FFE3AA |
| Abend | #EC9671 | #FFB46B | #634D58 | #986D50 | #FFB34F |
| Nacht | #101F39 | #45658A | #101B29 | #283544 | #FFAA42 |
| Regen | #647D91 | #A4B6C5 | #354958 | #455361 | #FFD18A |

Referenz 03-B. Morgen 05–09 Uhr, Tag 09–17, Abend 17–21, Nacht 21–05. Übergänge über 30 Spielminuten weich mischen. Regen als zusätzliche Gewichtung von 0 bis 1. Fenster schalten zeitversetzt. Ein gerichtetes Hauptlicht, hemisphärische Aufhellung, vorberechnete Umgebungsabdunklung und emissive Fenster. Nahschatten auf die unmittelbare Umgebung begrenzen. Keine Spiegelkamera pro Pfütze. Nässe über eine gemeinsame Materialmaske. Helligkeit an Türen über 0,4 s ausgleichen.

Terrakotta #B95339, Putz #F3DFB9, Markisen #174C40, Laternen #FF9B42. Große vertikale Fenster, Gesimse mit einer Fase, ungleich verteilte Gebrauchsspuren. Holz und Stoff matt, Stoffrauheit 0,85, Holz 0,65, trockener Asphalt 0,85, nasser Asphalt 0,35, Messing metallisch mit Rauheit 0,32. Für Fassaden wiederholbare 3-m-Module und gemeinsam genutzte Atlanten. Keine glatten Plastikgesichter, flächendeckenden Neonränder, dicken Comicumrisse, Emoji-Symbole oder fotorealistischen Einzelobjekte neben Spielzeugkulissen. Haare in modellierten Strähnengruppen. Augenlider und Mundwinkel separat beweglich. In Straßennähe das Gesicht durch kühles Fülllicht lesbar halten.

### Oberfläche und Marke

| Einsatz | Farbe | Zweites Signal |
|---|---|---|
| Hintergrund, aktiv | #102C30, #104C38 | Fläche, Kontur |
| Text und Symbole | #FFF3D6 | Klartext und Form |
| Geld, Bestätigung | #EFC14E | Betrag, Verb |
| Ziel und Interaktion | #94E8B4 | Raute, Distanz |
| Warnung | #F57963 | Symbol, Ursache |
| Inaktiv | #54748A | Sperrsymbol, Freischaltgrund |

Barlow Condensed 700 für Titel 32, 600 für Abschnitt 24. Inter 500 für Dialog 17, Inter 600 für Tasten 16, Inter 700 für Zahlen 18, Inter 400 für Zusatztext 14. Alle Maße in logischen CSS-Pixeln. Lokale WOFF2 mit OFL-Lizenzdateien. Logo nach 03-E als eigene Wortmarke. Nur Möwenkopf auf Tannengrün für Startsymbol, ohne Schrift und ohne vorgerundete Betriebssystemmaske. 180, 192, 512 und maskierbare 512 Pixel exportieren. 03-C zeigt das Firmensymbol und die Linienführung. 01-C und 03-D sind Entwurfsgeschichte.

Hauptaktion 72, Telefon 52, Kamera und Zurück 48, Mindestziel 44 × 44, Abstand 12, äußerer Rand 16 zusätzlich zu den Safe-Area-Werten. Panelradius 18, Symbolstrich 2,5. Bei knapper Höhe Inhalt scrollen, Hauptaktion unterhalb festhalten. Taste auf 94 % für 80 ms. Menü 220 ms, Telefon 350 ms, Greifen 400 ms, Geld 450 ms, Abschluss 1,2 s und Rang 2,5 s. Bei reduzierter Bewegung Überblendung statt Kamerafahrt, kein Wackeln. Untertitel, Lautstärke für Musik, Stimmen und Umgebung getrennt. Keine wichtige Information ausschließlich per Farbe oder Ton.

## 3. Kamera und Steuerung

Einheit 1 m, Y nach oben, Blickrichtung der Kamera lokal −Z. Höhen über Boden, Abstand zur Spielfigur außer bei Fokus. Sichtfeld vertikal in Grad. Im Hochformat die Figur bei 36 % Bildbreite halten, Schulterversatz 0,38 m. An engen Stellen per mittiger Kameraposition und verkürztem Abstand ausweichen.

| Zustand | Höhe | Abstand | Sichtfeld |
|---|---:|---:|---:|
| Gehen | 1,70 | 2,60 | 65 |
| Sprint | 1,85 | 3,30 | 72 |
| Innenraum | 1,60 | 1,65 | 68 |
| Ich | Augenhöhe, Basis 1,68 | 0 | 70 |
| Gespräch | Augen des Gegenübers | 1,20 zum Gesicht | 48 |
| Arbeit | 1,45 | 0,65 zum Objekt | 55 |
| Fahrrad | 2,10 | 3,80 | 74 |
| Auto außen | 2,80 | 5,50 | 75 |

Kamerataste schaltet in 450 ms um. Speichere Nutzerwahl und temporären Fokus separat. Gespräch 500 ms, Rückkehr nach Abschluss oder Abbruch 350 ms. Bei Eingabe während der Fahrt neue Nutzerwahl übernehmen. Kollision vom Brustpunkt zur Wunschposition mit 0,18 m Radius prüfen. Distanz sofort kürzen und in 250 ms wiederherstellen. Eigenen Kopf in Ich-Ansicht verbergen. Bei Unterschreitung von 0,55 m Figur ausblenden. Übergänge nie durch die Wand interpolieren.

| Eingabe | Reaktion |
|---|---|
| Linke Hälfte ziehen | Dynamischer Stick 120, Totzone 10, Sprint ab 90 % nach 180 ms |
| Rechte Hälfte ziehen | Drehen, 0,22° pro CSS-Pixel, Neigung −65° bis +55°. Nach 1,2 s ohne Blickgeste beim Gehen sanft nachführen. |
| Tippen unter 240 ms und unter 9 px Bewegung | Sichtbares Ziel wählen oder begehbaren Boden ansteuern. Neue manuelle Bewegung bricht Weg ab. |
| Halten 450 ms | Kontextmenü, beim Loslassen ohne Auswahl nichts buchen |
| Zwei Finger | In Schulteransicht Abstand 1,3–3,6 m. In Bauansicht zoomen und drehen. Kein nachträgliches Tippen auslösen. |
| Aktionsknopf | Nächstes hervorgehobenes Ziel bedienen. Gespräch bis 1,6 m und nur bei freier Sicht. |
| Zurück | Erst Untermenü, dann Fokus, dann Welt. Keine automatische Bestätigung. |
| Computer | WASD oder Pfeile, Mausziehen zum Blickwechsel, E Aktion, C Kamera, Tab Handy, Esc zurück, Umschalt sprinten |
| Fahrzeug | Links lenken, rechts Gas und Bremse, Wischen für Blick, C für Cockpit. Ausstieg nur im Stand auf freier Bodenfläche. |

Kontrollen fangen jeweils ihre Pointer-ID ab. Bei Abbruch, Tabwechsel oder Orientierungswechsel alle Berührungen freigeben. Kein Durchtippen in die Welt. Klick auf eine entfernte Person plant einen Weg zu deren erreichbarer Seite. An einer verschlossenen Tür Alternativroute oder Öffnungszeit anzeigen.

## 4. Bildschirme mit Aufbau und Verhalten

Sollverhalten der echten App. Die 17 Entwürfe in Paket 2 haben 780 × 1688 Bildpixel für 390 × 844 Punkte. Die JSON-Koordinaten beschreiben die Demonstration. Im Spiel richten sich Aktionen nach dem tatsächlichen Zustand. Routenplanung führt nie zu einem Ortswechsel per Menüklick.

| Bild | Ansicht | Aufbau | Bedienung |
| --- | --- | --- | --- |
| 05-01 | Start | Titelmotiv oben, Kalle mittig, Haupttaste unten | Ohne Spielstand startet die goldene Taste M01. Mit Spielstand lädt sie den letzten sicheren Ort. |
| 05-02 | Kiezstraße | Geld und Uhr oben, Wegpunkt vor Ort, Stick links, Aktion und Handy rechts | Links ziehen zum Laufen, rechts wischen zum Umsehen. Benno antippen führt in seine Nähe. Erst im Gespräch beginnt die Übergabe. Die Kamerataste wechselt die Ansicht. |
| 05-03 | Fensterbank | Topf oben, Stufe mittig, Aktion unten | Am Fenster den Topf antippen. Die Stufenanzeige steht unter dem Namen. Für das erste Muster ist eine Glocke bereits fertig. Unten öffnet sich der Arbeitstisch. |
| 05-04 | Mischen | Projektor oben, Wunsch und Auswahl mittig | Die mittlere Zeile öffnet die sechs Aromasymbole. Für M05 bleibt das Muster neutral. Unten verpacken und in den Rucksack legen. |
| 05-05 | Übergabe | Gesicht oben, Produkt und Preis unten | Oben wartet Benno. Die Zeile zeigt die ausgewählte Schachtel. Bestätigen verbucht 13 € einmalig. Die Vorschau springt zum späteren Tagesbericht. |
| 05-06 | Kiezphone | Letzte Nachricht oben, App-Raster darunter | Die Nachricht öffnet den Auftrag. Die Kacheln führen direkt zum jeweiligen Bereich. Im Spiel werden spätere Apps nach und nach sichtbar. |
| 05-07 | Aufträge | Kontakt oben, Aufgabe und Weg in der Mitte | Oben steht der Absender. Tipp auf den Treffpunkt zeigt den Weg. Annehmen markiert genau einen Auftrag als aktiv. |
| 05-08 | Shop | Sortiment und Warenkorb mittig | Preis und Vorrat stehen am Artikel. Im Spiel fügt ein Tipp ihn dem Warenkorb hinzu. Vor der Zahlung erscheint der neue Kontostand. |
| 05-09 | Stadtplan | Planausschnitt, Wegpunkt und Routenknopf | Mint markiert deinen Standort, Gold das Ziel. Das ist ein schematischer Ausschnitt. Bei Ladenschluss verläuft die Route über die Seitengasse. |
| 05-10 | Team | Porträts oben, Zeilen und Aktion unten | Eine Zeile pro Person zeigt Schicht und Verfügbarkeit. Erst nach Prüfung der Zeiten kann Mo übernehmen. |
| 05-11 | Kontakte | Favoriten oben, Dialogzugang je Zeile | Porträt und Kontakt öffnen den Chat. Tipp auf einen Treffpunkt führt zur Karte. Private Termine bleiben freiwillig. |
| 05-12 | Ziele | Kapitel und Fortschritt über den Aufträgen | Die aktive Aufgabe steht zwischen der letzten und der folgenden. Durch Antippen wird sie verfolgt. Kein Zeitlimit in Kapitel eins. |
| 05-13 | Rucksack | Belegung oben, Objekte darunter | Tippe einen Gegenstand an und prüfe seine Verwendung. Schlüssel und Fotohinweise können nicht verkauft werden. |
| 05-14 | Tagesbericht | Tag oben, Buchungen und Summe darunter | Startbetrag plus Einnahmen abzüglich Ausgaben. Erst Schlafen am Bett löst den Tageswechsel aus. Vor dem Morgen wird gespeichert. |
| 05-15 | Verfolgung | Warnleiste oben, Bewegung links, Anhalten rechts | Korallfarbene Leiste und Text zeigen die Situation. Anhalten öffnet einen unblutigen Dialog. Danach kehrt die gewählte Kamera zurück. |
| 05-16 | Revierkampf | Zeit oben, Ort und Zuständigkeit unten | Drei Orte konkurrieren um Unterstützung. Wähle eine freie Person oder gehe selbst zum Treffpunkt. Zwei Zusagen entscheiden die Runde. Die Galerie bleibt frei zugänglich. |
| 05-17 | Unternehmen | Betrieb oben, Rechnung und Schicht unten | Die drei Zeilen zeigen Umsatz, Aufwand und Ergebnis desselben Tages. Unten öffnet sich die Schichtplanung. Beispiel eines späteren Spielstands. |

Weitere Smartphone-Seiten erscheinen schrittweise. Nach links wischen öffnet die nächste App-Seite. Oben bleiben Zurück und Titel, darunter der ausgewählte Datensatz, unten die primäre Aktion. KiezChat öffnet Person und Verlauf, Bank zeigt Konten und Buchungen, ImmoKiez listet verfügbare Objekte mit Besichtigung, Börse zeigt fiktive Kurse und bestätigt Orders, Mobil setzt einen Wegpunkt zum Fahrzeug. Kalender nimmt Termine an, News öffnet Ereignisse und betroffene Orte, Kamera speichert Aufnahmen ins Album, Familie zeigt Lebenslauf und Nachfolge, Wetter zeigt Tagesprognose, Einstellungen verwalten Simulation und Speicher. Flora zeigt Fundort, drei Modelle, Seltenheit und Auszeichnungen. Eigene Entwürfe stehen im separaten Album.

In jeder Liste Anzeige für leeren Zustand, Rückkehr an dieselbe Scrollposition, eindeutige Fehlermeldung. Kauf, Verkauf, Erbschaft und Bau vor dem Buchen mit Kosten und Konsequenz bestätigen. Fehlgeschlagene Aktionen lassen Geld und Inventar unverändert. Bei einem Konflikt kurze Begründung und nächster sinnvoller Schritt.

## 5. Welt und Orte

### Erster Häuserblock

Empfohlener lokaler Aufbau, dient als überprüfbarer Startpunkt für Claude. Osten +X, Süden +Z. Straßenniveau Y=0. Ursprung an der südwestlichen Ladenecke. Der Gehweg verläuft vor der Fassade bei Z=0 bis 4, Bahn bei Z=8. Spielerstart (4,0,4), Blick zum Eck 24. Das Tor zur Wohnung liegt neben dem Späti.

| Bereich | X und Z in Metern | Anschlüsse und Abnahme |
|---|---|---|
| Eck 24 | 0…8 und −12…0 | Vorder- und Hintertür mittig bei X=4, lichte Breite 1,6. Theke westlich, Regale östlich, Mittelgang mindestens 1,6. |
| Treppenhaus | 8…12 und −8…0 | Tür bei X=10. Drei Etagen zu je 3 m, zwei gegenläufige Treppenläufe pro Etage bis Y=9. Kollision per unsichtbarer Rampe unter sichtbaren Stufen. |
| Dachwohnung | 0…8 und −7…−3 bei Y=9 | 32 m², Tür an Ostwand bei Z=−5. Spiegel rechts vom Eintritt, Tisch an Innenwand, Fensterbank mit Hafensicht, Bett, Heizkörper und verdecktes Fach. |
| Gasse | −3…0 und −15…0 | Immer vom Gehweg erreichbar, auch wenn der Laden schließt. |
| Hof | −3…12 und −20…−12 | Benno bei (5,0,−16), zweite Route zur Gasse. Bank und Kisten an den Rändern. |
| Werkstatt | 0…8 und −27…−20 | Tor bei X=4. In Etappe 1 erkennbarer Innenraum, ab M07 Mira und Rad. |

Am Hauseingang die Dachwohnung vorladen. Außer Sicht liegende Etagen ausblenden, während Kollision und Türen aktiv bleiben. Bei Schließung Kunden im Laden hinauslassen. Ein Geschäft hat tatsächliche Öffnungen, Kasse, Personal, belegbare Plätze, Besucherweg und Ausstieg. Ein- und Ausgänge verweisen auf dieselben Weltkoordinaten. Private Wohnungen sind nach Einladung, Miete oder Kauf betretbar. Keine unsichtbaren Bezirksgrenzen. Im ersten Testblock enden Wege erkennbar an einer Baustelle.

### Stadtübersicht

Jede Tafel zeigt drei Reihen von oben nach unten, links Tag, rechts Nacht. Die Orientierungspunkte müssen bei verändertem Wetter sichtbar bleiben.

| Bild | Gebiet | Linien | Tag | Nacht |
| --- | --- | --- | --- | --- |
| 04-I | Kiezstraße | 1 · 3 | Über dem Eck 24 liegt deine Startwohnung. Benno sitzt unter der Markise. | Die letzte Bahn fährt vor. Mo wartet mit zwei Pappbechern am Eingang. |
| 04-I | Nordmarkt | 1 · 2 | Unter der grünen Uhr treffen sich die Händler. Im Café Milchschaum kennt Oma Else jeden. | Die Händler packen ein. Hinter den Fenstern der Markthalle beginnt der Tanzkurs. |
| 04-I | Altstadt | 1 · 2 | Die Bogenbrücke führt zum Stadtarchiv. Juna sucht alte Aufnahmen der Werft. | Im Brückencafé spielt ein Pianist. Auf dem Kanal gleitet die Abendrundfahrt vorbei. |
| 04-J | Werftkai | 2 | Am blauen Kran beginnt die Schicht. Emre zeigt dir die freie Werkstatt. | Ede sitzt mit der Spätschicht in der Kantine. Die letzte Hebebühne fährt herunter. |
| 04-J | Speicherbogen | 2 · Fähre | Unter dem Eisvogel liegt Yaras Atelier. Gegenüber legt die Fähre an. | Die Galerie öffnet zur Vernissage. Auf der Brücke verkaufen Künstler Drucke. |
| 04-J | Glasviertel | 2 | Die goldene Strebe markiert Rikas Bürohaus. Im Foyer hängen die Immobilienangebote. | Oben leuchtet die Dachbar. Aus dem Aufzug sieht man die Werft. |
| 04-K | Nachtkai | 3 | An den beiden Schornsteinen findest du den Club Tiefgrün. DJ Zoe probt im alten Maschinenraum. | Das violette Licht geht an. An der Seitentür prüft Ayla die Gästeliste. |
| 04-K | Rummelpier | 1 · 3 · Fähre | Zwischen Wurfbude und Riesenrad liegt der Inselanleger. | Das Riesenrad leuchtet über der Bucht. An der letzten Bude gibt es einen Wurfwettbewerb. |
| 04-K | Südstrand | 1 | An den bunten Strandhütten verleiht Nico Räder. Der Radweg führt zum Pier. | Am Strandpavillon beginnt das Freiluftkino. |
| 04-L | Lindenhöhe | 1 | Durch das schmiedeeiserne Tor geht es zur Villa des Grafen. Die Treppe führt hinunter zum Kiez. | Bei einem Empfang im Wintergarten blickst du über die ganze Bucht. |
| 04-L | Gartenfeld | Fußweg ab Kiezstraße | Paula zeigt dir das Gewächshaus hinter den Lauben. Am Waldrand stehen freie Parzellen. | Zwischen den Weglampen findet der Gartentreff statt. Das Glashaus leuchtet. |
| 04-L | Möweninsel | Fähre | Fiete öffnet den Leuchtturm. Von oben siehst du die kleine Vogelinsel Sandholm. | Die Inselbar läutet die letzte Runde ein. Der Lichtkegel wandert über den Anleger. |

Kiezbahn 1 verbindet Lindenhöhe, Nordmarkt, Altstadt, Kiezstraße, Südstrand und Rummelpier. Hafenbahn 2 verbindet Glasviertel, Nordmarkt, Altstadt, Speicherbogen und Werftkai. Nachtbus 3 fährt Kiezstraße, Nachtkai, Rummelpier. Fähre von Rummelpier über Möweninsel nach Speicherbogen. Gartenfeld hat einen Fußweg ab Kiezstraße. Für Sandholm organisiert Fiete eine zusätzliche kostenlose Fahrt. Mitfahren, Rad mitnehmen, aussteigen oder Fahrtzeit überspringen. Das Rad bleibt eindeutig demselben Besitzer zugeordnet.

Umland in Etappen. Tannenbruch mit Camping, Seeblick am Binnensee, Feldmark mit Höfen, Klippenküste mit Aussichtspunkten, Grauhaven-West mit Flugplatz, Sandholm mit Fischerhaus, Nordstrand mit Marina. Das Ziel von ungefähr 8 × 8 km einschließlich Wasser erst nach Lasttest festlegen. Der schematische Plan beschreibt Verbindungen, keine Vermessung.

### Innenräume und Eigentum

04-N bis 04-P jeweils oben links, oben rechts, unten links, unten rechts. N zeigt Startwohnung und deren Renovierung mit identischer Fensterposition, Eck 24 und Supermarkt. O zeigt Schnittstelle mit Barberstuhl, Hafenstoff mit Umkleide, Tintenfisch mit Motivwand und Hafengarage mit Probefahrt. P zeigt Werkstatt mit Hebebühne, Tiefgrün mit Tanzfläche, Falkenberg-Büro mit Stadtmodell und Villa mit Terrasse. Weitere Orte sind Imbiss Zur Kurve, Kellerlicht als zweiter Club, Juwelier Goldkante, Markthalle, Stadtarchiv, Wache, Krankenhaus, Rathaus, Bank, Kino, Bowlinghalle, Tierheim und Fitnessstudio. Jeder Besuch braucht eine konkrete Handlung.

04-Q. Beim Bauen Dach ausblenden. Ziehen versetzt, Halten öffnet Varianten, Knopf dreht in 15°-Schritten, Raster 0,25 m optional. Wände, Öffnungen, Böden, Licht, Möbel, Treppen, Balkone, Garagen und Gärten sind Module. Vorschau grün mit Häkchen oder rot mit Grund. Gold gestrichelt markiert den Weg. Teste Durchlass mit der Agentenkapsel zwischen Eingang, Kasse, Arbeitsplätzen, Treppe und allen notwendigen Ausgängen. Erst bei gültiger Vorschau und Deckung gemeinsam buchen. Beim Abbrechen bleibt der alte Grundriss. Möbel und Türen tragen unveränderliche IDs. Nach Kauf folgen Eigennutzung, Vermietung, Reparatur, Neuvermietung oder Verkauf. Ereignisgegenstände gehen ins Erinnerungsfach. Keine unbeabsichtigte Sperre der Haupthandlung.

## 6. Figuren

04-A und 04-C sind veränderbare Vorlagen. A trägt grüne Bomberjacke, cremefarbenes Shirt, dunkle Jeans und helle Schuhe. C trägt rostroten Blouson, Petrolhose und braune Stiefel. Beide haben eine braune Tasche links und eine Uhr links. Freie Kombination. Fünf Schritte nach 04-B mit Zurück, Zufall und Rückgängig. Identität, Gesicht und Haare, Details, Kleidung, Herkunft. Schnellstart bietet zwei Erwachsene, Fünf-Wege-Herkunft und freie Namen. Später 16 Gesichter, 32 Frisuren, 16 Haarfarben, 14 Bärte, 10 Augenfarben, 6 Staturen, 16 Hauttöne, 40 Tattoos, 12 Narben, 10 Brillen und 12 Outfits.

| Bild | Figur und Haltung | Entwicklung, Verhalten und persönliches Ziel |
|---|---|---|
| 04-D | Mo Demir, 24, Senfgelb, lockere Schultern, Schlüsselbund | Lehrling, Fahrer, Koordinator, Filialleiter, Partner. Will eine eigene Werkstatt. |
| 04-D | Paula Lindner, 39, salbeigrüne Latzhose, Brille, ruhige Hände | Pflege, Garten, Botanik, Forschung, Forschungsleitung. Will ein Gewächshaus. |
| 04-E | Emre Kaya, 37, schieferblau, aufrecht, Stift | Aushilfe, Fachkraft, Technik, Betrieb, Geschäftsführung. Ordnet Arbeitsplätze. |
| 04-E | Yara Mensah, 29, Pflaume und Ocker, Kinn leicht gehoben | Assistenz, Entwicklung, Spezialisierung, Gestaltung, Marke. Entwirft Kollektionen. |
| 04-F | Nico Hansen, 27, orange, Gewicht vorn, Rucksack | Läufer, Radkurier, Fahrer, Disponent, Fuhrparkleiter. Träumt vom Radladen. |
| 04-F | Juna Park, 33, dunkelblauer Mantel, prüfender Blick | Beobachtung, Reportage, Analyse, Beratung, Strategie. Sucht die Wahrheit über die Halle. |
| 04-G | Ede Kröger, 58, grauer Mantel, roter Pullover, breite Haltung | Hafenwölfe, Werft und Arbeitsplätze. Früherer Gründer, hält Einnahmen zurück. |
| 04-G | Rika Falkenberg, 44, Elfenbein und Tannengrün, kontrollierte Gesten | Falkenberg-Gruppe, Immobilien und Goldküste. Tochter von Elisabeth. |
| 04-H | Nele Brandt, 46, marineblaue Jacke, gerader Stand | Revierleitung, reagiert auf wiederholte Vorfälle mit eigenen Dialogen. |
| 04-H | Deniz Aydin, 31, blaues Polo, offene Haltung | Streife und Sportverein. Spricht die Figur vor Konsequenzen an. |

Jeweils Vorderansicht und linkes Profil. Farben sind Sollwerte für die Modelle. Markante Gegenstände bei Gesprächen sichtbar lassen.

|Bild / Lage|Figur|Farbe und Haltung|Treffpunkt|Wunsch und Begegnung|
|---|---|---|---|---|
|Y1 oben links|Benno|Mütze #D69B31, an Kiste gelehnt|Eck 24|Kiez Kush ohne Aroma, erster Auftrag im Hof|
|Y1 oben rechts|Oma Else|Jacke #A47791, Korb am Arm|Nordmarkt|Lila Wolke, zeigt den alten Fotorahmen|
|Y1 unten links|Prof. Ahn|Strick #244849, Buch an der Brust|Archiv|Zeitblüte, entziffert eine Jahreszahl|
|Y1 unten rechts|Der Graf|Mantel #BB895B, Kinn hoch, Stock|Lindenhöhe|Bernsteinbaum, öffnet den Wintergarten|
|Y2 oben links|Hinnerk|Jacke #202939, Hände in Taschen|Fähre|Hafenperle, zeigt den alten Anleger|
|Y2 oben rechts|Zoe|Jacke #744B7B, wippt im Takt|Nachtkai|Polarlicht, testet Bühnenfarben|
|Y2 unten links|Fiete|Regenmantel #DE9E28, richtet Fernglas|Möweninsel|Sturmglöckchen, bietet die Überfahrt an|
|Y2 unten rechts|Ayla|Schürze #244948, Ärmel hoch|Tiefgrün|Mitternachtsrose, dekoriert die Bar|
|Y3 links|Mira|Overall #295357, Gewicht auf einem Bein|Hofwerkstatt|Kupferherz, hilft beim ersten Rad|
|Y3 rechts|Levin|Hemd #A95433, Schürze abklopfen|Bäckerei am Markt|Sonnenrad, gibt Mo zwei Brötchen mit|

Mira und Levin sind neue Vorschläge. Für Benno haben Gesicht und Kleidung aus 03-A und Y1 Vorrang vor den atmosphärischen Straßenmotiven. Die M06-Übergabe findet im Hof statt.

Nachtwerk betreibt das Nachtleben, Freihafen vertritt Händler. Beziehung pro Paar von 0 fremd bis 5 Vertrauensperson. Erfahrung, Loyalität, Zufriedenheit, Energie, Vertrauen, Freundschaft und Stress getrennt 0–100. Arbeitsstufen nach 0, 5, 15, 35 und 70 erfolgreich abgeschlossenen passenden Aufgaben. Ein Auftrag wird nur einmal angerechnet. Freie Schicht, Kompetenz und Verfügbarkeit vor Zuweisung prüfen. Mitarbeitende arbeiten in der Reihenfolge fälliger Auftrag, Kundenwunsch, Instandhaltung, Pause. Bei fehlenden Ressourcen genau eine Meldung mit Grund. Lohn und Auslastung sichtbar machen. Konflikte zuerst im Gespräch, danach mögliche Kündigung. Verwaltung kann delegiert werden.

04-U. Freundschaft, freiwillige Partnerschaft, Zusammenziehen, Hochzeit, Trennung, Ruhestand und Nachfolge als getrennte Zustände. Kinder und Adoption bis zur Volljährigkeit als Album- und Kalenderereignisse. Ab 18 eigenständige erwachsene Bewohner. Altersfortschritt einstellbar und pausierbar. Zeitsprung mit Vorschau und Sicherung, offene Storybeweise bleiben erreichbar. Haustiere Hund, Katze, Kaninchen, Aquarium, Papagei und Pferd. Kalle ist eine frei lebende Möwe. Eine Partnerschaft ist niemals Pflicht.

## 7. Produkte und Gegenstände

Die drei Töpfe enthalten zu Beginn 001 in den drei unterschiedlichen Stufen, die erste Auswahl ist bereits reif. Reihen auf den Tafeln von oben nach unten, Spalten von links nach rechts. Die vierte Spalte ist die dazugehörige Sammlerschachtel. Gemeinsames Grundmodell, Materialfarbe, Motiv und deutscher Name aus dem Katalog. Standardhülle aus Papier, danach Dose, Glas, Geschenkbox und vergoldete Sammlerausgabe. Anker erst nach Freischaltung der Firma. Preise ab 007 sind neue Testwerte.

| ID | Bild | Name | Ort | I | II | III | € |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 001 | 04-V | Kiez Kush | Kiezstraße | eingerolltes Blatt | grüne Spiralen | drei blaue Glocken | 13 |
| 002 | 04-V | Zauberkappen | Gartenfeld | Türkisperle | kleine Schirme | Sternenhimmel auf gläsernen Kappen | 17 |
| 003 | 04-V | Lila Wolke | Stadtpark | rosa Flaum | verzweigte Pompons | violette Wolkenkrone | 24 |
| 004 | 04-W | Mondschein-Chai | Möweninsel | Silberknospe | kleine Sichel | drei Halbmonde mit Perlen | 27 |
| 005 | 04-W | Drachenatem | Klippenküste | rote Spitze | gebogene Schuppen | rubinrote Flammenschoten | 31 |
| 006 | 04-W | Goldrausch OG | Forschungszentrum | Goldfächer | Doppelfächer | Goldblüten mit Kristallkern | 42 |
| 007 | 04-Z1 | Hafenperle | Werftkai | Muschelknospe | zwei Kelche | Perlmutt und helle Perlen | 28 |
| 008 | 04-Z1 | Nebelkrone | Tannenbruch | Rauchfaden | kleiner Ring | Nebelkranz über Silberlaub | 36 |
| 009 | 04-Z1 | Eisflamme | Nordstrand | Kristall | zwei Eisspitzen | blaue Kristallflammen | 38 |
| 010 | 04-Z1 | Kupferherz | Speicherbogen | Herzblatt | drei Kupferblätter | metallische Herzkrone | 22 |
| 011 | 04-Z2 | Sonnenrad | Feldmark | Speichenknospe | Doppelrad | goldener Strahlenkranz | 25 |
| 012 | 04-Z2 | Kalles Schatz | Sandholm | Feder | Federpaar | weiße Federn mit Goldsaum | 46 |
| 013 | 04-Z2 | Mitternachtsrose | Nachtkai | dunkle Knospe | zwei Rosen | schwarze Sternenblüten | 35 |
| 014 | 04-Z2 | Regenbogenfarn | Seeblick | eingerollter Wedel | Farbtrio | Regenbogenfächer | 32 |
| 015 | 04-Z3 | Sturmglöckchen | Sandholm | Silberglocke | Glockentrio | hängende Kristallspiele | 44 |
| 016 | 04-Z3 | Smaragdauge | Stadtwald | grüner Splitter | zwei Kristalle | facettierte Augen | 37 |
| 017 | 04-Z3 | Korallenstern | Südstrand | Astgabel | erste Sterne | verzweigte rosa Sternblüten | 29 |
| 018 | 04-Z4 | Bernsteinbaum | Lindenhöhe | ein Tropfen | kleiner Baum | leuchtende Bernsteinkrone | 48 |
| 019 | 04-Z4 | Polarlicht | Nordstrand | Lichtband | drei Schleifen | violettgrüne Lichtfahnen | 52 |
| 020 | 04-Z4 | Zeitblüte | verstecktes Archiv | Messingknospe | Uhrkelch | Zifferblattblüten und Zahnräder | 60 |

04-AR. Erste Reihe Zitrone, Eisminze, Waldbeere, Wildhonig, Vanille, Chili-Glut als fiktive Marken. Zweite Reihe Starttopf, grüne Ankerkeramik und Balkonkasten. Dritte Reihe Lampe, Sternbox als Ausbau, Trockenschrank und Packtisch. Drei getrennte Stufenmodelle teilen Topf und Materialien. Aus der Ferne nur die Endsilhouette und Farbe. Im Projektor kombinieren Spielkarten Form, Leuchten und Farbe. Das Ergebnis ist ein benanntes Fantasieobjekt. Jeder eigene Entwurf erhält eine eigene ID außerhalb des Lexikons. Keine realen Anbau- oder Verarbeitungsrezepte.

Das Sammelbuch zählt 20 Grundsorten, 24 regionale Varianten, 30 Forschungsfunde, 16 Saisonformen, 12 Inselfunde, 10 legendäre Formen und 8 Einzelstücke. Reserviere Nummern 021–119 für spätere konkrete Entwürfe. Aurelia 120 ist ab M64 unabhängig vom Zähler verfügbar. Für Ende F müssen vor der entsprechenden Veröffentlichung wenigstens 60 unterschiedliche Einträge tatsächlich spielbar sein. Keine leeren Platzhalter als Funde verbuchen. 04-X zeigt Gewächshaus, Atelier, Sandholm und Wettbewerb. Wettbewerbe pro Jahreszeit bewerten Gestaltung, Seltenheit, Originalität und Präsentation mit je maximal 25 Punkten. Auszeichnungen und Kundenbewertungen bleiben am Entwurf gespeichert.

## 8. Geschichte, Missionen und Dialoge

### Erzählregeln

Der Prolog beginnt 2026, der Brand geschah 1991. Das Stiftungsabkommen ist eine Spielregel des fiktiven Grauhaven. Seine Übergabe wird erst nach Prüfung der Originalurkunde wirksam. Die Stiftung erhält das Eigentum, die Spielentscheidung regelt Nutzung, Führung und Erträge. Bestehende Wohnungen und der öffentliche Zugang zum Hof bleiben in jedem Zweig erhalten.

Ein Defekt im Dach löste den Brand aus. Alle vier Gründer erreichten den Platz. Wilhelm sperrte den beschädigten Flügel, um niemanden zu gefährden. Am Folgetag stimmte er einer befristeten Weiterverpachtung an Ede zu, um die Werftlöhne zu sichern. Ede behielt Pachterträge, Wilhelm versteckte die Urkunde und Friedrich entzog sich als Zeuge dem Streit. Elisabeth dokumentierte alles und verlor nach dem Brand die Leitung. Rika kennt nur einen Teil des Nachlasses ihrer Mutter. Heute ist der zugängliche Archivgang instand gesetzt. Der beschädigte Flügel bleibt bis zur Restaurierung sichtbar abgesperrt.

Die Figuren altern ab dem Prolog. Bei Zeitsprüngen hinterlegen nicht mehr verfügbare Personen ihre Hinweise in Briefen, Tonaufnahmen oder Übergabeprotokollen. Jede Begleitzeile funktioniert auch als Nachricht. Für handlungswichtige Zugänge erhält die aktuelle Spielfigur einen Ersatzschlüssel. Besitz, Umbauten, Umzug und Erbschaft dürfen kein Beweisstück löschen. Bei Umbau wandert das Original ins Erinnerungsfach der Immobilie. Die drei Fotos aus M04 bleiben im Album erhalten.

### Inszenierung E

- M01 bis M03, etwa 75 Sekunden ohne Spielersteuerung und Editorzeit. 0–8 s Regen an der Bahnscheibe, Hafenhorn. 8–17 s Blick zum erleuchteten Dachfenster. Wilhelm aus dem Brief „Eine Stadt gehört denen, die sich um sie kümmern. Vielleicht war ich ein alter Narr.“ 17–24 s Bahn hält. Ab hier steuerst du bis zum Spiegel. Vor dem Editor sieht man Hände und Koffer. Nach Bestätigung erscheint die gewählte Figur im Spiegel. 25–40 s Kalle nimmt das Brot. Du „Was guckst du so? Ich hab auch keine Ahnung, wie’s jetzt weitergeht.“ 40–62 s Mo an der Tür mit Pizza. Mo „Du bist also der neue Millionär?“ Du „Achtzig Euro.“ Mo „Gut, dass ich schon bezahlt hab.“ 62–75 s Blick nach draußen, Titel und Übergang in die gewählte Spielkamera.
- M09 zeigt erstmals das Foto. Von links stehen Wilhelm, Ede, Elisabeth und Friedrich vor dem Tor. M42 zeigt das Foto erneut. Erst M44 löst sich das Bild in die Brandnacht auf. Kein sichtbarer Verursacher. M51 klärt die Ursache.
- M41 und M64 nutzen dieselbe Kamerafahrt über die Schienen. Beim zweiten Besuch zeigen drei übereinandergelegte Lichtbilder das hinter Glas verborgene Exemplar. Eintrag 120 ist die Katalognummer. Es sind keine 119 früheren Funde nötig.
- M70 bis M72 verwenden aktuelle Kleidung, Licht, Wohnung, Beziehungen und tatsächliche Fahrzeuge. Ohne Fahrzeug beginnt die Ankunft zu Fuß. Fehlt ein Angehöriger, übernimmt ein Freund oder die Szene funktioniert allein. Die Eingangseinstellung kehrt wieder. In der Scheibe spiegelt sich die veränderte Stadt.
- Gesprochene Zeilen mit Sprechername, deutschen Untertiteln, Lautstärkereglern und synchronen Mundbewegungen vorsehen. Eigene Musikmotive für Wilhelm und den Hafen. Stimmen und Musik sind Produktionsaufgaben. Alle Szenen pausierbar, überspringbar und im Album wiederholbar. Überspringen hält vor jeder Entscheidung. Wiederholungen zahlen nichts aus und verändern keine Weltzustände.

### Die fünf Herkünfte

| Herkunft | Abweichung im Einstieg | Spätere Folge |
|---|---|---|
| Kiezkind | Benno erkennt dich in M06 und sagt „Immer noch die zweite Stufe übersprungen?“ | In M20 stellt er dich selbst dem Mieterrat vor. |
| Neuanfang | Mo kennt dich aus Wilhelms Brief und stellt sich an der Tür vor. | In M29 darfst du Juna die Fragen stellen lassen. |
| Familienerbe | Im Rahmen steckt Wilhelms Notiz „Wo der Lack ab ist“. | Der Hinweis auf die Schublade erscheint in M42 sofort. |
| Gescheiterter Unternehmer | Ein ehemaliger Geschäftspartner meldet sich beim ersten Kassenbon. | M57 zeigt zusätzlich seine Einschätzung des Angebots. |
| Rückkehrer | Ein alter Freund trägt jetzt Rikas Firmenausweis. | Er führt dich in M26 durchs Modell und erscheint wieder in M58. |

### Ablauf und Wiederaufnahme

M01 startet beim neuen Spiel. Sonst schaltet der Abschluss der Vorgängermission den genannten Auslöser frei. Kein Pflicht-Timer. Freie Erkundung, Arbeit und freiwillige Aktivitäten bleiben parallel möglich. Verpasste Treffen sind am Handy erneut buchbar. Die Reihenfolge gilt für die Erzählung, die Stadt ist von Anfang an frei begehbar. Die Ränge in dieser Datei bezeichnen Kapitelmeilensteine. Sie sind von den vorläufigen Vermögensgrenzen für Wirtschaftsvorteile getrennt. Ein Abschluss verleiht weder Vermögen noch ein Fahrzeug automatisch.

Jede Mission speichert aktuellen Teilschritt, gewählte Variante und einmalige Auszahlung gemeinsam. Verlorene Muster werden kostenlos am Tisch ersetzt. Kein Pflichtkauf. Die angegebene Dialogzeile ist der vertonte Kern der Mission. Zusätzliche Szenenzeilen ergänzen ihn.

### Kapitel 1 · Drei Töpfe und ein Traum

#### M01 · Ankunft

- **Auslöser** — Neues Spiel
- **Ziel und Ablauf** — Steig am Eck 24 aus, lies Wilhelms Brief und öffne das Dachgeschoss.
- **Wilhelm** „Der Schlüssel klemmt. Heb die Tür ein bisschen an.“
- **Abschluss** — Wohnrecht, 80 € einmalig

#### M02 · Wer bist du?

- **Auslöser** — Spiegel
- **Ziel und Ablauf** — Schließe die fünf Seiten des Editors ab. Bestätige die Vergangenheit.
- **Du** „Den Blick kenn ich. Der Rest muss sich erst einleben.“
- **Abschluss** — Figur, Herkunft und Spiegel

#### M03 · Halbes Brötchen

- **Auslöser** — Fenster
- **Ziel und Ablauf** — Öffne das Fenster, folge Kalles Blick und öffne Mo die Tür.
- **Mo** „Du bringst das Brot, ich die Pizza. Wer hat die Möwe eingeladen?“
- **Abschluss** — Mo, KiezChat

#### M04 · Drei Töpfe

- **Auslöser** — Fensterbank
- **Ziel und Ablauf** — Untersuche die drei Töpfe und fotografiere ihre Bodenzeichen für Paula, deren Kontakt Mo dir schickt.
- **Paula** „Die blauen kenn ich. Dreh mal den Topf um. Ja, genau den.“
- **Abschluss** — Lexikon 001, drei dauerhafte Fotos

#### M05 · Das erste Glöckchen

- **Auslöser** — Paulas Antwort
- **Ziel und Ablauf** — Wähle die fertige blaue Glocke aus und gestalte die erste Schachtel am Tisch.
- **Mo** „Die Schachtel ist schicker als unsere Küche.“
- **Abschluss** — Ein Muster und Tisch

#### M06 · Der kurze Weg

- **Auslöser** — Benno schreibt
- **Ziel und Ablauf** — Geh durch den Späti oder über die Gasse in den Hof. Übergib Benno das Muster und hör ihm zu.
- **Benno** „Dein Opa hat immer aufgerundet. Beim Wechselgeld, meine ich.“
- **Abschluss** — 13 €, Benno als Stammkunde

#### M07 · Platter Hinterreifen

- **Auslöser** — Hofwerkstatt
- **Ziel und Ablauf** — Hol den alten Drahtesel ab und fahr oder schiebe ihn bis zur Haltestelle.
- **Mo** „Die Klingel funktioniert. Die hat er sich fürs Finale aufgehoben.“
- **Abschluss** — Gebrauchtes Rad

#### M08 · Unter der Uhr

- **Auslöser** — Nordmarkt
- **Ziel und Ablauf** — Finde Else an der grünen Uhr. Bring ihren Bilderrahmen zum Café.
- **Else** „Die am Rand sind die Interessanten. In der Mitte steht jeder gern.“
- **Abschluss** — Hinweis auf Fotowand, 25 €

#### M09 · Hinterm Holz

- **Auslöser** — Dachwohnung
- **Ziel und Ablauf** — Wähle im Baumodus die lose Verkleidung. Öffne das Fach und betrachte die Rückseite des Fotos.
- **Du** „Ede hatte damals schon diesen Blick.“
- **Abschluss** — Gründerfoto, kostenloses Wandfinish

#### M10 · G. A. 1991

- **Auslöser** — Foto bei Benno
- **Ziel und Ablauf** — Vergleiche das Tor mit dem alten Zweitschlüssel im Eck 24. Nimm ihn an.
- **Benno** „Der hing hier länger als mein Gewerbeschein.“
- **Abschluss** — Ankerschlüssel, Rang 2 als Mindeststand

### Kapitel 2 · Der Preis der Freundschaft

#### M11 · Zwei linke Hände

- **Auslöser** — Mo im Hof
- **Ziel und Ablauf** — Verteile zwei Musteraufträge auf Mo und dich. Holt die Quittungen zusammen ab.
- **Mo** „Chef klingt gut. Sag mal, ist das jetzt dein Vorname?“
- **Abschluss** — Mo als Lehrling, 40 €

#### M12 · Schichtwechsel

- **Auslöser** — Werftkantine
- **Ziel und Ablauf** — Hilf Emre, drei Auftragskarten dem richtigen Abholtag zuzuordnen.
- **Emre** „Dienstag ist kein Lagerplatz.“
- **Abschluss** — Emre und Arbeitsplan

#### M13 · Farbe bekennen

- **Auslöser** — Atelier am Eisvogel
- **Ziel und Ablauf** — Wähle mit Yara eine Farbe und setze das Ladenschild als Entwurf aufs Schaufenster.
- **Yara** „Die Möwe guckt, als hätte sie schon bezahlt.“
- **Abschluss** — Yara und Etiketten

#### M14 · Nicos Wette

- **Auslöser** — Südstrand
- **Ziel und Ablauf** — Begleite Nico zum Rummelpier. Beim Verlieren endet die Fahrt mit einer Revanche-Einladung.
- **Nico** „Rückenwind zählt als Mannschaftsmitglied.“
- **Abschluss** — Nico und Kurieraufträge

#### M15 · Papierkram

- **Auslöser** — Handy am Nordmarkt
- **Ziel und Ablauf** — Buche beim Marktmeister eine kostenlose Probeschicht und besetze deinen Stand.
- **Mo** „Wir sind offiziell. Ich hab den Stempel gesehen.“
- **Abschluss** — Marktstand, Rang 3

#### M16 · In eigener Sache

- **Auslöser** — Marktstand
- **Ziel und Ablauf** — Befrage zwei Besucher zu ihren Wünschen. Stelle ein passendes Sortiment aus.
- **Yara** „Schreib auch auf, was liegen bleibt.“
- **Abschluss** — Kundenbewertungen, 60 €

#### M17 · Der rote Umschlag

- **Auslöser** — Schaufenster Eck 24
- **Ziel und Ablauf** — Lies mit Benno die Verkaufsankündigung und vereinbare einen Besichtigungstermin.
- **Benno** „Die wollten sogar wissen, wie breit meine Tür ist.“
- **Abschluss** — Gebäudeakte

#### M18 · Das zweite Foto

- **Auslöser** — Junas Einladung
- **Ziel und Ablauf** — Vergleiche am Kanal zwei Aufnahmen der Markthalle. Markiere den fehlenden Seitenflügel.
- **Juna** „Ein ganzer Bahnsteig. Auf dem neuen Plan ist da eine Toilette.“
- **Abschluss** — Juna und Fotovergleich

#### M19 · Was ist ein Haus wert?

- **Auslöser** — Immobilienbüro
- **Ziel und Ablauf** — Prüfe Kaufpreis, Gewerbefläche und Wohnrecht. Nimm vier Angebote mit.
- **Rika** „Mich interessiert der Hof. Den Laden können Sie behalten.“
- **Abschluss** — Vier Finanzierungswege

#### M20 · Drei Klingeln

- **Auslöser** — Treppenhaus
- **Ziel und Ablauf** — Sprich mit Else, Benno und Mo über die Nutzung des Hofs. Notiere ihre Zusagen.
- **Else** „Die Bank im Hof hab ich bezahlt. Die zieht nirgendwohin.“
- **Abschluss** — Mieterrat

#### M21 · Wem gehört Eck 24?

- **Auslöser** — Hausversammlung
- **Ziel und Ablauf** — Wähle Benno, Eigenkauf, Falkenberg oder die Genossenschaft. Prüfe Eigentum und Kosten vor der Unterschrift.
- **Benno** „Wenn du unterschreibst, guck vorher noch einmal aus dem Fenster.“
- **Abschluss** — Wahl HAUS, Wohnrecht bleibt

#### M22 · Schichtende

- **Auslöser** — Einladung der Werft
- **Ziel und Ablauf** — Triff Ede nach seiner Schicht. Zeig das Foto und frag nach Wilhelm.
- **Ede** „Du hast seine Augen. Hoffentlich nicht auch seinen Starrsinn.“
- **Abschluss** — Werftzugang, Rang 4

### Kapitel 3 · Die Stadt gehört niemandem

#### M23 · Ein eigener Schlüssel

- **Auslöser** — Mo am Morgen
- **Ziel und Ablauf** — Besichtige zwei Läden. Nimm die kostenlose Probepacht oder verwende den eigenen Späti.
- **Mo** „Ich hab zwei Schlüssel. Einer ist für den Briefkasten.“
- **Abschluss** — Erster Betrieb, Rang 5

#### M24 · Freier Durchgang

- **Auslöser** — Baumodus im Laden
- **Ziel und Ablauf** — Platziere Kasse und Regal. Teste den Weg von der Tür zur Kasse und zurück.
- **Emre** „Wenn ich seitwärts laufen muss, muss das Regal weg.“
- **Abschluss** — Einrichtungspaket

#### M25 · Die erste Schicht

- **Auslöser** — Kasse
- **Ziel und Ablauf** — Lege Öffnungszeit und Vertretung fest. Beobachte einen vollständigen Einkauf.
- **Mo** „Ich hab den Bon aufgehoben. Fürs Museum.“
- **Abschluss** — Erster Kassenbon, 90 €

#### M26 · Goldküste

- **Auslöser** — Rikas Nachricht
- **Ziel und Ablauf** — Gehe im Glasturm um das Modell und tippe die drei markierten Bauflächen an.
- **Rika** „Da, wo Ihr Finger liegt, wäre der neue Fähranleger.“
- **Abschluss** — Projektmodell

#### M27 · Ein Platz am Wasser

- **Auslöser** — Rummelpier
- **Ziel und Ablauf** — Nutze Hinnerks kostenlose Hafenrunde und frage Hinnerk nach der alten Anlegestelle.
- **Hinnerk** „Unter der Treppe hörst du bei Ebbe die Glocke.“
- **Abschluss** — Eintrag Alter Anleger

#### M28 · Feierabendbier

- **Auslöser** — Werftkantine
- **Ziel und Ablauf** — Setz dich zu Ede. Vergleiche seine Arbeitsplatzliste mit dem Modell.
- **Ede** „Auf dem Modell fehlt die Nachtschicht.“
- **Abschluss** — Werftentwurf

#### M29 · Das leere Schaufenster

- **Auslöser** — Altstadt
- **Ziel und Ablauf** — Fotografiere drei bedrohte Geschäfte und lass die Betreiber je einen Satz aufnehmen.
- **Juna** „Lass die Pause drin. Die sagt mehr als ich.“
- **Abschluss** — Stimmen der Altstadt

#### M30 · Der Werkstattschlüssel

- **Auslöser** — Mo am Hof
- **Ziel und Ablauf** — Unterstütze Mos Probewerkstatt mit einer freien Schicht oder sage ab. Eine spätere Aussprache bleibt möglich.
- **Mo** „Ich will einmal eine Tür aufmachen, auf der mein Name steht.“
- **Abschluss** — Werkstattzusage oder offenes Gespräch

#### M31 · Plan B

- **Auslöser** — Paula im Gartenfeld
- **Ziel und Ablauf** — Platziere Garten, Wohnungen und Werftzugang auf drei freien Modellflächen.
- **Paula** „Wer hier später wohnt, muss auch irgendwo sitzen können.“
- **Abschluss** — Alternativplan

#### M32 · Der vierte Stuhl

- **Auslöser** — Bürgerversammlung
- **Ziel und Ablauf** — Wähle Goldküste, Werftschutz, Mischplan oder Aufschub. Höre die erste Reaktion an.
- **Rika** „Wenn Sie den Stift hinlegen, läuft die Uhr trotzdem weiter.“
- **Abschluss** — Wahl BAU

#### M33 · Blick von oben

- **Auslöser** — Lindenhöhe
- **Ziel und Ablauf** — Vergleiche vom Aussichtspunkt drei goldene Markierungen mit dem Küstenverlauf.
- **Juna** „Die liegen alle auf einer Linie. Und die läuft unter uns durch.“
- **Abschluss** — Kartenebene 1991

#### M34 · Der verlorene Fahrplan

- **Auslöser** — Kiezbahn
- **Ziel und Ablauf** — Fahre eine Station mit oder besuche das Depot. Lass den alten Linienplan stempeln.
- **Deniz** „Mein Vater hat die letzte Fahrt gemacht. Den Plan hat er behalten.“
- **Abschluss** — Depotarchiv

#### M35 · Zwei Karten

- **Auslöser** — Junas Atelier
- **Ziel und Ablauf** — Lege Grundstücksplan und Linienplan übereinander. Drehe die Brücke auf die heutige Position.
- **Juna** „Die kaufen die Eingänge.“
- **Abschluss** — Markierung Lagerhalle

#### M36 · Das Ankertor

- **Auslöser** — Alte Lagerhalle
- **Ziel und Ablauf** — Lass dir von Ede den Keller zeigen. Setze den Schlüssel ein und öffne das Gitter.
- **Ede** „Ab hier hat dein Großvater das Licht bezahlt. Bis letzten Monat.“
- **Abschluss** — Unterstadt und Rang 6

### Kapitel 4 · Unter den Straßen

#### M37 · Wer kommt mit?

- **Auslöser** — Kellertreppe
- **Ziel und Ablauf** — Wähle Paula, Juna oder Mo. Die Begleitung lässt sich am Vorplatz wechseln.
- **Mo** „Ich kann leuchten, tragen oder so tun, als hätte ich keine Angst.“
- **Abschluss** — Begleitmenü

#### M38 · Letzter Halt

- **Auslöser** — Alter Bahnsteig
- **Ziel und Ablauf** — Finde das Stationsschild und stelle den mechanischen Fahrplan auf die letzte Fahrt.
- **Juna** „Dieser Bahnhof hatte sogar einen Blumenkiosk.“
- **Abschluss** — Bahnsteigkarte

#### M39 · Echos

- **Auslöser** — Kanalsteg
- **Ziel und Ablauf** — Folge den drei Glockensymbolen zur Schleuse. Untertitel zeigen die Reihenfolge zusätzlich.
- **Paula** „Das dritte Glöckchen kommt von der anderen Seite.“
- **Abschluss** — Kanalabkürzung

#### M40 · Das Wasserzeichen

- **Auslöser** — Archivvorraum
- **Ziel und Ablauf** — Richte die Lichttafel unter dem Transparentpapier aus. Lies den Namen der Stiftung.
- **Du** „Goldene Anker. Mit eigener Postanschrift.“
- **Abschluss** — Stiftungsakte

#### M41 · Der Wintergarten

- **Auslöser** — Glastür
- **Ziel und Ablauf** — Betritt die Halle und fotografiere den leeren Sockel mit dem Zeichen 120.
- **Paula** „Die haben einen Garten um einen einzigen leeren Platz gebaut.“
- **Abschluss** — Aurelia als Silhouette

#### M42 · Schublade vier

- **Auslöser** — Archiv
- **Ziel und Ablauf** — Sortiere die vier Porträts nach den Signaturen auf dem Foto.
- **Juna** „Elisabeth war die Vorsitzende. Das hat Rika nie erwähnt.“
- **Abschluss** — Vorstandsprotokoll, Rang 7

#### M43 · Das erste Band

- **Auslöser** — Tonarchiv
- **Ziel und Ablauf** — Spiele Wilhelms Aufnahme ab oder lies das Transkript. Sichere eine Kopie.
- **Wilhelm** „Als die Sirene kam, waren wir vier schon draußen.“
- **Abschluss** — Tonband A

#### M44 · Die Brandnacht

- **Auslöser** — Projektionsraum
- **Ziel und Ablauf** — Sieh die Rückblende oder öffne die Zusammenfassung. Vergleiche Alarmzeit und Übergabeprotokoll.
- **Ede** „Der Rauch kam vom Dach. Wir standen unten am Tor.“
- **Abschluss** — Zeitlinie des Brands

#### M45 · Das Gutachten

- **Auslöser** — Archivschrank
- **Ziel und Ablauf** — Öffne den Bericht und markiere den beschädigten Hallenflügel auf dem Bauplan.
- **Emre** „Der Plan hier ist älter als die letzte Reparatur.“
- **Abschluss** — Gutachten zur Sperrung

#### M46 · Wer hat abgeschlossen?

- **Auslöser** — Torbogen
- **Ziel und Ablauf** — Lege das Gutachten neben Wilhelms Sperrvermerk. Spiele das zweite Band ab.
- **Wilhelm** „Ich habe zugesperrt, damit niemand in die kaputte Halle geht. Geschwiegen habe ich aus Feigheit.“
- **Abschluss** — Tonband B und Sperrgrund

#### M47 · Der leere Tresor

- **Auslöser** — Archivabschluss
- **Ziel und Ablauf** — Öffne das Erinnerungsfach mit dem Ankerzeichen. Vergleiche dessen Abdruck mit den Topffotos.
- **Du** „Drei Kreise. Genau wie auf der Fensterbank.“
- **Abschluss** — Skizze der drei Kreise

#### M48 · Ein Lebenszeichen

- **Auslöser** — Ausgang zur Werft
- **Ziel und Ablauf** — Gehe ins Freie und nimm den Anruf des unbekannten Absenders an.
- **Friedrich** „Frag Fiete nach der Überfahrt. Den Rest erzähl ich dir auf Sandholm.“
- **Abschluss** — Sandholm, Rang 8

### Kapitel 5 · Alles hat seinen Preis

#### M49 · Überfahrt

- **Auslöser** — Inselanleger
- **Ziel und Ablauf** — Zeig Fiete die Nachricht. Nimm seine kostenlose Fähre oder dein Boot.
- **Fiete** „Er wartet seit fünfunddreißig Jahren. Einen Kaffee hält er noch aus.“
- **Abschluss** — Rückfahrt jederzeit

#### M50 · Der vierte Mann

- **Auslöser** — Fischerhaus
- **Ziel und Ablauf** — Identifiziere Friedrich auf dem alten Foto und lass ihn erzählen.
- **Friedrich** „Ich bin als Zeuge gegangen und als Feigling geblieben.“
- **Abschluss** — Friedrichs Aussage

#### M51 · Eine Nacht zu viel

- **Auslöser** — Friedrichs Küchentisch
- **Ziel und Ablauf** — Vergleiche das Brandprotokoll mit dem Brief der Versicherung.
- **Friedrich** „Ein Defekt im Dach. Der eigentliche Skandal begann am Morgen danach.“
- **Abschluss** — Brandursache bestätigt

#### M52 · Die geliehene Stadt

- **Auslöser** — Kartenraum
- **Ziel und Ablauf** — Ordne die drei betroffenen Parzellen dem alten Nutzungsvertrag zu.
- **Friedrich** „Wir hatten die Grundstücke nur auf Zeit. Ede wusste das.“
- **Abschluss** — Vertragskopie

#### M53 · Was Wilhelm verschwieg

- **Auslöser** — Steg
- **Ziel und Ablauf** — Lies Wilhelms Brief an Friedrich. Entscheide, ob Juna eine Kopie erhält.
- **Wilhelm** „Ich unterschrieb den Aufschub, damit die Löhne weiterliefen. Dann wurden aus Monaten Jahre.“
- **Abschluss** — Brief und Pressevertrauen

#### M54 · Eine offene Rechnung

- **Auslöser** — Werft
- **Ziel und Ablauf** — Konfrontiere Ede mit den Pachteinnahmen und sichere seine Stellungnahme.
- **Ede** „Ja, davon haben wir gelebt. Ich auch.“
- **Abschluss** — Werftbilanz

#### M55 · Elisabeths Nachlass

- **Auslöser** — Rikas Büro
- **Ziel und Ablauf** — Bitte um das Sitzungsbuch ihrer Mutter und lies die Passage zur Rückgabe.
- **Rika** „Meine Mutter hat jedes Wort aufgehoben. Sogar die, die ihr geschadet haben.“
- **Abschluss** — Sitzungsbuch

#### M56 · Drei Kreise

- **Auslöser** — Dachwohnung
- **Ziel und Ablauf** — Drehe die gespeicherten Topffotos zu einem Anker. Öffne die Bodenlade unter dem alten Heizkörper.
- **Du** „Ich hab jahrelang auf dem verdammten Ding gestanden.“
- **Abschluss** — Originalurkunde, Rang 9

#### M57 · Das Angebot

- **Auslöser** — Treffen im Glasturm
- **Ziel und Ablauf** — Prüfe Rikas Paket aus Hotel, garantierten Wohnungen und Beteiligung. Speichere den Entwurf.
- **Rika** „Streichen Sie die Zahl, die Ihnen nicht gefällt. Aber lesen Sie zuerst die letzte Seite.“
- **Abschluss** — Angebot Goldküste

#### M58 · Ein Platz für Mo

- **Auslöser** — Hof
- **Ziel und Ablauf** — Besichtige Mos Werkstatt oder hole das verpasste Gespräch nach. Biete ihm eine eigene Zuständigkeit an.
- **Mo** „Ich helfe dir gern. Ich würde nur gern wissen, ob ich auch mal entscheiden darf.“
- **Abschluss** — Vertrauensgespräch Mo

#### M59 · Die offene Sitzung

- **Auslöser** — Nordmarkt
- **Ziel und Ablauf** — Lege die vollständigen Unterlagen vor. Wähle Öffentlichkeit, Rika, Ede oder Eigenverwaltung.
- **Juna** „Morgen weiß die Stadt, wem du das hier anvertraut hast.“
- **Abschluss** — Wahl MANDAT

#### M60 · Am nächsten Morgen

- **Auslöser** — Nächster Spielmorgen
- **Ziel und Ablauf** — Lies die Schlagzeile und besuche den vom Mandat geprägten Ort.
- **Benno** „Dasselbe Pflaster. Aber heute grüßen andere Leute.“
- **Abschluss** — Erste sichtbare Stadtfolge

#### M61 · Was übrig bleibt

- **Auslöser** — Eck 24
- **Ziel und Ablauf** — Sprich mit der Eigentümerseite aus Mission 21. Vereinbare freien Hofzugang und bleibende Wohnrechte.
- **Else** „Unterschreib da, wo auch die Bank im Hof steht.“
- **Abschluss** — Dauerhafter Hofweg

#### M62 · Die Einladung

- **Auslöser** — Markthalle
- **Ziel und Ablauf** — Lade Ede, Friedrich und Rika zur letzten Aussprache ein. Hinterlege für Abwesende eine Nachricht.
- **Paula** „Vier Stühle. Für Wilhelm bring ich die Glocken mit.“
- **Abschluss** — Gründertreffen, Rang 10

### Kapitel 6 · Das Vermächtnis

#### M63 · Drei Töne

- **Auslöser** — Gewächshaus
- **Ziel und Ablauf** — Setze die drei Symbolkarten aus der Wohnung in Paulas Projektor. Folge den Lichtspuren.
- **Paula** „Die Töpfe sind das Verzeichnis. Die Blume steht längst da unten.“
- **Abschluss** — Projektionsschlüssel

#### M64 · Das zweite Licht

- **Auslöser** — Wintergarten
- **Ziel und Ablauf** — Richte die drei Lichtbilder auf den Sockel. Beobachte den Wechsel aller vier Jahresfarben.
- **Paula** „Wilhelm hat die Blüte hinter Glas gelassen. Wir haben immer nur ihr Spiegelbild gesehen.“
- **Abschluss** — Aurelia 120, unabhängig vom Sammelstand

#### M65 · Vier Stühle

- **Auslöser** — Markthalle
- **Ziel und Ablauf** — Spiele die letzte Gründeraufnahme vor. Höre die drei Antworten persönlich oder per Nachricht.
- **Elisabeth** „Das hier gehört auch den Leuten, die nach uns die Tür öffnen.“
- **Abschluss** — Gründerprotokoll

#### M66 · Offene Türen

- **Auslöser** — Werft und Atelier
- **Ziel und Ablauf** — Biete Ede eine öffentliche Abrechnung und Rika einen Platz für Elisabeths Archiv an. Beide Gespräche bleiben wiederholbar.
- **Rika** „Das erste Bild meiner Mutter hängt dann gleich am Eingang.“
- **Abschluss** — Aussöhnung Ede und Rika möglich

#### M67 · Der letzte Zeuge

- **Auslöser** — Sandholm oder Telefon
- **Ziel und Ablauf** — Lass Friedrich den Archivtext prüfen und entscheide mit ihm über die Veröffentlichung seiner Aussage.
- **Friedrich** „Schreib meinen Namen darunter. Diesmal bleib ich.“
- **Abschluss** — Aussöhnung Friedrich, Rang 11

#### M68 · Die nächste Schicht

- **Auslöser** — Firmenbüro
- **Ziel und Ablauf** — Besprich die Zukunft mit Mo und einer verfügbaren erwachsenen Nachfolgeperson. Ein Alleingang ist möglich.
- **Mo** „Du kannst auch mal einfach Feierabend machen.“
- **Abschluss** — Nachfolgeliste und Ruhestandsplan

#### M69 · Eine Runde durch den Kiez

- **Auslöser** — Eck 24
- **Ziel und Ablauf** — Besuche den Hof, den Bauplatz und den Mandatsort. Fotografiere je eine Folge deiner Entscheidungen.
- **Benno** „Stell dich mal dahin, wo früher der Kaugummiautomat stand.“
- **Abschluss** — Drei Bilder fürs Album

#### M70 · Noch ein Brief

- **Auslöser** — Dachgeschoss
- **Ziel und Ablauf** — Öffne das Fach im Rahmen des alten Fotos. Lies Wilhelms Abschied und prüfe die verfügbaren Ausgänge.
- **Wilhelm** „Ich wollte dir die Möglichkeit geben, selbst zu entscheiden.“
- **Abschluss** — Vorschau aller Enden mit Bedingungen

#### M71 · Die Unterschrift

- **Auslöser** — Markthalle
- **Ziel und Ablauf** — Wähle die Zukunft der Stadt und deine eigene Rolle. Bestätige nach der Vorschau oder kehre ins freie Spiel zurück.
- **Du** „Bevor ich unterschreibe, möchte ich wissen, wer morgen den Laden öffnet.“
- **Abschluss** — Finalstand und Sicherung vor der Wahl

#### M72 · Der erste Schlüssel

- **Auslöser** — Bestätigtes Finale
- **Ziel und Ablauf** — Spiele die gewählte Abschlussszene. Folge Kalle bis zum Fenster und wähle Weiterspielen oder Abspann.
- **Mo** „Pizza? Ich glaub, diesmal können wir zwei nehmen.“
- **Abschluss** — Rang 12, freies Spiel, finales Album

### Folgen der drei Entscheidungen

Jede Zeile verändert einen eigenen Ort. Frühere Folgen bleiben nach späteren Entscheidungen sichtbar. Das Album dokumentiert sie in M69. M71 zeigt vor der Bestätigung für jede Fläche den Ist-Zustand und den geplanten Umbau.

| M21 · HAUS | Eigentum und Gegenleistung | Sichtbare Rückkehr in M61 |
|---|---|---|
| Benno | Benno erwirbt das Haus. Du übernimmst eine Ladenschicht. | Er lässt den alten Schriftzug restaurieren und schenkt dir den ersten Bon. |
| Eigenkauf | 32.000 Spiel-Euro oder Mietkauf über 20 % des positiven Ladenüberschusses bis 32.000 €. Kein Abzug bei Verlust. | Deine Marke erscheint unter Eck 24. Benno bietet die Filialleitung an. |
| Falkenberg | Rika kauft und finanziert eine neue Fassade. Benno verliert sein Mitspracherecht. | Glasvordach und ein leerer Platz am Tresen. Benno wartet im Hof auf die Aussprache. |
| Genossenschaft | Die Bewohner erwerben Anteile. Du organisierst eine Versammlung. | Eine gemeinsame Tafel im Hof nennt die Bewohner. Der Laden bleibt gemeinschaftlich geführt. |

| M32 · BAU | Reaktion am Abend | Bauplatz in M69 |
|---|---|---|
| Goldküste | Rika „Dann öffnen wir den Anleger zur Stadt.“ | Musterwohnung und neuer Fährsteg, zwei Läden ziehen in die Halle. |
| Werftschutz | Ede „Morgen früh stempeln sie hier wieder ein.“ | Reparierte Halle, Lehrwerkstatt und kleinerer Zugang zum Wasser. |
| Mischplan | Paula „Den ersten Baum spendiere ich.“ | Öffentlicher Garten zwischen Wohnhaus und Werft. Der Hotelbau ruht. |
| Aufschub | Juna „Dann haben wir Zeit für eine zweite Geschichte.“ | Temporärer Wochenmarkt mit Planungsbüro. |

| M59 · MANDAT | Schlagzeile in M60 | Reaktion und Ort |
|---|---|---|
| Öffentlichkeit | Die Akten sind offen | Juna eröffnet einen Lesesaal im Archiv. Ede verweigert vorerst Interviews. |
| Rika | Falkenberg legt Zahlen vor | Im Glasturm öffnet eine Ausstellung. Der Mieterrat fordert eine eigene Anhörung. |
| Ede | Werft übernimmt Verhandlungen | Vollversammlung in der Kantine. Rika hinterlegt Einwände im Sitzungsbuch. |
| Eigenverwaltung | Neuer Vorsitz gesucht | Ein Büro im Speicherbogen öffnet. Du musst die erste Bürgersprechstunde übernehmen. |

M30 beeinflusst M58. Bei Zusage organisiert Mo die Sprechstunde oder einen Fahrdienst. Bei Absage sagst du „Ich hab deinen Plan damals nicht ernst genommen.“ Mo „Dann hör ihn dir jetzt an.“ Zeit für das Gespräch schaltet seine Unterstützung wieder frei. M53 mit Freigabe ergibt einen Artikel mit Wilhelms eigenen Worten. Andernfalls verwendet Juna ausschließlich das Sitzungsbuch. Die Veröffentlichung der Vertragsunterlagen in M59 umfasst keine privaten Briefe.

### Sechs Ausgänge

A bis D sind immer verfügbar. Das Mandat bestimmt den Verhandlungspartner, kein früherer Beschluss wird stillschweigend gelöscht. Bei einem Kurswechsel zeigt M71 den erforderlichen neuen Beschluss und die Reaktion des bisherigen Partners. Arbeite nach dem Abspann im selben Spielstand weiter. Speichere zusätzlich den Stand vor der Entscheidung.

| Ende | Wahl und Bedingung | Letzter Moment | Dauerhafte Folge |
|---|---|---|---|
| A · König von Grauhaven | Betriebsrechte selbst führen | Mo „Du kannst die ganze Stadt sehen. Siehst du den Hof noch?“ | Eigene Zentrale und regelmäßige öffentliche Berichte. |
| B · Herz des Kiezes | Stiftungsrat aus Bewohnern einsetzen | Benno „Bon Nummer eins. Hab ich doch gesagt, dass der mal was wert ist.“ | Mieterschutz und Straßenfest auf dem Platz. |
| C · Neue Goldküste | Rikas Entwicklungsvertrag annehmen | Rika „Sie haben den alten Kran stehen lassen. Gute Entscheidung.“ | Hotel und Anleger entstehen. Die Aufnahme in M69 zeigt, was vorher hier war. |
| D · Stiller Ausstieg | Anteile abgeben und Ruhestand wählen | Fiete „Die letzte Fähre ist weg. Morgen reicht auch.“ | Inselwohnung und fortgesetztes Spiel als bisherige Figur. |
| E · Familienvermächtnis | Erwachsene verwandte Person hat in M68 zugesagt | Nachfolge „Den Schlüssel kenn ich. Die Verantwortung noch nicht.“ | Spielkontrolle geht an die gewählte erwachsene Figur. Vorgänger bleibt als Bewohner erhalten. |
| F · Goldene Anker | 60 verschiedene Katalogeinträge inklusive Aurelia, Mo versöhnt, Zustimmung von Ede, Rika und Friedrich | Paula „Drei Töpfe. Für den vierten hatten wir damals kein Geld.“ | Institut wird begehbares Museum. Die drei Originaltöpfe erhalten eine Vitrine. |

M70 zeigt fehlende Bedingungen für E und F und führt zu den offenen Gesprächen zurück. M66 erfordert die Zustimmung zur öffentlichen Werftbilanz und zum Familienarchiv. M67 erfordert Friedrichs Zustimmung zur namentlichen Aussage. Wenn ein Zeitwechsel eine Figur entfernt, hinterlegt sie ihre Entscheidung mit den gleichen Bedingungen im Archiv. Der Museumsabschluss ist mit jeder Kombination der drei Wahlen möglich.

### Prüfplan für Claude Code

1. Starte jede Herkunft. Prüfe, dass M06 nach der Übergabe ohne weitere Einkäufe exakt 93 € ergibt, auch nach erneutem Laden.
2. Teste alle 64 Kombinationen aus HAUS, BAU und MANDAT. Die drei Motive in M69 müssen zu den Wahlen passen.
3. Spiele ohne Auto, Eigenkapital, Partner und Nachkommen. Prüfe Probepacht, kostenlose Inselüberfahrt und Ausgänge A bis D.
4. Verkaufe die Wohnung, räume die Fensterbank und überspringe eine Generation. Prüfe Fotoarchiv, Erinnerungsfach, Zugang und Ersatzdialoge.
5. Prüfe die Schwelle für F mit 59 und 60 Einträgen, dann ohne eine einzelne Zustimmung. Prüfe E vor und nach einer Zusage.
6. Lade vor M71, überspringe die Endszene, spiele sie im Album erneut ab. Auszahlung, Eigentum und Personenwechsel dürfen nur einmal ausgeführt werden.

Die 180 vorgeschlagenen Nebenmissionen sind ein Ausbauziel. Dieses Kapitel umfasst die 72 Hauptmissionen. Sie definiert keine fertigen 3D-Modelle, Sprachdateien oder Musik.

## 9. Spielregeln und Zahlen als Tabellen

Alle Minuten sind reale Richtzeiten bei kurzer Charakterwahl. Dialoge, Editor und Bauansicht halten die Missionsuhr an. Beim freien Erkunden gibt es keine Strafe für eine spätere Rückkehr. Beim nächsten Start zählt immer der zuletzt bestätigte Teilschritt.

### Die ersten 15 Minuten

| Minuten | Ort und Handlung | Sichtbare Rückmeldung und Zustand |
|---|---|---|
| 00–01 | M01. Bahn hält vor Eck 24. Nach 24 Sekunden übernimmt der Spieler. Links ziehen oder die Haustür antippen. | Ein einzelner Wegpunkt. Die Kamerataste wechselt frei zwischen Schulter und Ich. |
| 01–02 | Im Treppenhaus liest du den Brief und öffnest die Dachwohnung. | Der Umschlag schreibt einmal 80 € gut. Speichern nach dem Öffnen. |
| 02–03 | M02. Spiegel, eine der beiden Vorlagen wählen, Name und Herkunft festlegen. | Alle fünf Editorseiten sind erreichbar. Schnellstart lässt kosmetische Änderungen für später offen. |
| 03–04 | M03. Kalle stiehlt das Brot. An der Tür begrüßt dich Mo. | Beim Überspringen bleiben Mo und der erste Chat verfügbar. Kein Kauf erforderlich. |
| 04–05 | M04. Fensterbank antippen. Fotos der drei Bodenzeichen ins Album übernehmen. | Das Handy zeigt 1/3 bis 3/3. Fotos überleben den späteren Möbelwechsel. |
| 05–06 | Paula meldet sich. M05. Wähle die fertige blaue Glocke. | Flora 001. Zwei weitere Töpfe zeigen die übrigen Wachstumsstufen. |
| 06–07 | Am Tisch die kostenlose Originalschachtel auswählen. | Ohne Aroma ist voreingestellt. Vorschau und Bestätigung sind getrennt. |
| 07–08 | Das Muster in den Rucksack legen und Bennos Nachricht öffnen. | M06. Ein Auftrag, ein Treffpunkt, 13 € Belohnung. Geldstand bleibt 80 €. |
| 08–09 | Dem Wegpunkt durchs Treppenhaus folgen. | Die Kamera hält Abstand zur Wand. Am Hauseingang wird die zuletzt gewählte Ansicht wiederhergestellt. |
| 09–10 | Durch Eck 24 laufen oder die Seitengasse nehmen. | Beide Wege treffen im selben Innenhof zusammen. Ist die Ladentür zu, zeigt die Route zur Gasse. |
| 10–11 | Benno ansprechen. Schachtel auswählen und übergeben. | Kurze Nahaufnahme. Erst Bestätigung entfernt das Muster, verbucht 13 € und speichert M06 in einem Vorgang. |
| 11–12 | M07. Mira in der Hofwerkstatt ansprechen und altes Rad abholen. | Das Rad kostet nichts. Bei ausgelassenem Gespräch bleibt der Schlüssel bei Mira. |
| 12–13 | Rad zur Haltestelle schieben oder fahren. | Das Spiel erklärt Aufsteigen, Bremsen und Abstellen jeweils nur einmal. |
| 13–14 | M08. Else meldet sich vom Nordmarkt. Auftrag vormerken oder direkt aufbrechen. | Die Karte zeigt Bahn und Fußweg. Der nächste Auftrag zahlt erst bei der späteren Übergabe. |
| 14–15 | Frei erkunden oder zur Wohnung zurückgehen. | Manuell speichern. Erst am Bett erfolgt der Tageswechsel. Ohne weitere Transaktionen beträgt das Guthaben 93 €. |

Die kurze Bedienprobe springt von der Übergabe zum späteren Tagesbericht. Im Spiel bleibt die Figur im Hof. Der technische Erstausschnitt endet nach M06. Rad und Nordmarkt kommen in der folgenden Etappe.

### Fortschritt

| Phase | Typischer Ablauf | Fortschrittsnachweis |
|---|---|---|
| Anfang, Kapitel 1–2 | Selbst durch den Kiez laufen, Fantasiesorten sammeln, Kunden treffen, das Haus mitgestalten | Gründerfoto, erste Freundschaft, HAUS gewählt |
| Mitte, Kapitel 3–4 | Laden einrichten, Aufgaben delegieren, Stadtpläne vergleichen, Unterstadt erkunden | Ein vollständiger Einkauf ohne Eingriff, BAU gewählt, Sandholm erreichbar |
| Ende, Kapitel 5–6 | Zeugenaussagen bewerten, Firmen führen, Nachfolge vorbereiten | MANDAT gewählt, Aurelia entdeckt, vor dem Finale separater Sicherungsstand |
| Freies Spiel | Betriebe, Beziehungen und Sammlung weiterentwickeln | Stadtfolgen und privater Besitz bleiben erhalten. Kein Abschlusszwang. |

Entscheide über die Erzählung anhand abgeschlossener Missionen. Start ist Rang 1. Die Ränge 2 bis 12 folgen auf M10, M15, M22, M23, M36, M42, M48, M56, M62, M67 und M72. Vermögen zeigt davon unabhängig den wirtschaftlichen Fortschritt. Der erste Laden ist über die Probepacht möglich. Eine teure Immobilie, Kinder oder eine Fluglizenz sind niemals Pflicht.

### Startwerte für den ersten Test

| Größe | Wert | Wirkung |
|---|---:|---|
| Guthaben | 80 € | Kein Kredit zum Start |
| Erste Übergabe | 13 € | 93 € ohne Zusatzeinkäufe |
| Optionaler Topf | 8 € | 85 € nach einem Kauf und M06 |
| Standardband | 2 € | Erste Hülle ist kostenlos |
| Spieltag | 30 reale Minuten | 48 Spielminuten pro realer Minute außerhalb von Pausen |
| Bewegung | 1,6 / 4,2 m je Sekunde | Gehen / Sprinten |
| Gespräch | 1,6 m | Bei größerem Abstand bis vor die Figur laufen |
| Erste sechs Basispreise | 13 / 17 / 24 / 27 / 31 / 42 € | Katalog 001 bis 006 in dieser Reihenfolge |

Erster Auftrag ohne Wartezeit. Das erste Muster ist geschützt und am Arbeitstisch kostenlos wiederherstellbar, falls es vor M06 fehlt. Nach Abschluss ist die Ersatzfunktion gesperrt. Kein Erlös durch mehrfaches Antippen. Neue Kunden zahlen gemäß Auftragsanzeige. Rabatte, Boni und Rundung vor Bestätigung offenlegen.

### Bestand aus Version 6.0

| Behandlung | Umfang |
|---|---|
| Bleibt | Drei Töpfe, sechs Basissorten, sechs Aromen, Stammkunden, Team, Aufträge, Tagesbericht, Kiezbahn, unblutige Konflikte |
| Ändert sich | Perspektivwechsel, echte Innenräume, 12 Viertel, 12 Ränge, freie Bauplanung, 20 Grundsorten, wechselnde Eigentümer und Einfluss über lokale Zusagen |
| Entfällt | Starres Ende bei 50.000 €, Emoji-Bedienung, dauerhafte Anzeigenstapel, verpflichtende Draufsicht, starre Gebietsgrenzen für Fußgänger |

### Nutzen und Aufwand

| Priorität | Arbeit | Nutzen | Aufwand |
|---|---|---|---|
| Muss | Wohnung, begehbarer Laden, Straße, Hof, Benno und beide Kameras | Kerngefühl prüfen | hoch |
| Muss | Ein Auftrag, Handy, Tisch, Speicherstand, einmalige Auszahlung | Vollständiger Spielablauf | mittel |
| Muss | Prüfung auf dem Zielgerät, sichere Ränder, Leistungsanzeige in Testversion | Bedienbarkeit und Grenzen früh erkennen | mittel |
| Gut | Rad, Kiezbahn, Nordmarkt und zwei Teamrollen | Wege und Delegation erproben | hoch |
| Gut | Freie Möbel, blockierte Durchgänge erkennen | Eigentum sichtbar machen | mittel |
| Später | Regionale Wirtschaft, Immobilien, 120 Einträge und Generationen | Langfristige Ziele | sehr hoch |
| Später | Flugzeuge, Wasserfahrzeuge, große Fernsicht und Vollvertonung | Reise- und Inszenierungsvielfalt | sehr hoch |

### Abnahmetests

1. M06 mit Ladenweg und Seitengasse abschließen. Die Figur bleibt im Hof in der zuvor gewählten Ansicht.
2. Direkt vor und nach der Übergabe neu laden. Mehrfach tippen. Prüfe genau ein verbrauchtes Muster und genau eine Buchung.
3. Ohne Käufe 93 €, mit einem Topf 85 €. Der Tagesbericht stimmt mit dem gespeicherten Betrag überein.
4. Eine Stunde frei laufen, bevor Benno angesprochen wird. Auftrag und Muster bleiben verfügbar.
5. Mit gestopptem Netz nach abgeschlossener lokaler Installation den Spielstand öffnen. Der Test gilt erst nach einer echten Geräteprüfung als bestanden.

### Balance und Weltzustand

| Unternehmenswert im Spiel | Orientierung für den Ausbau |
|---:|---|
| 0 / 500 / 2.500 / 10.000 € | Wohnung, Rad, erste Hilfen, Gewerbe |
| 30.000 / 75.000 / 150.000 / 350.000 € | Laden, Filialen, Vermietung, Führungskräfte |
| 750.000 / 1,5 Mio. / 5 Mio. / 15 Mio. € | Übernahmen, Gruppe, Stadtprojekte, Vermächtnis |

Rangfolge im Spiel Balkongärtner, Hinterhofhändler, Kiezkenner, Selbstständiger, Ladenbesitzer, Unternehmer, Kiezgröße, Blockchef, Viertelkönig, Millionär, Stadtmagnat, Krautbaron. Der Kapitelpfad gewährt benötigte Probefunktionen, unabhängig vom Geld. Geld stets als ganzzahlige Cent speichern. Aus dem Auftragswert vor der Annahme eine feste Quittung erzeugen. Vorschlag für freie Aufträge: Basispreis × Nachfrage (0,8–1,3) × passendes Aroma (neutral 1, sonst 1,25 bis 1,90). Einmal kaufmännisch auf Cent runden. Pro Vorgang maximal ein Aromabonus. Bei freiwilliger Nico-Zustellung gehen 20 % des bestätigten Bruttowerts an ihn. Für M06 gilt immer 13 € ohne Abzüge. Kein negatives Lager.

| Spielzeit | Verhalten |
|---|---|
| 7 Tage, 28 Tage, 112 Tage | Woche, Saison, Jahr. Altersfortschritt getrennt. |
| Alle 5 realen Sekunden | Nahe Läden aktualisieren freie Arbeitsplätze und Warteschlangen |
| Alle 30 realen Sekunden | Ferne Betriebe als Summen fortschreiben, ohne zweite Abrechnung beim Betreten |
| Je Spielstunde | Haushaltskäufe, Nachfrage, Börse |
| Je Spieltag | Immobilienwerte, Nachrichten, Tagesabschluss, Sicherung |
| Je Spielwoche | Löhne, Mieteinnahmen, Verträge |
| Je 28 Spieltage | Konjunktur und Saisonwechsel, Florawettbewerb |

Im Hintergrund pausiert der Einzelspieler. Keine nachträglichen Schulden bei geschlossener App. Bei Zeitsprüngen fällige Ereignisse chronologisch mit eindeutiger ID verbuchen. Nur autorisierte Serverwelten dürfen optional ohne anwesenden Spieler weiterlaufen. Tagesereignisse Straßenfest, Großkontrolle, Regen, Hitze, Sonderangebot. Später Hafenstreik, Baustelle, Stromausfall und Tourismus. Jedes Ereignis nennt Dauer, betroffenen Bezirk und sichtbare Folge. Keine doppelte Wirkung über zwei Simulationsstufen.

| Kaufobjekt | Testwert |
|---|---:|
| Garage, Schrebergarten, Dachwohnung beim späteren Eigentumserwerb | 5.500 / 4.000 / 8.500 € |
| Wohnung, Späti, Grundstück | 24.000 / 32.000 / 45.000 € |
| Haus, Werkstatt, Mehrfamilienhaus | 68.000 / 85.000 / 180.000 € |
| Nachtclub, Penthouse, Villa, Zentrale | 275.000 / 450.000 / 850.000 / 1.500.000 € |
| Küstenrad, Blitzwerk, Knatter, Eisenross | 180 / 450 / 1.200 / 4.500 € |
| Nordling, Hanseat, Lastkraft, Fjord | 3.500 / 18.000 / 22.000 / 38.000 € |
| Westwind, Aureon, Falkenstein | 45.000 / 95.000 / 240.000 € |
| Ruderboot, Angelboot, Wassermotorrad, Motorboot | 850 / 3.500 / 8.500 / 16.000 € |
| Segelboot, Hausboot, Motoryacht, Luxusyacht | 35.000 / 85.000 / 320.000 / 1.800.000 € |
| Möwe 2, Albatros 4, Windläufer | 65.000 / 155.000 / 280.000 € |
| Libelle, Nordstern, Aureon Executive | 350.000 / 950.000 / 3.500.000 € |

Mobilität nach 04-R bis 04-T. Einsteigen am freien Türpunkt, Cockpit oder Außenkamera, Leuchten und Tankanzeige aus Zustand, eigener Kofferraum. Bei Fahrzeugwechsel Besitz erhalten. Werkstatt für Lack, Felgen, Reparatur und Firmenzeichen. Geparkte Wohnmobile und vertäute Hausboote haben begehbare Küchen und Wohnräume. Eigene Liegeplätze vermieten. Flugplatz erst nach bestandenem Fernsichttest.

**Lebenssimulation.** Hunger, Durst, Energie, Gesundheit, Hygiene, Fitness, Stimmung, Stress und Sozialleben je 0 bis 100. Entspannt reduziert Verfall, Ausgewogen ist Standard, Realistisch erhöht Aufwand. Einzelne Schalter für Alter, Beziehungen, Bedürfnisse, Verschleiß und Delegation. Im Tutorial keine Abzüge. Fehlende Fürsorge löst zuerst Hinweise aus. Freundschaften und das Spielende erfordern keine Romanze.

**Wirtschaft.** Haushalte vergleichen Preis, Entfernung, verfügbare Mittel und Vorlieben. Mit der Firmen-App Filialen, Gehälter, Fuhrpark, Sortiment, Schichten und Gewinn steuern. Privates und geschäftliches Geld getrennt führen. Eigentümer, Zugang und Betriebsleitung getrennt speichern. Drei fiktive Banken für Haushalt, Gewerbe und Großprojekte. Spätere Branchen sind Gartenbau, Handel, Gastronomie, Freizeit, Immobilien, Handwerk, Fahrzeuge, Logistik, Tourismus, Schifffahrt, Mode und Unterhaltung. Fiktive Börse, Verträge, Versicherungen und Beteiligungen erst mit belastbarer Betriebsrechnung. Keine Echtgeldzahlung.

**Revierereignisse.** Die zwölf Bezirke bleiben begehbar. Einfluss ändert lokale Unterstützung. Bei einem Konflikt je Runde drei öffentliche Treffpunkte. Wer zuerst zwei Zusagen hat, gewinnt. Eine verfügbare Person pro Punkt, selbst hingehen alternativ möglich. Bei Zeitablauf Gleichstand als Vermittlung behandeln. Begegnungen mit der Streife enden über Gespräch und nachvollziehbare Spielkonsequenz. Bei Missionsgegenständen und kritischen Wegen gibt es keine dauerhafte Sperre.

## 10. Liste aller benötigten 3D-Modelle, Symbole, Animationen und Geräusche mit Priorität

Die Tabelle ist der Produktionsplan für die vereinbarten Systeme. Jede aufgeführte Familie bekommt im Projekt einen Eintrag je gebauter Variante mit ID, Quelle, Lizenz, Material, Dreieckszahl, Kollisionsform, Animation, Ton und Abnahmestand. P0 ist die erste Abnahme, P1 folgt beim Stadtausbau, P2 umfasst die langfristige Welt. Fehlende Einzelentwürfe als offen kennzeichnen.

| Priorität | Modell- und Objektumfang | Bewegung und Zustand | Ton |
|---|---|---|---|
| P0 Figuren | A und C mit alternativer Frisur, Hände, Tasche, Mo mit Pizza, Benno, Kalle, Paula als Kontaktbild | Stand, Atmung, Blickkontakt, Gehen, Sprint, Drehen, Treppe, Greifen, Übergabe beider Hände, Sprechen, Nicken, Möwenflug, Brotklau | Schritte auf Stein und Holz, Stoff, Klingeln, Flügel, Möwenruf, Dialog |
| P0 Block | Gehweg, Gleise, Bahn außen, Bordstein, Laterne, Baum, Kran-Silhouetten, Fassade, Markise, Ladenfenster, Türen, Treppen, Geländer, Bank, Kisten, Fahrrad, Hof und Werkstatttor | Türschwenk, Lichtwechsel, Bahnankunft, Regen, Laub | Bahn, Bremse, Hafenhorn, Wind, Regen, Hofhall, Türglocke |
| P0 Wohnung | Koffer, Spiegel, Umschlag, Brief, Schlüssel, Fenster, Balken, Matratze, Küchenschränke, Heizkörper, Tisch, drei markierte Töpfe, 001 in drei Stufen, Hülle, Handy, Brötchen | Aufnehmen, Lesen, Spiegelwechsel, Topf drehen, Foto, Falten, Handy heben, Schlafen | Papier, Kamera, Benachrichtigung, Tisch, Kasse |
| P0 Laden | Tresen, Regale, Pendelleuchten, Kasse, Obstkisten, Türrahmen vorn und hinten | Kundengeste, Warenübergabe, Türsensor | Raumton, Schritte, Quittung |
| P1 Personen | Team, Rivalen, Streife, zehn Kunden nach Y1–Y3, Passantenvarianten | Berufsgesten, Schichten, Begrüßen, Essen, Sitzen, Tanzen, Radfahren, Einsteigen | Stimmen, Markt, Werkzeuge, Café und Club |
| P1 Welt | Fassadenbaukasten, 12 Landmarken, Brücken, Park, Anleger, Insel, Markthalle, Archive, Keller, Gewächshaus, Ladenfamilien N–P, Tunnel, Schleuse, Ankertor, Projektor | Aufzug, Bahn und Fähre, Werkstatt, Wetter und Tageslicht, Rückblenden | Fahrgeräusche, Wasser, Glocken, Tunnelhall, Projektor |
| P1 Sammlung | Sorten 002–020 je drei Zustände, 20 Hüllenvarianten, sechs Marken, sieben Ausbauten, Aurelia mit vier Farben | Aufblühen, sanftes Schwingen, Farbwechsel, Album, Preisverleihung | dezentes Glöckchen, Albumseite, Applaus |
| P1 Mobilität | Rad, erste Autos, Kabine, Roller, Transporter, Straßenbahn innen, Fähre, Haltestelle, Garage | Lenken, Pedale, Ein- und Ausstieg, Instrumente, Türen, Lichter | Motor, Blinker, Reifen, Radklingel, Anleger |
| P2 Inhalte | Katalog 021–119, zusätzliche Bewohner, Tiere, Familienalter, Bau- und Einrichtungssets, Grundstücke, Läden, Hotels, Lager, Zentrale, Museum | Alterung, Jahreszeiten, Feiern, Haustiere, Mitarbeitende, Bauvorschau, Ruhestand | Wetterwechsel, Haustiere, Fest, Büro, Bau |
| P2 Verkehr | Restliche Straßenfahrzeuge, Wohnmobile, Boote und Innenräume, Marina, Flugplatz, sechs Fluggeräte, Hangar und Cockpits | Andocken, Fahrwerk, Rotoren, Schub und Kabinengesten | Bootsmotor, Wellen, Propeller, Rotor, Cockpit |

**Symbole.** P0 Kalle, Geld, Uhr, Zielraute, Kamera, Sprechblase, Hand, Rucksack, Telefon, Aufträge, Karte, Kontakte, Ziele, Album, Zurück, Schließen, Speichern, Fehler und Bestätigung. P1 Team, Shop, Betrieb, Karte mit Linien, Schlüssel, Wetter, Warnung, Einfluss, Schicht, Fahrzeug, Flora, sechs Aromamarken, Bauen, Drehen, Raster, Rückgängig und Wiederholen. P2 Familie, Kalender, Bank, Börse, Nachrichten, Immobilien, Hafen, Flugplatz, Konto, Einladung, Besuch, Rolle, Synchronisierung und Verbindungsabbruch. SVG im 24er-Raster, visuell prüfen bei Zielgröße. Zahlen und deutsche Beschriftungen dynamisch setzen. Einheiten, Zeichen und Dialoge nicht in Texturbilder einbrennen.

**Audioplan.** Eigene Originalmotive für Wilhelm und den Hafen. Stimmen, Lippenbewegungen und dynamische Szenen stufenweise ausbauen. In Etappe 1 vollständige Untertitel, Umgebungs- und Aktionsgeräusche, für noch fehlende Sprachaufnahmen getaktete Textzeilen. Audio erst nach Interaktion aktivieren. Kein Zwang zu externen Diensten. Ohne Ton müssen alle Hinweise verständlich bleiben.

## 11. Reihenfolge zum Bauen

### Vorprüfung und Architektur

**Empfehlung für Version 6.0.** Die alte Draufsicht kann Gesichter, durchgehende Innenräume und beide Kameras nur mit weitgehender Überarbeitung darstellen. Darum den räumlichen Client und die Steuerung neu bauen. Alte Sorten, Texte, Teamrollen, Ziele, Dialoge, Tagesereignisse, Tests und reine Rechenfunktionen durch Sichtung und Vergleichstests prüfen. Nur nachgewiesen passende Teile übernehmen. Alte Koordinaten, UI-Stapel und Figurenproportionen nicht automatisch übertragen. Der Quellstand lag bei der Planung nicht vor. Das Projekt vor Ort entscheidet, welche Module brauchbar sind.

- Bestehenden Paketmanager und kompatible Werkzeuge beibehalten. Sonst TypeScript strict, Vite, Three.js, HTML/CSS, lokale Module. Produktion unter wechselndem Basisverzeichnis einschließlich /Gaming-Gang/krautkiez/ testen. Keine absoluten Assetpfade ab Domainwurzel.
- Domäne trennt Typen, Uhr, Inventar, Aufgaben, Dialoge, Geld und Eigentum von Three.js, DOM, Speichern und Netzwerk. Ansicht liest Zustand, sendet Befehle und spielt bestätigte Ereignisse ab. Logik mit festem Schritt 1/30 s, Kamera und Darstellung interpolieren. Nach Hintergrundwechsel Zeitbasis neu setzen. Seed und Uhr im Speicherstand führen.
- Einstieg über App, Eingabe → Befehl → validierte Zustandsänderung → Ereignisse → Ansicht. Beispielbefehle OpenEnvelope, SelectOrigin, PhotographPot, PackSample, AcceptOrder, DeliverSample, Sleep. Vorbedingungen je Mission prüfen. Ziel, Entfernung und Bestand nicht aus einer UI-Beschriftung übernehmen.
- Welt in 64-m-Zellen als Startwert. Nachbarn vorladen, entfernte Sichtmodelle halten, feinere Stufen nur bei Nähe. Kollision vor Freigabe der Bewegung bereitstellen. Türen bei ausstehendem Laden mit kurzer Öffnungsanimation und wiederholbarem Hinweis abfangen. Stabile Objekt-IDs verhindern doppelte Figuren beim Zellenwechsel. Sichtbarkeitsprüfung, Instancing und gemeinsame Materialien für Wiederholungen.
- Vorschlag Verzeichnisstruktur src/domain, src/world, src/render, src/input, src/ui, src/audio, src/storage, src/content, src/session, tests, public/assets. Kleine Adapter für Uhr, Speicher und Sitzung mit lokalen Testdoubles. Keine Pflicht für einen laufenden Server im Einzelspieler über die statische App-Auslieferung hinaus.

### Speichern und Offlinebetrieb

IndexedDB mit versionierten Speicherständen. Speichere schemaVersion, slotId, worldId, mode, revision, seed, clock, Spieler, sichere Position, Kamera, Haushalts- und Firmenkonten, Inventar, Beziehungen, Aufträge, Daten der Wahlmöglichkeiten, Besitz, Fahrzeuge, Objektänderungen, NPC-Zustände und Buchungs-IDs. Trenne Metadaten und große Inhalte. Speichere nach bestätigten Änderungen, beim Verlassen und vor Entscheidungen. Letzte gültige Sicherung und manuelle Slots behalten. Bei Fehler keine Erfolgsmeldung, entzogenen Gegenstand wiederherstellen und Wiederholung anbieten.

M06 als atomare Änderung. Prüfe aktiven Auftrag, passenden Absender, freie Sicht, maximal 1,6 m, Muster vorhanden und keine Quittung für dieselbe Auftrags-ID. Buche Bestand −1, Geld +1300 Cent, Abschluss und Quittung gemeinsam. Bei Wiederholung vorhandenes Ergebnis ohne weitere Zahlung liefern. Verlorenes Muster in M05 oder vor der Übergabe nur ersetzen, wenn tatsächlich keines existiert. Keine Wiederholung von Geld beim Abspielen im Album.

Export als validierbares JSON mit Versionsnummer. Import zuerst in separaten Slot prüfen. Unbekannte Version, kaputte Daten oder zu neue Formate erklären, Original behalten. Altdaten nur über geprüfte Migration auf einer Kopie. Im Web-App-Manifest Name, Startadresse, Geltungsbereich und Symbole setzen. Service Worker unter dem tatsächlichen Projektpfad, Versionscache für lokale Dateien. Offline-Bereitschaft erst nach Prüfung des vollständigen jeweiligen Spielpakets melden. Update erst nach Sicherung und kontrolliertem Neustart. Speicherknappheit und fehlende Browserdaten mit Exporthinweis behandeln.

### Leistung und Prüfung

| Je sichtbarem Bild | Startbudget |
|---|---:|
| Hauptfigur und Gegenüber | je 18.000 Dreiecke |
| Weitere Passanten | 25.000 |
| Gebäude | 55.000 |
| Fahrzeuge | 20.000 |
| Pflanzen und Bäume | 15.000 |
| Straßendetails | 20.000 |
| Effekte und Reserve | 29.000 |
| Gesamt | 200.000 Dreiecke, maximal 300 Zeichenaufrufe |

Ziel 60 FPS auf vereinbartem Testgerät. Die PDF nennt für die alte Straße rund 177.000 Dreiecke und 421 Zeichenaufrufe. Das ist kein Messwert der neuen Version. Bei einem Engpass zuerst Auflösung, Schattenreichweite und Effekte reduzieren. Materialwechsel und getrennte Zeichenvorgänge prüfen. Starte mit effektiver Pixeldichte höchstens 1,5 und drei Detailstufen. Zeige nur im Testmodus FPS, Framezeit, Dreiecke, Aufrufe, aktive Zellen und Speicherindikatoren. Miss nach dem Aufwärmen je 60 s in Wohnung, Straße, Hof, Übergabe und Regen. Protokolliere Gerät, System, Ausrichtung, Median und 95. Perzentil der Framezeit. Zusätzlich zehn Minuten wiederholte Innenraumwechsel auf wachsende Ressourcen prüfen. Bei fehlendem iPhone offenen Test nennen. Kein Leistungsversprechen aus einem Einzelbild ableiten.

### Etappen und Freigabe

| Etappe | Spielbarer Inhalt | Freigabekriterium |
|---|---|---|
| 1 · Zuhause | M01–M06, ein Block, Laden, Gasse, Hof, Benno, Mo, Paula per Kontakt, Kalle, zwei Vorlagen, Kamera, lokaler Stand | Nach Schließen und Neustart 93 € ohne Zusatzeinkäufe. Beide Wege, beide Kameras, keine doppelte Auszahlung, keine blockierte Tür, mobile Bedienung. |
| 2 · Nachbarschaft | M07–M22, Fahrrad, Bahn, Nordmarkt, Team, weitere Kontakte, Mietentscheidung | Vier Varianten von HAUS ergeben vier erkennbare Rückkehrzustände. |
| 3 · Geschäft | M23–M36, begehbare Betriebe, Bauprüfung, Kunden, Delegation, erste Autos | Vollständiger Einkauf ohne Eingriff, BAU bleibt gespeichert, beide Hofwege bleiben nutzbar. |
| 4 · Unterstadt | M37–M48, Begleiter, Archiv, Halle, Sorten und Forschung | Alle drei Begleitpersonen kommen ans Ziel, kein verlorener Hinweis bei Unterbrechung. |
| 5 · Inseln | M49–M62, Fähre, Sandholm, Boote, Immobilien, Firmenverwaltung | Insel ohne Eigenkapital erreichbar. MANDAT sichtbar, keine gesperrte Wohnung. |
| 6 · Vermächtnis | M63–M72, alle Enden, Familienlauf, mindestens 60 echte Katalogeinträge, Vollvertonung der Hauptszenen | 64 Wahlkombinationen im Test, Ende F einschließlich Schwelle, Nachfolge und Fortsetzen. |
| 7 · Einzelspieler komplett | Restlicher Katalog, Nebenhandlungen, Fahrzeuge, Flugplatz, Umland, saisonale Stadtwirtschaft und Langzeitsimulation | Vollständige Einzelspielerkampagne offline, Langzeittest, alle Pflichtorte zugänglich. |
| 8 · Mehrspieler D | Erst Koop, danach private Server und gegenseitige Besuche | Gemeinsames Unternehmen, Eigentumsrechte, zwei gleichzeitige Käufer, Wiederverbindung, Rücksicherung und Gastschutz nachweislich korrekt. |

### Mehrspieler D · von Anfang an vorbereiten, nach dem Einzelspieler aktivieren

Einzelspieler bleibt lokal und kontofrei. Gemeinsame Welten erhalten eigene IDs und getrennte Spielstände. Der Einzelspielerstand bleibt beim Erstellen einer gemeinsamen Welt als Original erhalten. Weltkopie bewusst bestätigen. Koop zunächst für bis zu vier Personen einschließlich Gastgeber. Private Server zunächst mit demselben getesteten Limit. Erhöhung erst nach Messung. Besuche benötigen eine Einladung. Keine automatische Übertragung von Geld oder Inventar zwischen Welten.

| Rolle | Darf | Grenze |
|---|---|---|
| Gastgeber | Einladungen, Rollen, Weltregeln, Sicherung, Wiederherstellung | Irreversible Entscheidungen vorab ankündigen |
| Mitinhaber | Freigegebene Firmen, Immobilien, Personal und Konten verwalten | Verkauf und Übertragung nur mit Eigentümerfreigabe |
| Mitglied | Eigene Dinge, Aufträge und freigegebene Fahrzeuge nutzen | Kein Zugriff auf fremdes Privatvermögen |
| Besuch | Welt betreten, sehen, sprechen und mitfahren | Ohne ausdrückliche Freigabe keine dauerhaften Änderungen |

Eine autoritative Instanz verwaltet Zeit, Weltzustand, Rechte, Wirtschaft und Missionen. Im Einzelspieler ist sie lokal, später serverseitig. Eingaben mit worldId, actorId aus Sitzung, commandId, erwarteter Objektversion, Typ und Nutzdaten. Prüfe Rechte und Voraussetzungen bei jedem schreibenden Vorgang. Ein bestätigter Befehl darf nach Netzabbruch keine zweite Abbuchung erzeugen. Bei konkurrierendem Kauf gewinnt genau eine Transaktion, die andere erhält den aktualisierten Zustand. Fahrzeug hat höchstens einen Fahrersitz, Bauobjekte nur einen aktiven Bearbeiter mit auslaufender Reservierung. Private Tasche und Firmenlager getrennt.

Gemeinsame Story je Welt. Vor HAUS, BAU, MANDAT und Finale abstimmen, bei Gleichstand entscheidet die vorher benannte Weltleitung. Keine Wahl durch Timeout. Angenommene Folgen für spätere Beitritte ins Journal übernehmen. Überspringen gemeinsamer Szenen nur einstimmig, private Menüs pausieren die Welt nicht. Schlaf und Zeitsprung mit Zustimmung aktiver Mitglieder. Bei Verbindungsverlust sichere Position behalten, Fahrzeug kontrolliert stoppen, Sitz freigeben, offenen Transfer anhand Quittung klären. Beim Wiederbeitritt letzten bestätigten Stand und nachfolgende Änderungen einspielen. Gast kann keine Anlagen verkaufen. Teste zwei gleichzeitige Befehle auf das letzte Objekt, doppelte Zustellung, entzogenes Recht und Serverneustart. Kein kostenpflichtiges Hosting ohne separate Entscheidung.

### Ende der ersten Lieferung

Claude Code liefert Quellstand, getestete Befehle, lokale Startanleitung, belegte Screenshots, Ergebnis von M01–M06, Geräteprotokoll und offene Arbeiten. Bei Unterbrechung den letzten funktionierenden Stand mit nächstem Prüfpunkt dokumentieren. Weitere Etappen erst nach Abnahme. Die Zielzahlen 120 Entdeckungen, 41 Kunden und 180 Nebenmissionen sind keine Behauptung über bereits fertig produzierte Inhalte.
