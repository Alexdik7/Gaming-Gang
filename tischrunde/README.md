# Tischrunde

Spieleabend auf euren Handys: eine Sammlung klassischer Gesellschaftsspiele für 2–6 Spieler, die zusammen an einem Tisch sitzen. Läuft als Web-App auf dem iPhone und auf Android (kein App Store nötig).

**Spielen:** https://alexdik7.github.io/Gaming-Gang/tischrunde/ → auf dem iPhone über Teilen → „Zum Home-Bildschirm“.

![Bildbogen](docs/v0.1.png)

## So geht's
1. Einer tippt **Raum eröffnen** und nennt den 4-stelligen Raumcode (oder teilt ihn über ⤴).
2. Alle anderen tragen Namen und Code ein und tippen **Beitreten**.
3. Der Gastgeber wählt Spiel und Einstellungen und startet.

Alle Handys brauchen Internet (WLAN oder Mobilfunk) – die Verbindung zwischen den Handys vermittelt ein öffentlicher PeerJS-Server, danach reden die Handys direkt miteinander. Klappt es im WLAN nicht, hilft meist ein Handy-Hotspot.

## Spiele (v0.1)
| Spiel | Spieler | Kurz |
|---|---|---|
| Stadt-Land-Fluss | 2–6 | Alle schreiben gleichzeitig; wer fertig ist, ruft „Stopp!“ (die anderen haben noch 6 s). Danach gemeinsame Prüfung: Antippen = Gegenstimme, ab der Hälfte der anderen ist die Antwort gestrichen. Allein in der Kategorie 20, einzigartig 10, doppelt 5. 18 Kategorien, 3/5/8 Runden, 60/90/120 s. |
| Würfelpoker | 1–6 | 5 Würfel, bis zu 3 Würfe, 13 Felder, Bonus 35 ab 63 Punkten oben. Geht auch mit mehreren Spielern an einem Handy („＋ Mitspieler“ in der Lobby). |

Geplant: Mau-Mau, Mäxchen, Montagsmaler, Spion, Schwimmen, Ludo.

## Technik
- Vanilla-JS-Module, Oberfläche als DOM, kein Build. PeerJS liegt lokal in `lib/`.
- `js/net.js` – Transport (WebRTC über PeerJS; für Tests `?net=local` = BroadcastChannel im selben Browser).
- `js/room.js` – der Raum. Der **Gastgeber** hält den ganzen Zustand und prüft jeden Befehl (`Host.handle`); Mitspieler (`Client`) schicken nur Wünsche und bekommen ihre Ansicht zurück. Wer welchen Platz steuert, entscheidet die Verbindung, nicht die Nachricht. Der Raum wird beim Gastgeber gespeichert (`tischrunde.room`, „Raum fortsetzen“), Mitspieler wählen sich nach einem Abbruch von selbst wieder ein.
- `js/games/*.js` – Regeln ohne DOM: `init`, `cmd`, `tick`, `view` (entfernt Geheimes, z. B. fremde Antworten), `ranking`. Liste in `js/games/index.js`.
- `js/main.js` – Start, Lobby, Endstand und je Spiel eine Oberfläche `UI.<id>` (`render`, `acts`, optional `patch` für Bildschirme mit Texteingabe).
- `js/sfx.js` – Geräusche per WebAudio.

### Ein neues Spiel einbauen
1. Regeln in `js/games/<id>.js` schreiben und in `js/games/index.js` eintragen (aus `SOON` streichen).
2. Oberfläche `UI.<id>` in `js/main.js` ergänzen, Stil in `style.css`.
3. Datei in `FILES` von `sw.js` eintragen und `CACHE` erhöhen.
4. Regeln in `tools/test.mjs`, Ablauf in `tools/e2e.cjs` prüfen.

## Prüfen
```
node --test tischrunde/tools/test.mjs
cd tischrunde && python3 -m http.server 8058 &     # stirbt zwischen Bash-Aufrufen
node tischrunde/tools/e2e.cjs [bildordner]          # drei „Handys“ in einem Browser
node tischrunde/tools/icon.cjs                      # App-Symbol neu erzeugen
```
Testzugang im Browser: `?net=local&as=<Name>` (eigene Geräte-ID je Fenster), Zustand über `window.TR` (`TR.V` = Ansicht, `TR.sess` = Raum).

## Bekannte Grenzen
- Die echte Verbindung zwischen Handys lässt sich in der Entwicklungsumgebung nicht testen (Vermittler gesperrt) – Rückmeldung vom ersten Spieleabend abwarten.
- Schließt der Gastgeber die App ganz, pausiert der Raum, bis er ihn über „Raum fortsetzen“ wieder öffnet.
