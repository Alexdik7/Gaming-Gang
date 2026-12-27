# Kuckuck!

Spielen: https://alexdik7.github.io/Gaming-Gang/kuckuck/

Quelltext in `kuckuck-src/`, fertiges Paket in `kuckuck/` (nicht von Hand ändern). Veröffentlichen: hier `npm install && npm run build`, dann beide Ordner committen und auf `main` pushen. `sw.js` samt Cache-Name entsteht beim Build. Die Original-PNGs liegen nicht im Repo, nur die verkleinerten WebP-Bilder in `public/bilder/`.

Partyspiel für 3 bis 12 Personen an einem Handy im Hochformat. TypeScript und Vite, ohne Konto, Server oder Tracking.

## Befehle

```
npm install
npm run dev            # Entwicklung, auch im WLAN erreichbar
npm run build          # Typprüfung, Build nach ../kuckuck/, Offline-Dateiliste
npm run preview        # gebauten Stand auf Port 4173 ansehen
npm test               # Regeltests
npm run test:browser   # Browser-Tests gegen ../kuckuck/ (Playwright mit Chromium nötig)
```

`node tests/browser.mjs spiele`, `partien`, `ablauf`, `uebersicht` oder `quer` startet nur einen Teil (alle fünf parallel ≈ 1 Minute).

## Aufbau

`rules.ts` reine Regeln · `games.ts` ein Handler je Spiel-ID · `ui.ts` Bausteine (Übergabe, geheimes Ei, Wahl, Uhr) · `decks.ts`, `extra.txt`, `startkarten.json` Karten · `clock.ts` anhaltbare Uhr · `sound.ts` Web-Audio · `store.ts` lokaler Speicher · `app.ts` Ansichten und Partieablauf · `texte.ts` Unterzeile, Beschreibung, drei Schritte und Federn je Spiel, dazu die sechs Bereiche der Übersicht · `motiv.ts` das kleine Bild je Spiel (Vögel aus `public/bilder/` plus gezeichnete SVG-Gegenstände `DING`, Lage in `MOTIV`).

## Übersicht (v1.1.0)

Startbild → „Alle Spiele“ → `uebersicht()`: gelbe Karte „Bunte Partie“ (gemischte Partie wie bisher), Filter nach Bereich, eine Kachel je Spiel, unten Werkstatt, Goldener Baum und Federkammer. Kachel → `spielseite(id)` mit großem Bild, Beschreibung, drei Schritten, Beispiel, Mitspielern und Stimmung → „Jetzt spielen“.

- Einzelspiel: `Stand.solo`. Ohne Vorschau und Speicherstand (eine angefangene Partie bleibt liegen), danach `nochmal()` mit „Noch mal“ oder „Anderes Spiel“. Federn laufen über die Runden weiter.
- „Für eigene Partie merken“ sammelt Spiele in `wunsch`, der Korb unten startet sie als Partie oder speichert sie als Set.
- Neues Spiel: zusätzlich Eintrag in `TEXTE` (Unterzeile höchstens 34 Zeichen) und `MOTIV`. Eigene fertige Bilder je Spiel ließen sich in `motiv()` einsetzen.

## Handyhaltung (v1.2.0)

Alles ist Hochformat, mit zwei Ausnahmen über die Klasse der Ansicht (`richte()` in `ui.ts`):

- `quer`: „Wer bin ich?“ (26) und „Kopfkino“ (27), vom Kipptest bis zum Ergebnis. Dreht das Handy mit, bleibt das Fenster wie es ist. Dreht es nicht mit (Ausrichtungssperre), dreht die App ihr Bild selbst, die Seite kommt aus der Schwerkraft oder über „Steht auf dem Kopf“.
- `fest`: „Eierlauf“ (13) bleibt beim Herumreichen am Gerät kleben.

Gekippt wird nach der Schwerkraft gemessen (`lage()` in `rules.ts`), das stimmt hoch wie quer. Zum Boden = Treffer, zur Decke = Weiter, Nullpunkt ist die Haltung an der Stirn beim Ende des Countdowns. Bei allen anderen Ansichten hält das Spiel im Querformat an und läuft beim Zurückdrehen von selbst weiter. Während einer Partie hält `wachhalten()` den Bildschirm an (Home-Bildschirm-App auf dem iPhone vermutlich erst ab iOS 18.4).

## Stand

- Spielbar: IDs 1 bis 45, jede automatisiert bis zum Ergebnis durchgespielt. Dazu ganze Partien mit 3, 4 und 6 Personen und eine Kurzpartie mit 12.
- Modi: Kleine Runde, Nestkrieg, Federchaos, freies Spiel, feste Teams. Wandernder Kuckuck, goldenes Ei, Nestfluch, Nestgeist, vier Hüte, Werkstatt und Spielsets.

## Offen

- **Kartenumfang:** 926 Karten statt der angestrebten 5 000. Je Deck: wort 318, aktion 37, mission 24, kategorie 46, tabu 40, quiz 36, fragenpaar 16, wahl 37, wahrheit 31, pflicht 26, thema 9, einfach 25, kunstwort 16, satz 12, geraeusch 18, lied 9, grimasse 9, drei 14, typ 12, anonym 16, absurd 14, eher 23, kennen 12, situation 17, nie 25, emoji 22, ordnung 10, alibi 8, person 30, luege 8, rede 6.
- **Echte Handys:** noch nicht getestet. Kippen (26, 27) und Neigung (13) brauchen einen Test mit echtem Lagesensor; Tasten sind immer da.
- **Tonaufnahmen fehlen:** cuckoo, tap, crack, tick, pop, roll, win, lose, forest. Alle neun sind durch erzeugte Web-Audio-Klänge ersetzt.
- **Abweichungen:** Der Nestfluch wird immer nach dem Spiel verhandelt statt sofort zu pausieren. Sortiert wird mit Pfeiltasten, nicht per Ziehen. Geheime Mission (41) läuft nur als Einzelspiel. Eine gespeicherte Partie setzt einen laufenden geheimen Auftrag aus, damit keine Rolle gespeichert wird.
