# Krautkiez

Frei erfundenes 3D-Anbau- und Händlerspiel für das iPhone (Web-App). Eigene Welt, eigene Figuren, alles im Code gebaut – keine fremden Assets.

**Spielen:** https://alexdik7.github.io/Gaming-Gang/krautkiez/ → Safari → Teilen → „Zum Home-Bildschirm“.

## Spielablauf (v0.2.0)
1. Samen in einen Topf pflanzen und gießen. Der Balken unter dem Topf zeigt die Feuchtigkeit; trockene Erde stoppt das Wachstum und senkt die Qualität.
2. Reife Pflanze ernten, am Packtisch in Tütchen abpacken.
3. Kunden schreiben aufs Handy (9–24 Uhr). Auftrag annehmen, dem Pfeil zum Treffpunkt folgen, übergeben.
4. Gute Qualität und pünktliche Lieferung steigern die Beziehung: größere Bestellungen, bessere Preise, Empfehlungen an neue Kunden.
5. Passanten mit „?“ eine Probe anbieten, um neue Kontakte zu gewinnen.
6. Mit Rängen kommen neue Sorten und Ausbauten (mehr Töpfe, Lampe, große Kanne, Tropfschlauch).
7. Ab 20 Uhr schlafen – über Nacht wachsen die Pflanzen weiter.

8. **Polizei (v0.2):** Eine Streife läuft durch den Kiez (ab Rang 3 zwei). Der gelbe Kegel ist ihr Blick: Mit Ware darin steigt der Verdacht, ein Deal oder eine Probe im Kegel löst sofort Alarm aus. Bei Alarm nach Hause laufen oder abhängen – wer erwischt wird, verliert alle Tütchen und 25 % des Geldes.

Steuerung: Finger irgendwo aufs Bild legen und ziehen = laufen. Gelber Knopf unten rechts = Aktion (halten wiederholt). 📱 = Handy.

## Aufbau
| Datei | Inhalt |
|---|---|
| `js/data.js` | Alle Regler (`BAL`), Sorten, Shop, Kundschaft, Welt-Koordinaten |
| `js/sim.js` | Regeln ohne DOM: `Sim.tick/move/act`, Handy-Befehle, Ereignisliste `ev` |
| `js/view.js` | three.js-Darstellung (Welt, Figuren, Pflanzen, Tageslicht) |
| `js/main.js` | Eingabe, HUD, Handy, Ton, Speichern (`kk.save`), Testzugang `window.KK` |

## Prüfen
- `node --test krautkiez/tools/test.mjs` – Regeln + Wirtschafts-Bot (3 Tage)
- `cd krautkiez && python3 -m http.server 8056` und `node krautkiez/tools/e2e.cjs` – Ablauf im Browser mit Bildern
- Bei jeder Änderung `CACHE` in `sw.js` erhöhen.

## Fahrplan
- ✅ **v0.2** Polizei: Streife mit Sichtkegel, Verdacht, Verfolgung (`sim.police`, `BAL.cop`, `COP_ROUTE`)
- **v0.3** Mischtisch: Zutaten ergeben neue Sorten mit Effekten und höheren Preisen
- **v0.4** Zweite Wohnung/Lagerhalle, Mitarbeiter (Gärtner, Läufer)
- **v0.5** Größerer Kiez mit mehreren Vierteln, Lieferanten als Kontakte, Geldwäsche-Läden
- Danach: Musik, Story-Aufträge, Balancing nach Spieltest
