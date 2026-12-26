# Offline und Update

Krautkiez läuft als installierbare Web-App. Nach dem ersten vollständigen Laden startet das Spiel ohne Netz. Eine neue Version wird im Hintergrund geladen und erst übernommen, wenn die Seite es befiehlt – nach dem Sichern.

Erfüllt: E1-PWA-01, -03, -04, -05; E1-PWA-06 nur im Browser-Test, die Geräteprüfung steht aus (siehe Grenzen).

## Bausteine

| Datei | Aufgabe |
|---|---|
| `public/manifest.webmanifest` | Name, Startadresse `./`, Geltungsbereich `./`, Farben `#102C30`, Symbole relativ |
| `public/assets/logo.svg`, `tools/icons.mjs` | Marke (Möwe Kalle); `node tools/icons.mjs` schreibt die PNG-Symbole nach `public/icons/` |
| `tools/sw-vorlage.js` | der Service Worker als Vorlage mit zwei Platzhaltern |
| `tools/sw-bau.mjs` | schreibt nach dem Build `sw.js` und `version.json` in den Ausgabeordner |
| `src/app/update.ts` | `createUpdater()`: Anmeldung, Marke „Update bereit“, Übernahme, Offline-Prüfung |
| `tools/offline-test.cjs` | Rauchtest im echten Browser unter dem Unterpfad `/Gaming-Gang/grauhaven/` |

## Bauen

```
npx vite build                       # schreibt nach ../grauhaven
node tools/sw-bau.mjs ../grauhaven   # danach, sonst gibt es kein sw.js
```

`sw-bau` listet alle Dateien des Ordners (ohne `sw.js`, `version.json`, `*.map`, Punktdateien) und bildet eine Kennung: SHA-256 über Vorlage, Namen, Größen und Inhalte, 12 Zeichen. Ändert sich ein Byte, ändert sich der Cache-Name `grauhaven-<kennung>`. Zwei Läufe über denselben Ordner liefern dieselbe Kennung. `version.json` nennt Paketversion, Kennung, Dateizahl und Größe – nach einem Deploy mit `version.json?t=<Zeit>` abfragen, statt zu raten.

Wichtig: `sw-bau` steht noch nicht im Skript `build` der `package.json`. Ohne den zweiten Befehl wird kein Service Worker ausgeliefert.

## Regeln des Service Workers

1. **Eine Version = ein Cache.** `install` lädt alle Dateien mit `cache: 'reload'` (GitHub Pages liefert zehn Minuten HTTP-Cache; ohne `reload` landet die alte Datei im neuen Cache). Fehlt eine Datei, scheitert die Installation ganz und die alte Version bleibt.
2. **Kein `skipWaiting` von selbst.** Die neue Version wartet, bis die Seite `{ type: 'apply' }` schickt. Bloßes Neuladen aktiviert sie nicht.
3. **Nur eigene Caches löschen.** `activate` löscht Caches mit Präfix `grauhaven-`, die nicht der eigenen Version gehören – nie die anderer Spiele auf demselben Ursprung.
4. **Cache zuerst, nur im eigenen Bereich.** Bedient werden GET-Anfragen unter dem tatsächlichen Projektpfad. Navigationen bekommen `index.html` aus dem Cache. `sw.js` und `version.json` gehen immer ans Netz.
5. **Geleerter Cache wird ausgehalten.** Fehlt ein Eintrag, holt der Worker die Datei aus dem Netz und legt sie wieder ab (nur Dateien des Spielpakets).
6. **`{ type: 'pruefen' }`** lädt Fehlendes einmal nach und antwortet mit `{ type: 'pruefung', version, vorhanden, erwartet }` – über den mitgeschickten Port.
7. **Der Spielstand liegt nie im Cache.** Er liegt in IndexedDB (`grauhaven`); Cache-Löschen und Updates berühren ihn nicht.

## Ablauf in der App (`createUpdater()`)

| Lage | Verhalten |
|---|---|
| Start | `register()` meldet `./sw.js` an (`scope: './'`, `updateViaCache: 'none'`). Ohne Service Worker, im Vite-Entwicklungsmodus oder bei einem Fehler passiert nichts; das Spiel läuft trotzdem |
| Erstinstallation | kein Update, kein Neuladen |
| Neue Version fertig geladen | `ready()` wird wahr, `onReady` ruft einmal – nur eine Marke, nichts wird erzwungen |
| Titelbild, kein Stand geladen | `apply()` darf sofort laufen |
| Laufendes Spiel | Marke „Update bereit“ im Menü; der Knopf sichert zuerst (`session.save('update')`) und ruft dann `apply()` |
| `apply()` | schickt `apply`, wartet bis 8 s auf den Wechsel des Workers und lädt dann genau einmal neu. Bleibt der Wechsel aus, wird nicht neu geladen; ein neuer Versuch ist möglich |
| Rückkehr in den Vordergrund | `check()` fragt den Server; die App ruft es bei `visibilitychange` |
| Anderer Reiter hat aktualisiert | die Seite gilt als veraltet: `ready()` wahr, `apply()` lädt einmal neu |
| „Offline bereit“ | `offlineBereit()` fragt den bedienenden Worker und ist nur wahr, wenn alle Dateien im Cache liegen. Direkt nach dem ersten Start ist die Antwort noch falsch – nach einigen Sekunden erneut fragen |

## Prüfen

```
npx vitest run tests/sw-                              # 40 Tests: Vorlage in einer Nachbau-Umgebung, Bauwerkzeug, Updater
node tools/offline-test.cjs --probe                   # Mini-Paket im Temp-Ordner, 16 Prüfungen inkl. Versionswechsel
node tools/offline-test.cjs ../grauhaven 8197         # echter Build: laden, Paket vollständig, Netz aus, neu laden, Cache leeren
node tools/offline-test.cjs ../grauhaven 8197 bild.png  # dazu ein Bild vom Start ohne Netz
```

Der Rauchtest schaltet den Browser offline **und** lässt den Server verstummen. Er verlangt: Start ohne fehlgeschlagene Anfrage und ohne Skriptfehler, Seite kommt vom Service Worker, ein vorher angelegter fremder Cache `krautkiez-v59` steht am Ende noch. Alle übrigen Browser-Tests sollten mit `serviceWorkers: 'block'` laufen, damit kein alter Stand aus dem Cache kommt.

Von Hand am iPhone: Seite öffnen, zum Home-Bildschirm legen, einmal starten und kurz warten, Flugmodus an, App ganz schließen und neu öffnen. Das Spiel muss starten und den Stand laden.

## Bekannte Grenzen

- **Gerät ungeprüft.** Alles ist in Chromium auf dem Rechner geprüft. Auf einem echten iPhone (Safari und Home-Bildschirm-App) ist nichts getestet; E1-PWA-06 gilt erst nach dieser Prüfung als bestanden.
- **iOS räumt auf.** Safari löscht Speicher von Seiten, die wochenlang nicht benutzt wurden – Cache und unter Umständen auch IndexedDB. Die installierte Web-App ist davon weniger betroffen, sicher ist es nicht. Das Offline-Paket lädt sich mit Netz neu; gegen Verlust des Spielstands hilft nur der Export.
- **Fremde Spiele auf demselben Ursprung.** Zehn der anderen Spiele löschen bei ihrem Update alle fremden Caches, also auch `grauhaven-*`. Mit Netz merkt man davon nichts (Regel 5). Ohne Netz startet das Spiel dann nicht, bis es einmal wieder online geöffnet wurde. Wer vorher ein anderes Spiel der Sammlung aktualisiert hat und danach offline geht, kann das treffen. `offlineBereit()` meldet den Zustand ehrlich.
- **Geleerter Cache trifft neuen Deploy.** Ist der Cache geleert und liegt inzwischen eine neuere Version auf dem Server, holt der alte Worker die neue `index.html` samt neuen Dateien aus dem Netz. Das Spiel läuft, aber die alte Paketliste wird nicht mehr vollständig; der neue Worker installiert sich parallel und übernimmt nach `apply()`.
- **Speicher wird geteilt.** Kontingent und `persist()` gelten für alle Spiele unter `alexdik7.github.io` gemeinsam.
- **Kein Nachladen von Programmteilen.** Etappe 1 hat keine `import()`-Teile. Kämen welche dazu, könnte eine lange laufende alte Seite nach einem fremden Cache-Löschen und einem Deploy alte Hash-Dateien nicht mehr finden.
- **Deploy braucht Zeit.** `sw.js` wird ohne HTTP-Cache geprüft, aber GitHub Pages liefert den neuen Stand erst 30–60 s nach dem Push aus. Ein Update erscheint also frühestens beim nächsten `check()` danach.
