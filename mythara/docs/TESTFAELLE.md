# Mythara – manuelle Testfälle

Was die Werkzeuge **nicht** prüfen können und am iPhone von Hand ausprobiert werden sollte. Abhaken beim Spieltest; Auffälligkeiten mit Ort und Mythe notieren.

Automatisch geprüft werden dagegen: Daten und Verweise (`node mythara/tools/check.mjs`), Karten, Türen und Ausgänge (`node mythara/tools/e2e.cjs`), Kreaturen-Grafik (`node mythara/tools/beasts.cjs`), Kampfstärke der festen Gegner (`node mythara/tools/sim.mjs`).

## A. Kampf – neue Taktik (v1.30)
1. **Deckung:** Deckung einsetzen, wenn der Gegner angreift → Meldung „fängt den Angriff in der Deckung ab“, deutlich weniger Schaden. Zweimal hintereinander → klappt nur manchmal.
2. **Aufladeattacke:** einsetzen → „sammelt Kraft“, Marke über der Mythe; nächste Runde kommt die Attacke ohne Auswahl. AP sinkt nur einmal.
3. **Wetter-Sofortladung:** Tiefenwoge bei Regen (oder in der Gezeitenhalle) → schlägt sofort zu, Meldung „Regen lädt … sofort auf“.
4. **Blitzstart:** gegen einen Gegner, der gerade Kraft sammelt → „verliert die gesammelte Kraft“, Gegner setzt aus.
5. **Schlaf/Starre während des Sammelns:** die gesammelte Kraft verfällt, kein Absturz, Menü kommt normal wieder.
6. **Auswechseln/K.o. während des Sammelns:** neue Mythe startet ohne Marke, Menü erscheint.
7. **Fangen:** wilde Mythe sammelt Kraft, währenddessen Siegel werfen → Fang funktioniert normal.
8. **Flucht:** nach eigener Aufladeattacke ist in der Auslöse-Runde keine Flucht möglich (gewollt) – danach wieder.
9. **Doppelkampf:** Flut-Attacke und danach Funke-Attacke des Partners auf dasselbe Ziel → „Duo-Kombo Leitfähig“. Deckung schützt nur die eigene Mythe.
10. **Hallenmeister:** in jeder Halle herrscht das Hallen-Wetter (Sturm, Regen, Hitze, Nebel); letzte Mythe meldet erhöhte Verteidigung.
11. **Gegner-Verhalten:** Trainer setzen nicht mehr sinnlos Zustände auf bereits betroffene Mythen; gehen in Deckung, wenn du Kraft sammelst.

## B. Anzeige und Bedienung (iPhone, Hochformat)
1. Attackenwahl: Hinweistext zu Deckung/Aufladen/Vorrang passt in das Feld, nichts ist abgeschnitten.
2. Marke „SAMMELT KRAFT“/„DECKUNG“ verdeckt weder Namensschild noch Kopf der Mythe.
3. Team-Bildschirm: Zeile „Kampfrolle · Wesen“ ist vollständig lesbar, auch bei langen Wesen-Namen.
4. Sammelbuch → Eintrag: „Kampfrolle“ steht unter dem Namen.
5. Alle Kacheln und Tasten lassen sich mit dem Daumen sicher treffen; Notch und Home-Balken verdecken nichts.
6. Kampftempo „schnell“: Meldungen bleiben lesbar, nichts wird übersprungen, was man wissen muss.

## C. Spielstand und Updates
1. Alter Spielstand (vor v1.30) lädt ohne Fehler; Team, Lager, Orden, Beutel unverändert.
2. Mythen über dem Lernlevel bekommen die neuen Attacken bei Lehrerin Runa angeboten („an eine alte Attacke erinnern“).
3. Nach einem Update zeigt der Titel die neue Versionsnummer (App einmal schließen und öffnen).
4. Spielstand-Code kopieren und wieder laden ergibt denselben Stand.
5. Offline (Flugmodus) startet die Web-App und lässt sich spielen.

## D. Geschichte und Welt (Stichproben je Kapitel)
1. Kapitel 1–3 je einmal bis zum Boss: kein Hänger in Dialogen, Ziel-Anzeige stimmt, Boss kämpft im passenden Wetter.
2. Alle vier Enden sind erreichbar (Entscheidungen Varn Duell/Pakt, Pumpe, Licht).
3. Nachspiel: Hüterprüfung, drei Boten, Kampfturm Einzel und Doppel, Geschwisterkampf.
4. Vier Arenen: Rätsel lösbar, Schüler und Hallenmeister kämpfen, Orden erscheint im Hüterpass.
5. Schnellreise über die Karte, Windreise, Wellenritt, Felsbrecher, Angeln, Feldkräfte.
6. Tausch und Kampf per Code mit einem zweiten Gerät.

## E. Leistung
1. Kampf mit Wetter und großen Attacken-Effekten läuft flüssig (kein Ruckeln bei Regen/Sturm).
2. Nach 30 Minuten Spielzeit keine spürbare Verlangsamung, kein Neuladen der Seite.
