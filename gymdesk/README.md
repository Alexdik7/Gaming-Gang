# West Center Boxing – Mitgliederverwaltung (GymDesk)

Gestaltet nach dem Logo von **West Center Boxing Wiesbaden**: Schwarz, Logo-Rot und Off-White, Ringseile als Trenner, Überschriften in Bebas Neue, Akzente in Permanent Marker (beide frei lizenziert, lokal in `fonts/`). Die Anmeldung zählt in „Runden“.
Produktvideo: `media/WestCenterBoxing-App-Demo.mp4` (2:12 Min.). Umbau-Film mit Live-Aufnahme: `media/WestCenterBoxing-Umbau.mp4` (2:27 Min.), als Seite unter `film/?film=umbau`.

**v1.3 Kundenorientiert und flüssiger:** Kundenmodus in der Anmeldung („iPad übergeben“: Menü ausgeblendet, Willkommensseite, zurück nur mit dem App-Passwort), Tarifkarten mit Vorteilen und „Beliebt“-Schild, im Tarif enthaltene Extras („Schon dabei“), aufgeschlüsselter Preis, freundlichere Texte und Meldungen, Geburtsdatum als TT.MM.JJJJ, „Heute zu tun“ im Dashboard, Mitgliederliste mit 5 Spalten, Beispieldaten für ein Boxstudio. Bewegung: weiche Seitenwechsel (View Transitions mit Rückfall), ein Zeitmaß (`--t-*`, `--e-*`), nur noch transform/opacity, Druck-Rückmeldung statt Hover, Dialoge blenden aus, entschlüsselte Daten bleiben bis zur Sperre im Speicher. Film für das Studio: `media/WestCenterBoxing-Anmeldung.mp4` (2:45 Min.), als Seite `film/?film=kunde`. Test: 34 Prüfungen.

**v1.2 Bewegung:** gleitende Markierung in Seitenleiste, Tab-Leiste und Einstellungs-Tabs (`js/core/fx.js` → `slideInk`), gestaffelter Seitenaufbau, hochzählende Kennzahlen (`countUp`), Ripple auf Buttons, Runden-Wechsel mit Richtung, Konfetti beim Abschluss. Alle Regeln im Block „BEWEGUNG“ am Ende von `styles.css`; bei iOS „Bewegung reduzieren“ sind sie aus.

Web-App für das iPad an der Theke: Mitglieder digital anmelden und unterschreiben lassen, Mitglieder und Verträge verwalten, Angebote personalisiert per E-Mail vorbereiten.

- **App:** https://alexdik7.github.io/Gaming-Gang/gymdesk/ → in Safari „Teilen → Zum Home-Bildschirm“
- **Making-of-Film:** https://alexdik7.github.io/Gaming-Gang/gymdesk/film/ (Akt 1: Claude baut die App, Akt 2: So wird sie bedient)
- **Architektur, Datenmodell, Abläufe, Annahmen:** [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md), Ziel-Schema [docs/schema.prisma](docs/schema.prisma)

## Erster Start
1. Gym-Namen und Passwort festlegen (mind. 8 Zeichen, Buchstaben und Ziffern).
2. „Testdaten laden“ anhaken: 10 Testmitglieder, 5 Mitgliedschaften, 7 Leistungen, 3 Angebote.
3. Für den echten Betrieb: Einstellungen → Sicherheit & Daten → „Alle Daten löschen“ und ohne Testdaten neu einrichten. Danach Gym-Daten, Preise und Vertragstexte eintragen.

## Entwicklung
```bash
cd gymdesk && python3 -m http.server 8061       # http://localhost:8061
npx -p typescript@5.6 tsc -p gymdesk            # Typprüfung (checkJs)
node gymdesk/tools/e2e.cjs                       # Ende-zu-Ende-Test (31 Prüfungen)
```
Bei jeder Änderung `CACHE` in `sw.js` erhöhen und neue Dateien in `FILES` eintragen.

Marke: Logos in `assets/` (`logo-dark.png` für dunklen Grund, `logo-light.png` für hellen, `gloves.png` als Bildmarke), Konstanten in `js/core/brand.js`, Theme am Ende von `styles.css` („THEME WEST CENTER BOXING“). Ein eigenes Logo aus den Einstellungen ersetzt das Standard-Logo in der Seitenleiste.

## Stand v1.0 (MVP)
Alle 18 Punkte der Zielliste sind umgesetzt: Anmeldung in 9 Schritten mit Validierung, Entwurf und Verlassen-Warnung · Unterschrift per Finger oder Pencil · Mitgliederliste mit Suche, Filter und Sortierung · Kundenmaske mit Historie · schreibgeschützte Formulare mit Prüfsumme · Angebote mit Empfängerfiltern, Platzhaltern, Vorschau, Sicherheitsabfrage und geplantem Versand · Mock-Mailversand mit Postausgang · Einstellungen für Gym-Daten, Tarife, Leistungen, Texte, Passwort und Sicherung · alles AES-256-verschlüsselt, offline-fähig.
Echter E-Mail-Versand braucht später ein kleines Backend (siehe Architektur, Abschnitt 6).
