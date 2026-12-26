# Krautkiez (Grauhaven) · Anforderungen Etappe 1 „Zuhause“ (M01–M06)

Quellen (alle unter `grauhaven-src/referenz/`): **MP** = MASTERPROMPT.md, **BB** = BAUBUCH.md, **ST** = START.md, **BI** = BILDINDEX.md, **AB** = Daten/Abnahme.json, **MI** = Daten/Missionen.json, **BP** = Daten/Bedienprobe.json; Zahl = Zeile.
Prüfart: **U** Unit-Test (reine Simulation in Node) · **B** Browser-Test (Headless, Desktop-Emulation, so kennzeichnen) · **S** Sichtprüfung (Screenshot gegen Referenzbild) · **G** nur echtes Gerät (iPhone).
Bei Abweichung gilt der deutsche Baubuch-Text vor Bildern und Bedienprobe (MP 9). Vorschläge zu Lücken stehen in Abschnitt W und sind in den Zeilen mit „→W-nn“ markiert.

## SIM · Zustand, Befehle, Geld, Uhr
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-SIM-01 | Domäne (Typen, Uhr, Inventar, Aufgaben, Dialoge, Geld) importiert weder three.js noch DOM noch IndexedDB; M01–M06 laufen komplett in Node durch | MP 15, BB 987 | U |
| E1-SIM-02 | Ablauf Eingabe → Befehl → validierte Zustandsänderung → Ereignisse → Ansicht; Befehle mind. `OpenEnvelope, SelectOrigin, PhotographPot, PackSample, AcceptOrder, DeliverSample, Sleep` | BB 988 | U |
| E1-SIM-03 | Fester Logikschritt 1/30 s; Darstellung/Kamera interpolieren; nach Hintergrundwechsel Zeitbasis neu setzen (kein Nachholen) | BB 987, 935 | U |
| E1-SIM-04 | Uhr: 48 Spielminuten je realer Minute = 1,6 Spielsekunden je Schritt, Spieltag = 54.000 Schritte (30 min real); Uhr als ganze Schritte speichern | BB 880 | U |
| E1-SIM-05 | Uhr steht in Dialog, Editor, Inszenierung, Pausemenü und im Hintergrund (→W-10) | BB 837, 880, 935 | U |
| E1-SIM-06 | Seed und Uhr im Zustand; gleiche Befehlsfolge + Seed ergibt identischen Zustand | BB 987 | U |
| E1-SIM-07 | Geld ausschließlich als ganzzahlige Cent; Konto nie negativ, kein Kredit, kein negatives Lager | BB 876, 923 | U |
| E1-SIM-08 | `OpenEnvelope` bucht genau einmal +8000 Cent mit fester Buchungs-ID; jeder weitere Aufruf ändert nichts (→W-06) | MP 15, BB 273, 844 | U |
| E1-SIM-09 | `DeliverSample` bucht genau einmal +1300 Cent, ohne Abzug, Rabatt, Rundung oder Aromabonus | MP 15, BB 923, 996 | U |
| E1-SIM-10 | Vorbedingungen Übergabe: Auftrag aktiv, Empfänger = Absender Benno, freie Sicht, Abstand ≤ 1,6 m, Muster ≥ 1, keine Quittung zur Auftrags-ID; sonst Ablehnung mit Grund | BB 996 | U |
| E1-SIM-11 | Übergabe atomar: Muster −1, Geld +1300, M06 abgeschlossen, Quittung, Benno = Stammkunde in **einer** Zustandsänderung | BB 853, 996 | U |
| E1-SIM-12 | 2. und 3. Bestätigung liefern das vorhandene Ergebnis (dieselbe Quittung) ohne Zahlung | BB 996, AB 22 | U |
| E1-SIM-13 | Auftragswert (1300 Cent) wird vor der Annahme am Auftrag festgeschrieben (→W-07) | BB 923 | U |
| E1-SIM-14 | `PackSample` erzeugt genau 1 Muster (Sorte 001, Stufe III, ohne Aroma, Originalschachtel 0 Cent); Wiederholung abgelehnt – M05 ist kein Geldgenerator | MP 15, BB 849, 879 | U |
| E1-SIM-15 | Ersatzmuster am Tisch kostenlos, nur wenn M05 fertig, M06 offen und Bestand = 0; nach M06 gesperrt | BB 264, 885, 996 | U |
| E1-SIM-16 | Optionaler Kauf Terrakottatopf 800 Cent als echter Befehl mit Bestätigung (neuer Kontostand vorab sichtbar); nach M06 dann 8500 Cent (→W-08) | BB 878, 102, 115 | U+B |
| E1-SIM-17 | Jeder Befehl trägt `worldId, actorId, commandId, erwartete Objektversion, Typ, Nutzdaten`; gleiche `commandId` wirkt nur einmal | MP 19, BB 1039 | U |
| E1-SIM-18 | Stabile IDs für Türen, Möbel, Figuren, Aufträge, Buchungen, Fotos | MP 15, BB 161, 989 | U |
| E1-SIM-19 | Ziel, Entfernung und Bestand kommen aus dem Zustand, nie aus einer UI-Beschriftung | BB 988 | U |
| E1-SIM-20 | Abgelehnte/fehlgeschlagene Aktion lässt Geld und Inventar unverändert und nennt Grund + nächsten Schritt | BB 115 | U |
| E1-SIM-21 | Tagesbericht = Start 80 € + Einnahmen − Ausgaben = gespeicherter Kontostand; nur `Sleep` am Bett wechselt den Tag, davor wird gespeichert (→W-17) | BB 108, 857, 911 | U+B |

## MISSION · M01–M06, Inszenierung, Herkünfte
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-MIS-01 | Reihenfolge strikt M01→M06 (`voraussetzung` je Datensatz); Abschluss des Vorgängers schaltet den Auslöser frei | MI 2–73, BB 262 | U |
| E1-MIS-02 | M01 Auslöser: „Neues Spiel“ (goldene Taste auf dem Startbild ohne Spielstand) | BB 95, 270 | B |
| E1-MIS-03 | Szene 0–8 s: Regen an der Bahnscheibe, Hafenhorn | BB 244 | S |
| E1-MIS-04 | Szene 8–17 s: Blick zum erleuchteten Dachfenster; Wilhelm (Brief): „Eine Stadt gehört denen, die sich um sie kümmern. Vielleicht war ich ein alter Narr.“ | BB 244 | S |
| E1-MIS-05 | Szene 17–24 s: Bahn hält; ab 24 s Steuerung bei (4,0,4), Blick zum Eck 24, genau ein Wegpunkt (Haustür); bis zum Editor sieht man nur Hände und Koffer (→W-04, W-05) | BB 244, 843, 121 | B+S |
| E1-MIS-06 | M01 Teilschritte: Haustür → Treppenhaus → Umschlag öffnen, Brief lesen (+80 €) → Wohnungstür eigenhändig öffnen; Kernzeile Wilhelm: „Der Schlüssel klemmt. Heb die Tür ein bisschen an.“ | BB 271–272, 844, MI 10, MP 7 | U+B |
| E1-MIS-07 | M01 Abschluss: Wohnrecht (Schlüssel im Rucksack, unverkäuflich), 80 € einmalig, Speichern nach dem Öffnen | BB 273, 844, 107 | U |
| E1-MIS-08 | M02 Auslöser Spiegel; Editor mit 5 erreichbaren Seiten: Identität, Gesicht und Haare, Details, Kleidung, Herkunft; dazu Zurück, Zufall, Rückgängig | BB 165, 277–278, 845 | B |
| E1-MIS-09 | Schnellstart: Vorlage A oder C, freier Name, eine von fünf Herkünften; Kosmetik später änderbar | BB 165, 845 | B |
| E1-MIS-10 | Vergangenheit wird ausdrücklich bestätigt (`SelectOrigin`); danach steht die gewählte Figur im Spiegel; Du: „Den Blick kenn ich. Der Rest muss sich erst einleben.“ Abschluss M02: Figur, Herkunft, Spiegel gespeichert | BB 244, 278–280 | U+B |
| E1-MIS-11 | M03 Auslöser Fenster öffnen; Szene 25–40 s: Kalle nimmt das Brot; Du: „Was guckst du so? Ich hab auch keine Ahnung, wie’s jetzt weitergeht.“ | BB 244, 284–285 | B+S |
| E1-MIS-12 | Kalles Blick folgen → Tür öffnen; Szene 40–62 s, Mo mit Pizza: Mo „Du bist also der neue Millionär?“ – Du „Achtzig Euro.“ – Mo „Gut, dass ich schon bezahlt hab.“ | BB 244, 285 | B+S |
| E1-MIS-13 | M03 Kernzeile Mo: „Du bringst das Brot, ich die Pizza. Wer hat die Möwe eingeladen?“ | BB 286, MI 34 | B |
| E1-MIS-14 | Szene 62–75 s: Blick nach draußen, Titel (Wortmarke nach 03-E), Übergang in die gewählte Spielkamera | BB 244 | S |
| E1-MIS-15 | Szenen zusammen ≈ 75 s (ohne Steuer- und Editorzeit); pausierbar, überspringbar, im Album wiederholbar; Wiederholung zahlt nichts und ändert keinen Zustand | BB 244, 248 | U+B |
| E1-MIS-16 | M03 Abschluss: Kontakt Mo + KiezChat; auch nach Überspringen vorhanden; kein Kauf nötig | BB 287, 846 | U |
| E1-MIS-17 | M04 Auslöser Fensterbank; Mo schickt Paulas Kontakt; drei Töpfe untersuchen, drehen, Bodenzeichen fotografieren; Handy zählt 1/3 bis 3/3 | BB 291–292, 847 | U+B |
| E1-MIS-18 | M04 Kernzeile Paula (Chat mit Kontaktbild): „Die blauen kenn ich. Dreh mal den Topf um. Ja, genau den.“ | BB 293, MI 46 | B |
| E1-MIS-19 | M04 Abschluss: Lexikon 001 „Kiez Kush“, drei dauerhafte Fotos im Album (nicht löschbar, nicht verkäuflich) | BB 294, 240, 107 | U |
| E1-MIS-20 | Töpfe zeigen 001 in Stufe I/II/III: eingerolltes Blatt / grüne Spiralen / drei blaue Glocken; nur III ist wählbar | BB 203, 207, 848 | U+S |
| E1-MIS-21 | M05 Auslöser Paulas Antwort; blaue Glocke wählen → Arbeitstisch → Originalschachtel; „Ohne Aroma“ voreingestellt; Vorschau und Bestätigung getrennt | BB 298–299, 849, 98 | U+B |
| E1-MIS-22 | M05 Kernzeile Mo: „Die Schachtel ist schicker als unsere Küche.“ | BB 300, MI 58 | B |
| E1-MIS-23 | M05 Abschluss: ein Muster im Rucksack, Tisch frei; Geld bleibt 80 € | BB 301, 850 | U |
| E1-MIS-24 | M06 Auslöser Bennos Nachricht sofort nach dem Einpacken (ohne Wartezeit): ein Auftrag „Der kurze Weg“, ein Treffpunkt Innenhof, 13 € | BB 305, 850, 885 | U+B |
| E1-MIS-25 | „Auftrag annehmen“ markiert genau einen Auftrag als aktiv und setzt den Wegpunkt | BB 101 | U |
| E1-MIS-26 | Weg A durch Eck 24 (Vorder- → Hintertür), Weg B durch die Seitengasse; beide treffen im selben Hof bei Benno zusammen | BB 306, 852 | B |
| E1-MIS-27 | Benno ansprechen → kurze Nahaufnahme → Schachtel wählen → „Für 13 € übergeben“; erst die Bestätigung bucht | BB 853, 99 | B |
| E1-MIS-28 | M06 Kernzeile Benno: „Dein Opa hat immer aufgerundet. Beim Wechselgeld, meine ich.“ | BB 307, MI 70 | B |
| E1-MIS-29 | M06 Abschluss: 13 €, Benno Stammkunde; Figur bleibt im Hof bei Benno in der zuvor gewählten Ansicht, kein Sprung zum Tagesbericht | BB 24, 308, 859, 909 | U+B |
| E1-MIS-30 | Nach M06 bleibt der Block frei begehbar; M07 startet nicht (Hinweis statt toter Knopf) | MP 7, BB 859 | B |
| E1-MIS-31 | Kein Pflicht-Timer, kein Pflichtkauf: 1 reale Stunde (= 2 Spieltage, 108.000 Schritte) frei laufen, Auftrag und Muster bleiben | BB 262, 264, 912 | U |
| E1-MIS-32 | Mission speichert Teilschritt, Variante und einmalige Auszahlung gemeinsam; Neustart setzt beim zuletzt bestätigten Teilschritt fort | BB 264, 837 | U+B |
| E1-MIS-33 | Herkunft Kiezkind: Benno sagt in M06 zusätzlich „Immer noch die zweite Stufe übersprungen?“ | BB 254 | U+B |
| E1-MIS-34 | Herkunft Neuanfang: Mo kennt dich aus Wilhelms Brief und stellt sich in M03 an der Tür vor | BB 255 | U+B |
| E1-MIS-35 | Herkunft Familienerbe: im Bilderrahmen der Wohnung steckt Wilhelms Notiz „Wo der Lack ab ist“ | BB 256 | U+B |
| E1-MIS-36 | Herkunft Gescheiterter Unternehmer: ehemaliger Geschäftspartner meldet sich beim ersten Kassenbon (→W-14) | BB 257 | U+B |
| E1-MIS-37 | Herkunft Rückkehrer: ein alter Freund trägt jetzt Rikas Firmenausweis (→W-14) | BB 258 | U+B |
| E1-MIS-38 | Jede der fünf Herkünfte endet ohne Kauf bei exakt 9300 Cent, auch nach erneutem Laden | BB 826 | U |
| E1-MIS-39 | Jede Begleitzeile funktioniert auch als Nachricht; jede Zeile mit Sprechername und Untertitel | BB 240, 248 | B |

## WELT · Block, Türen, Wege, Figuren
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-WELT-01 | Achsen: 1 m, Y oben, Ost +X, Süd +Z, Ursprung = südwestliche Ladenecke, Straße Y = 0; Gehweg Z 0…4, Gleis bei Z = 8 | BB 60, 121 | U |
| E1-WELT-02 | Eck 24: X 0…8, Z −12…0; Vordertür (4,0,0), Hintertür (4,0,−12), lichte Breite je 1,6 m; Theke West, Regale Ost, Mittelgang ≥ 1,6 m | BB 125 | U+S |
| E1-WELT-03 | Treppenhaus: X 8…12, Z −8…0, Tür (10,0,0) neben dem Späti; 3 Etagen × 3 m, je 2 gegenläufige Läufe bis Y = 9; Kollision als unsichtbare Rampe unter sichtbaren Stufen | BB 121, 126 | U+B |
| E1-WELT-04 | Dachwohnung: X 0…8, Z −7…−3, Y = 9 (32 m²); Tür Ostwand (8,9,−5); Spiegel rechts vom Eintritt, Tisch an der Innenwand, Fensterbank mit Hafensicht, Bett, Heizkörper, verdecktes Fach (→W-12) | BB 127 | U+S |
| E1-WELT-05 | Gasse: X −3…0, Z −15…0, immer vom Gehweg erreichbar | BB 128 | U |
| E1-WELT-06 | Hof: X −3…12, Z −20…−12; Benno bei (5,0,−16); Bank und Kisten an den Rändern | BB 129 | U+S |
| E1-WELT-07 | Werkstatt: X 0…8, Z −27…−20, Tor (4,0,−20), erkennbarer Innenraum (→W-11) | BB 130 | S |
| E1-WELT-08 | Beide Hofwege per Wegsuche auf dem Kollisionsnetz nachgewiesen: Haustür → Benno über Laden und – bei gesperrtem Laden – über die Gasse | MP 16, BB 852 | U+B |
| E1-WELT-09 | Durchgehend begehbar ohne Szenenmenü, Teleport oder Ladebild: Gehweg ↔ Laden ↔ Hof ↔ Gasse, Gehweg ↔ Treppenhaus ↔ Wohnung; Ein- und Ausgang = dieselbe Weltkoordinate | MP 7, BB 132 | B |
| E1-WELT-10 | Figur, NPCs und Kamera durchdringen weder Wände noch Türen oder Möbel | MP 7, BB 73 | U+B |
| E1-WELT-11 | Ladenschluss: beide Ladentüren zu; Hinweis mit Öffnungszeit, Route und Wegpunkt führen über die Gasse; wer im Laden ist, kommt hinaus (→W-09) | BB 87, 103, 132, 852 | U+B |
| E1-WELT-12 | Keine blockierte Tür: Türschwenk klemmt niemanden ein; Türen mit stabilen IDs | BB 1019, 161 | B |
| E1-WELT-13 | Dachwohnung am Hauseingang vorladen; Etagen außer Sicht ausblenden, Kollision und Türen bleiben aktiv | BB 132 | B |
| E1-WELT-14 | Weltrand: Wege enden erkennbar an einer Baustelle (Bauzaun, Bake), keine unsichtbare Grenze | BB 132 | S |
| E1-WELT-15 | Licht: Tag #87BCE0/#FFF0D5/#607581/#A89C89/#FFE3AA, Abend #EC9671/#FFB46B/#634D58/#986D50/#FFB34F, Nacht #101F39/#45658A/#101B29/#283544/#FFAA42, Regen #647D91/#A4B6C5/#354958/#455361/#FFD18A (Himmel/Umgebung/Schatten/Straße/Fenster) | BB 32–37 | S |
| E1-WELT-16 | Morgen 5–9, Tag 9–17, Abend 17–21, Nacht 21–5; Übergang über 30 Spielminuten; Regen 0…1; Fenster emissiv und zeitversetzt; Helligkeit an Türen in 0,4 s angleichen | BB 39 | U+S |
| E1-WELT-17 | Material: Terrakotta #B95339, Putz #F3DFB9, Markise #174C40, Laterne #FF9B42; Rauheit Stoff 0,85, Holz 0,65, Asphalt trocken 0,85/nass 0,35, Messing 0,32; Fassade in 3-m-Modulen | BB 41 | S |
| E1-WELT-18 | P0-Objekte vorhanden: Block (Gleise, Bahn außen, Bordstein, Laterne, Baum, Kran-Silhouetten, Markise, Ladenfenster, Geländer, Bank, Kisten, Fahrrad, Werkstatttor), Wohnung (Koffer, Spiegel, Umschlag, Brief, Schlüssel, Fenster, Balken, Matratze, Küchenschränke, Heizkörper, Tisch, 3 markierte Töpfe, Hülle, Handy, Brötchen), Laden (Tresen, Regale, Pendelleuchten, Kasse, Obstkisten, 2 Türrahmen) | BB 966–968 | S |
| E1-WELT-19 | Figuren P0: A (grüne Bomberjacke, cremefarbenes Shirt, dunkle Jeans, helle Schuhe), C (rostroter Blouson, Petrolhose, braune Stiefel), je Tasche + Uhr links und alternative Frisur; Mo (senfgelb, Schlüsselbund, Pizza); Benno (Mütze #D69B31, an Kiste gelehnt, Gesicht nach 03-A/04-Y1); Kalle (gelbe Mütze); Paula nur Kontaktbild (salbeigrüne Latzhose, Brille) | BB 14, 165, 169–170, 184, 195, 965 | S |
| E1-WELT-20 | Animationen P0: Stand, Atmung, Blickkontakt, Gehen, Sprint, Drehen, Treppe, Greifen, Übergabe mit beiden Händen, Sprechen, Nicken, Möwenflug, Brotklau, Türschwenk, Bahnankunft, Regen | BB 965–967 | S |
| E1-WELT-21 | Gesichter: Lider und Mundwinkel getrennt beweglich, Haare in Strähnengruppen; keine Plastikgesichter, Comicumrisse, Neonränder oder Emoji | BB 41 | S |
| E1-WELT-22 | Zur Abnahme kein sichtbarer Platzhalter (Klotz, Kapsel) im Kernweg M01–M06 | MP 16 | S |

## KAMERA
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-KAM-01 | Schulter und Ich frei wählbar; Kamerataste bzw. C schaltet in 450 ms um | BB 15, 73 | B |
| E1-KAM-02 | Höhe/Abstand/Sichtfeld: Gehen 1,70/2,60/65°, Sprint 1,85/3,30/72°, Innenraum 1,60/1,65/68°, Ich 1,68/0/70°, Gespräch Augenhöhe/1,20/48°, Arbeit 1,45/0,65/55° | BB 62–69 | U |
| E1-KAM-03 | Hochformat: Figur bei 36 % der Bildbreite, Schulterversatz 0,38 m; an engen Stellen mittig und kürzer | BB 60 | S |
| E1-KAM-04 | Nutzerwahl und temporärer Fokus getrennt gespeichert; Gespräch hin 500 ms, zurück zur Nutzerwahl 350 ms (auch bei Abbruch); Eingabe während der Fahrt gilt als neue Wahl | BB 15, 73 | U+B |
| E1-KAM-05 | Kollision vom Brustpunkt zur Wunschposition, Radius 0,18 m; sofort kürzen, in 250 ms erholen; nie durch die Wand interpolieren | BB 73 | U+B |
| E1-KAM-06 | Ich-Ansicht verbirgt den eigenen Kopf; unter 0,55 m Abstand Figur ausblenden | BB 73 | B |
| E1-KAM-07 | Am Hauseingang wird die zuletzt gewählte Ansicht wiederhergestellt (Wechsel Innenraum ↔ Gehen) | BB 851 | B |
| E1-KAM-08 | Automatische Nahaufnahmen: Topf und Tisch (Arbeit), Mo und Benno (Gespräch) | MP 17, BB 853 | B+S |
| E1-KAM-09 | Reduzierte Bewegung: Überblendung statt Kamerafahrt, kein Wackeln | BB 56 | B |
| E1-KAM-10 | M01–M06 vollständig spielbar in beiden Perspektiven und über beide Hofzugänge | MP 17 | B |

## EINGABE
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-EIN-01 | Linke Bildhälfte ziehen: dynamischer Stick 120 px, Totzone 10 px, Sprint ab 90 % Ausschlag nach 180 ms | BB 77 | B |
| E1-EIN-02 | Rechte Bildhälfte ziehen: 0,22° je CSS-Pixel, Neigung −65° bis +55°; beim Gehen nach 1,2 s ohne Blickgeste sanft nachführen | BB 78 | U+B |
| E1-EIN-03 | Tipp (< 240 ms, < 9 px): sichtbares Ziel wählen oder begehbaren Boden ansteuern; manuelle Bewegung bricht den Weg ab | BB 79 | B |
| E1-EIN-04 | Halten 450 ms öffnet Kontextmenü; Loslassen ohne Auswahl bucht nichts | BB 80 | B |
| E1-EIN-05 | Zwei Finger: Schulterabstand 1,3–3,6 m; löst danach kein Tippen aus | BB 81 | G |
| E1-EIN-06 | Aktionsknopf bedient das nächste hervorgehobene Ziel; Gespräch nur ≤ 1,6 m und bei freier Sicht, sonst bis vor die Figur laufen | BB 82, 882 | U+B |
| E1-EIN-07 | Zurück: erst Untermenü, dann Fokus, dann Welt; nie automatische Bestätigung | BB 83 | B |
| E1-EIN-08 | Computer: WASD/Pfeile, Mausziehen = Blick, E Aktion, C Kamera, Tab Handy, Esc zurück, Umschalt Sprint | BB 84 | B |
| E1-EIN-09 | Jede Kontrolle fängt ihre Pointer-ID; bei Abbruch, Tab- oder Orientierungswechsel alle Berührungen freigeben; kein Durchtippen in die Welt | BB 87 | B+G |
| E1-EIN-10 | Tipp auf entfernte Person plant den Weg zu ihrer erreichbaren Seite; an verschlossener Tür Alternativroute oder Öffnungszeit anzeigen | BB 87 | B |
| E1-EIN-11 | Ein gemeinsamer Interaktions-Controller für Touch, Maus und Tastatur | MP 17 | U |
| E1-EIN-12 | Gehen 1,6 m/s, Sprint 4,2 m/s; Mehrfachtippen löst jede Aktion genau einmal aus | BB 881, 885 | U |

## UI · HUD, Bildschirme, Kiezphone
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-UI-01 | Farben: Hintergrund #102C30, aktiv #104C38, Text #FFF3D6, Geld/Bestätigung #EFC14E, Ziel/Interaktion #94E8B4, Warnung #F57963, inaktiv #54748A; je ein zweites Signal (Form, Text, Symbol) | BB 47–52 | S |
| E1-UI-02 | Schrift lokal als WOFF2 mit OFL-Datei: Barlow Condensed 700/32 Titel, 600/24 Abschnitt; Inter 500/17 Dialog, 600/16 Tasten, 700/18 Zahlen, 400/14 Zusatz | BB 54 | S |
| E1-UI-03 | Maße (CSS-px): Hauptaktion 72, Telefon 52, Kamera/Zurück 48, Mindestziel 44 × 44, Abstand 12, Rand 16 + Safe-Area (Notch, Home-Balken frei, hoch und quer), Panelradius 18; bei knapper Höhe scrollt der Inhalt, Hauptaktion bleibt unten fest | BB 56, MP 17 | B+G |
| E1-UI-04 | Zeiten: Tastendruck 94 % für 80 ms, Menü 220 ms, Telefon 350 ms, Greifen 400 ms, Geld 450 ms, Abschluss 1,2 s | BB 56 | S |
| E1-UI-05 | Start (05-01): Titel oben, Kalle mittig, goldene Haupttaste unten; ohne Stand = M01, mit Stand = letzter sicherer Ort | BB 95 | B+S |
| E1-UI-06 | HUD (05-02): Geld und Uhr oben, Wegpunkt mit Raute + Distanz, Stick links, Aktion, Handy und Kamera rechts | BB 96, BP 17–77 | B+S |
| E1-UI-07 | Fensterbank (05-03), Arbeitstisch (05-04), Übergabe (05-05: Gesicht oben, Produkt + Preis unten) nach Vorlage (→W-15) | BB 97–99 | B+S |
| E1-UI-08 | Kiezphone (05-06): letzte Nachricht oben, Raster nur mit freigeschalteten Apps: KiezChat/Kontakte, Aufträge, Ziele, Rucksack, Album, Stadtplan, Einstellungen | BB 100, 113 | B |
| E1-UI-09 | Aufträge (05-07), Kontakte (05-11), Ziele (05-12, kein Zeitlimit), Rucksack (05-13, Schlüssel und Fotos unverkäuflich), Tagesbericht (05-14) | BB 101, 105–108 | B |
| E1-UI-10 | Stadtplan (05-09): Mint = Standort, Gold = Ziel; Routenwahl löst nie einen Ortswechsel aus; bei Ladenschluss Route über die Gasse | BB 91, 103 | B |
| E1-UI-11 | Nur ausführbare Aktionen zeigen; Gesperrtes nennt den Grund oder ist ausgeblendet | MP 17, BB 52 | B |
| E1-UI-12 | Listen mit Leerzustand, erhaltener Scrollposition und eindeutiger Fehlermeldung | BB 115 | B |
| E1-UI-13 | Untertitel mit Sprechername; Lautstärke Musik, Stimmen, Umgebung getrennt; keine Information nur über Farbe oder Ton | BB 56, 248 | B |
| E1-UI-14 | Symbole P0 als eigene SVG im 24er-Raster, Strich 2,5: Kalle, Geld, Uhr, Zielraute, Kamera, Sprechblase, Hand, Rucksack, Telefon, Aufträge, Karte, Kontakte, Ziele, Album, Zurück, Schließen, Speichern, Fehler, Bestätigung; keine Emoji; Zahlen und Texte nie in Texturen | BB 41, 976 | S |
| E1-UI-15 | Alles Deutsch; iPhone-Hochformat 390 × 844 zuerst, Querformat und Desktop mit derselben Simulation | MP 3, BB 16, 91 | B+G |
| E1-UI-16 | Nur im Testmodus: FPS, Framezeit, Dreiecke, Zeichenaufrufe, aktive Zellen, Speicher | BB 1013 | B |

## SPEICHER
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-SPE-01 | IndexedDB, versioniert; Felder: `schemaVersion, slotId, worldId, mode, revision, seed, clock`, Spieler, sichere Position, Kamera, Haushalts-/Firmenkonto, Inventar, Beziehungen, Aufträge, Wahl-Daten, Besitz, Fahrzeuge, Objektänderungen, NPC-Zustände, Buchungs-IDs (in E1 unbenutzte Felder leer vorhanden); Metadaten und große Inhalte (Fotos) getrennt | BB 994 | U |
| E1-SPE-02 | Speichern nach jeder bestätigten Änderung, beim Verlassen und vor Entscheidungen; M01 nach dem Türöffnen, M06 im selben Vorgang wie die Buchung | BB 994, 844, 853 | U+B |
| E1-SPE-03 | Letzte gültige Sicherung und manuelle Slots bleiben erhalten | BB 994 | U |
| E1-SPE-04 | Schreibfehler: keine Erfolgsmeldung, entzogenes Muster wiederherstellen, Wiederholung anbieten | BB 994, MP 18 | U+B |
| E1-SPE-05 | Neuladen direkt vor, während und nach der Übergabe: genau ein Muster verbraucht, genau eine Buchung | BB 910, MP 18 | B |
| E1-SPE-06 | Nach Schließen und Neustart 9300 Cent, Ort Innenhof, gewählte Kamera, M06 abgeschlossen | BB 1019 | B |
| E1-SPE-07 | Export als validierbares JSON mit Versionsnummer | BB 998 | U+B |
| E1-SPE-08 | Import erst in separatem Slot prüfen; unbekannte, zu neue oder kaputte Daten: Stopp mit Erklärung, Original bleibt | BB 998, MP 18 | U+B |
| E1-SPE-09 | Altdaten nur über geprüfte Migration auf einer Kopie; Classic-Spielstand (`kk.save`, `kk.music`) wird weder gelesen noch überschrieben | BB 998, MP 13 | U+B |
| E1-SPE-10 | Speicherknappheit oder fehlende Browserdaten: Hinweis mit Export-Angebot | BB 998 | B |
| E1-SPE-11 | Im Hintergrund pausiert das Spiel; keine nachträglichen Buchungen bei geschlossener App | BB 935, MP 18 | U+B |

## PWA / OFFLINE
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-PWA-01 | Manifest mit Name, Startadresse, Geltungsbereich, Symbolen 180/192/512/maskierbar 512: nur Möwenkopf auf Tannengrün, ohne Schrift, nicht vorgerundet | BB 54, 998 | B+S |
| E1-PWA-02 | Basispfad konfigurierbar; keine absoluten Pfade ab Domainwurzel; Produktionsbuild unter zwei verschiedenen Unterpfaden gestartet (→W-02) | MP 14, BB 986 | B |
| E1-PWA-03 | Service Worker unter dem tatsächlichen Projektpfad, eigener Geltungsbereich, versionierter Cache nur für eigene Dateien | BB 998 | B |
| E1-PWA-04 | „Offline bereit“ erst melden, wenn das komplette Spielpaket im Cache geprüft ist | BB 998 | B |
| E1-PWA-05 | Update erst nach Sicherung und kontrolliertem Neustart | BB 998, MP 18 | B |
| E1-PWA-06 | Nach Installation mit gestopptem Netz Spielstand öffnen und weiterspielen; gilt erst nach Geräteprüfung als bestanden | BB 913 | B+G |

## LEISTUNG
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-LEI-01 | Je Bild ≤ 200.000 Dreiecke und ≤ 300 Zeichenaufrufe; Hauptfigur und Gegenüber je ≤ 18.000, Gebäude ≤ 55.000, Pflanzen ≤ 15.000, Straßendetails ≤ 20.000, Fahrzeuge ≤ 20.000 | BB 1002–1011 | B |
| E1-LEI-02 | Ziel 60 FPS auf dem Testgerät; Pixeldichte anfangs höchstens 1,5; drei Detailstufen | BB 1013 | G |
| E1-LEI-03 | Bei Engpass zuerst Auflösung, Schattenreichweite, Effekte senken – nie Spielregeln oder Logikschritt | MP 18, BB 1013 | U+B |
| E1-LEI-04 | Messung nach Aufwärmen je 60 s in Wohnung, Straße, Hof, Übergabe, Regen; Protokoll mit Gerät, System, Ausrichtung, Median und 95. Perzentil der Framezeit; Desktop-Emulation getrennt kennzeichnen, fehlendes iPhone als offenen Test nennen | BB 1013, MP 20 | B+G |
| E1-LEI-05 | 10 Minuten wiederholter Innenraumwechsel ohne wachsende Ressourcen (Geometrien, Texturen, Speicher) | BB 1013 | B |
| E1-LEI-06 | Instancing und gemeinsame Materialien für Wiederholungen; Nahschatten nur in der unmittelbaren Umgebung; Nässe über eine Materialmaske, keine Spiegelkamera | BB 39, 989 | B |

## AUDIO
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-AUD-01 | Audio startet erst nach der ersten Interaktion; ohne Ton bleibt alles verständlich | BB 978 | B+G |
| E1-AUD-02 | Vollständige Untertitel; fehlende Sprachaufnahmen als getaktete Textzeilen | BB 978 | B |
| E1-AUD-03 | Geräusche P0, selbst erzeugt: Schritte Stein/Holz, Stoff, Klingeln, Flügel, Möwenruf, Bahn, Bremse, Hafenhorn, Wind, Regen, Hofhall, Türglocke, Papier, Kamera, Benachrichtigung, Kasse/Quittung; keine kopierte Musik, eigene Motive für Wilhelm und Hafen in E1 optional | BB 965–968, 978, MP 16 | B |

## DOKU
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-DOK-01 | `BESTAND.md`: Prüfung von Classic v6.0 (Simulation, Daten, Speicherformat) mit Dateipfaden und Entscheidung je Baustein | MP 13, BB 984 | S |
| E1-DOK-02 | `FORTSCHRITT.md`: Etappe, erfüllte Kriterien, exakte Start- und Testbefehle, Fundstellen, offene Fehler, nächster Schritt; keine falsche Fertigmeldung | MP 24 | S |
| E1-DOK-03 | Asset-Protokoll je Modell/Ton/Schrift: ID, Quelle, Lizenz, Material, Dreiecke, Kollisionsform, Animation, Ton, Abnahmestand; nur selbst erstellt oder nachweislich CC0 (Schriften OFL) | MP 16, BB 961 | S |
| E1-DOK-04 | Lieferung: Quellstand, selbst ausgeführte Befehle mit Ergebnis, Startanleitung mit funktionierender URL, Screenshots der kritischen Ansichten, Ergebnis M01–M06, Geräteprotokoll, offene Prüfungen | MP 20, BB 1045 | S |
| E1-DOK-05 | Typprüfung (strict), Unit-Tests, Produktionsbuild und Browserabläufe grün; Lockdatei eingecheckt | MP 14, 20 | U+B |
| E1-DOK-06 | Verzeichnisse `src/{domain,world,render,input,ui,audio,storage,content,session}`, `tests`, `public/assets`; Adapter für Uhr, Speicher, Sitzung mit Testdoubles | BB 990 | S |

## GRENZEN
| ID | Anforderung | Quelle | Prüf. |
|---|---|---|---|
| E1-GRE-01 | `krautkiez/` (Classic v6.0), andere Spiele und alte Spielstände bleiben unverändert (`git diff` leer außerhalb des Neubaus und der Hub-Verlinkung) | MP 13, BB 17 | U |
| E1-GRE-02 | Kein Server, kein Login, kein Konto, keine API-Schlüssel, keine Gebühren; nur statische Auslieferung | MP 14, 19, BB 990 | B |
| E1-GRE-03 | Keine Laufzeit-Abhängigkeit von CDNs oder Sprachmodellen: im Browser-Test gehen alle Anfragen an die eigene Herkunft | MP 14 | B |
| E1-GRE-04 | Nichts aus fremden Spielen: keine fremden Assets, Marken, Namen, Musik; Produkte, Orte, Logos, Personen fiktiv | MP 16, BB 26 | S |
| E1-GRE-05 | Nur erwachsene Figuren; unblutig; keine echten Anbau- oder Herstellungsverfahren | BB 26, 228 | S |
| E1-GRE-06 | Keine simulierten Buchungen und keine Direktsprünge zwischen entfernten Orten aus der Bedienprobe; ihre Zielnummern sind keine Spielregeln | MP 9, ST 19 | U+B |
| E1-GRE-07 | Eine lokale, autoritative Zustandsinstanz; Schnittstelle für spätere Koop-Welten (bis 4) nur angelegt, kein Netzcode | MP 19, BB 1039 | U |
| E1-GRE-08 | Keine reine Menüsimulation; Umfang endet nach M06 (kein Rad, kein Nordmarkt); weitere Etappen erst nach Freigabe | MP 26, BB 859, ST 21 | S |

## Abnahmefälle aus Abnahme.json (16)
Alle Fälle: Start M01, erwartet Ort „Innenhof“, Rest-Muster 0, Auszahlungen 1, abgeschlossen M06; Kamera nach der Übergabe = gewählte Kamera. Prüfart U (Simulation) **und** B (Browser).
| ID | Kamera | Weg | Ausgaben (Cent) | Bestätigungen | Erwartet (Cent) | AB-Zeile |
|---|---|---|---:|---:|---:|---:|
| E1-ABN-01 | Ich | Eck 24 | 0 | 1 | 9300 | 2 |
| E1-ABN-02 | Ich | Eck 24 | 0 | 3 | 9300 | 17 |
| E1-ABN-03 | Ich | Eck 24 | 800 | 1 | 8500 | 32 |
| E1-ABN-04 | Ich | Eck 24 | 800 | 3 | 8500 | 47 |
| E1-ABN-05 | Ich | Seitengasse | 0 | 1 | 9300 | 62 |
| E1-ABN-06 | Ich | Seitengasse | 0 | 3 | 9300 | 77 |
| E1-ABN-07 | Ich | Seitengasse | 800 | 1 | 8500 | 92 |
| E1-ABN-08 | Ich | Seitengasse | 800 | 3 | 8500 | 107 |
| E1-ABN-09 | Schulter | Eck 24 | 0 | 1 | 9300 | 122 |
| E1-ABN-10 | Schulter | Eck 24 | 0 | 3 | 9300 | 137 |
| E1-ABN-11 | Schulter | Eck 24 | 800 | 1 | 8500 | 152 |
| E1-ABN-12 | Schulter | Eck 24 | 800 | 3 | 8500 | 167 |
| E1-ABN-13 | Schulter | Seitengasse | 0 | 1 | 9300 | 182 |
| E1-ABN-14 | Schulter | Seitengasse | 0 | 3 | 9300 | 197 |
| E1-ABN-15 | Schulter | Seitengasse | 800 | 1 | 8500 | 212 |
| E1-ABN-16 | Schulter | Seitengasse | 800 | 3 | 8500 | 227 |

Nicht in der JSON, aber Freigabe-Pflicht: Neuladen vor/nach Übergabe (E1-SPE-05), alle fünf Herkünfte (E1-MIS-38), 1 Stunde Freilauf (E1-MIS-31), gesperrte Ladentür (E1-WELT-11), Offline-Start (E1-PWA-06), Schreibfehler (E1-SPE-04), Tagesbericht = Kontostand (E1-SIM-21) – BB 907–913, 1019, MP 18.

## W · Widersprüche und Lücken mit Vorschlag
| Nr. | Befund | Vorschlag |
|---|---|---|
| W-01 | MP 14 und ST 7 verbieten Veröffentlichung; der Nutzerauftrag verlangt Hochladen über GitHub unter eigenem Link | Nutzerauftrag ist der „gesonderte Auftrag“ → nach bestandener Prüfung veröffentlichen |
| W-02 | BB 986 nennt als Testpfad `/Gaming-Gang/krautkiez/` – dort liegt Classic (`krautkiez/sw.js` Z. 2 `krautkiez-v59`, Speicher `kk.save`); Pages hat keinen Build-Schritt (nur `.github/workflows/android.yml`) | Eigener Ordner, z. B. `/Gaming-Gang/grauhaven/`, mit eingechecktem Build; eigener SW-Geltungsbereich und eigener IndexedDB-Name |
| W-03 | Benno „unter der Markise“ (BB 140, BP 41 „Benno · Eck 24 · 6 m“) gegen Hof (5,0,−16) (BB 129, 195) | Hof gilt; in E1 steht Benno immer dort |
| W-04 | Steuerung „ab 17–24 s“ (BB 244) gegen „nach 24 Sekunden“ (BB 843) | Übergabe an den Spieler bei 24 s |
| W-05 | Vor dem Editor nur Hände und Koffer (BB 244), aber Kamerataste ab M01 frei (BB 843) und AB startet „Schulter“ ab M01 | Start in Ich; Schulter zeigt vor M02 die Figur nur von hinten in neutraler Regenjacke mit Kapuze |
| W-06 | 80 €: Gutschrift beim Umschlag (BB 844) oder bei Abschluss M01 (BB 273); „Guthaben 80 €“ als Startwert (BB 876); Fundort des Umschlags offen | Konto startet bei 0; Umschlag (Brief, Schlüssel, 80 €) im Briefkasten im Treppenhaus-EG; Tagesbericht führt ihn als Startguthaben |
| W-07 | „Feste Quittung vor der Annahme“ (BB 923) gegen „keine Quittung zur Auftrags-ID“ als Bedingung der Übergabe (BB 996) | Zwei Begriffe: `preisFixCent` am Auftrag, `quittung` entsteht erst bei der Übergabe |
| W-08 | ST 19 erlaubt „vorbereiteten Kontostand“ für den Topfkauf, MP 9 verbietet simulierte Buchungen; Ladenpersonal verlangt (BB 132, Bild 04-M), aber keine Verkäuferfigur in P0 (BB 965) | Echter Kaufbefehl an der Kasse im Eck 24; Benno ist der Betreiber und steht im Hof, an der Kasse Schild „Vertrauenskasse“ |
| W-09 | Öffnungszeiten und Startuhrzeit fehlen; BP 33 zeigt 17:20; bei 48-facher Zeit wäre der Laden nach wenigen Minuten zu | Start 17:20 (Abend, Regen klingt ab); Uhr läuft erst ab Titel (Ende M03); Eck 24 offen 06:00–22:00 als Konstante; Test über Uhr-Befehl |
| W-10 | „Missionsuhr“ hält bei Dialog/Editor (BB 837); ob Weltuhr und Kiezphone gemeint sind, ist offen | Weltuhr steht bei Dialog, Editor, Inszenierung, Arbeits-Fokus, Kiezphone, Pause, Hintergrund |
| W-11 | Werkstatt „erkennbarer Innenraum“ (BB 130) gegen Bauumfang „Werkstatt-Front“ | Front mit offenem Tor und 3 m tief sichtbarem Innenraum, Kette + Schild; nicht betretbar, Mira fehlt |
| W-12 | Fensterseite der Wohnung offen; Wohnung liegt 3 m hinter der Fassade (Z −7…−3); Bereich X 8…12, Z −12…−8 undefiniert; „drei Ebenen“ (MP 16) gegen Y 0/3/6/9 (BB 126) | Fenster als Gaube in der Südwand (Z = −3), Kräne südlich der Gleise (aus der Bahn sichtbar); Restfläche = geschlossener Anbau, kein dritter Hofweg; Podeste bei Y 3 und 6 mit verschlossenen Türen |
| W-13 | Bilder weichen ab: 04-M zeigt Schaufenster seitlich, Anker auf dem Ladenschild, Verkäuferin; 04-N zeigt drei blühende Töpfe; Anker erst später (BB 14, 203) | Text gilt: Tür in der Südfassade, Schild ohne Anker, drei Stufen I/II/III |
| W-14 | Herkunft Unternehmer („erster Kassenbon“) und Rückkehrer („alter Freund“) brauchen Figuren außerhalb von P0 | Beide als KiezChat-Nachricht nach der ersten Quittung bzw. nach M03 (BB 240 erlaubt Nachrichten), kein neues Modell |
| W-15 | 05-04 zeigt sechs Aromasymbole, Aromamarken sind P1 (BB 976), M05 bleibt neutral; Standardband 2 € (BB 879) ohne Abnahmefall | Zeile „Ohne Aroma“ fest, Aromen mit Grund gesperrt; Band nur in den Daten, in E1 nicht kaufbar |
| W-16 | Texte für Paulas Antwort (Auslöser M05) und Bennos Nachricht (Auslöser M06) fehlen | Eigene Zusatzzeilen in `src/content`, als „ergänzt“ markiert (BB 264 erlaubt Zusatzzeilen) |
| W-17 | Tagesbericht und Schlafen in Abnahme (BB 911), obwohl der Erstausschnitt nach M06 endet (BB 859); Lexikon 001 in M04, Flora-Symbol erst P1 | Minimaler Tagesbericht + `Sleep` in E1; Lexikon-Eintrag im Album anzeigen |
| W-18 | Testgerät für 60 FPS nicht benannt; kein iPhone in der Bauumgebung; „Tannengrün“ ohne Hex | iPhone des Nutzers = Testgerät, G-Fälle als offen melden; Tannengrün = #174C40 (an 03-E prüfen) |
| W-19 | Formales: BI 3 nennt `.png`, vorhanden sind `.jpg`; BI nennt 04-C „Hauptfigur B“, BB 165 „C“; BAUBUCH hat 1045 Zeilen | IDs `A`/`C`, Dateien `.jpg`; ohne Folgen |
