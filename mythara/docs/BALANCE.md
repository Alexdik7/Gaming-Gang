# Mythara – Balance-Bericht (automatisch erzeugt)

Erzeugt mit `node mythara/tools/sim.mjs --bericht` · 120 Läufe je Kampf und Stufe · fester Zufall.
Gerechnet wird mit der echten Schadensformel und Gegner-Entscheidung des Spiels (`js/battle/rules.js`). Nicht abgebildet: Items, freiwilliges Auswechseln, AP, Bindung, Doppelkampf-Regeln. Die Zahlen sind deshalb Richtwerte – ein Mensch mit Tränken gewinnt öfter.

## 1. Feste Gegner gegen drei Musterteams

Siegquote des Musterteams, wenn es 3 Level unter, gleichauf oder 3 Level über dem stärksten Gegner-Level liegt. „Runden“ und „Rest-KP“ gelten für gleiches Level.

```
Gegner                        Datei               Team  max   −3     ±0     +3   Runden Rest-KP  Auffällig
Hüterlehrling Pia             world/maps.js         2     6    0 %   82 %  100 %     4.9   31 %   
Helix-Vermesser Dorn          world/maps.js         2     7    0 %   40 %   90 %     5.4   21 %   
Hallenmeisterin Malve         story/arena.js        3     8    7 %   47 %   99 %     9.4   19 %   
Hüter Corvin                  world/maps.js         2     8    0 %   60 %   96 %     7.4   10 %   
Begegnung                     story/kap1b.js        1     9   80 %  100 %  100 %     3.5   71 %   
Helix-Wache                   world/maps.js         2     9    7 %   64 %   93 %     6.6   26 %   
Direktorin Vey                story/kap1b.js        3    10    3 %   69 %   97 %     8.0   31 %   
Soot                          story/kap1b.js        2    10   17 %   82 %  100 %     5.8   41 %   
Helix-Wache                   world/maps.js         2    10   29 %  100 %  100 %     6.7   55 %   
Angler Hauke                  world/maps.js         2    10   64 %  100 %  100 %     6.8   62 %   
Wanderin Imke                 world/maps.js         2    11   43 %   88 %   99 %     6.5   35 %   
Hallenmeisterin Ylva          story/arena.js        3    12   20 %   80 %  100 %     7.4   41 %    [sturm]
Helix-Posten                  story/kap2.js         2    12   41 %   94 %  100 %     6.9   39 %   
Helix-Kurier Brandt           world/maps.js         2    12   37 %   73 %  100 %     6.5   41 %   
Helix-Posten                  story/kap2.js         3    13   23 %   83 %   99 %     9.1   31 %   
Kopfgeldjäger Rask            world/maps.js         2    13   44 %   93 %  100 %     7.6   36 %   
Hallenmeister Tjark           story/arena.js        3    14   35 %   78 %  100 %     9.6   31 %   
Hafenmeisterin Brigga         story/kap2.js         3    14   28 %   97 %  100 %     9.3   32 %   
Kapitänin Nessa               story/kap2.js         3    14    6 %   85 %  100 %     8.6   25 %   
Helix-Patrouille              world/maps.js         2    14   20 %   69 %  100 %     6.0   31 %   
Helix-Patrouille              world/maps.js         3    15   13 %   63 %  100 %     8.1   36 %   
Plattform-Wache               world/maps.js         2    15   52 %   94 %  100 %     6.7   40 %   
Plattform-Wache               world/maps.js         2    15    8 %   74 %  100 %     7.1   25 %   
Schicht-Leiterin              world/maps.js         3    16   38 %   75 %   99 %     9.0   37 %   
Hallenmeister Korv            story/arena.js        4    17   15 %   73 %   99 %     9.8   40 %    [regen]
Erzsucher Bolko               world/maps.js         2    17   59 %   99 %  100 %     5.5   60 %   
Kräuterfrau Senta             world/maps.js         3    18    7 %   78 %   98 %     9.6   33 %   
Helix-Jäger                   story/kap3.js         3    19    8 %   57 %   98 %     9.4   18 %   
Helix-Geologin Rieke          world/maps.js         2    19   43 %   96 %  100 %     6.5   44 %   
Bergmann Krull                story/kap3.js         3    20   13 %   82 %   94 %     8.6   43 %   
Hallenmeisterin Gunda         story/arena.js        4    21   47 %   97 %  100 %     8.6   59 %   
Hallenmeisterin Ebba          story/arena.js        5    25   25 %   92 %  100 %    11.2   31 %    [hitze]
Torfstecher Hauke             world/moor.js         3    27  100 %  100 %  100 %     8.3   70 %   leicht
Irrlichtjägerin Frida         world/moor.js         4    27   47 %   96 %   99 %    11.4   36 %   
Hallenmeisterin Runhild       story/arena.js        5    30   18 %   52 %   83 %    16.0   15 %    [nebel]
Zentral-Wache                 world/maps.js         2    31   92 %   98 %  100 %     6.0   58 %   
Kristallsammler Ottfried      world/moor.js         4    31   77 %   98 %  100 %    13.7   56 %   
Tovin                         world/moor.js         2    31   98 %  100 %  100 %     6.6   63 %   leicht
Hallenmeisterin Lioba         story/arena.js        4    32   35 %   73 %   99 %    16.6   18 %   
Zentral-Wache                 world/maps.js         2    32   38 %   69 %  100 %     8.5   19 %   
Die Kristallräuber            world/moor.js         4    32   26 %   48 %   90 %    11.0   15 %   
Sicherheitschef Dorn          world/maps.js         3    33   39 %   91 %   98 %     9.1   49 %   
Generaldirektorin Varn        story/kap3b.js        4    34   22 %   71 %  100 %    12.9   22 %   
Schlittenführer Halvar        world/ysmar.js        3    36   75 %   95 %  100 %     8.4   60 %   
Jägerin Thora                 world/ysmar.js        4    38   60 %   97 %   99 %     9.1   55 %   
Bergmann Krull                story/nachspiel.js    4    40   84 %   95 %  100 %    11.4   59 %   
Räumerin Gerd                 world/ysmar2.js       3    40  100 %  100 %  100 %     6.7   83 %   leicht
Schmiedin Hedda               story/nachspiel.js    4    41   96 %   99 %  100 %    10.0   55 %   leicht
Hallenmeister Eirik           world/ysmar2.js       4    41   86 %   98 %  100 %    10.9   58 %   
Bergführer Torleif            world/ysmar2.js       3    41   93 %  100 %  100 %     7.8   60 %   
Händler Voss                  story/nachspiel.js    5    42   62 %   98 %  100 %    12.8   41 %   
Hornrufer Skalde              world/ysmar2.js       3    42   78 %   94 %  100 %     7.6   55 %   
Hallenmeisterin Solveig       world/ysmar2.js       4    45   77 %   94 %   98 %    11.3   49 %    [nebel]
Hüterin Maelis                story/nachspiel.js    6    47   26 %   75 %   93 %    15.8   24 %   
Okan und Hedda                story/nachspiel.js    6    47   35 %   52 %   83 %    15.3   18 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Blitzleviathan 92 %, Sturmmanta 90 %, Moorahn 88 %, Sonnenwächter 85 %, Klingenfürstin 85 %, Gezeitenross 84 %, Gewitterrochen 82 %, Gewitterwicht 82 %, Sternenfalter 82 %, Scherenkönig 81 %

Schwächste: Pelzling 2 %, Summling 7 %, Schollenkneifer 8 %, Flockel 8 %, Glimmko 9 %, Hoppling 10 %, Silberling 10 %, Schneeschleicher 13 %, Glimmerling 13 %, Glutling 14 %

Nach Typ: Fels 59 % (52), Funke 58 % (23), Schatten 56 % (35), Flut 55 % (51), Flora 55 % (27), Licht 53 % (30), Sturm 49 % (40), Glut 47 % (26), Normal 41 % (16), Frost 41 % (22)

Nach Kampfrolle: Unterstützer 58 % (7), Verteidiger 57 % (31), Angreifer 55 % (68), Allrounder 49 % (34), Taktiker 41 % (6), Sturmläufer 37 % (37)

### Level 50

Stärkste: Torfkoloss 89 %, Mangrovendrache 85 %, Gezeitenross 85 %, Molenkoloss 84 %, Blitzleviathan 84 %, Urwaldhirsch 83 %, Sturmmanta 83 %, Himmelsgrat 82 %, Firnkoloss 81 %, Donneraal 81 %

Schwächste: Pelzling 0 %, Flockel 7 %, Glimmermotte 8 %, Tropfling 10 %, Flatterik 13 %, Schwalbling 13 %, Glimmerling 13 %, Summling 13 %, Rußling 13 %, Zwickling 13 %

Nach Typ: Fels 60 % (52), Funke 56 % (23), Flut 56 % (51), Licht 54 % (30), Schatten 52 % (35), Flora 51 % (27), Sturm 51 % (40), Glut 48 % (26), Normal 43 % (16), Frost 43 % (22)

Nach Kampfrolle: Unterstützer 62 % (7), Verteidiger 58 % (31), Angreifer 53 % (68), Allrounder 48 % (34), Sturmläufer 40 % (37), Taktiker 38 % (6)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

statik 53 % (1044 Kämpfe), quellkraft 53 % (1995 Kämpfe), steinhaut 52 % (2499 Kämpfe), sporenhaut 51 % (1169 Kämpfe), lichthuelle 51 % (1208 Kämpfe), notkraft 51 % (5190 Kämpfe), rueckenwind 48 % (778 Kämpfe), nachtjaeger 47 % (1315 Kämpfe), glutpelz 45 % (1252 Kämpfe), zaeh 42 % (1052 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140       44    89 %       96 %                       92 %
Himmelssturz      Sturm       140      165    92 %       76 %                       66 %
Nachtschlund      Schatten    140       90    98 %       76 %                       51 %
Donnerschlag      Funke        80     1479    87 %       71 %                       58 %
Sonnenernte       Flora       140      156    96 %       70 %                       46 %
Morgenglanz       Licht       150       52    87 %       68 %                       44 %
Bergsturz         Fels        150       55    93 %       67 %                       51 %
Orkanstoß         Sturm        90      953    86 %       64 %                       55 %
Tiefenwoge        Flut        140      273    96 %       64 %                       37 %
Dornenwald        Flora        85      419    89 %       63 %                       56 %
Prismastrahl      Licht        85       77    90 %       61 %                       52 %
Felslawine        Fels         85     2267    83 %       61 %                       60 %
Magmasturz        Glut        140      189    90 %       61 %                       37 %
Polarglanz        Frost        95      180    91 %       60 %                       47 %
Gletscherbruch    Frost       100      299    82 %       60 %                       49 %
Blitznetz         Funke        65     5855    94 %       58 %                       40 %
Wurzelgriff       Flora        70     3443    92 %       57 %                       40 %
Moorschlag        Flora        75      299    90 %       57 %                       47 %
Erdstoß           Fels         70     9617    88 %       56 %                       51 %
Feuersturm        Glut         90      559    87 %       55 %                       44 %
Gezeitenbruch     Flut         90     1603    84 %       55 %                       46 %
Flammenrad        Glut         60     3470    93 %       55 %                       44 %
Saatregen         Flora        55     2307    93 %       54 %                       50 %
Schneetreiben     Frost        80     1173    93 %       54 %                       35 %
Finsterklaue      Schatten     75     2606    90 %       54 %                       38 %
Sonnenlanze       Licht        80     1982    89 %       52 %                       44 %
Eislanze          Frost        75     1239    91 %       52 %                       38 %
Sturzflut         Flut         75     6404    90 %       52 %                       39 %
Zucken            Funke        45     2964    97 %       51 %                       56 %
Steinwurf         Fels         50     7351    92 %       50 %                       46 %
Wirbelwind        Sturm        75     5000    88 %       48 %                       37 %
Lohe              Glut         75     4111    88 %       48 %                       31 %
Glutfunke         Glut         45     1667    98 %       47 %                       41 %
Sturzflug         Sturm        60     3701    93 %       47 %                       38 %
Urgewalt          Normal       95     1118    87 %       46 %                       41 %
Nebelhauch        Schatten     50     1983    94 %       45 %                       29 %
Wellenschlag      Flut         60     3674    92 %       45 %                       38 %
Schattenbiss      Schatten     55     3210    98 %       44 %                       33 %
Spritzer          Flut         45     3607    99 %       43 %                       40 %
Böe               Sturm        45     5558    98 %       41 %                       39 %
Lichtstrahl       Licht        55     2300    99 %       39 %                       25 %
Eissplitter       Frost        45      481    97 %       38 %                       31 %
Wuchtschlag       Normal       75      580    94 %       37 %                       19 %
Blattklinge       Flora        45     5855    99 %       37 %                       34 %
Frosthauch        Frost        40      284   100 %       35 %                       17 %
Rempler           Normal       40     5806    98 %       23 %                       27 %
Kratzer           Normal       40     1972    99 %       22 %                       19 %
Blitzstart        Normal       40     2888    97 %       15 %                       52 %
```

Statusattacken (Einsätze): Einigeln 2636, Heilglanz 2426, Knurren 1603, Schlaflied 1454, Deckung 1126, Nachtschleier 892, Starrblick 767, Giftsporen 598, Raureif 487

Kaum oder nie gewählt (unter 40 Einsätze): Urkraftstoß, Ewigfrost

## 5. Zusammenfassung

- 55 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Räumerin Gerd (max 40), Schmiedin Hedda (max 41).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Okan und Hedda 15 Runden, Kristallsammler Ottfried 14 Runden.
