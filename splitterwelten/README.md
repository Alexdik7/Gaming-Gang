# Splitterwelten v0.8.0

3D-Blockwelt fürs iPhone im Querformat. Plan und Entscheidungen: `docs/PLAN.md`.

## Aufbau
- `js/data/blocks.js`: Baustoffe (`neu(...)`) und Bauformen. Ein Feld ist EINE Zahl: Stoff (9 Bit), Form (4), Lage (3). Jeder Stoff kann jede Form. Neue Stoffe nur ans ENDE hängen, sonst stimmen gespeicherte Welten nicht mehr.
- `js/world/`: `gen.js` Gelände aus dem Startwert, `mesh.js` Licht und Netz, `worker.js` rechnet beides nebenher, `welt.js` Kopie im Spiel. Ändern im Spiel nur über `spiel.aendere([[x, y, z, wert]], ja, nein)`, das prüft und verteilt; `welt.setz` allein sehen Mitspieler nicht. `welt.mitte(…, neben)` hält beim Gastgeber die Gegend der Mitspieler bereit (ohne Netz).
- `js/sim/koerper.js`: Laufen, Zielen, Bauplatz, Folgen – ohne Bild, daher testbar.
- `js/render/`: `texturen.js` malt alle Oberflächen, `licht.js` Shader, Himmel, Wasser, Schatten, `figur.js` Hauptfigur, `dinge.js` Modelle und Bildchen aller Dinge, `tiere.js` Aussehen und Bewegung der Wesen (Galerie: `tools/galerie.html`).
- `js/data/dinge.js`: Dinge ab Nummer 1000, Rezepte, Ofen, Beute, Abbauzeiten. `I(id)` liefert Block oder Ding. `js/data/wesen.js`: Werte der Wesen.
- `js/sim/regeln.js` Werken, Ofen, Hunger, Abnutzung. `js/sim/wesen.js` `Herde`: Verhalten, Wegsuche, Auftauchen, meldet alles über `ev`. Beides ohne Bild.
- `js/abenteuer.js`: Methoden fürs Spiel (Leben, Kampf, Tod, Bündel, Türen, Schlaf). `js/ui/werk.js`: Beutel, Werken, Ofen, Kiste.
- `js/netz/`: `netz.js` Leitung (PeerJS, Vorsatz `spw-`), `zusammen.js` Zusammenspiel. Der Gastgeber hat die Welt: prüft Blöcke, rechnet Wesen und Öfen, teilt Kisteninhalte aus. Körper, Beutel und Hunger rechnet jeder selbst und gibt den Stand alle 3 s ab (`w.gaeste[gid]`). `this.ko` = null heißt allein. Gäste speichern nichts. `w.code` = fester Raumcode der Welt.
- `js/ui/`: `eingabe.js` Finger, `hud.js` Gürtel/Beutel/Formen, `menue.js` Fenster. `js/save.js`: IndexedDB `splitterwelten` (`welten`, `teile` = nur Änderungen).

## Prüfen
- `node --test splitterwelten/tools/test*.mjs`
- `TEIL=a|…|p node splitterwelten/tools/e2e.cjs [Bildordner]` höchstens drei gleichzeitig starten (je unter 1 min, eigener Server)
- `TEIL=a|…|g node splitterwelten/tools/e2e-mit.cjs [Bildordner]`: zwei bis drei Spieler im selben Browser (`?net=local&als=Name`). Mit `PEER=9100` läuft dasselbe über echtes WebRTC; dafür in einem Hilfsordner `npm i peer` und `npx peerjs --port 9100 --host 127.0.0.1`. Nach Änderungen an der Leitung IMMER auch so prüfen.
- Adresse mit `?test` hält die Zeit an, `SPW.schritt(.05)` rechnet weiter. Am Rechner: WASD, Maus, 1–7, E Beutel, F Form, V Blick.

## Stolperfallen
- Inhalt von Öfen und Kisten nur über `spiel.lager({ a, k, … })` ändern, sonst verdoppeln sich Dinge. Neue Ereignisse der `Herde` brauchen `w` oder `wen`, dann gehen sie von selbst an die Gäste. Neue Spielerfelder auch in `koMein()` eintragen.
- `SPW.lager`/`aendere` antworten beim Gast erst nach einer Runde übers Netz. Zu mehreren hält kein Fenster die Welt an.
- `peer.destroy()` löst `disconnected` aus: dort nicht neu verbinden, wenn die Leitung zu ist (sonst bleibt der Raumcode belegt).
- In der Hand liegt nur, was gewählt ist (`hud.platz = -1` = leere Hand, Wunsch des Nutzers). Werkzeug erscheint nur während der Arbeit von selbst.
- Dinge in `D` nur ans ENDE hängen, `p.weg` gehört dem Körper (Wegsuche heißt `w.pfad`).
- Türen sind zwei Felder (`tuer_u`, `tuer_o`), offen = Lage mit Bit 4.
- `CACHE` in `sw.js` bei jeder Änderung erhöhen, neue Dateien in `FILES`.
- Änderungen am Generator verändern auch bestehende Welten an unberührten Stellen.
- Zielen nie mit der wackelnden Kamera rechnen (`ziel()`), sonst springt das Ziel beim Abbauen.
- Schrägen, Platten und Treppen lassen kein Licht durch (`ART` 2 in `mesh.js`), damit Dächer innen dunkel sind.
- Glieder der Figur: nach vorn ist positives `rotation.x`.

## Bekannte Grenzen
v0.1.0 läuft beim Nutzer auf dem iPhone flüssig, v0.2.0 bis v0.8.0 dort noch ungetestet, ebenso die Verbindung zwischen echten Handys (WebRTC nur auf einem Rechner geprüft). Liegt das Handy des Gastgebers im Hintergrund, steht die Welt für alle. Klänge nie angehört. Schwierigkeit der Nacht nur in der Simulation geprüft. Wasser fließt nur einfach nach.

## Bau-Paket (v0.4.0)
- Eine Zelle ist weiter EINE Zahl (Stoff | Form | Lage). 15 Formen in `FORMEN`, Möbel sind Stoffe mit `art: 'modell'`: Kästen `modell`, Halt `an` ('wand', 'decke', 'boden'), Benutzen `nutz` ('sitz', 'kiste', 'matte', 'klappe', 'tuer'), zweite Hälfte `paar`. Zweiteiliges immer über `partner(v)` setzen, räumen und prüfen, nie mit festen Kennungen.
- Ecken, Zäune und Firste richten sich nach den Nachbarn: `einzel`, `griff` und `koerperAn` brauchen dafür `n(dx, dy, dz)`. Netze rechnen in 1/128 Block.
- `js/sim/bauplan.js` ist reine Rechnung (Zeichenhilfen, Kopieren, Drehen, Spiegeln, Bedarf), `js/data/plaene.js` die mitgelieferten Pläne, `js/bauen.js` der Ablauf im Spiel (`bh` = aktive Hilfe, `bq` = laufender Auftrag, `zur` = Rückgängig, `sp` = Spiegel), `js/ui/bau.js` die Fenster, `js/render/planbild.js` die Bildchen.
- Große Aufträge laufen in Happen über `aendere()`. Im Abenteuer ersetzt die Bauhilfe nur Luft, Wasser und Kraut und nimmt jeden Stein aus dem Beutel. Räumen und gespiegeltes Abbauen gibt es nur beim freien Bauen.
- Eigene Baupläne liegen in IndexedDB (`plaene`, Fassung 2) und gelten für alle Welten auf dem Gerät.
- Ansehen: `tools/bau-galerie.html?w=stoffe|moebel|formen|dach|plaene`.

## Hof (v0.5.0)
- Inhalte in `js/data/hof.js` (`FELD` Feldfrüchte, `WILD` wilde Pflanzen, `WIRK` Wirkungen, `GERICHTE`, Tiernamen), Zähmen, Futter und Ertrag je Tier in `js/data/wesen.js` (`mag`, `gibt`, `sattel`). Regeln `js/sim/hof.js`, Ablauf im Spiel `js/hof.js`, Prüfung `tools/test4.mjs`.
- `hofTat(z, tier)` liefert Beschriftung UND Handlung des Bauen-Knopfs (Pflügen, Säen, Ernten, Füttern, Melken, Scheren, Satteln, Aufsteigen). Neue Handgriffe nur dort.
- Felder stehen in `w.felder` (`"x,y,z"` → Fortschritt, letzte Zeit, Frucht) und wachsen nur beim Gastgeber (`feldTick`). Angemeldet wird in `setzKern` über `feldMerk`.
- Tiere nur über `spiel.tier(m)` ändern, der Gastgeber prüft in `tierTun`. Zahm = `w.nm` (Nummer des Namens), Reiter = `w.reiter` (Nummer des Spielers). Der Reiter bewegt das Tier, beim Abbruch der Leitung wird es frei.
- Es stirbt nichts: trockener Boden wächst langsamer, hungrige Tiere liefern nur nichts (Wunsch des Nutzers). Zahme Tiere trifft man nur beim Schleichen.
- Wirkungen `p.wirk` (Sekunden je Art) und `p.gold` stehen an drei Stellen: `neuP`, `MERK`, `koMein`.
- Bilder, die nur in Möbelkästen vorkommen, meldet `blocks.js` am Ende an, sonst zeigt die Karte ein falsches Bild.
- Der Tipp, der ein Fenster öffnet, darf es nicht gleich schließen: `menue.drauf` zählt erst ab der nächsten Berührung.

## Dorf und Buch (v0.6.0)
- Aufgaben, Kapitel und Seiten stehen in `js/data/buch.js`, Leute, Berufe, Sprüche, Waren und Funde in `js/data/dorf.js`. Regeln ohne Bild `js/sim/dorf.js` (`hausPruef`, `DorfLeute` als Teil der `Herde`), Ablauf `js/dorf.js`, Fenster `js/ui/dorf.js`, Aussehen `js/render/bewohner.js`, Prüfung `tools/test5.mjs`, e2e `TEIL=i` (Dorf) und `j` (Buch, Ruinen), zu zweit `TEIL=d`.
- Ein Haus zählt, wenn es dicht ist, Tür, Licht und Platz hat (`hausPruef`). Das Bett wird am Tag freigegeben, danach zieht jemand ein. Höchstens zehn Bewohner.
- Dorf nur über `spiel.dorf(m)` ändern, der Gastgeber prüft in `dorfTun` und meldet mit `dorfMeld`. Arbeit landet immer in der Kiste am Haus (`inKiste`). `w.dorf = { b: Bewohner, p: freie Betten, nr }`, am Wesen heißt der Eintrag `w.bw`.
- Bewohner sterben nie (`treffer` lässt sie weglaufen), Nicht-Wachen verstecken sich im Haus. Herzsteine (`w.herz`) halten Nachtwesen 29 Felder weit ab.
- **Ereignisse der `Herde` und Nachrichten im Netz teilen sich das Feld `t`:** Neue Ereignisse dürfen nie heißen wie eine Nachricht (`dorf`, `leute`, `tier`, `plan`, `b`, `w` …). „dorf“ hatte beim Gast den ganzen Dorfstand gelöscht.
- Ruinen: `gen.ruine(gx, gz)` im Raster von acht Kartenteilen, vier Arten. In bestehenden Welten bleiben bebaute Gegenden frei (`w.ohneR`, einmal beim ersten Laden ermittelt).
- Jeder Spieler hat sein eigenes Buch (`p.buch`: `t` erledigt, `n` Seiten, `z` angeheftet). Alte Spielstände bekommen Erledigtes still abgehakt, ohne Lohn.

## Technik (v0.7.0)
- Zahlen `js/data/technik.js` (`MASCH`, Kraft der Quellen), reine Rechnung `js/sim/technik.js` (`Technik`, kennt nur `W` mit `hol`, `setz`, `kiste` …) und `js/sim/schienen.js` (Loren). Ablauf im Spiel `js/technik.js`, Bild `js/render/technik.js`, Fenster `js/ui/technik.js`. Prüfung `tools/test6.mjs`, e2e `TEIL=k` (Maschinen, Bänder) und `l` (Schalter, Loren, Aufzug, Setzlinge), zu zweit `TEIL=e`.
- Kraft fließt durch angrenzende Wellen, Getriebe und Maschinen. Reicht sie nicht, läuft alles langsamer. Kaputt geht nie etwas (Wunsch des Nutzers).
- Zustand je Technikblock in `w.tk["x,y,z"]`, Loren in `w.loren`, Setzlinge in `w.setz`, selbst gewachsene Bäume in `w.gew`. Nur der Gastgeber rechnet. Ändern immer über `spiel.technik(m)`, er prüft in `technikTun`.
- Abgleich: `technikMeld` schickt zweimal je Sekunde nur, was sich in `kurz(r)` geändert hat. Fortschritt, Glut und Armstellung rechnet der Gast selbst weiter. Nachrichten heißen `technik` (Gast) und `tk`, `einst` (Gastgeber).
- Bohrer und Holzfäller fassen nur Gewachsenes an (`gewachsen`): nichts, was ein Spieler gesetzt hat.
- Hebel, Knopf und Trittplatte schalten im Umkreis von zwei Blöcken, mit Draht bis 32 Blöcke weit und bis acht Ziele. Lampen haben eine dunkle Fassung `<name>_aus` (`DUNKEL`, `HELL`).
- Bewegliche Teile stehen nicht im Kartennetz. Jede Art ist ein `InstancedMesh` mit Licht je Stück (`aO`). Neues Teil: Bauanleitung in `TEIL`, Ort in `male`. In `dinge` und Vorschaubildern zeigt `ZEIG.an` das volle Modell `voll`.
- Technik-Handgriffe des Bauen-Knopfs liefert `technikTat`, ob ein Block benutzt oder weitergebaut wird `nutzVon`.
- `hud.stoff` nennt den Platz im Gürtel auch dann, wenn nichts mehr da ist. Für „liegt wirklich in der Hand“ `hud.wahl` nehmen und mit 0 rechnen.

## Magie (v0.8.0)
Ablauf: Wanderstab am Werktisch → Runentisch → Leere Rune → Zauber-Rune → in den Stab setzen → Stab in die Hand, Bau-Knopf zaubert, Knopf links vom Gürtel (Taste R) wählt die Rune.
- Zahlen und Texte nur in `js/data/magie.js` (`RUNEN` 14 Zauber, `STAEBE` drei Stäbe, `ZAUBER` Verzauberungen mit Preis je Stufe). Regeln ohne Bild in `js/sim/magie.js`, Spiel `js/magie.js` (ein Zauber = Methode `z_<k>`: nichts = gelungen, `false` = noch nicht bezahlen, Text = Grund, warum es nicht ging), Bild `js/render/magie.js`, Fenster `js/ui/magie.js`.
- Stand am Spieler: `p.magie = { m Kraft, v Höchstwert, st: { Stab: [Runen] }, wz: { Werkzeug: { Zauber: Stufe } }, i gewählte Rune }`. Runen gehören also zur Stab-Art, Verzauberungen zum obersten Stück einer Werkzeug-Art. Über Kisten wandern sie nicht mit, und zerbricht das Stück, sind sie fort.
- Welt: `w.tore` (Torsteine, gepflegt in `magieMerk`), `w.regen` (Ende in Tagen; alle Felder gelten so lange als nass).
- Zu mehreren: Wer zaubert, rechnet Flug und Treffer; Schaden, Felder, Lockruf, Regen und Torsteine ändert nur der Gastgeber (`magieTun`, Nachricht `magie` hin, `zb` zurück). Zauber verletzen Mitspieler nur, wenn der Gastgeber es erlaubt, zahme Tiere nur beim Schleichen.
- Neuer Zauber: Eintrag in `RUNEN`, Methode `z_<k>`, Ton in `audio.js`, Farben in `FARBEN` (render/magie.js). Neue Stoffe immer ganz ans Ende von `blocks.js`, auch hinter die `_aus`-Lampen, sonst verrutschen alte Spielstände.
- Prüfen: `tools/test7.mjs`, e2e `TEIL=m|n`, zu zweit `TEIL=f`.

## Glutwelt (v0.9.0)
- Andere Welten liegen im selben Koordinatenraum weit draußen (`js/data/welten.js`: `GLUT` um x 20480, `weltVon(x, z)`). Bauen, Speichern, Kisten und Mitspielen gelten dort ohne Sonderfall. Neue Welt: eigener Platz in `weltVon`, Eintrag in `WELTEN`, eigener Generator wie `js/world/glut.js` mit `saeule`, `stueck`, `ruineBei`, `ruineNah`, verteilt in `js/world/gen.js`.
- Tor: `torPruef(hol, x, y, z)` sucht vier Säulen schräg um den Weltenanker (Abstand 2 bis 4, mindestens zwei hoch, obenauf ein Licht über 9). Offene Wege `w.welten`, Glutschlüssel einmal für alle. `anker_alt` geht immer. Zurück kommt man an `p.anker`, den eigenen Anker.
- Ablauf in `js/glut.js` (Reise, Himmel, Lava, Geysir, Amboss, Bosszeile), Nachrichten laufen über `magieBitte` und `glutTun`, Anzeige bei Gästen über `{ t: 'zb', was: 'glut' }`.
- Lava hat `art: 'wasser'` und `heiss: 1`. Wer „Wasser“ meint (Feld, Löschen, Ertrinken), fragt `ID.wasser`. Der Schlackenwaran und sein Reiter bewegen sich mit `lavaFest(hol)` (koerper.js). Wer in der Lava fällt, findet sein Bündel am letzten Ufer (`this.ufer`).
- Wesen `js/sim/glut.js` (je Art eine Funktion, `panzerung()` entscheidet, was von einem Treffer durchkommt, `glutAuftauchen`), Aussehen `js/render/glutwesen.js`. Merkmale in `wesen.js`: `glut` (kein Verbrennen am Tag, Feuer schwach, Frost stark), `lava`, `fliegt`, `panzer`, `schwer`, `boss`. Für Glutwesen ist immer Dämmerung (`tagBei`).
- Vulkor: `rufBoss`, Zustände erwacht, jagt, hammer, offen, wurf, ruft. Schaden nur bei `offen` ganz. Druckwelle `welle()`: wer springt, bleibt heil. Mehr Leben je Spieler (`VULKOR.mehr`). Das Opfer bleibt auf dem Amboss, bis er besiegt ist (`w.opfer`). Stärke messen: `node tools/kampf.mjs [Wucht] [Anteil Patzer] [Spieler]`.
- Glutseiten zählen getrennt (`p.buch.g`, `GLUTSEITEN`).
- Prüfen: `tools/test8.mjs`, e2e `TEIL=o|p`, zu zweit `TEIL=g`.
- Teile einzeln starten: `TEIL=jk` und zu zweit `TEIL=cd` in einem Lauf scheitern seit v0.8.0 je an einer Stelle (Wasserrad, Bett beim Gast), weil der zweite Teil den Spielstand des ersten erbt. Einzeln bestehen alle.

## Himmelsinseln (v0.10.0)
- Welt `HIMMEL` (x und z um 20480, `js/world/himmel.js`): schwebende Inseln, feste Wolkenbrücken vom Tor zum Sturmhorst, unten nur das Wolkenmeer (Bild `meerM`). Schlüssel `himmelsschluessel`. Das Fenster am Anker kennt jede Welt aus `WELTEN` (`schluessel`, `im`), Texte und Knöpfe entstehen daraus.
- Fliegen steht in `js/himmel.js` und gilt in jeder Welt. Gleiter: `gleiterTipp()` beim zweiten Springen in der Luft, `this.gl` 1 oder 2. Aufwind: Stoff `windquell`, `this.wind`. `bewege()` versteht `e.hub` (gewünschte Steiggeschwindigkeit) und `e.fall`.
- Flugtier: `flieger: 1` in `wesen.js`. Springen steigt, Ducken sinkt. Absteigen geht nur am Boden mit einem neuen Druck (`fliegSperre`).
- Absturz: unter `HIMMEL.tief` trägt der Wind zum letzten festen Boden (`this.halt`, `windZurueck`, `tragTick`), kostet höchstens 4 Leben und nie das letzte. Nach dem Tod liegt das Bündel auch dort.
- Hauchwolken lösen sich nur im eigenen Bild auf: `welt.nurBild()` ändert nichts am Spielstand und meldet nichts. Jeder Spieler hat also seine eigenen.
- Angekündigte Einschläge: `herde.mal(w, x, y, z, { r, d, n, art })` zeichnet bei allen einen Kreis und trifft nach `d` Sekunden. Für neue Gegner wiederverwenden.
- Aurun: `rufAurun`, Zustände erwacht, segelt, zielt, sturz, offen, blitze, boe, ruft. Ganz verwundbar nur bei `offen`. Opfer `w.opferH`. Säulen schützen vor Böen. Stärke messen: `node tools/kampf.mjs 12 .3 1 aurun` (etwa wie Vulkor). Am Ende fliegt er davon.
- Mehr als 256 Bildlagen: Der Rest der Nummer steckt im Richtungsbyte (`mesh.js` und beide Stellen in `licht.js`).
- Achtung: `this.auf`, `this.ziel` und `this.zu` sind im Spiel schon vergeben. Neue Felder vorher mit grep suchen, eine doppelte Verwendung von `auf` machte die Höhe zu NaN.
- Milas Seiten zählen getrennt (`p.buch.h`, `HIMMELSEITEN`, Nummern ab 19).
- Prüfen: `tools/test9.mjs`, e2e `TEIL=q|r`, zu zweit `TEIL=h`. Teil i („Nachts liegt er im Bett“) scheitert selten, weil der Bewohner zufällig läuft. Dann einmal wiederholen.

## Kristalltiefe (v0.11.0)
- Welt `KRISTALL` (x um −20480, `js/world/kristall.js`): eine geschlossene Höhlenwelt mit Decke, sechs Landschaften, Weg vom Tor zum Echodom. Schlüssel `kristallschluessel`. Licht, Nebel und Himmelsfarbe je Landschaft in `render/licht.js` (`TIEFE`, `hi.tiefe(biome, k)`). Schummrig, aber nie schwarz (Nutzer-Wunsch).
- Spielregeln in `js/kristall.js`, Wesen und Boss in `js/sim/kristall.js`, Modelle in `js/render/kristallwesen.js`.
- Kletterhaken geht in jeder Welt: `hakenWurf()`, Zustand `this.hak` (läuft statt `bewege()`), Seile aller Spieler in `this.seile`. An der Oberkante einer Wand zieht er hinauf, an Decke und Wand bleibt man hängen und kann bauen.
- Graben: Reittier mit `graeber: 1` + Abbauen gehalten → `wuehle()`, drei mal drei Blöcke, hoch schauen gräbt eine Rampe, runter schauen nach unten. Was er wegschiebt, entscheidet `grabbar()`: nur Gewachsenes, nie Gebautes, nie in Ruinen.
- Klang: Stoffe mit `klang` 1 bis 4, `klang(t)`. Klangkammer = Ruine `art` 1, Folge `lied(R)` (3 bis 6 Töne). Gelöst heißt: Die Tür fehlt in der Welt, kein eigener Spielstand. Töne aller Spieler zählen zusammen. Farbe UND Form in `#noten`, es geht ohne Ton.
- Wesen hören statt sehen: `hoert()`, Rennen ist laut, Schleichen leise.
- Mornak: Opfer `w.opferK`, `rufMornak`, leuchtender Ton `w.farbe`, `mornakTon(n, x, z)`. Ganz verwundbar nur bei `offen`. Stärke: `node tools/kampf.mjs 12 .3 1 mornak` (72 s, wie Aurun).
- Jettes Seiten zählen getrennt (`p.buch.k`, `TIEFENSEITEN`, Nummern ab 25).
- Prüfen: `tools/test10.mjs`, e2e `TEIL=s|t`, zu zweit `TEIL=i`. Die Aufschrift des Knopfes wird erst nach einigen Schritten neu geschrieben, im Test also `S(4)` abwarten.

## Aussehen (v0.8.0)
Alle Flächen kommen aus dem letzten Block von `css/style.css`: `--pa` Schieferfläche, `--ka` Messingkante, `--gold` Hauptknopf, `--fa` gemeißeltes Fach. Der Block ändert nur Farbe und Licht, keine Maße, darum bleiben die Fensterprüfungen gültig. Neue Bauteile damit bauen, keine eigenen Farben erfinden. Der Bau-Knopf zeigt Würfel, Hand oder Rune (`hud.knopf`). Beim Verlassen bekommt die Welt ein Bild (`w.bild`, `foto()` in main.js).
