# Retouren-Erfassung

Web-App fürs iPhone zur Erfassung von Retouren-Paketen (Cannaleo, DoktorABC, Bloomwell) mit Anmeldung,
zentraler Datenbank, DHL-Sendungsverfolgung und Fallakte je Vorgang – vom Eingang bis zu Neuversand oder Vernichtung.

Eigenständige Anwendung, hat nichts mit den Spielen in diesem Repository zu tun.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `server.js` | HTTP-Server: Anmeldung, Rechte, Vorgänge, DHL-Abfrage, Plattform-Anbindung, liefert die Oberfläche aus |
| `store.js` | Speicher: MongoDB (`MONGODB_URI`) oder JSON-Datei (lokal/Tests) |
| `public/` | Oberfläche (`index.html`, `app.js`, `style.css`), Barcode-Leser `lib/zxing.min.js` (ZXing, Apache-2.0) |
| `test.mjs` | Server-Tests mit DHL-Attrappe: `npm test` |

## Lokal starten

```
cd retouren
npm install
ADMIN_PASSWORD='mindestens-10-zeichen' npm start     # http://localhost:8060
```

Ohne `ADMIN_PASSWORD` legt der Server beim ersten Start das Konto `admin` mit einem Zufallspasswort an und
schreibt es einmal ins Protokoll. Die Kamera funktioniert auf dem iPhone nur über `https://` – also erst nach dem Veröffentlichen.

## Veröffentlichen (Render + MongoDB Atlas, beides Region Frankfurt)

1. In MongoDB Atlas einen Cluster in Frankfurt anlegen, Datenbank-Benutzer erstellen, Verbindungs-Adresse kopieren.
2. Bei Render: New → Blueprint → dieses Repository → Dienst `retouren-erfassung`.
3. Umgebungsvariablen eintragen: `MONGODB_URI`, `ADMIN_PASSWORD` (mindestens 10 Zeichen).
4. Die Adresse von Render auf dem iPhone in Safari öffnen → Teilen → „Zum Home-Bildschirm“.
5. Als `admin` anmelden → Einstellungen: Passwort ändern, Konten für die Mitarbeitenden anlegen, DHL-Schlüssel und Plattform-Zugänge eintragen.

Der kostenlose Render-Tarif schläft bei Nichtbenutzung ein; dann pausiert auch die automatische DHL-Abfrage.
Für den Betrieb einen dauerhaft laufenden Tarif wählen.

| Variable | Bedeutung |
|---|---|
| `MONGODB_URI` | Datenbank. Fehlt sie, wird in `data/retouren.json` gespeichert (geht bei Render verloren!) |
| `MONGODB_DB` | Name der Datenbank, Standard `retouren` |
| `ADMIN_USER`, `ADMIN_PASSWORD` | Erstes Konto, nur beim allerersten Start ausgewertet |
| `DHL_API_KEY` | DHL-Schlüssel fest vorgeben (sonst in den Einstellungen eintragen) |
| `PORT` | Port, Standard 8060 |

## Anbindungen

- **DHL:** „Shipment Tracking – Unified“ (`api-eu.dhl.com/track/shipments`, Kopfzeile `DHL-API-Key`). Schlüssel kostenlos unter
  developer.dhl.com. Der Server fragt offene Sendungen im eingestellten Abstand ab (Standard 30 Minuten) und schreibt neue
  Ereignisse ins Protokoll des Vorgangs. Das Tageskontingent des Schlüssels beachten.
- **Cannaleo, DoktorABC, Bloomwell:** Je Plattform Adresse, Token und Abfrage-Pfad (`{code}` = gescannte Nummer). Der Server ruft
  `GET <Adresse><Pfad>` mit `Authorization: Bearer <Token>` auf und sucht in der Antwort nach üblichen Feldnamen
  (Bestellnummer, Patienten-Nummer, Produkt, Menge, Sendungsnummer). **Die echten Schnittstellen der Anbieter sind hier nicht
  bekannt** – sobald deren Unterlagen vorliegen, `lookup()` in `server.js` daran anpassen.

## Sicherheit

- Passwörter als scrypt-Hash, Sitzungen als HttpOnly-/SameSite=Strict-Cookie (12 Stunden), Sitzungs-Kennung nur als Hash gespeichert.
- Sperre nach 5 Fehlversuchen für 15 Minuten. Zwei Rollen: Mitarbeit und Verwaltung (Konten, Anbindungen, Löschen).
- DHL-Schlüssel und Plattform-Token bleiben auf dem Server und werden nie an die App zurückgegeben.
- Protokoll-Einträge bekommen Name und Zeit vom Server, nicht vom Handy. Gleichzeitige Änderungen werden erkannt (`rev`).
- Keine fremden Schriften oder Skripte, strenge Content-Security-Policy.
- Es werden Gesundheitsdaten verarbeitet: Vor dem Echtbetrieb mit dem/der Datenschutzbeauftragten klären (Auftragsverarbeitung
  mit dem Hoster, Löschfristen, Zugriffskonzept). Möglichst nur Patienten-Nummern statt Namen erfassen.
