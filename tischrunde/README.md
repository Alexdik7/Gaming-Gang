# Tischrunde

Spieleabend auf euren Handys: eine Sammlung klassischer Gesellschaftsspiele für 2–6 Spieler, die zusammen an einem Tisch sitzen. Läuft als Web-App auf dem iPhone und auf Android (kein App Store nötig).

**Spielen:** https://alexdik7.github.io/Gaming-Gang/tischrunde/ → auf dem iPhone über Teilen → „Zum Home-Bildschirm“.

![Bildbogen v0.1](docs/v0.1.png)
![Bildbogen v0.2](docs/v0.2.png)
![Bildbogen v0.3](docs/v0.3.png)
![Bildbogen v0.6](docs/v0.6.png)

## So geht's
1. Einer tippt **Raum eröffnen** und nennt den 4-stelligen Raumcode (oder teilt ihn über ⤴).
2. Alle anderen tragen Namen und Code ein und tippen **Beitreten**.
3. Der Gastgeber wählt Spiel und Einstellungen und startet.

Alle Handys brauchen Internet (WLAN oder Mobilfunk) – die Verbindung zwischen den Handys vermittelt ein öffentlicher PeerJS-Server, danach reden die Handys direkt miteinander. Klappt es im WLAN nicht, hilft meist ein Handy-Hotspot.

## Spiele (v0.4)
| Spiel | Spieler | Kurz |
|---|---|---|
| Stadt-Land-Fluss | 2–6 | Alle schreiben gleichzeitig; wer fertig ist, ruft „Stopp!“ (die anderen haben noch 6 s). Danach gemeinsame Prüfung: Antippen = Gegenstimme, ab der Hälfte der anderen ist die Antwort gestrichen. Allein in der Kategorie 20, einzigartig 10, doppelt 5. 18 Kategorien, 3/5/8 Runden, 60/90/120 s. |
| Würfelpoker | 1–6 | 5 Würfel, bis zu 3 Würfe, 13 Felder, Bonus 35 ab 63 Punkten oben. Geht auch mit mehreren Spielern an einem Handy („＋ Mitspieler“ in der Lobby). |
| Mau-Mau | 2–6 | 32er-Blatt (ab 5 Spielern zwei Blätter), 5 Handkarten. Gleiche Farbe oder gleicher Wert passt. 7 = der Nächste zieht 2 (mit eigener 7 weiterreichen), 8 = Aussetzen, Bube = passt immer und wünscht eine Farbe (nicht auf Bube). Nach dem Ziehen darf man legen oder passen. Restkarten sind Minuspunkte; 1/3/5 Runden. „Mau!“ wird automatisch angesagt. |
| Mäxchen | 2–6 | Zwei Würfel verdeckt, ansagen und weitergeben; der Nächste glaubt (und muss höher ansagen) oder deckt auf. Wer falsch liegt, verliert ein Leben; beim Mäxchen (21) geht es um zwei, Glauben kostet eins. 3 oder 5 Leben, der Letzte gewinnt. |
| Montagsmaler | 2–6 | Wer dran ist, wählt eins von drei Wörtern (200 Begriffe) und zeichnet mit dem Finger: 6 Farben, Radierer, 3 Strichstärken, Zurück, Leeren. Die anderen tippen ihre Vermutung ein; richtig = 10 Punkte + bis zu 10 Zeitbonus, der Zeichner bekommt 5 je Treffer. Zur Halbzeit erscheint der erste Buchstabe. 1–3 Runden, 60/80/100 s. |
| Spion | 3–6 | Alle sehen denselben geheimen Ort (16 von 40 zur Auswahl) – nur der Spion nicht. Karte antippen zum Ansehen. Nach der Fragerunde (3/5/8 Min., laut am Tisch) wird abgestimmt; bei Gleichstand oder falschem Verdacht gewinnt der Spion. Wird er enttarnt, darf er 30 s lang den Ort raten. Er darf auch vorher raten (ein Versuch). |
| Schwimmen | 2–6 | „Einunddreißig“: 3 Handkarten, 3 offen in der Mitte. Eine Karte tauschen, alle drei tauschen, schieben oder klopfen. Es zählt die beste Farbe (Ass 11, Bilder 10), drei gleiche = 30½, drei Asse = Feuer. Nach dem Klopfen ist jeder noch einmal dran; 31 deckt sofort auf. Der Niedrigste verliert eins von 3 Leben, ohne Leben „schwimmt“ man noch eine Runde. Schieben alle, kommen neue Karten in die Mitte. |
| Ludo | 2–6 | Ringbahn (40 Felder bis 4 Spieler, 30 zu dritt, 8 Felder je Spieler ab 5). Mit einer Sechs heraus und nochmal würfeln, drei Versuche ohne Figur auf der Bahn, Gegner rauswerfen, genau ins Ziel. Ist nur ein Zug möglich, wird er gleich ausgeführt. 2–4 Figuren. Geht auch mit mehreren Spielern an einem Handy. |

## Technik
- Vanilla-JS-Module, Oberfläche als DOM, kein Build. PeerJS liegt lokal in `lib/`.
- `js/net.js` – Transport (WebRTC über PeerJS; für Tests `?net=local` = BroadcastChannel im selben Browser).
- `js/room.js` – der Raum. Der **Gastgeber** hält den ganzen Zustand und prüft jeden Befehl (`Host.handle`); Mitspieler (`Client`) schicken nur Wünsche und bekommen ihre Ansicht zurück. Wer welchen Platz steuert, entscheidet die Verbindung, nicht die Nachricht. Der Raum wird beim Gastgeber gespeichert (`tischrunde.room`, „Raum fortsetzen“), Mitspieler wählen sich nach einem Abbruch von selbst wieder ein.
- `js/games/*.js` – Regeln ohne DOM: `init`, `cmd`, `tick`, `view` (entfernt Geheimes, z. B. fremde Antworten), `ranking`. Liste in `js/games/index.js`.
- `js/main.js` – Start, Lobby, Endstand und je Spiel eine Oberfläche `UI.<id>` (`render`, `acts`, optional `patch` für Bildschirme mit Texteingabe). Mau-Mau und Mäxchen stehen in `js/ui2.js` und hängen sich über `install(ctx)` ein.
- Schwimmen und Ludo stehen in `js/ui4.js`; das Ludo-Brett ist ein SVG, die Figuren (`#pc<spieler>_<figur>`, Klasse `lp`) werden in `patch` nur verschoben, damit sie gleiten.
- Montagsmaler und Spion stehen in `js/ui3.js`. Zeichenstriche reisen als kleines Ereignis: `cmd` gibt `{ x }` zurück, der Gastgeber verteilt es (`Host.onX`/`Client.onX` → `UI.<id>.x`), der volle Stand kommt nur bei anderen Änderungen mit. Bildschirme mit Eingabe oder Zeichenfläche setzen `live()` und werden über `patch` aufgefrischt statt neu gebaut.
- Tastatur: `main.js` setzt `--vh`/`--vt` aus `visualViewport`, damit die App über der iPhone-Tastatur bleibt.
- Rundenwechsel ohne Knopf laufen über `tick` beim Gastgeber (Mau-Mau `PAUSE`, Mäxchen `SHOW`). `ranking` darf je Zeile einen Anzeigetext `txt` mitgeben.
- `js/sfx.js` – Geräusche per WebAudio.

### Ein neues Spiel einbauen
1. Regeln in `js/games/<id>.js` schreiben und in `js/games/index.js` eintragen (aus `SOON` streichen).
2. Oberfläche `UI.<id>` in `js/main.js` oder einer `js/ui<n>.js` ergänzen (CSS-Klassennamen vorher mit grep prüfen), Einstellungen in `lobby()`, Stil in `style.css`.
3. Datei in `FILES` von `sw.js` eintragen und `CACHE` erhöhen.
4. Regeln in `tools/test.mjs`, Ablauf in `tools/e2e.cjs` prüfen.

## Neu in v0.6
- **Quizrunde** (`js/games/quiz.js`, Fragen in `js/games/quiz_data.js`, Oberfläche `js/ui5.js`): reihum wählt jemand eins von drei Themen, dann beantworten alle gleichzeitig drei Fragen (100 Punkte + bis 50 für Tempo). 8 Themen mit je 18 Fragen; neue Fragen als Zeile `[Frage, richtig, falsch, falsch, falsch]` anhängen – der Test prüft Doppelte und die Form.
- **Ludo auf dem Kreuz-Brett**: bis 4 Spieler das klassische Brett mit 40 Feldern (`CROSS` in `js/ui4.js`, `layout(n)` gibt dafür `S = 4`), ab 5 Spielern weiter der Ring. Der Würfel liegt beim Kreuz-Brett unter dem Brett.
- **Würfel**: fallen mit Aufprall und Nachfedern (`@keyframes roll`), klappern sofort beim Antippen (`rattle()` in main.js), im Ludo läuft die Figur erst los, wenn der Würfel liegt (`st.rc` zählt die Würfe).
- **Schriftzüge** `fx.banner()` („STOPP!“, „Mäxchen!“, „Richtig! +146“), Buchstaben-Einlauf in Stadt-Land-Fluss (`U.spun`/`U.spinEnd`).

## Bewegung (v0.5)
Alles Bewegte kommt aus `js/fx.js` (kennt keine Spielregeln) und dem CSS-Block „v0.5“ am Ende von `style.css`.
- `data-f="<id>"`: Element wird über das Neuzeichnen hinweg verfolgt und gleitet an seinen neuen Platz; weite Wege fliegt eine Kopie in der Schicht `#fxl`.
- `data-from="<id>"`: ein neues Element fliegt vom Platz des Elements mit dieser Kennung herein (Karte vom Stapel `pile`, vom Sitz `seat<i>`).
- `data-k="<wert>"`: ändert sich der Wert, federt das Element; mit `data-u="♥"` steigt „−1 ♥“ auf.
- Aus `render()` eines Spiels: `fx.later(() => …)` für Effekte, die das fertige Bild brauchen (`fx.burst`, `fx.float`, `fx.toss`, `fx.flash`, `fx.shake`, `fx.bump`).
- `main.js` ruft nach jedem Zeichnen `fx.play`, `tumbleAll()` (Würfel flackern) und `turnFx()` (Aufleuchten bei „Du bist dran“).
- Keine endlosen Animationen direkt auf Knöpfen, die der Browser-Test antippt (Playwright wartet sonst ewig auf „stabil“).
- Vibration gibt es nur auf Android (`fx.buzz`), das iPhone bekommt Bild und Ton.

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
