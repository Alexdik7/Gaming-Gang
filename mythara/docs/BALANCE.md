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
Eiswanderer Runolf            world/ysmar4.js       3    53   96 %   98 %   99 %     7.0   56 %   leicht
Fährtenleserin Asa            world/ysmar4.js       3    54   95 %   99 %   98 %     8.8   46 %   
Wachender Ulf                 world/ysmar4.js       3    55   93 %   99 %  100 %     6.3   67 %   
Hallenmeister Torvald         world/ysmar4.js       5    57   88 %   93 %   94 %    11.4   38 %    [sturm]
Hallenmeisterin Liv           world/ysmar4.js       5    60   76 %   90 %   96 %    14.3   37 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Blitzleviathan 95 %, Sturmmanta 93 %, Riffwurzel 88 %, Sonnenwächter 87 %, Gewitterwicht 85 %, Donneraal 85 %, Riffkoloss 85 %, Gezeitenross 82 %, Urfarn 82 %, Firnkoloss 81 %

Schwächste: Pelzling 0 %, Flatterik 7 %, Schollenkneifer 10 %, Flockel 11 %, Wispel 11 %, Schlickling 12 %, Laternchen 12 %, Schwalbling 13 %, Nordschein 13 %, Dochtling 13 %

Nach Typ: Fels 61 % (56), Funke 57 % (27), Flut 54 % (55), Flora 53 % (27), Schatten 53 % (39), Licht 53 % (32), Glut 51 % (26), Sturm 49 % (46), Normal 42 % (18), Frost 42 % (32)

Nach Kampfrolle: Verteidiger 60 % (31), Unterstützer 58 % (9), Angreifer 53 % (72), Allrounder 48 % (39), Taktiker 44 % (6), Sturmläufer 40 % (44)

### Level 50

Stärkste: Blitzleviathan 88 %, Weltensegler 88 %, Sternenfalter 88 %, Donnerhorn 87 %, Urwaldhirsch 86 %, Diamanthorn 86 %, Donneraal 84 %, Prismar 83 %, Scherenkönig 83 %, Lunarflosse 82 %

Schwächste: Pelzling 2 %, Flockel 5 %, Flockenfink 6 %, Flimmerechse 7 %, Summling 9 %, Tropfling 11 %, Flatterik 11 %, Zischel 11 %, Glimmermotte 11 %, Frostflosse 12 %

Nach Typ: Fels 62 % (56), Schatten 54 % (39), Licht 54 % (32), Flut 54 % (55), Flora 54 % (27), Funke 52 % (27), Glut 50 % (26), Sturm 47 % (46), Frost 44 % (32), Normal 43 % (18)

Nach Kampfrolle: Unterstützer 61 % (9), Verteidiger 57 % (31), Angreifer 53 % (72), Allrounder 50 % (39), Taktiker 42 % (6), Sturmläufer 39 % (44)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

statik 55 % (1062 Kämpfe), steinhaut 53 % (2828 Kämpfe), sporenhaut 53 % (1248 Kämpfe), notkraft 51 % (5819 Kämpfe), lichthuelle 50 % (1355 Kämpfe), quellkraft 50 % (2111 Kämpfe), nachtjaeger 47 % (1441 Kämpfe), glutpelz 47 % (1280 Kämpfe), rueckenwind 44 % (921 Kämpfe), zaeh 40 % (1137 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140      185    95 %       97 %                       97 %
Donnerschlag      Funke        80     2684    88 %       73 %                       64 %
Sonnenernte       Flora       140      240    95 %       71 %                       50 %
Nachtschlund      Schatten    140      186    96 %       71 %                       50 %
Polarglanz        Frost        95      648    86 %       70 %                       64 %
Magmasturz        Glut        140      208    93 %       68 %                       44 %
Bergsturz         Fels        150      139    89 %       67 %                       47 %
Ewigfrost         Frost       150       45    82 %       64 %                       49 %
Himmelssturz      Sturm       140      368    93 %       64 %                       46 %
Felslawine        Fels         85     4437    83 %       62 %                       63 %
Urkraftstoß       Normal      140       62    92 %       61 %                       40 %
Prismastrahl      Licht        85       73    99 %       61 %                       50 %
Dornenwald        Flora        85      539    89 %       60 %                       60 %
Morgenglanz       Licht       150      155    85 %       60 %                       47 %
Orkanstoß         Sturm        90     1490    86 %       60 %                       51 %
Moorschlag        Flora        75      319    90 %       59 %                       48 %
Blitznetz         Funke        65     6015    94 %       58 %                       40 %
Tiefenwoge        Flut        140      693    95 %       57 %                       38 %
Erdstoß           Fels         70    10966    88 %       57 %                       52 %
Gletscherbruch    Frost       100     1717    84 %       57 %                       45 %
Feuersturm        Glut         90      809    86 %       56 %                       45 %
Wurzelgriff       Flora        70     4045    93 %       56 %                       40 %
Flammenrad        Glut         60     3654    93 %       55 %                       44 %
Gezeitenbruch     Flut         90     2116    83 %       54 %                       47 %
Schneetreiben     Frost        80     1139    93 %       54 %                       36 %
Eislanze          Frost        75     2331    92 %       54 %                       39 %
Saatregen         Flora        55     2358    93 %       54 %                       51 %
Finsterklaue      Schatten     75     3717    91 %       52 %                       38 %
Sturzflut         Flut         75     6933    89 %       52 %                       40 %
Zucken            Funke        45     3039    98 %       51 %                       55 %
Sonnenlanze       Licht        80     2672    88 %       50 %                       42 %
Lohe              Glut         75     4857    88 %       50 %                       34 %
Steinwurf         Fels         50     8069    93 %       50 %                       46 %
Wirbelwind        Sturm        75     5760    88 %       49 %                       38 %
Glutfunke         Glut         45     1681    99 %       47 %                       42 %
Sturzflug         Sturm        60     3764    93 %       47 %                       40 %
Wellenschlag      Flut         60     3828    92 %       45 %                       39 %
Nebelhauch        Schatten     50     2153    95 %       45 %                       29 %
Schattenbiss      Schatten     55     3607    98 %       43 %                       31 %
Spritzer          Flut         45     3581    98 %       43 %                       39 %
Böe               Sturm        45     5697    98 %       42 %                       39 %
Eissplitter       Frost        45      717    99 %       41 %                       32 %
Lichtstrahl       Licht        55     2539    98 %       41 %                       26 %
Wuchtschlag       Normal       75      654    95 %       39 %                       19 %
Urgewalt          Normal       95     1680    89 %       39 %                       40 %
Frosthauch        Frost        40      350    99 %       39 %                       23 %
Blattklinge       Flora        45     6145    99 %       37 %                       33 %
Rempler           Normal       40     5836    98 %       23 %                       27 %
Kratzer           Normal       40     1966    99 %       21 %                       20 %
Blitzstart        Normal       40     3321    97 %       15 %                       53 %
```

Statusattacken (Einsätze): Einigeln 3132, Heilglanz 2558, Schlaflied 1957, Knurren 1657, Deckung 1496, Starrblick 1020, Nachtschleier 928, Raureif 845, Giftsporen 599

Kaum oder nie gewählt (unter 40 Einsätze): –

## 5. Zusammenfassung

- 65 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Räumerin Gerd (max 40), Schmiedin Hedda (max 41), Hauer Sten (max 46), Eiswanderer Runolf (max 53).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Hallenmeister Bjarki 15 Runden, Okan und Hedda 15 Runden.
