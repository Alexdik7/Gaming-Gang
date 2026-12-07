# Postfach-Assistent

Web-App für PC und iPhone, die dem Team der Cannabis-Abteilung die Arbeit im gemeinsamen Outlook-Postfach abnimmt:

- holt alle zwei Minuten die E-Mails aus dem Posteingang und aus den Reitern (Ordnern) der Mitarbeitenden,
- ordnet jede E-Mail einem Thema zu (Paket, Verfügbarkeit, Rezept, Zahlung, Sonstiges) und fasst sie kurz zusammen,
- schreibt zu jeder E-Mail einen individuellen Antwort-Entwurf (KI, auf Basis eurer Vorlagen und Hinweise; bei Paket-Fragen mit DHL-Status),
- zeigt, was offen ist und was zu lange wartet, und meldet sich per Mitteilung aufs iPhone,
- legt den geprüften Entwurf als Antwort-Entwurf in Outlook ab. **Gesendet wird ausschließlich aus Outlook, die App verschickt nichts.**

Eine E-Mail bleibt offen, bis sie aus Outlook beantwortet wurde (wird automatisch erkannt) oder jemand sie als „nicht relevant“ oder „erledigt“ markiert.
Eigenständige Anwendung, hat nichts mit den Spielen in diesem Repository zu tun.

## So arbeitet man damit

Die App öffnet sich im Reiter **Jetzt** und führt durch den Tag:

1. Sie sucht selbst die nächste E-Mail aus: zuerst, was zu lange wartet, dann die eigenen, dann freie E-Mails aus dem Posteingang.
2. Oben steht in ein, zwei Sätzen, worum es geht. Darunter liegt die fertige Antwort.
3. Was die App nicht wissen kann (Bestand, Zahlungseingang, Stand im Portal), steht als gelbe Lücke im Brief und als Feld darüber. Eintragen oder „Weglassen“.
4. Ein Knopf: **Passt – in Outlook ablegen und weiter**. Die nächste E-Mail kommt von selbst. Eine freie E-Mail wandert dabei in den eigenen Reiter.
5. Daneben: Später, Nicht relevant, Schon erledigt, Weitergeben. Abhaken lässt sich ein paar Sekunden lang rückgängig machen.

Unter **Alle E-Mails** gibt es weiterhin die Liste mit Suche und Filtern. Am PC: Strg+Eingabe drückt den Hauptknopf.

## Ausprobieren ohne Outlook

```
cd postfach
npm install
DEMO=1 ADMIN_PASSWORD='mindestens-10-zeichen' npm start     # http://localhost:8062
```

Im Beispiel-Modus gibt es sieben erfundene E-Mails und die Konten `admin`, `anna`, `ben` (alle mit dem angegebenen Passwort).
Ohne KI-Schlüssel kommen die Entwürfe aus den Vorlagen.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `server.js` | Anmeldung, Abgleich mit dem Postfach (`sync`), Erinnerungen (`remind`), Mitteilungen, alle Routen |
| `graph.js` | Zugriff auf Outlook über Microsoft Graph; `demoSource()` liefert Beispieldaten |
| `ai.js` | Einordnen + Entwurf mit Claude (`SYSTEM`-Anweisung dort anpassen); Rückfall auf Regeln und Vorlagen |
| `store.js` | Speicher: MongoDB (`MONGODB_URI`) oder JSON-Datei |
| `public/` | Oberfläche, `sw.js` nur für Mitteilungen |
| `test.mjs` | Tests gegen Attrappen von Microsoft Graph, KI und DHL: `npm test` |

## Einrichtung für den Echtbetrieb

### 1. Outlook freigeben (macht die Person, die Microsoft 365 verwaltet)

1. Im Entra Admin Center eine **App-Registrierung** anlegen (ein Mandant, keine Umleitungs-Adresse nötig).
2. Unter „API-Berechtigungen“ die **Anwendungsberechtigung** `Mail.ReadWrite` (Microsoft Graph) hinzufügen und die Administrator-Zustimmung erteilen. `Mail.Send` wird **nicht** benötigt.
3. Den Zugriff der App auf das gemeinsame Postfach **beschränken** (Exchange Online: „RBAC for Applications“ bzw. Application Access Policy), damit sie keine anderen Postfächer lesen kann.
4. Unter „Zertifikate & Geheimnisse“ einen geheimen Clientschlüssel erzeugen.
5. Weitergeben: Verzeichnis-ID (Tenant), Anwendungs-ID (Client), geheimer Schlüssel, Adresse des gemeinsamen Postfachs.

### 2. Server (Render + MongoDB Atlas, beides Region Frankfurt)

1. MongoDB-Atlas-Cluster in Frankfurt anlegen, Verbindungs-Adresse kopieren.
2. Render → New → Blueprint → dieses Repository → Dienst `postfach-assistent` (Tarif „starter“: Der Server muss dauerhaft laufen, sonst gibt es keinen Abgleich und keine Erinnerungen).
3. Umgebungsvariablen: `MONGODB_URI`, `ADMIN_PASSWORD`, optional `ANTHROPIC_API_KEY`.
4. Adresse öffnen, als `admin` anmelden → Einstellungen: Passwort ändern, Outlook-Daten eintragen, Konten anlegen.

| Variable | Bedeutung |
|---|---|
| `MONGODB_URI`, `MONGODB_DB` | Datenbank (ohne: Datei `data/postfach.json`, geht bei Render verloren) |
| `ADMIN_USER`, `ADMIN_PASSWORD` | Erstes Konto, nur beim allerersten Start |
| `ANTHROPIC_API_KEY` | Schlüssel für die KI-Entwürfe (alternativ in den Einstellungen) |
| `DHL_API_KEY` | DHL „Shipment Tracking – Unified“ (alternativ in den Einstellungen) |
| `MS_TENANT_ID`, `MS_CLIENT_ID`, `MS_CLIENT_SECRET`, `MAILBOX` | Outlook-Zugang fest vorgeben (alternativ in den Einstellungen) |
| `PUSH_CONTACT` | Kontakt für den Mitteilungsdienst, z. B. `mailto:it@eure-apotheke.de` |
| `DEMO` | `1` = Beispieldaten statt Outlook |

### 3. Konten und Reiter

Jedes Konto hat den Namen seines Outlook-Ordners („Reiter“). Liegt eine E-Mail in diesem Ordner, gehört sie dieser Person; im Posteingang ist sie „nicht zugeordnet“.
Wer in der App eine Zuständigkeit auswählt, verschiebt die E-Mail damit auch in Outlook in den passenden Ordner – und umgekehrt.

### 4. Mitteilungen aufs iPhone

Seite in Safari öffnen → Teilen → „Zum Home-Bildschirm“ → App von dort starten → Einstellungen → „Mitteilungen auf diesem Gerät einschalten“ (ab iOS 16.4).
Gemeldet werden neue E-Mails und E-Mails, die länger als die eingestellte Zeit offen sind (dann einmal täglich), jeweils werktags und samstags zwischen 7 und 20 Uhr.

## Wie die Entwürfe entstehen

- Mit KI-Schlüssel liest Claude die E-Mail, eure Vorlagen, die „Hinweise fürs Team“ aus den Einstellungen und ggf. den DHL-Status und schreibt eine passende Antwort.
- Was das Team erst nachsehen muss (Bestellstatus im Plattform-Portal, Bestand, Zahlungseingang), steht als `[BITTE PRÜFEN: …]` im Text. Solange so eine Stelle im Entwurf steht, lässt er sich nicht nach Outlook übergeben.
- Die KI gibt keine medizinische Beratung (Dosierung, Wirkung, Sortenwahl) und verweist dafür an Arzt oder pharmazeutisches Personal.
- Fällt die KI aus oder ist kein Schlüssel hinterlegt, wird die Vorlage zum Thema eingesetzt.
- E-Mails, die beim Abholen älter als 48 Stunden sind, werden erst beim Öffnen eingeordnet (spart Kosten beim ersten Abgleich).

## Sicherheit und Datenschutz

- Passwörter als scrypt-Hash, Sitzung als HttpOnly-/SameSite=Strict-Cookie (12 Stunden), Sperre nach 5 Fehlversuchen.
- Outlook-Schlüssel, KI-Schlüssel und DHL-Schlüssel bleiben auf dem Server und werden nie an die App zurückgegeben.
- Gespeichert werden je E-Mail Absender, Betreff, Vorschau, Zusammenfassung und Entwurf; der volle Text wird bei jedem Öffnen frisch aus Outlook geholt.
- **Die E-Mail-Texte gehen zur Entwurfserstellung an die Claude-API von Anthropic.** Es sind Gesundheitsdaten: Vor dem Echtbetrieb mit Apothekenleitung und Datenschutzbeauftragtem klären (Auftragsverarbeitungs-Verträge mit Anthropic, Hoster und Datenbank-Anbieter, Aufbewahrungsfristen, Information der Patienten). Ohne KI-Schlüssel verlässt kein E-Mail-Text den Server.

## Noch nicht enthalten

- Bestelldaten aus den Plattform-Portalen (Cannaleo, DoktorABC, Bloomwell): nur was in der E-Mail steht, wird erkannt.
- Sortenliste mit Bestand; bis dahin die „Hinweise fürs Team“ nutzen.
- Anhänge und Bilder der E-Mails werden nicht angezeigt.
