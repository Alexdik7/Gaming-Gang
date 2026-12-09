# Mythara – Balance-Bericht (automatisch erzeugt)

Erzeugt mit `node mythara/tools/sim.mjs --bericht` · 120 Läufe je Kampf und Stufe · fester Zufall.
Gerechnet wird mit der echten Schadensformel und Gegner-Entscheidung des Spiels (`js/battle/rules.js`). Nicht abgebildet: Items, freiwilliges Auswechseln, AP, Bindung, Doppelkampf-Regeln. Die Zahlen sind deshalb Richtwerte – ein Mensch mit Tränken gewinnt öfter.

## 1. Feste Gegner gegen drei Musterteams

Siegquote des Musterteams, wenn es 3 Level unter, gleichauf oder 3 Level über dem stärksten Gegner-Level liegt. „Runden“ und „Rest-KP“ gelten für gleiches Level.

```
Gegner                        Datei               Team  max   −3     ±0     +3   Runden Rest-KP  Auffällig
Hüterlehrling Pia             world/maps.js         2     6    0 %   83 %  100 %     5.2   28 %   
Helix-Vermesser Dorn          world/maps.js         2     7    0 %   45 %   94 %     5.4   24 %   
Hallenmeisterin Malve         story/arena.js        3     8    7 %   47 %   99 %     9.4   19 %   
Hüter Corvin                  world/maps.js         2     8    0 %   57 %   97 %     7.5   10 %   
Begegnung                     story/kap1b.js        1     9   83 %  100 %  100 %     3.5   72 %   
Helix-Wache                   world/maps.js         2     9    6 %   66 %   93 %     6.5   24 %   
Direktorin Vey                story/kap1b.js        3    10    3 %   64 %   97 %     8.0   28 %   
Soot                          story/kap1b.js        2    10   24 %   75 %   98 %     5.5   40 %   
Helix-Wache                   world/maps.js         2    10   27 %   98 %  100 %     6.8   55 %   
Angler Hauke                  world/maps.js         2    10   52 %   99 %  100 %     6.8   60 %   
Wanderin Imke                 world/maps.js         2    11   42 %   90 %   99 %     6.4   36 %   
Hallenmeisterin Ylva          story/arena.js        3    12   20 %   78 %  100 %     7.3   40 %    [sturm]
Helix-Posten                  story/kap2.js         2    12   38 %   96 %  100 %     7.1   39 %   
Helix-Kurier Brandt           world/maps.js         2    12   36 %   70 %   99 %     6.5   38 %   
Helix-Posten                  story/kap2.js         3    13   18 %   83 %  100 %     8.9   30 %   
Kopfgeldjäger Rask            world/maps.js         2    13   40 %   96 %  100 %     7.3   37 %   
Hallenmeister Tjark           story/arena.js        3    14   35 %   78 %  100 %     9.6   31 %   
Hafenmeisterin Brigga         story/kap2.js         3    14   29 %   97 %  100 %     9.2   31 %   
Kapitänin Nessa               story/kap2.js         3    14    5 %   84 %  100 %     8.2   28 %   
Helix-Patrouille              world/maps.js         2    14   22 %   67 %   99 %     5.9   31 %   
Helix-Patrouille              world/maps.js         3    15   15 %   63 %  100 %     8.4   33 %   
Plattform-Wache               world/maps.js         2    15   48 %   99 %  100 %     7.2   42 %   
Plattform-Wache               world/maps.js         2    15    5 %   75 %  100 %     7.0   28 %   
Schicht-Leiterin              world/maps.js         3    16   37 %   77 %  100 %     9.2   38 %   
Hallenmeister Korv            story/arena.js        4    17   11 %   72 %  100 %     9.7   39 %    [regen]
Erzsucher Bolko               world/maps.js         2    17   57 %   98 %   99 %     5.5   61 %   
Kräuterfrau Senta             world/maps.js         3    18    7 %   75 %  100 %     9.7   33 %   
Helix-Jäger                   story/kap3.js         3    19    9 %   57 %   98 %     9.3   20 %   
Helix-Geologin Rieke          world/maps.js         2    19   41 %   98 %  100 %     6.2   45 %   
Bergmann Krull                story/kap3.js         3    20   16 %   77 %   96 %     8.7   41 %   
Hallenmeisterin Gunda         story/arena.js        4    21   47 %   97 %  100 %     8.6   59 %   
Zentral-Wache                 world/maps.js         2    22   47 %   90 %   99 %     5.9   49 %   
Zentral-Wache                 world/maps.js         2    23   36 %   74 %   93 %     6.3   37 %   
Sicherheitschef Dorn          world/maps.js         3    24   18 %   65 %   94 %     9.4   29 %   
Generaldirektorin Varn        story/kap3b.js        5    26   17 %   52 %   92 %    12.9   11 %   
Torfstecher Hauke             world/moor.js         3    29   98 %  100 %  100 %     8.8   60 %   leicht
Irrlichtjägerin Frida         world/moor.js         4    29   15 %   62 %   96 %    11.7   18 %   
Hallenmeisterin Ebba          story/arena.js        5    31   19 %   69 %   96 %    12.0   17 %    [hitze]
Kristallsammler Ottfried      world/moor.js         4    34   68 %   98 %  100 %    11.4   63 %   
Tovin                         world/moor.js         2    34   97 %   99 %  100 %     6.5   64 %   leicht
Die Kristallräuber            world/moor.js         4    35   28 %   63 %   98 %     9.9   31 %   
Hallenmeisterin Runhild       story/arena.js        5    38   12 %   78 %   94 %    14.1   37 %    [nebel]
Bergmann Krull                story/nachspiel.js    4    46   74 %   87 %   98 %    12.2   46 %   
Schmiedin Hedda               story/nachspiel.js    4    47   93 %   98 %  100 %    11.5   42 %   
Händler Voss                  story/nachspiel.js    5    48   64 %   88 %   99 %    14.2   35 %   
Hüterin Maelis                story/nachspiel.js    6    53   24 %   56 %   80 %    16.3   17 %   
Okan und Hedda                story/nachspiel.js    6    53   38 %   63 %   83 %    15.9   22 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Mangrovendrache 92 %, Sturmmanta 89 %, Blitzleviathan 86 %, Gewitterrochen 85 %, Himmelsgrat 84 %, Glanzgeist 83 %, Sonnenwächter 83 %, Hainkoloss 82 %, Moorahn 81 %, Urwaldhirsch 81 %

Schwächste: Pelzling 4 %, Summling 7 %, Glutling 11 %, Wispel 12 %, Staubwusel 13 %, Kristallkäfer 15 %, Glimmerling 15 %, Laternchen 15 %, Wellox 16 %, Glimmko 17 %

Nach Typ: Funke 57 % (23), Schatten 56 % (31), Fels 56 % (45), Flora 55 % (27), Flut 53 % (47), Sturm 52 % (35), Licht 51 % (25), Glut 46 % (24), Normal 40 % (16)

Nach Kampfrolle: Verteidiger 56 % (23), Angreifer 53 % (59), Allrounder 51 % (31), Unterstützer 50 % (6), Sturmläufer 40 % (32), Taktiker 40 % (6)

### Level 50

Stärkste: Sturmmanta 94 %, Mangrovendrache 89 %, Blitzleviathan 89 %, Gezeitenross 88 %, Sternenfalter 87 %, Urwaldhirsch 84 %, Monsununke 84 %, Hainkoloss 81 %, Molenkoloss 80 %, Atollwächter 79 %

Schwächste: Pelzling 0 %, Silberling 6 %, Nebelluchs 8 %, Summling 9 %, Zischel 10 %, Hoppling 11 %, Glimmerling 12 %, Flimmerechse 12 %, Flatterik 13 %, Zündkäfer 14 %

Nach Typ: Fels 60 % (45), Funke 55 % (23), Flut 55 % (47), Licht 53 % (25), Flora 53 % (27), Schatten 53 % (31), Sturm 52 % (35), Glut 48 % (24), Normal 42 % (16)

Nach Kampfrolle: Verteidiger 59 % (23), Unterstützer 56 % (6), Allrounder 52 % (31), Angreifer 52 % (59), Taktiker 40 % (6), Sturmläufer 38 % (32)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

steinhaut 54 % (1546 Kämpfe), statik 52 % (1100 Kämpfe), notkraft 52 % (4407 Kämpfe), quellkraft 52 % (1712 Kämpfe), sporenhaut 51 % (1197 Kämpfe), nachtjaeger 49 % (1025 Kämpfe), lichthuelle 48 % (937 Kämpfe), rueckenwind 48 % (778 Kämpfe), glutpelz 44 % (1283 Kämpfe), zaeh 40 % (1013 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140       55    87 %       88 %                       75 %
Urkraftstoß       Normal      140       45    93 %       84 %                       55 %
Nachtschlund      Schatten    140      148    94 %       70 %                       47 %
Donnerschlag      Funke        80     1472    85 %       68 %                       57 %
Dornenwald        Flora        85      525    88 %       64 %                       62 %
Himmelssturz      Sturm       140      228    95 %       63 %                       51 %
Bergsturz         Fels        150      136    88 %       63 %                       54 %
Sonnenernte       Flora       140      213    92 %       63 %                       36 %
Felslawine        Fels         85     2422    83 %       61 %                       57 %
Orkanstoß         Sturm        90      758    83 %       60 %                       54 %
Blitznetz         Funke        65     5336    94 %       58 %                       40 %
Magmasturz        Glut        140      124    94 %       57 %                       38 %
Saatregen         Flora        55     2175    94 %       56 %                       52 %
Erdstoß           Fels         70     7354    88 %       55 %                       49 %
Morgenglanz       Licht       150       87    93 %       54 %                       32 %
Flammenrad        Glut         60     2944    94 %       54 %                       43 %
Finsterklaue      Schatten     75     2004    91 %       53 %                       39 %
Wurzelgriff       Flora        70     3305    94 %       53 %                       36 %
Gezeitenbruch     Flut         90     1768    84 %       53 %                       43 %
Feuersturm        Glut         90      794    85 %       52 %                       39 %
Wirbelwind        Sturm        75     4216    89 %       50 %                       39 %
Sturzflut         Flut         75     5156    89 %       50 %                       38 %
Zucken            Funke        45     2932    98 %       50 %                       53 %
Moorschlag        Flora        75      483    90 %       50 %                       48 %
Steinwurf         Fels         50     6520    92 %       49 %                       48 %
Prismastrahl      Licht        85      147    98 %       49 %                       33 %
Sonnenlanze       Licht        80     1981    88 %       48 %                       40 %
Sturzflug         Sturm        60     2809    94 %       47 %                       39 %
Glutfunke         Glut         45     1548    98 %       45 %                       37 %
Tiefenwoge        Flut        140      336    88 %       45 %                       16 %
Nebelhauch        Schatten     50     1512    97 %       45 %                       28 %
Wellenschlag      Flut         60     2837    92 %       45 %                       35 %
Schattenbiss      Schatten     55     2629    98 %       44 %                       34 %
Lohe              Glut         75     3450    89 %       44 %                       27 %
Spritzer          Flut         45     3319    99 %       43 %                       38 %
Böe               Sturm        45     5445    99 %       42 %                       40 %
Wuchtschlag       Normal       75      418    95 %       40 %                       12 %
Urgewalt          Normal       95      929    89 %       40 %                       36 %
Lichtstrahl       Licht        55     1353    99 %       39 %                       23 %
Blattklinge       Flora        45     4880    99 %       39 %                       39 %
Rempler           Normal       40     5584    98 %       23 %                       28 %
Kratzer           Normal       40     1871    99 %       22 %                       19 %
Blitzstart        Normal       40     2389    98 %       15 %                       49 %
```

Statusattacken (Einsätze): Einigeln 2247, Knurren 1585, Schlaflied 1395, Heilglanz 1217, Deckung 1058, Nachtschleier 755, Giftsporen 550, Starrblick 459

Kaum oder nie gewählt (unter 40 Einsätze): –

## 5. Zusammenfassung

- 47 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 29), Tovin (max 34).
- Längste Kämpfe: Hüterin Maelis 16 Runden, Okan und Hedda 16 Runden, Händler Voss 14 Runden, Hallenmeisterin Runhild 14 Runden, Generaldirektorin Varn 13 Runden.
