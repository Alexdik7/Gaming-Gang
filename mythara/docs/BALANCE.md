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
Hauer Sten                    world/ysmar3.js       2    46  100 %  100 %  100 %     6.0   69 %   leicht
Hüterin Maelis                story/nachspiel.js    6    47   26 %   75 %   93 %    15.8   24 %   
Okan und Hedda                story/nachspiel.js    6    47   35 %   52 %   83 %    15.3   18 %   
Wachende Yrsa                 world/ysmar3.js       3    47   86 %   89 %   98 %     8.7   47 %   
Hallenmeister Bjarki          world/ysmar3.js       5    48   73 %   83 %   92 %    15.4   42 %   
Feuermeister Hakon            world/ysmar3.js       4    49   92 %   99 %  100 %    10.0   48 %   
Hallenmeisterin Ran           world/ysmar3.js       5    53   78 %   96 %  100 %    11.3   45 %    [regen]
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Blitzleviathan 96 %, Weltensegler 90 %, Molenkoloss 87 %, Riffwurzel 87 %, Sturmmanta 87 %, Diamanthorn 85 %, Gewitterrochen 84 %, Gezeitenross 81 %, Donnerhorn 81 %, Urfarn 81 %

Schwächste: Pelzling 0 %, Nordschein 9 %, Schneehupf 10 %, Flockel 13 %, Laternchen 13 %, Schollenkneifer 14 %, Frostflosse 14 %, Summling 15 %, Firnwicht 15 %, Schneeschleicher 15 %

Nach Typ: Fels 60 % (54), Funke 58 % (25), Flora 55 % (27), Licht 54 % (30), Flut 54 % (55), Schatten 53 % (39), Glut 50 % (26), Sturm 50 % (42), Normal 41 % (18), Frost 40 % (26)

Nach Kampfrolle: Unterstützer 64 % (7), Verteidiger 56 % (31), Angreifer 53 % (70), Allrounder 50 % (37), Sturmläufer 41 % (42), Taktiker 40 % (6)

### Level 50

Stärkste: Sturmmanta 94 %, Urwaldhirsch 89 %, Diamanthorn 89 %, Donnerhorn 86 %, Riffwurzel 86 %, Gezeitenross 84 %, Torfkoloss 84 %, Mangrovendrache 83 %, Urfarn 82 %, Sternkauz 81 %

Schwächste: Pelzling 0 %, Flockenfink 5 %, Summling 7 %, Flockel 7 %, Zwickling 9 %, Reifwelpe 12 %, Grubenflatter 12 %, Schwalbling 12 %, Flatterik 12 %, Dämmerkauz 12 %

Nach Typ: Fels 61 % (54), Funke 57 % (25), Licht 56 % (30), Flora 55 % (27), Flut 53 % (55), Schatten 52 % (39), Glut 50 % (26), Sturm 48 % (42), Normal 44 % (18), Frost 41 % (26)

Nach Kampfrolle: Unterstützer 62 % (7), Verteidiger 59 % (31), Angreifer 53 % (70), Allrounder 51 % (37), Sturmläufer 37 % (42), Taktiker 37 % (6)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

sporenhaut 54 % (1197 Kämpfe), statik 54 % (1054 Kämpfe), steinhaut 52 % (2547 Kämpfe), lichthuelle 52 % (1192 Kämpfe), notkraft 51 % (5556 Kämpfe), quellkraft 51 % (2205 Kämpfe), glutpelz 48 % (1324 Kämpfe), rueckenwind 46 % (825 Kämpfe), nachtjaeger 45 % (1383 Kämpfe), zaeh 40 % (1127 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140       60    97 %       90 %                       83 %
Himmelssturz      Sturm       140      217    93 %       76 %                       64 %
Donnerschlag      Funke        80     2171    88 %       73 %                       64 %
Polarglanz        Frost        95      462    88 %       71 %                       66 %
Sonnenernte       Flora       140      222    96 %       71 %                       47 %
Morgenglanz       Licht       150       55    95 %       69 %                       46 %
Nachtschlund      Schatten    140      131    97 %       68 %                       46 %
Bergsturz         Fels        150       89    89 %       66 %                       53 %
Orkanstoß         Sturm        90     1112    83 %       63 %                       53 %
Dornenwald        Flora        85      450    89 %       62 %                       60 %
Prismastrahl      Licht        85       68    93 %       60 %                       52 %
Moorschlag        Flora        75      329    90 %       59 %                       48 %
Felslawine        Fels         85     3380    85 %       59 %                       55 %
Wurzelgriff       Flora        70     3827    93 %       58 %                       41 %
Blitznetz         Funke        65     5936    94 %       58 %                       40 %
Feuersturm        Glut         90      571    87 %       57 %                       44 %
Erdstoß           Fels         70    10468    88 %       56 %                       52 %
Tiefenwoge        Flut        140      692    95 %       56 %                       35 %
Magmasturz        Glut        140      222    93 %       56 %                       34 %
Flammenrad        Glut         60     3587    93 %       55 %                       44 %
Gletscherbruch    Frost       100     1036    83 %       54 %                       44 %
Saatregen         Flora        55     2379    93 %       54 %                       51 %
Gezeitenbruch     Flut         90     2014    85 %       54 %                       45 %
Schneetreiben     Frost        80     1129    93 %       54 %                       36 %
Finsterklaue      Schatten     75     3248    91 %       52 %                       37 %
Eislanze          Frost        75     1672    92 %       52 %                       37 %
Sturzflut         Flut         75     6886    90 %       52 %                       40 %
Zucken            Funke        45     2985    98 %       51 %                       56 %
Steinwurf         Fels         50     7643    93 %       50 %                       46 %
Sonnenlanze       Licht        80     2310    89 %       50 %                       43 %
Wirbelwind        Sturm        75     5308    88 %       49 %                       37 %
Lohe              Glut         75     4502    88 %       48 %                       32 %
Glutfunke         Glut         45     1651    99 %       47 %                       41 %
Sturzflug         Sturm        60     3802    93 %       47 %                       39 %
Nebelhauch        Schatten     50     2177    95 %       45 %                       29 %
Wellenschlag      Flut         60     3977    92 %       45 %                       37 %
Schattenbiss      Schatten     55     3355    98 %       43 %                       33 %
Eissplitter       Frost        45      574    97 %       42 %                       30 %
Spritzer          Flut         45     3611    98 %       42 %                       39 %
Böe               Sturm        45     5559    98 %       42 %                       40 %
Urgewalt          Normal       95     1321    89 %       41 %                       40 %
Lichtstrahl       Licht        55     2507    99 %       39 %                       25 %
Wuchtschlag       Normal       75      677    96 %       38 %                       19 %
Blattklinge       Flora        45     5815    99 %       37 %                       35 %
Frosthauch        Frost        40      280    99 %       36 %                       17 %
Rempler           Normal       40     5785    98 %       23 %                       27 %
Kratzer           Normal       40     1973    99 %       21 %                       19 %
Blitzstart        Normal       40     3134    97 %       15 %                       51 %
```

Statusattacken (Einsätze): Einigeln 3021, Heilglanz 2627, Knurren 1621, Schlaflied 1583, Deckung 1408, Starrblick 1026, Nachtschleier 924, Giftsporen 556, Raureif 536

Kaum oder nie gewählt (unter 40 Einsätze): Urkraftstoß, Ewigfrost

## 5. Zusammenfassung

- 60 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Räumerin Gerd (max 40), Schmiedin Hedda (max 41), Hauer Sten (max 46).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Hallenmeister Bjarki 15 Runden, Okan und Hedda 15 Runden.
