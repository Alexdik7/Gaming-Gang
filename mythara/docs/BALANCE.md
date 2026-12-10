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
Schlittenführer Halvar        world/ysmar.js        3    36   76 %   91 %  100 %     7.4   54 %   
Jägerin Thora                 world/ysmar.js        4    38   51 %   94 %   98 %     8.8   51 %   
Bergmann Krull                story/nachspiel.js    4    40   84 %   95 %  100 %    11.4   59 %   
Räumerin Gerd                 world/ysmar2.js       3    40  100 %  100 %  100 %     6.6   78 %   leicht
Schmiedin Hedda               story/nachspiel.js    4    41   96 %   99 %  100 %    10.0   55 %   leicht
Hallenmeister Eirik           world/ysmar2.js       4    41   73 %   94 %   98 %    10.5   51 %   
Bergführer Torleif            world/ysmar2.js       3    41   87 %   98 %  100 %     7.4   58 %   
Händler Voss                  story/nachspiel.js    5    42   62 %   98 %  100 %    12.8   41 %   
Hornrufer Skalde              world/ysmar2.js       3    42   80 %   91 %  100 %     7.7   51 %   
Hallenmeisterin Solveig       world/ysmar2.js       4    45   79 %   93 %   97 %    10.8   48 %    [nebel]
Hauer Sten                    world/ysmar3.js       2    46  100 %   99 %  100 %     6.3   68 %   leicht
Hüterin Maelis                story/nachspiel.js    6    47   26 %   75 %   93 %    15.8   24 %   
Okan und Hedda                story/nachspiel.js    6    47   35 %   52 %   83 %    15.3   18 %   
Wachende Yrsa                 world/ysmar3.js       3    47   82 %   90 %   98 %     8.3   47 %   
Hallenmeister Bjarki          world/ysmar3.js       5    48   59 %   73 %   87 %    14.6   33 %   
Feuermeister Hakon            world/ysmar3.js       4    49   92 %   95 %   99 %     9.5   49 %   
Hallenmeisterin Ran           world/ysmar3.js       5    53   78 %   92 %   98 %    10.9   38 %    [regen]
Eiswanderer Runolf            world/ysmar4.js       3    53   95 %   98 %  100 %     7.3   52 %   
Fährtenleserin Asa            world/ysmar4.js       3    54   97 %   99 %  100 %     8.8   43 %   leicht
Wachender Ulf                 world/ysmar4.js       3    55   96 %  100 %  100 %     6.0   70 %   leicht
Hallenmeister Torvald         world/ysmar4.js       5    57   82 %   89 %   98 %    11.3   40 %    [sturm]
Hallenmeisterin Liv           world/ysmar4.js       5    60   78 %   91 %   97 %    14.1   36 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Blitzleviathan 91 %, Sturmmanta 89 %, Nordschwinge 88 %, Gezeitenross 88 %, Moorahn 86 %, Firnkoloss 86 %, Himmelsgrat 85 %, Scherenkönig 82 %, Gewitterrochen 81 %, Molenkoloss 81 %

Schwächste: Pelzling 5 %, Glimmqualle 8 %, Flatterik 8 %, Reifwelpe 10 %, Flockel 10 %, Grubenflatter 11 %, Schollenkneifer 11 %, Flimmerechse 13 %, Dochtling 14 %, Wispel 14 %

Nach Typ: Fels 61 % (56), Funke 57 % (27), Flora 54 % (27), Flut 54 % (55), Schatten 53 % (39), Licht 53 % (32), Sturm 48 % (46), Glut 47 % (26), Frost 44 % (32), Normal 43 % (18)

Nach Kampfrolle: Verteidiger 60 % (31), Unterstützer 59 % (9), Angreifer 52 % (72), Allrounder 49 % (39), Sturmläufer 40 % (44), Taktiker 37 % (6)

### Level 50

Stärkste: Sturmmanta 94 %, Gezeitenross 88 %, Firnkoloss 86 %, Atollwächter 85 %, Himmelsgrat 85 %, Klingenfürstin 83 %, Urwaldhirsch 82 %, Stalagmor 82 %, Weltensegler 81 %, Blitzleviathan 81 %

Schwächste: Pelzling 2 %, Flockel 4 %, Summling 7 %, Flatterik 8 %, Gratling 8 %, Flockenfink 9 %, Glimmermotte 12 %, Reifwelpe 12 %, Quellmolch 13 %, Glutling 13 %

Nach Typ: Fels 60 % (56), Funke 57 % (27), Flut 53 % (55), Licht 53 % (32), Schatten 53 % (39), Flora 53 % (27), Glut 50 % (26), Sturm 49 % (46), Frost 47 % (32), Normal 46 % (18)

Nach Kampfrolle: Unterstützer 59 % (9), Verteidiger 59 % (31), Angreifer 54 % (72), Allrounder 48 % (39), Sturmläufer 40 % (44), Taktiker 40 % (6)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

statik 54 % (1090 Kämpfe), steinhaut 54 % (2784 Kämpfe), sporenhaut 52 % (1252 Kämpfe), notkraft 51 % (5817 Kämpfe), quellkraft 50 % (2199 Kämpfe), lichthuelle 48 % (1302 Kämpfe), glutpelz 46 % (1246 Kämpfe), rueckenwind 46 % (944 Kämpfe), nachtjaeger 45 % (1411 Kämpfe), zaeh 43 % (1147 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140      176    95 %       94 %                       94 %
Donnerschlag      Funke        80     2729    87 %       74 %                       65 %
Polarglanz        Frost        95      704    88 %       72 %                       63 %
Sonnenernte       Flora       140      253    96 %       72 %                       52 %
Nachtschlund      Schatten    140      200    95 %       68 %                       52 %
Urkraftstoß       Normal      140       65    92 %       68 %                       45 %
Gletscherbruch    Frost       100     1755    87 %       64 %                       52 %
Dornenwald        Flora        85      559    88 %       63 %                       60 %
Himmelssturz      Sturm       140      384    94 %       63 %                       48 %
Tiefenwoge        Flut        140      523    95 %       63 %                       41 %
Felslawine        Fels         85     4485    83 %       62 %                       64 %
Schneetreiben     Frost        80     1186    94 %       62 %                       44 %
Orkanstoß         Sturm        90     1355    84 %       59 %                       52 %
Bergsturz         Fels        150      152    90 %       59 %                       36 %
Moorschlag        Flora        75      318    90 %       58 %                       49 %
Eislanze          Frost        75     2705    92 %       58 %                       45 %
Blitznetz         Funke        65     5980    94 %       58 %                       40 %
Morgenglanz       Licht       150      160    89 %       57 %                       49 %
Erdstoß           Fels         70    11070    88 %       57 %                       52 %
Gezeitenbruch     Flut         90     1924    84 %       57 %                       47 %
Wurzelgriff       Flora        70     4072    93 %       57 %                       40 %
Feuersturm        Glut         90      797    87 %       56 %                       44 %
Flammenrad        Glut         60     3602    94 %       55 %                       44 %
Saatregen         Flora        55     2371    94 %       54 %                       51 %
Finsterklaue      Schatten     75     3632    92 %       53 %                       38 %
Sturzflut         Flut         75     6583    89 %       52 %                       42 %
Zucken            Funke        45     3045    98 %       51 %                       55 %
Sonnenlanze       Licht        80     2665    89 %       50 %                       41 %
Lohe              Glut         75     4719    88 %       50 %                       34 %
Wirbelwind        Sturm        75     5717    88 %       49 %                       38 %
Magmasturz        Glut        140      317    94 %       49 %                       29 %
Prismastrahl      Licht        85      148    98 %       49 %                       27 %
Steinwurf         Fels         50     8495    92 %       49 %                       44 %
Glutfunke         Glut         45     1654    99 %       48 %                       42 %
Sturzflug         Sturm        60     3736    93 %       47 %                       40 %
Wellenschlag      Flut         60     3763    91 %       46 %                       39 %
Nebelhauch        Schatten     50     2131    95 %       46 %                       30 %
Schattenbiss      Schatten     55     3453    98 %       43 %                       31 %
Eissplitter       Frost        45      873    98 %       43 %                       28 %
Spritzer          Flut         45     3510    98 %       43 %                       41 %
Böe               Sturm        45     5664    98 %       42 %                       39 %
Lichtstrahl       Licht        55     2480    99 %       42 %                       26 %
Urgewalt          Normal       95     1624    88 %       40 %                       40 %
Wuchtschlag       Normal       75      625    94 %       39 %                       23 %
Blattklinge       Flora        45     5876    99 %       37 %                       35 %
Frosthauch        Frost        40      408   100 %       36 %                       22 %
Rempler           Normal       40     5814    98 %       23 %                       27 %
Kratzer           Normal       40     1951    99 %       22 %                       19 %
Blitzstart        Normal       40     3451    97 %       14 %                       54 %
```

Statusattacken (Einsätze): Einigeln 2990, Heilglanz 2713, Knurren 1623, Deckung 1588, Schlaflied 1379, Starrblick 1016, Nachtschleier 895, Giftsporen 591, Raureif 514

Kaum oder nie gewählt (unter 40 Einsätze): Ewigfrost

## 5. Zusammenfassung

- 65 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Räumerin Gerd (max 40), Schmiedin Hedda (max 41), Hauer Sten (max 46), Fährtenleserin Asa (max 54), Wachender Ulf (max 55).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Okan und Hedda 15 Runden, Hallenmeister Bjarki 15 Runden.
