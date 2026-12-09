# Mythara – Balance-Bericht (automatisch erzeugt)

Erzeugt mit `node mythara/tools/sim.mjs --bericht` · 120 Läufe je Kampf und Stufe · fester Zufall.
Gerechnet wird mit der echten Schadensformel und Gegner-Entscheidung des Spiels (`js/battle/rules.js`). Nicht abgebildet: Items, freiwilliges Auswechseln, AP, Bindung, Doppelkampf-Regeln. Die Zahlen sind deshalb Richtwerte – ein Mensch mit Tränken gewinnt öfter.

## 1. Feste Gegner gegen drei Musterteams

Siegquote des Musterteams, wenn es 3 Level unter, gleichauf oder 3 Level über dem stärksten Gegner-Level liegt. „Runden“ und „Rest-KP“ gelten für gleiches Level.

```
Gegner                        Datei               Team  max   −3     ±0     +3   Runden Rest-KP  Auffällig
Hüterlehrling Pia             world/maps.js         2     6    0 %   78 %  100 %     5.0   29 %   
Helix-Vermesser Dorn          world/maps.js         2     7    0 %   38 %   93 %     5.3   21 %   SCHWER
Hüter Corvin                  world/maps.js         2     8    0 %   58 %   95 %     7.5    9 %   
Begegnung                     story/kap1b.js        1     9   83 %  100 %  100 %     3.4   72 %   
Helix-Wache                   world/maps.js         2     9    5 %   65 %   91 %     6.4   25 %   
Direktorin Vey                story/kap1b.js        3    10    2 %   68 %   95 %     7.7   31 %   
Soot                          story/kap1b.js        2    10   18 %   78 %   99 %     5.6   42 %   
Helix-Wache                   world/maps.js         2    10   29 %   97 %  100 %     7.2   53 %   
Angler Hauke                  world/maps.js         2    10   54 %   98 %  100 %     6.8   60 %   
Schülerin Fenja               story/arena.js        2    11   33 %   85 %  100 %     5.7   32 %   
Wanderin Imke                 world/maps.js         2    11   37 %   91 %   99 %     6.2   35 %   
Schüler Lasse                 story/arena.js        2    12   40 %   74 %  100 %     6.7   31 %   
Helix-Posten                  story/kap2.js         2    12   43 %   94 %  100 %     7.0   39 %   
Helix-Kurier Brandt           world/maps.js         2    12   39 %   73 %   98 %     6.2   42 %   
Helix-Posten                  story/kap2.js         3    13   25 %   85 %  100 %     9.1   31 %   
Kopfgeldjäger Rask            world/maps.js         2    13   43 %   95 %  100 %     7.7   38 %   
Hafenmeisterin Brigga         story/kap2.js         3    14   27 %   96 %  100 %     9.3   30 %   
Kapitänin Nessa               story/kap2.js         3    14    6 %   74 %  100 %     8.7   22 %   
Helix-Patrouille              world/maps.js         2    14   23 %   65 %  100 %     5.9   30 %   
Hallenmeisterin Ylva          story/arena.js        3    15    7 %   60 %   97 %     8.4   25 %    [sturm]
Helix-Patrouille              world/maps.js         3    15   15 %   57 %  100 %     8.4   29 %   
Plattform-Wache               world/maps.js         2    15   55 %   96 %  100 %     7.0   42 %   
Plattform-Wache               world/maps.js         2    15    8 %   80 %  100 %     6.8   28 %   
Schicht-Leiterin              world/maps.js         3    16   37 %   78 %  100 %     9.2   38 %   
Erzsucher Bolko               world/maps.js         2    17   58 %   94 %  100 %     5.7   54 %   
Kräuterfrau Senta             world/maps.js         3    18    2 %   75 %   99 %     9.8   33 %   
Helix-Jäger                   story/kap3.js         3    19    8 %   61 %   98 %     9.2   22 %   
Helix-Geologin Rieke          world/maps.js         2    19   49 %   96 %  100 %     6.3   45 %   
Bergmann Krull                story/kap3.js         3    20   18 %   80 %   98 %     8.8   41 %   
Matrose Ingmar                story/arena.js        2    22   96 %  100 %  100 %     5.2   82 %   leicht
Zentral-Wache                 world/maps.js         2    22   48 %   89 %  100 %     5.8   48 %   
Taucherin Svea                story/arena.js        2    23   79 %   99 %  100 %     5.6   56 %   
Zentral-Wache                 world/maps.js         2    23   39 %   77 %   94 %     6.3   39 %   
Hallenmeister Korv            story/arena.js        4    24   68 %   98 %  100 %     8.9   50 %    [regen]
Sicherheitschef Dorn          world/maps.js         3    24   27 %   62 %   91 %     9.5   25 %   
Generaldirektorin Varn        story/kap3b.js        5    26   18 %   56 %   91 %    12.9   10 %   
Torfstecher Hauke             world/moor.js         3    29   94 %   99 %  100 %     9.1   59 %   
Irrlichtjägerin Frida         world/moor.js         4    29   19 %   63 %   97 %    11.9   16 %   
Kumpel Rasmus                 story/arena.js        2    30  100 %  100 %  100 %     6.2   63 %   leicht
Schürerin Dagny               story/arena.js        2    30   89 %   97 %  100 %     7.1   39 %   
Hallenmeisterin Ebba          story/arena.js        5    32   10 %   37 %   95 %    12.0    7 %   SCHWER [hitze]
Moorgängerin Tjorven          story/arena.js        2    34  100 %   99 %  100 %     7.4   59 %   leicht
Nebelrufer Malte              story/arena.js        2    34   63 %   90 %  100 %     6.7   51 %   
Kristallsammler Ottfried      world/moor.js         4    34   69 %   98 %  100 %    12.0   62 %   
Tovin                         world/moor.js         2    34   94 %  100 %  100 %     6.9   62 %   
Die Kristallräuber            world/moor.js         4    35   27 %   68 %   98 %    10.0   29 %   
Hallenmeisterin Runhild       story/arena.js        5    38   15 %   78 %   90 %    13.7   36 %    [nebel]
Bergmann Krull                story/nachspiel.js    4    46   74 %   91 %   98 %    12.0   49 %   
Schmiedin Hedda               story/nachspiel.js    4    47   95 %   98 %  100 %    11.4   42 %   
Händler Voss                  story/nachspiel.js    5    48   63 %   91 %   98 %    14.4   36 %   
Hüterin Maelis                story/nachspiel.js    6    53   30 %   61 %   89 %    16.5   17 %   
Okan und Hedda                story/nachspiel.js    6    53   34 %   54 %   83 %    15.9   19 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Klingenfürstin 88 %, Blitzleviathan 87 %, Himmelsgrat 87 %, Irrlichtfalter 85 %, Sturmmanta 84 %, Nebelfürst 83 %, Urfarn 83 %, Sonnenwächter 82 %, Mangrovendrache 82 %, Sternenfalter 79 %

Schwächste: Pelzling 0 %, Summling 6 %, Flimmerechse 9 %, Flatterik 9 %, Silberling 10 %, Nebelluchs 10 %, Glutling 12 %, Schwalbling 12 %, Glimmerling 13 %, Rußling 14 %

Nach Typ: Fels 58 % (45), Funke 56 % (23), Flora 55 % (27), Schatten 55 % (31), Licht 53 % (25), Flut 53 % (47), Sturm 51 % (35), Glut 47 % (24), Normal 41 % (16)

Nach Kampfrolle: Verteidiger 58 % (23), Unterstützer 55 % (6), Angreifer 53 % (59), Allrounder 52 % (31), Taktiker 44 % (6), Sturmläufer 39 % (32)

### Level 50

Stärkste: Sturmmanta 93 %, Gezeitenross 88 %, Urfarn 86 %, Weltensegler 86 %, Scherenkönig 85 %, Sternenfalter 81 %, Lunarflosse 80 %, Urwaldhirsch 80 %, Blitzleviathan 79 %, Tiefenlurch 76 %

Schwächste: Pelzling 0 %, Glimmko 7 %, Wispel 8 %, Summling 11 %, Glimmerling 11 %, Schwalbling 12 %, Hoppling 12 %, Glutling 12 %, Staubwusel 13 %, Silberling 14 %

Nach Typ: Fels 59 % (45), Funke 57 % (23), Licht 55 % (25), Flut 55 % (47), Flora 52 % (27), Schatten 52 % (31), Sturm 51 % (35), Glut 46 % (24), Normal 44 % (16)

Nach Kampfrolle: Verteidiger 59 % (23), Unterstützer 59 % (6), Angreifer 52 % (59), Allrounder 50 % (31), Taktiker 42 % (6), Sturmläufer 41 % (32)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

steinhaut 54 % (1567 Kämpfe), sporenhaut 53 % (1271 Kämpfe), statik 53 % (1088 Kämpfe), lichthuelle 52 % (946 Kämpfe), quellkraft 52 % (1650 Kämpfe), notkraft 51 % (4408 Kämpfe), rueckenwind 47 % (777 Kämpfe), nachtjaeger 45 % (1034 Kämpfe), glutpelz 43 % (1245 Kämpfe), zaeh 41 % (1006 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140       46    85 %       93 %                       90 %
Himmelssturz      Sturm       140      228    95 %       73 %                       56 %
Donnerschlag      Funke        80     1426    86 %       68 %                       57 %
Bergsturz         Fels        150      148    94 %       68 %                       58 %
Nachtschlund      Schatten    140      127    96 %       67 %                       51 %
Sonnenernte       Flora       140      197    95 %       66 %                       39 %
Dornenwald        Flora        85      477    87 %       65 %                       61 %
Morgenglanz       Licht       150       85    88 %       62 %                       45 %
Orkanstoß         Sturm        90     1055    81 %       61 %                       52 %
Felslawine        Fels         85     2460    82 %       60 %                       54 %
Blitznetz         Funke        65     5584    93 %       59 %                       41 %
Tiefenwoge        Flut        140      141    94 %       57 %                       33 %
Gezeitenbruch     Flut         90     1453    85 %       56 %                       50 %
Feuersturm        Glut         90      802    84 %       55 %                       47 %
Erdstoß           Fels         70     8349    88 %       54 %                       49 %
Saatregen         Flora        55     2164    93 %       53 %                       53 %
Flammenrad        Glut         60     3198    93 %       52 %                       42 %
Finsterklaue      Schatten     75     2157    91 %       52 %                       38 %
Wirbelwind        Sturm        75     4898    88 %       52 %                       40 %
Wurzelgriff       Flora        70     3595    94 %       51 %                       34 %
Sonnenlanze       Licht        80     1837    88 %       51 %                       42 %
Moorschlag        Flora        75      706    91 %       50 %                       43 %
Steinwurf         Fels         50     5966    92 %       50 %                       49 %
Sturzflug         Sturm        60     3367    93 %       50 %                       43 %
Zucken            Funke        45     2858    98 %       49 %                       52 %
Sturzflut         Flut         75     5268    89 %       49 %                       36 %
Prismastrahl      Licht        85      188    94 %       48 %                       30 %
Lohe              Glut         75     4143    90 %       45 %                       28 %
Nebelhauch        Schatten     50     1679    98 %       45 %                       29 %
Wellenschlag      Flut         60     3227    93 %       44 %                       35 %
Schattenbiss      Schatten     55     2834    97 %       44 %                       32 %
Glutfunke         Glut         45     1541    98 %       43 %                       36 %
Spritzer          Flut         45     3427    99 %       43 %                       40 %
Böe               Sturm        45     5881    98 %       43 %                       41 %
Urgewalt          Normal       95      986    89 %       43 %                       39 %
Wuchtschlag       Normal       75      743    93 %       41 %                       21 %
Lichtstrahl       Licht        55     1860    99 %       40 %                       24 %
Magmasturz        Glut        140      249    97 %       39 %                       22 %
Blattklinge       Flora        45     4505    99 %       39 %                       40 %
Rempler           Normal       40     4993    98 %       22 %                       29 %
Kratzer           Normal       40     1766    98 %       21 %                       19 %
Blitzstart        Normal       40     2252    98 %       15 %                       52 %
```

Statusattacken (Einsätze): Einigeln 2468, Knurren 1584, Schlaflied 1546, Heilglanz 1162, Deckung 1156, Nachtschleier 700, Starrblick 581, Giftsporen 547

Kaum oder nie gewählt (unter 40 Einsätze): Urkraftstoß

## 5. Zusammenfassung

- 52 feste Gegner gerechnet, davon auffällig schwer: Helix-Vermesser Dorn (max 7, 38 %), Hallenmeisterin Ebba (max 32, 37 %).
- Auffällig leicht: Matrose Ingmar (max 22), Kumpel Rasmus (max 30), Moorgängerin Tjorven (max 34).
- Längste Kämpfe: Hüterin Maelis 17 Runden, Okan und Hedda 16 Runden, Händler Voss 14 Runden, Hallenmeisterin Runhild 14 Runden, Generaldirektorin Varn 13 Runden.
