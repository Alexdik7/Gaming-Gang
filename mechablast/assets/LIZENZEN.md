# Herkunft der 3D-Bauteile (`parts.bin`)

Alle Vorlagen sind **CC0 1.0** (gemeinfrei, auch kommerziell nutzbar, keine Namensnennung nötig – hier trotzdem genannt).
`tools/parts.py` zerlegt sie in starre Einzelteile je Gelenk, ersetzt die Farben durch Farbrollen und backt weiche Schatten ein.
Die Netze der Gegner werden dabei stark vereinfacht. Zusammenbau, Bemalung, Module und Animationen sind eigene Arbeit (`js/render/robots.js`, `js/render/enemies.js`).

| Teile | Vorlage | Urheber | Quelle |
|---|---|---|---|
| Rumpf, Arme, Beine von FLITZ | Robot Two (KayKit Mystery Monthly, Serie 4) | Kay Lousberg | https://kaylousberg.itch.io/kaykit-series-4 |
| Kopf von BOLLWERK (Robot One) | KayKit Mystery Monthly, Serie 4 | Kay Lousberg | https://kaylousberg.itch.io/kaykit-series-4 |
| Oberkörper und Arme von BOLLWERK, Flügel, Drehkanone (Combat Mech, ohne dessen Kopf) | KayKit Mystery Monthly, Serie 5 | Kay Lousberg | https://kaylousberg.itch.io/kaykit-series-5 |
| Kettenfahrwerk, Rohr | Animated Tanks Pack | Quaternius | https://quaternius.com/packs/animatedtanks.html |
| Kugelkörper, Greifarme von FUNKE | Cyberpunk Game Kit (Enemy Flying) | Quaternius | https://quaternius.com/packs/cyberpunkgamekit.html |
| LUCHS (Beine, Rumpf, Kopf, Gewehr) | dieselben Teile aus Robot One/Two, Animated Tanks Pack und Blaster Kit, neu zusammengesetzt | siehe dort | siehe dort |
| Läufer, Störer, Koloss, Flicker, Schwirrer, Schwarmmutter | Cyberpunk Game Kit (Enemy 2Legs, Enemy Large Gun, Turret Teleporter) | Quaternius | https://quaternius.com/packs/cyberpunkgamekit.html |
| Phantom, Zenturio, BRECHER | Animated Mech Pack (George, Stan, Mike) | Quaternius | https://quaternius.com/packs/animatedmech.html |
| Panzerling | Animated Tanks Pack (Tank 3) | Quaternius | https://quaternius.com/packs/animatedtanks.html |
| Gleiter, LEVIATHAN | Ultimate Spaceships Pack (Bob, Insurgent) | Quaternius | https://quaternius.com/packs/ultimatespaceships.html |
| Blaster | Blaster Kit 2.1 | Kenney | https://kenney.nl/assets/blaster-kit |

Bezogen über die GitHub-Spiegel `series-ai/jam-ready-assets` und `trebeljahr/quaternius-showcase` (dort liegen die Lizenztexte bei).
Der Kopf des Combat Mech wird bewusst nicht benutzt, weil er an eine bekannte Marke erinnert.
Raumschiffe und Läufer, die an bekannte Filmreihen erinnern, wurden ausgelassen. Karten, Effekte und Ton entstehen weiterhin komplett im Code.
