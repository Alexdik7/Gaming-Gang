# Formwerk – Projektgedächtnis für Claude Code

Trainings-App mit Schwerpunkt Calisthenics (kein Spiel). Vanilla-JS-Module + DOM, kein Build-Schritt, Hochformat fürs iPhone (Web-App über „Zum Home-Bildschirm“), dunkel/orange. Stand: **v1.5.0**. Ausführliche Doku: `README.md`.

## Starten und prüfen
- Server: `python3 -m http.server 8057` in diesem Ordner, dann http://localhost:8057/
- Tests: `node --test tools/test.mjs`
- Durchlauf im Browser (braucht Playwright): `node tools/e2e.cjs [Bildordner]`
- 3D-Galerie aller Übungen: `tools/figuren3d.html?von=0&n=72&cols=8` (auch `?ids=a,b`, `?sex=f`)
- Test-Zugriff in der Konsole: `window.FW`

## Aufbau
- `tools/uebungen.txt` – Quelle der 211 Übungen. NUR dort pflegen, dann `python3 tools/build.py <exercises.json>` → `js/exercises.js` (JSON: raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json).
- `js/plans.js` – Ziele `GOALS`, Skill-Pfade `SKILLS`, Vorlagen `T`, Planvorschlag `generate`, `defItem`.
- `js/stats.js` – Auswertung (kcal über MET, Belastung = Anstrengung × Minuten, Bestwerte, Tendenz).
- `js/store.js` – Speicher in localStorage (`formwerk.save`), Sicherungs-Code.
- `js/anim.js` – Bewegungen `MOVES`: zwei Haltungen aus Hüfte `h`, Schulter `s`, Hand `ha`, Fuß `f` (optional `ha2`/`f2`; dritte Zahl = seitlicher Abstand in m), Geräte `p`, Anker `an`, Blick `view`. Zuordnung `BY_ID`/`BY_PAT`. `guess(text)` + `WORDS` ordnen eigenen Übungen per Schlüsselwort eine Bewegung zu (keine echte KI). Zeichnet auch die 2D-Strichfigur als Rückfall.
- `js/body.js` – 3D-Figur: three.js r160 (`lib/`), CC0-Modell von Quaternius (`models/mann.glb`, `frau.glb`). Ein WebGL-Renderer malt in `canvas.b3[data-ex]`; `data-live` = bewegt, sonst Standbild aus dem Cache.
- `js/app.js` – Oberfläche: Seiten `PAGES`, Aktionen `A` über `data-a`, Eingaben `C` über `data-c`, `media(e, cls)` für die Figur. Trainings-Übersicht im Kreis: `PAGES.wover`, Blatt `woSheet`, Aktionen `wo/wmod/wsk/wmv/wgo`, übersprungen = `it.skip`.
- v0.4: Muskel-Karte `muscleMap()` (app.js) + `ST.muscles`/`ST.streak` (stats.js), Körper-Einfärbung über `e.map` in body.js; Steigerung in `startWorkout` (`it.up`, `S.profile.prog`); Zwischenhaltungen einer Bewegung über `k: [...]` in `MOVES`; Ansagen `say()`, Vibration `buzz()`, Wischen am Ende von app.js.
- v0.5: Aufwärmen `warmup(d)` (Einträge mit `warm: 1`, `S.profile.warm`), Notiz `s.note`, Gewichte `S.weights`, Plan teilen `A.pshare`/`A.pload` (Code `FWP.` + Base64).
- v0.6: Supersatz `it.ss` (mit der nächsten Übung; Ablauf in `logSet`), Kalender `calendar()` (`U.calM`), Abzeichen `ST.badges(log)` + `badgeGrid()`.
- v0.7: Zirkel `day.circ` → `cur.circ` (in `logSet` nach jedem Satz zur nächsten offenen Übung), Erholungswoche `S.profile.del` (Zeitstempel bis Wochenende, `deload()`, `cur.del` – schreibt nichts in den Plan zurück).
- v0.8: Tempo `it.tempo` = `'e-p-c'` (Ablassen–Halten–Hoch in s, Auswahl `TEMPI`, Eingabe `C.tempo`), Takt im Training `cur.pace` (Zeitstempel, `paceAt(it, el)`, `A.pstart`/`A.pstop`, Anzeige in `tick`), Figur läuft über `setPace(fn)` (body.js) im selben Takt; `lowers(m)` (anim.js) sagt, ob a→b ein Ablassen ist – der Takt beginnt immer in der Ausgangshaltung.
- v0.9: Trainingspartner – `ST.card(log, now, BY)` (4 Wochen + Bestwerte `b[id] = [Wert, Einheit]`, ohne eigene Übungen), Code `FWV.` + Base64 (`A.vshare`/`A.vload`/`A.vdel`), gespeichert in `S.partners` (höchstens 5, je Name einer), Anzeige `partners()` auf der Fortschritt-Seite, Name `S.profile.name`.
- v0.10: Wochen-Herausforderung – `S.chals` (`{ id, k, g, a, e, by }`, Arten `CHK`, höchstens 4, über `chals()` lesen – räumt alte weg), Stand `ST.chalVal(log, c)`, Code `FWC.` (`A.cnew`/`A.cshare`/`A.cdel`, Laden über `A.vload`), Partner-Stände reisen im Vergleichs-Code als `c.ch[id]`, Anzeige `chalCard(c, i, small)` (klein auf der Startseite).
- v0.11: Übungs-Herausforderung – Art `x` mit `c.x` = Übungs-ID (nur eingebaute Übungen), zählt Wdh bzw. Sekunden; Auswahl `#chx` aus `chExs()`, Beschriftung `chUnit(c)`.
- v0.12: `chCheck()` setzt `c.done`/`c.won` und zählt in `S.chs = { d, w }`; `ST.badges(log, S.chs)` – Abzeichen `c1`/`c5`/`cw`/`cw5` (immer mit `S.chs` aufrufen).
- v1.0: neue Aufteilung mit 5 Reitern (`TABS`: Heute/Training/Essen/Fortschritt/Profil; Pläne, Übungen und Skill-Pfade teilen sich den Umschalter `tseg()`), Ernährung und Gesundheit – `js/food.js` (ohne DOM: `FOODS`, Ziele `NGOALS` cut/hold/lean/bulk, `needs(n, kg)` nach Mifflin-St Jeor, `dayPlan(need, goal, seed)`, `eanOk`, `fromOFF`), `js/scan.js` (Kamera-Scanner: `BarcodeDetector`, sonst ZXing aus `lib/zxing.min.js`; Produktdaten von Open Food Facts – Host ist in der Claude-Sandbox gesperrt, im Test mit `page.route` nachstellen), `js/eat.js` (Seiten `food`/`nutset`/`mealplan`, Karten `homeCard`/`healthCard`/`statsCard`, hängt sich über `EAT.install(ctx)` in `PAGES`/`A`/`C` ein; `EAT.stopCam()` beim Schließen eines Blatts). Speicher: `S.nut`, `S.food[Tag]`, `S.recent`, `S.myfood`, `S.health[Tag] = { w, sl }`.
- v1.1: Bewegung – `slide(c)`/`ROOT` in app.js (Reiterwechsel gleitet `sl`/`sr`), Blätter: Griff `.grab`, nach unten wegziehen, Schließen über Kopie `.shgone` (Klasse `ghost` ist für Knöpfe vergeben – nicht wiederverwenden), `EAT.animate()` nach jedem `render` (Ringe `data-k`/`data-pc`, Balken, Zahlen laufen vom alten Wert; Ziel-Feier für Eiweiß/Training/Wasser), Wischen im Tagebuch (Eintrag links = löschen, sonst Tag wechseln), Scanner-Rahmen `.frame.ok` mit Ton. Vibration (`navigator.vibrate`) gibt es auf dem iPhone nicht – Rückmeldung dort nur über Bild und Ton.
- v1.2: `dayPlan(need, goal, seed, { ex, sw })` trifft Kalorien und Eiweiß (Eiweißträger und Rest getrennt skaliert), Ausschlüsse `EXCL` (`S.nut.ex`, Aktion `nex`), Gericht tauschen `S.nut.sw[Tag][Fach]` (`mpswap`), „Wie gestern“ `frep`, Lieblingsmahlzeiten `S.favs` (`ffav/favsave/favadd/favdel`, höchstens 15), Löschen mit Rückgängig über `toast(t, fn)` (antippbare Meldung).
- v1.3: Rezepte – `recipe(name, items, portionen)` (food.js) macht aus einer Mahlzeit ein Lebensmittel in `S.myfood` mit `rz: 1` und `u` = Gramm je Portion (Aktion `rzsave` im ☆-Blatt, Mengen-Knöpfe „Portion“); Mehrfach-Scan `multi`/`scanN` in eat.js (`fmulti`, `P.scan` → nach `fsave` öffnet `scanSheet()` wieder).
- v1.4: Einkaufsliste `shopList()`/`buyAmount()` (food.js, Regale `SHOPCAT`), Seite `shop` (Haken in `S.shop.done`, `shtog/shclr/shcopy`); Wochenrückblick `weekReview(d, montag)` (food.js) → Seite `week` (`U.wk` = Wochen-Versatz, `wkgo/wknav`), Startkarte `EAT.weekTeaser()` nur sonntags/montags. CSS-Klassen vor dem Anlegen mit grep prüfen – `ghost`, `sh`, `ok` sind vergeben.
- v1.5: Ziel-Anpassung `suggest(d, now)` (food.js; Gewicht über ≥ 10 Tage + ≥ 6 Tage Essen eingetragen, ±150 kcal, höchstens alle 14 Tage) → Karte `adjCard()` (`adjok/adjno/adjreset`, `S.nut.adj` bis ±400 fließt in `needs`, `S.nut.adjT`); Ernährungs-Abzeichen `nbadges(d)` (food.js, 10 Stück) → `EAT.badges()` (verdiente in `S.nb`, Meldung über `badgeCheck()` in `animate`), Scan-Zähler `S.nstat.sc`; `badgeGrid()` hängt sie an die Trainings-Abzeichen an.
- v1.6: Einsteiger-Hilfe `js/coach.js` (ohne DOM): `LADDERS` (Reihen leicht → schwer, nur dort wird getauscht), `variant(id, dir, eq, by)`, Einstufung `FIT`/`rate(a)`/`adapt(plan, fit, by)` (`S.profile.fit`, Blatt `fitSheet`, Aktionen `fit/fitset/fitok`), Technik `tips(e)` nach Muster (`GROUP` – neue Muster dort eintragen, Test prüft alle Übungen), in app.js `tipHtml(e)`, `A.wease` (Gewicht → Variante → Ziel, schreibt den Tausch in den Plan, Rückgängig per Toast), `A.wtip`.
- v1.7: Begriffe `GLOSS` in coach.js (Schlüssel → [Titel, Text]); in app.js `q(key)` = kleiner „?“-Knopf, `glrow([keys])` = Zeile „Was heißt …?“, Aktion `A.gl`, Seite `PAGES.gloss`. Einsteiger-Modus `S.profile.easy` (`easy()`; bei leerem Spielstand 1, sonst 0): neue Profi-Funktionen mit `easy()` ausblenden, aber sichtbar lassen, wenn sie im Plan schon benutzt werden. `growCard()` fragt ab 12 Trainings (`S.profile.easyAsk`). eat.js bekommt `ctx.glrow`/`ctx.easy`.
- v1.8: Geführte erste Woche – `WEEK1` ([Tag, Schlüssel, Aufgabe, Hinweis]) + `WEEK1_DAYS` in coach.js; in app.js `S.profile.guide = { t0, done, n, end }`, `guide()`, `gDone(k, g)` (prüft aus den Daten seit `t0`; Lesestücke/Technik/Rückblick über `gmark(k)`), `guideCard()` auf der Startseite, Aktionen `gdo/gend/gstart`. Neue Aufgabe: Zeile in `WEEK1` + Prüfung in `gDone` + Ziel in `A.gdo`. Einfache Ernährungs-Ansicht `simple()` in eat.js (`S.nut.simple`, sonst `easy()`), Schalter `C.nsimple`.
- `sw.js` – Offline-Speicher. Bei JEDER Änderung `CACHE` erhöhen, neue Dateien in `FILES` eintragen.

## Offene Punkte
- Animationen verfeinern: Griffhaltung an Stangen, Zwischenhaltungen (Burpee, Muscle-up) – bisher nur zwei Haltungen je Bewegung.
- Eigene Übungen: echte KI-Animation bräuchte einen Server oder eigenen API-Schlüssel.
- Auf einem echten iPhone ist die 3D-Leistung noch nicht geprüft.
- Scanner und Open-Food-Facts-Abruf sind auf einem echten iPhone noch nicht geprüft; vegan mit hohem Eiweißziel beim Abnehmen erreicht der Tagesplan nur etwa 75 % des Eiweißes.

## Veröffentlichen
Statische Dateien – z. B. als eigenes GitHub-Repo mit GitHub Pages. Lizenzen: three.js MIT (`lib/LICENSE-three.txt`), Figur CC0, Übungsauswahl nach free-exercise-db (Unlicense).
