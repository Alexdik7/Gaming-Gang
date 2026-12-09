# Mythara – Das Erbe der Sturmwächter

Kreaturen-Abenteuer mit eigener Technik (kein Fork). Vanilla-JS-Module + Canvas 2D, kein Build. Vision und Fahrplan: `docs/VISION.md`.


**v1.30.0 (Master-Überarbeitung, Etappe 2 – Kampftaktik und Gegner-Verhalten):** neue Attacken am Ende von data.js: `deckung` (`e.guard`, Vorrang 2, Schaden × 0,25, zweimal in Folge nur 50 %), `blitzstart` (`pri: 1`, `brk` unterbricht Kraftsammeln), neun Aufladeattacken (`charge`, eine je Typ in `CHARGE`; mit `wx` im passenden Wetter sofort bei × 0,75). Vergabe per Regel in `tactics()` (Endformen: Aufladeattacke, standfeste Arten: Deckung, flinke: Blitzstart; ältere Mythen holen sie bei Lehrerin Runa nach). Kampfzustand in battle.js: `grd`/`grdN`/`chg`/`brk`, Reihenfolge erst Vorrang, dann Tempo; im Doppelkampf je Platz (`sl.grd`/`sl.chg`/`sl.chgT`) plus Duo-Kombos `COMBO` (Typ A, dann Typ B vom Partner auf dasselbe Ziel: × 1,3). Gegner-KI `aiMove()` schätzt Schaden, sucht K.o., nutzt Zustände/Heilung/Deckung gezielt (Wilde 30 %, Trainer 70 %, Hallenmeister/Bosse 92 % überlegt). Hallenmeister und Boten kämpfen in ihrem Wetter (`wx` am Trainer bzw. in `G.fight`), letzte Mythe eines Hallenmeisters mit +1 Verteidigung. Anzeige: Hinweistext `moveNote()`, „lädt auf“/„Vorrang“ in der Attackenwahl, Marke „SAMMELT KRAFT“/„DECKUNG“ über der Mythe (nur Einzelkampf), Kampfrolle `roleOf()` im Team und Sammelbuch. Getestet per Browser-Skript (Aufladen, Wetter-Sofortladung, Deckung, Unterbrechen, KI-Deckung, Duo-Kombo); nicht getestet: echtes iPhone, langer Spielverlauf, Balance der neuen Attacken (kommt in Etappe 3).

**v1.29.0 (Master-Überarbeitung, Etappe 1 – Kreaturen und Entwicklungen):** `individualize()` am Ende von data.js (und moor_data.js) gibt jeder Art feste eigene Proportionen (`wx`/`hy`), Augen-Art (`eye`: big/dot/slit/angry/sleepy), Bewegungsart (`idle`: bounce/sway/twitch/hover/heavy), Rückenzier (`spk`: crystal/plate/leaf/flame) und stufenabhängige Muster (`scales`/`runes`/`plates`/`band`) – abgeleitet aus Name, Stufe, Typ; ausdrückliche Bauplan-Werte gewinnen. beasts.js: automatische Einpassung `fitOf` (jede Art wird einmal probegezeichnet und so verkleinert, dass nichts den Bildrand berührt; Probe ohne Leuchtpunkte/Splitter über `o.bare`). Entwicklung: `evolveTeam(G)` in battle.js (auch nach Doppelkämpfen), Verwandlung in Typfarbe, mit B überspringbar, danach Zusammenfassung (Werte-Zuwachs, Typwechsel, neue Fähigkeit/Feldkraft, nächste Attacke). Werkzeug `node mythara/tools/beasts.cjs` prüft alle Arten auf Anschnitt. Offen aus dem Master-Auftrag: Etappen 2–7 (Kampftaktik/KI, Balance-Simulation mit echter Kampflogik, Arenen+Geschichte, Menüs, Erkundung, Code-Aufräumen).

**v1.28.0:** Partner-Doppelkampf: `G.duel({double: true, partner: { name, team }})` – in `duo.js` kämpft die eigene Spitzen-Mythe neben einer KI-gesteuerten Partner-Mythe (`slot.ai`, Nachschub aus `pq`, EP nur für eigene Mythen, Niederlage wenn kein eigener Kämpfer mehr steht). Geschichte in moor.js: Tovin in Torfstedt (`flags.tovinMoor`) → Kristallräuber in der Schlucht (`flags.raeuber`), danach wiederholbares Doppeltraining mit Tovin. Starter-Endformen eigenständiger: neues Merkmal `tails` (mehrere Schweife) in beasts.js, dazu Horn/Flügel/Stacheln.

**v1.27.0:** Karte im Menü mit Nebelmoor, Torfstedt, Kristallschlucht; Schnellreise direkt über die Karte (A oder zweites Antippen, `MapScr.fly` → `G.flyTo` → `doFly`, gleiche Bedingungen wie die Windreise). Musik: neue Stücke `moor` (Nebelmoor, Schlucht) und `arena` (Hallen), Hallenmeister-Kampf mit Boss-Musik (`trainer.epic`). Karten-Test `node mythara/tools/e2e.cjs` (Server auf 8056): lädt alle Karten, prüft Ausgänge, Haustüren, Rückwege, NPC-Plätze, Skriptfehler.

**v1.26.0:** Dorf `torfstedt` (moor.js): Ostausgang des Nebelmoors, Windreise-Ziel, Laden (`laden`, mit Aushang), Gasthof (heilt, setzt `state.respawn`), Nebengeschichte Wilrun (`flags.wilrun`: 3 Lockbeeren → Hinweise + Siegel für den Moorahn), vierte Arena Nebelhalle (`ARENEN[3]`, arena.js importiert moor.js). Orden wirken: +5 % EP je Orden (battle.js/duo.js zählen `flags.orden_*`), Maelis belohnt alle vier (`flags.ordenAlle`). Sprechblase „!“ über Gegnern (`n.alert` in World.drawUI). Spielhilfe `HILFE` (Optionen).

**v1.25.0:** Werkzeuge: `node mythara/tools/balance.mjs [--hart]` (sammelt alle festen Gegner-Teams per Regex aus dem Quelltext und ermittelt das nötige Level eines Musterteams) und `node mythara/tools/check.mjs` (Verweise in Arten/Attacken/Fundorten/Items, `sw.js`-Liste, Erreichbarkeit jeder Art). Dafür liegen die Moor-Daten jetzt in `js/data/moor_data.js` (ohne Oberfläche). Sammelbuch: A oder Antippen zeigt Fundorte und Entwicklungsweg (`dexInfo` in menu.js, verzweigte Wege in `ALT`). Angleichungen: Arena-Schüler 2/3 etwas stärker, Torfstecher Hauke stärker, Okan + Hedda Level 51–53. Hinweis: Die Fundtabelle `WILD.aue` gehört zur Karte Helix-Außenposten.

**v1.24.0:** Doppelkampf nutzt jetzt dieselben Attacken-Abläufe wie der Einzelkampf (`Duo.anim` baut einen Adapter für `moveFx`: `a`, `pos`, `vfx`, `shape`, `flash`; Formen über `drawShapeOf` aus battle.js; Anlauf/Sprung über `a.dash`/`a.jump`/`a.to`). Endformen heben sich ab: `third()` verschiebt die Farben (`mixHex`) und setzt `shards` (kreisende Kristallsplitter + Lichtkranz in beasts.js), auch für Starter-Endformen und Moor-Endformen.

**v1.23.0:** Mit Freunden per Code (`friends` in extras.js, Optionen → „Mit Freunden“): Tausch-Code `MYT.` (Mythe verlässt den Spielstand, Trageitem zurück in den Beutel, benutzte Codes in `state.codes` – eigener oder schon eingelöster Code wird abgelehnt), Kampf-Code `MYK.` (Team als Gegner, Einzel oder Doppel über `G.duelMons`). Eingaben werden mit `valid()` geprüft.

**v1.22.0:** Neues Gebiet `world/moor.js`: Karten `nebelmoor` (Windreise-Ziel, sobald `flags.reise`; `MO.onMap` trägt es in `visited` ein) und `schlucht`, 12 neue Mythen (157), `WILD.nebelmoor`/`moorsee`/`schlucht`, Heilerin Alruna, 3 Gegner, fangbarer Moorahn (Lv 50, `G.fight({wild, epic})`), Nebel-Wetter für das Gebiet in wx.js.

**v1.21.0:** Arenen `story/arena.js` (`ARENEN`): Windhalle (Erlenfurt), Gezeitenhalle (Salzwacht), Schlackenhalle (Glutheim) als angebaute Häuser + Innenkarten `arena1–3`. Wächter-Rätsel (drei `beast`-NPCs in der Reihenfolge der Tafel ansprechen, `flags.arena<n>_r`), zwei Schüler mit Sichtlinie, Hallenmeister-Duell → `flags.orden_<n>`, Typstein, Orden-Anzeige im Hüterpass. Arenen sind freiwillig und sperren die Geschichte nicht.

**v1.20.0:** Feldkräfte nach Typ wie in Sternflut: `world/feld.js` (`FELD`, `feldMenu`), Aufruf über Hüterkompass (SELECT) → „★ Feldkräfte“. Flora Lockduft (`G.wild`), Schatten Schattenschleier (`state.veil` gegen `state.steps`), Flut/Glut/Sturm rufen Regen/Hitze/Sturm (`state.wx`), Licht klart auf, Funke Magnetsinn (Liste aus `WILD`), Fels Spürnase und Normal Aufmuntern mit Schritt-Pause (`state.cd`). Schrittzähler `state.steps` in world.js.

**v1.19.0:** Wirkungslose Typen: `IMMUNE` in data.js (`eff` liefert 0) – Funke wirkt nicht auf Fels, Normal nicht auf Schatten. Kampf (Einzel und Doppel) meldet „Es hat keine Wirkung“, die Attackenwahl zeigt „✕ Keine Wirkung“, die Gegner-KI meidet wirkungslose Attacken.

**v1.18.0:** 145 Mythen. 28 weitere dritte Stufen über `third()` (Tabelle am Ende von data.js) – jetzt haben 42 von 44 Entwicklungslinien drei Stufen (Ausnahmen: die verzweigten Linien Wispel und Staubwusel), dazu 11 Einzel-Mythen. Vier neue Attacken (Gezeitenbruch, Feuersturm, Dornenwald, Orkanstoß). Galerie: `tools/beasts.html?from=117`.

**v1.17.0:** Attacken lernen mit Abfrage: `gainXp` meldet bei vollem Satz `{t:'learn', id, full:true}` und ändert nichts; `ui/learn.js` (`learnMove`) fragt, welche Attacke vergessen wird (oder Verzicht) – Einzel- und Doppelkampf. Oberfläche: einheitliche, deutliche Auswahl über `selBox`/`dark` (goldene Fläche, dunkle Schrift), `selFrame` (leuchtender Rahmen für dunkle Karten) und `pointer` in ui.js – genutzt in Auswahllisten, Hauptmenü, Beutel, Team, Lager, Sammelbuch, Kampf-Listen. Bildschirm-Themen über `Screen.head(c, titel, hinweis, thema)`: `bag` (Rucksack mit aufschlagender Klappe, Schnalle, genähte Taschen), `dex` (Buch), `map` (aufrollende Karte), `pass` (Ausweis).

**v1.16.0:** Trainer mit `sight` laufen nach dem „!“ bis direkt vor die Spielfigur und fordern dann heraus (`step` in kap1b.js; die Figur dreht sich zum Gegner). Einmaliger Ausgleich beim Laden (`flags.lv12` in `begin`, main.js): Team-Mythen unter Level 12 steigen auf Level 12.

**v1.15.0:** 117 Mythen. Bauplan `crab`; Helfer `third(von, id, …)` in data.js für dritte Stufen (8 neue: Orkanfalke, Sternkauz, Urbock, Sternmeduse, Nachtfürst, Wüstenläufer, Hainkoloss, Himmelswirbel); Typstein-Entwicklungen über `branch` + `m.item` (Glutling + Schattenstein → Kohlwicht, Tangling + Felsstein → Riffwurzel); 8 neue Linien. Galerie: `tools/beasts.html?from=91`.

**v1.14.0:** 91 Mythen. Neue Baupläne `insect`, `drake`, `ghost` in `art/beasts.js`; 20 neue Arten am Ende von data.js (Schwerpunkt Normal/Funke/Schatten), dritte Stufen Pelzkoloss/Donnermarder/Himmelsgrat, verzweigte Entwicklungen über `SPECIES[x].branch(m)` (Wispel nach Bindung, Staubwusel nach Wesen; `gainXp`), übrige Starter nach dem Abspann selten in der Aue (`WILD`-Bedingung `'flag:<name>'`). Galerie: `tools/beasts.html?from=71`.

**v1.13.0:** Doppelkämpfe als eigene Szene `battle/duo.js` (`G.duel({double: true, …})`, Slots `P`/`F`, Zielwahl, „Nachsetzen“ +20 %, keine Items/Flucht, Entwicklungen folgen nach dem nächsten Einzelkampf über `m.evoTo`): Kampfturm-Modus Doppel (`state.turm2`), Geschwisterkampf Okan + Hedda nach dem Erzhüter-Rang (`flags.geschwister`). Angeln: Item `angel` (bei Edda, 400 Kr), Beutel → Wichtiges → `world.fish()`, Tabelle `FISH`.

**v1.12.0:** 71 Mythen: 14 neue am Ende von data.js (`Object.assign(SPECIES, …)`), Auftreten über `WILD`-Eintrag 5 = `'night'`/`'day'`/`'wx:<wetter>'` (Filter in `G.wild`), 6 neue Attacken. Kampfturm „Halle der Stimmen“ bei Alma nach dem Abspann (`turm` in nachspiel.js, Rekord `state.turm`).

**v1.11.0:** `story/extras.js`: Attacken-Lehrerin Runa (`lehrer`, 100 Kr), Aushang mit Aufträgen in jedem Laden (`aushang`, `state.jobs`/`jobsDone`, Zähler `state.tally` aus battle.js), Sammelbuch-Belohnungen bei Maelis (`dexReward`, `flags.dexR`), Spielstand-Code (`exportCode`/`importCode`, Optionen), Kampftempo `flags.fast`.

**v1.10.0:** Wetter `world/wx.js` (`state.wx`: regen/sturm/hitze/nebel, `rollWx` beim Kartenwechsel je Gebiet, `drawWx` über Welt und Kampf, `wxMul`/`wxAcc` im Kampf). Bindung `m.bond` 0–100 (`bondUp`, `hearts`; ab 50 Durchhalten, ab 80 Zustand abschütteln; Hegesiegel startet bei 60). Trageitems `ITEMS[k].hold` (`m.item`, `holdOf`; Heil-/Klarbeere, Kraftband, Schutzamulett, Flinkfeder, Glückskralle, 9 Typsteine; Beutel → geben, Team: 2× A nimmt ab; Laden `HOLD_SHOP` bei Rike). Auswahllisten (`Choice`) scrollen jetzt.

**v1.9.0:** Wesen `NATURES` (`m.nat`, ±10 % in `stat`) und Fähigkeiten `ABIL`/`TYPE_ABIL` (`m.ab` 0 = Typ-Fähigkeit, 1 = Notkraft; `abilOf`), Wirkung in `attack`/`inflict`/`statusTick`. Sieben neue Siegel (Schlummer-, Glut-, Wind-, Schwer-, Ketten-, Stern-, Wächtersiegel; `ballCond`), Okans Siegelschmiede `schmiede` in kap3.js.

**v1.8.0:** Nachspiel in `story/nachspiel.js` (hängt in story.js vor allen Kapiteln: `NS.talk`/`NS.goal`/`NS.step`). Nach dem Abspann startet Maelis die Hüterprüfung (`flags.liga`): Rückkämpfe gegen Krull/Hedda/Voss (Lv 44–48, `liga_<id>`), dann Maelis (Lv 50–53) → Rang Erzhüter `flags.erz`. Danach warten die Boten Sturmgroll (Außenposten), Maregon (Plattform), Ignarok (Hohlweg) als fangbare Lv-55-Begegnungen (`G.fight({wild, epic})`).

**v1.7.0:** Mythen-Lager (Team → SELECT/Knopf „Lager“: greifen, tauschen, ablegen, freilassen; Mythen im Lager ruhen sich aus) in `ui/team.js` (`Box`). Zustände Brand/Gift/Starre/Schlaf: `STATUS` in data.js, `m.status`/`m.sleep`, Attacken mit `st: [zustand, chance]` oder `e.status`, `inflict`/`statusTick` in battle.js, neue Attacken Giftsporen/Schlaflied/Starrblick, Item Heilkraut (`cure`), Zustand erhöht die Fangchance (×1,5, Schlaf ×2 in `catchP`).
## Stand v1.6.0 (Geschichte komplett: 3 Kapitel, 4 Enden, 57 Mythen) (Kapitel 1 komplett)
- Karten: Lindenhain, Lindenpfad, Erlenpass, Stadt Erlenfurt, Helix-Außenposten, 11 Innenräume; Tag/Nacht mit Lichtschicht.
- Bewegung: Laufen, Reiten (Windpfeife), Schneiden (Rankenklinge).
- Kampf (`js/battle/battle.js`): Teile-Kreaturen (`art/beasts.js`), Effekte je Attackenart, EP/Level/Entwicklung, Fangen, Wechseln, Beutel, Flucht, Duelle, Boss (`G.fight({ foes, boss })`).
- 17 Mythen, 24 Attacken, 9 Typen. Trainer mit Sichtlinie (`npc.sight` + `npc.trainer`, Flag `t:<id>`).
- Geschichte (`story/story.js` + `story/kap1b.js`), alle Entscheidungen in `state.flags`:
  - `falke` gilde/helix/frei → andere Gespräche, schwerere Sturmprobe, Boss stärker/schwächer, Falke als Begleiter.
  - `pass` gilde/helix/frei → drei Wege über den Pass (Seile, Sprengsatz, Schmugglerpfad), Folgen am Erlenpass.
  - `zugang` gilde/helix/frei → drei Anführer (Sela, Vey, Soot); Zutritt per Ruf oder Duell; Helix-Schein erspart die Wachen.
  - `pumpe` aus/drossel/kaputt → Kapitel-Ende, Ruf, Ausgangslage für Kapitel 2 (Salzwacht).
- Musik je Ort und Kampf (`audio/music.js`, im Menü abschaltbar), Team-Bildschirm mit Umsortieren (`ui/team.js`).

- v0.3: Hochformat mit festem Bedienfeld unter dem Spielbild (`E.deck`, Steuerkreuz, A/B, START/SELECT; `buttons()` in engine.js, gezeichnet über `E.overlay`), Bildgröße über `appSize()` (iPhone-Web-App meldet sonst falsche Maße), Notch-Abstand `E.top`. START-Menü `ui/menu.js` (Mythen, Beutel mit Taschen, Karte, Sammelbuch, Hüterpass, Speichern, Optionen), SELECT = Hüterkompass (`G.gadget`). Vorspann `intro.js` mit Figurwahl und Namenseingabe.

- v0.4: Kampf-Übergang aus der Oberwelt (`Trans` in battle.js: Streifen/Keile/Blende), Kampf-Intro (`this.in`: Silhouette bei Wilden, Trainer-Einlauf + VS, Siegelstein-Wurf `throwIn`), Effektformen je Attackenart (`shape`/`drawShape`: Flammen, Welle, Blätter, Blitz, Felsen, Strahl, Böen, Klauen, Pfeile bei Wertänderung). Balance: Schaden ×1.25 statt ×1.5, EP ×1.35, Gegner wählen nicht immer die beste Attacke (`aiMove`), Tovin 1 auf Lv 4, alle Trainer/Wildlevel −1, 3 Heiltränke von Maelis, Idun heilt.

- v0.5: Kampf-Oberfläche neu (`drawTile`, `plate`, `pill`, `bar`, `icon` in battle.js): große KAMPF-Kachel + Beutel/Mythen/Flucht, Attacken-Kacheln mit AP und Wirksamkeit, Attacken-Infofeld, eigene Listen `listPick` für Beutel und `teamPick` für Wechsel mit Typvergleich `match()` (Im Vorteil/Nachteil, Angriff/Abwehr), Wechsel-Angebot bevor der Gegner die nächste Mythe schickt. AP-System in `data/mon.js` (`ap`, `apMax`, `useAp`, `restore`; Notattacke `ringen`), Item Äthertrank (`apfill`).

- v0.6 – Kapitel 2 Teil 1 (`story/kap2.js`): Küstenweg (Klippenstraße + Strand), Hafenstadt Salzwacht mit 6 Innenräumen, Gezeiteninsel. Feldkraft WELLENRITT (`flags.schwimmen`, `world.swimStart`, `p.swim`, Wasser-Begegnungen `map.wildWater`), seitliche Kartenausgänge (`exit.h`). 7 neue Mythen (24), Entwicklungen für Flatterik/Mooskiesel/Zischel.
  - Folgen aus Kapitel 1: `pumpe` bestimmt den Empfang (Geschenk / Duell / Steckbrief + Kopfgeldjäger), Krons Preis, Nessas Vertrauen, Tovins Haltung; `ringAn` verteuert Helix; `falke` in Gesprächen.
  - Neue Entscheidung `licht` gilde/helix/aus (Wächterflamme, Äther-Scheinwerfer oder dunkler Hafen) → Ruf, Gespräche, Szene am Schrein. Nebenfaden Kutter „Möwe“ (`flags.moewe`) für Teil 2.

- v0.7 – Kapitel 2 Teil 2 (`story/kap2b.js`): Karten `see` (nur schwimmend, Riff mit Wrack, Patrouillen auf Bojen) und `plattform` (Großpumpe 7), `map.sea` färbt den Kartenrand als Meer. Nebengeschichte Kutter „Möwe“: Jorin retten → Logbuch → `flags.logbuch` gilde/helix/freie (Vorab-Haken `K4.pre` bei Brigga/Kron/Nessa) → bestimmt Wachen-Kämpfe, Boss-Stärke und ob Tovin überläuft (`tovinAlly`). Boss Maregon, Entscheidung `pumpe7` aus/umbau/kaputt (Umbau nur mit Tovin oder Helix-Ruf), `kap2`. 27 Mythen.
- Steuerung: Joystick als Standard (`E.joy`, weit außen = rennen), Steuerkreuz in den Optionen.

- v0.8 – Kapitel 3 Teil 1 (`story/kap3.js`): Windreise (`flags.reise`, `TRAVEL`, SELECT → Windreise), Feldkraft FELSBRECHER (`flags.brecher`, `world.smash`, Felsen `r`, Flag `brk:<karte>:x,y`), Karten `hohlweg` und `glutheim` + 6 Innenräume, 4 neue Mythen (31). Rat von Glutheim: `hedda`/`krull`/`voss` (je eine Stimme; `pumpe7` bringt eine schon mit, `logbuch === 'helix'` verlangt Sühne, `tovinAlly` überzeugt Voss), Antrag `rat` gilde/helix/freie. Folge aus Kap. 1: Objekt 14 im Hohlweg (`falkeEnde`).
- Fangen: Wurf-Timing `aimThrow` (Ringe treffen; 0 daneben … 3 perfekt = kritischer Bund: ein Zittern, doppelte Chance), 6 Siegelarten (`ITEMS.ball` + `cond` flut/nacht/erster/hege), Sortiment je Laden in `shop2`.
- Symbole: `art/icons.js` (`itemIcon`, `drawIcon`, `ballColor`) für alle Items in Beutel und Kampf.
- Attacken: eigene Choreografie je Attacke in `battle/moves_fx.js` (`moveFx` + `drawExtra`; Angreifer-Bewegung `A.dash`/`A.jump`), Rückfall auf `fx()` je Typ.

- v1.0 – Finale (`story/kap3b.js`): Karten `zentrale` (Eingang = violettes Gebäude in Glutheim, Haus-Türen können `need`/`deny` haben) und `kern`. Zugang und Wachen je nach `rat`; Beweise `bag.akte` (3 Stück, bei Durchsuchung eine vernichtet; Items mit `show`); Varn: Duell oder Pakt (`flags.varn`); Boss Ignarok, Stärke aus `pumpe`/`pumpe7`/`licht`/`rat`/Falke; vier Enden `flags.ende` siegel/bund/speicher/feuer (Bund braucht ≥2 Akten und keine Todfeindschaft), Abspann `abspann(s)` fasst alle Entscheidungen zusammen, `kap3`.
- Innenräume: Ausgang sichtbar (Matte mit Pfeil und Lichtschein, Zeichen `m`).

- v1.1 – Kreaturen ausgebaut (`art/beasts.js`): Baupläne `quad`/`biped`/`bird`/`blob`/`serpent`/`fish` (`flat` = Rochen); Merkmale `wings` feather/bat/leaf/fire, `spikes`, `shell`, `pattern` stripes/spots/glow, `top` moss/flame/coral/crystal/cloud/leaf/none, `tentacles`, `float`, `aura`, `horn` bud/antler/single/crown/ram/flame, `ears` point/round/long/leaf/fin/droop, `tail` fluff/double/flame/leaf/fin/thin/spike (Vogel: fan/flame), `mane: 'fire'`, Vogel `beak`/`eyes`/`crest`. Größe im Bild auf 1.17 gedeckelt. 57 Mythen: Entwicklungen für alle Linien (Starter dreistufig), neue Linien Schilfnatter→Rankenwyrm, Silberling→Mondbarsch, Schlackennatter. Galerie: `tools/beasts.html?from=0|30`. Sammelbuch mit Seiten (20 je Seite) und Entwicklungs-Hinweis.

- v1.2 – Attacken-Animationen neu: Partikelsystem `battle/vfx.js` (`Vfx`: weiche Leuchtpunkte, Rauch/Staub, Tropfen, Blätter, Brocken, Federn, Windstreifen, Schockringe, verästelte Blitze `bolt`, Strahl `beam`, Dauerquellen `emit`), gezeichnet in voller Auflösung in `drawUI` (Formen `drawShape` ebenfalls dort). `moves_fx.js`: je Attacke Ausholen → Bewegung (`A.dash`/`A.jump`) → Treffer mit Stopp und Rückstoß (`knock`) → Nachwirkung.

- v1.3 – Kampf-Hintergründe je Gebiet (`battle/bg.js`: `bgTheme(G)` aus Karte/Schwimmen → wiese, fels, glutfels, strand, see, halle, hoehle; Himmel nach Tageszeit mit Sonne/Mond/Wolken), Entwicklungs-Szene (`Evo`/`evoScene` in battle.js: Lichtstrahlen, Gestaltwechsel, Blitz, Funkenregen), Trainer setzen ab Entwicklungslevel + 1 die entwickelte Form ein (`grown(sp, lvl)` in mon.js, angewendet in `G.duel`).

- v1.3.1 – Ansprechen über Tresen und Tische hinweg (`world.overCounter`): Wirte, Händler und Ratsleute hinter einer Theke reagieren auf A, der Hinweis „Sprechen“ erscheint.

- v1.4 – Fangsystem 1:1 wie in Sternflut: Ring 44→6 mit Ziel-Radius 12 und Tempo 1,05 (`aimThrow`/`aimR`/`aimHit`), Zonen <2,2 PERFEKT ×2,4 · <5 Super ×1,7 · <9 Gut ×1,3 · sonst Daneben ×1, nach drei Umläufen automatischer Fehlwurf; kritischer Fang = Zufall nach PERFEKT (40 %, bei schon gebundener Art 60 %) oder Super (12 %) → nur eine Prüfung; Formel `((3·max − 2·KP) · Fangrate · Bonus) / (3·max)`, `p^0,25` je Wackler, vier Prüfungen (`catchRate(S)` in mon.js, eigener Wert je Art über `cr`); Bedingungen `ballCond` (nacht 3,5 · flut 3,5 · tempo 4/0,6 · echo bis 4 · splitter 5/0,4 · freund); 8 Siegelarten.

- v1.5 – EP-Teiler wie in Sternflut: Item `epteiler` von Anfang an im Beutel (auch für alte Spielstände, `begin`), im Beutel unter „Wichtiges“ mit A umschaltbar (`flags.epOff`); ist er an, bekommt jede kampffähige Mythe, die nicht gekämpft hat, die Hälfte der EP (battle.js nach der EP-Vergabe).

- v1.6 – Fangsystem über Sternflut hinaus: Fangchance sichtbar (Anzeige unter der Gegnerplatte über `catchP`, im Kampf-Beutel je Siegel „≈ %“ + aktive Verstärkung), Köder `lockbeere` (`this.bait` 3 Runden: ×1,5, Gegner setzt zu 45 % aus), Wurf-Serie (`this.streak`, +15 % je Folgetreffer Super/Perfekt bis ×1,6), Nachfassen (`grabQ`: bei genau drei Wacklern 0,75 s Zeit für A, dann 60 %), Ringtempo nach Seltenheit + Finte bei seltenen Arten/Sternformen, Sternformen (`m.star`, `specOf(m)`/`monName(m)` in mon.js, 1/128, Fangkette `state.chain` erhöht bis 1/12, `state.stars`), Finderlohn beim Erstfang, Spitzname (`nameEntry` aus intro.js, `m.nick` bleibt bei Entwicklung).

## Aufbau
- `js/engine.js` Schleife, Szenenstapel, Eingabe, Tweens, Ton, Speichern (`mythara-save`)
- `js/art/` Pixel-Werkzeug `px.js`, Welt `tiles.js`, Menschen `actors.js`, Kreaturen `beasts.js`
- `js/world/` Karten `maps.js`, Oberwelt `world.js` · `js/story/story.js` Gespräche und Ziele
- `js/data/` Typen, Attacken, Arten, Items, Wildtabellen · `js/ui/ui.js` Fenster, Dialog, Auswahl, HUD

## Testen
`cd mythara && python3 -m http.server 8056`, dann `?dev&map=lindenpfad&x=10&y=10&t=19` (Schnellstart mit Team). Spielobjekt: `window.MY` (`MY.wild('lindenpfad')`, `MY.duel({...})`).
Bei Änderungen `CACHE` in `sw.js` erhöhen, neue Dateien in `FILES`.

## Nächste Schritte
Balance nach Spieltest (Level-Kurve der drei Kapitel), Nachspiel-Inhalte (seltene Mythen, Rückkämpfe gegen Anführer, Arena), Wetter in der Oberwelt, weitere Attacken und Statuseffekte.
