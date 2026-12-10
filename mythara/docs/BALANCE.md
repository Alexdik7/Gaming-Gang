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
Steigräumer Sverre            world/ysmar5.js       3    59   94 %   98 %  100 %     6.4   61 %   
Hallenmeisterin Liv           world/ysmar4.js       5    60   78 %   91 %   97 %    14.1   36 %   
Gratgängerin Ronja            world/ysmar5.js       3    60   95 %   98 %   99 %     7.9   54 %   
Wachender Bo                  world/ysmar5.js       3    61   99 %  100 %  100 %     7.8   53 %   leicht
Hallenmeister Arvid           world/ysmar5.js       5    63   65 %   76 %   85 %    12.5   28 %    [sturm]
Wachmeisterin Sigrun          world/ysmar5.js       5    66   77 %   88 %   98 %    11.3   41 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Firnkoloss 92 %, Blitzleviathan 89 %, Sturmmanta 88 %, Urfarn 86 %, Dämmerflosse 86 %, Kraterhirsch 84 %, Irrlichtfalter 84 %, Mangrovendrache 84 %, Himmelsgrat 82 %, Atollwächter 82 %

Schwächste: Pelzling 2 %, Flockel 5 %, Reifwelpe 9 %, Wispel 9 %, Schneehupf 10 %, Flatterik 11 %, Glimmermotte 12 %, Quellmolch 13 %, Zunderwelpe 13 %, Reifkäfer 14 %

Nach Typ: Fels 61 % (56), Funke 56 % (29), Schatten 54 % (39), Flora 53 % (27), Flut 53 % (59), Licht 53 % (34), Glut 50 % (28), Sturm 48 % (46), Frost 42 % (36), Normal 42 % (20)

Nach Kampfrolle: Verteidiger 59 % (34), Unterstützer 58 % (9), Angreifer 53 % (74), Allrounder 47 % (40), Taktiker 40 % (6), Sturmläufer 39 % (46)

### Level 50

Stärkste: Himmelsgrat 95 %, Blitzleviathan 93 %, Sturmmanta 90 %, Stalagmor 86 %, Urfarn 85 %, Firnrobbe 82 %, Urbock 82 %, Lunarflosse 81 %, Firnkoloss 81 %, Moorahn 81 %

Schwächste: Pelzling 0 %, Flockel 5 %, Zwickling 7 %, Tropfling 7 %, Hoppling 9 %, Schlickling 10 %, Dochtling 10 %, Summling 12 %, Schollenkneifer 12 %, Silberling 12 %

Nach Typ: Fels 62 % (56), Funke 56 % (29), Flut 53 % (59), Flora 53 % (27), Licht 53 % (34), Schatten 53 % (39), Glut 48 % (28), Sturm 48 % (46), Frost 47 % (36), Normal 43 % (20)

Nach Kampfrolle: Unterstützer 60 % (9), Verteidiger 59 % (34), Angreifer 52 % (74), Allrounder 50 % (40), Sturmläufer 40 % (46), Taktiker 37 % (6)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

statik 57 % (1184 Kämpfe), sporenhaut 54 % (1200 Kämpfe), steinhaut 52 % (2886 Kämpfe), notkraft 51 % (5948 Kämpfe), lichthuelle 51 % (1314 Kämpfe), quellkraft 49 % (2462 Kämpfe), nachtjaeger 46 % (1444 Kämpfe), glutpelz 46 % (1405 Kämpfe), rueckenwind 46 % (989 Kämpfe), zaeh 42 % (1126 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140      464    93 %       76 %                       65 %
Donnerschlag      Funke        80     3240    87 %       73 %                       64 %
Urkraftstoß       Normal      140       86    92 %       73 %                       59 %
Polarglanz        Frost        95      704    86 %       72 %                       63 %
Sonnenernte       Flora       140      255    96 %       72 %                       53 %
Nachtschlund      Schatten    140      220    95 %       69 %                       51 %
Ewigfrost         Frost       150       53    83 %       66 %                       64 %
Magmasturz        Glut        140      315    91 %       65 %                       39 %
Felslawine        Fels         85     5575    82 %       65 %                       67 %
Gletscherbruch    Frost       100     2179    85 %       63 %                       49 %
Prismastrahl      Licht        85       79    96 %       62 %                       49 %
Tiefenwoge        Flut        140      622    96 %       61 %                       38 %
Schneetreiben     Frost        80     1167    93 %       61 %                       44 %
Dornenwald        Flora        85      586    88 %       60 %                       58 %
Himmelssturz      Sturm       140      494    95 %       59 %                       46 %
Erdstoß           Fels         70    11379    88 %       58 %                       54 %
Moorschlag        Flora        75      327    89 %       58 %                       47 %
Orkanstoß         Sturm        90     1732    83 %       58 %                       52 %
Blitznetz         Funke        65     6073    94 %       58 %                       40 %
Eislanze          Frost        75     3631    92 %       56 %                       43 %
Gezeitenbruch     Flut         90     2071    84 %       56 %                       48 %
Bergsturz         Fels        150      190    91 %       56 %                       40 %
Wurzelgriff       Flora        70     4231    93 %       56 %                       41 %
Morgenglanz       Licht       150      177    90 %       55 %                       50 %
Flammenrad        Glut         60     3841    94 %       55 %                       44 %
Finsterklaue      Schatten     75     3968    92 %       55 %                       39 %
Saatregen         Flora        55     2394    94 %       53 %                       51 %
Sturzflut         Flut         75     7021    89 %       52 %                       41 %
Feuersturm        Glut         90     1457    87 %       51 %                       38 %
Zucken            Funke        45     3121    97 %       51 %                       55 %
Lohe              Glut         75     5039    88 %       51 %                       35 %
Steinwurf         Fels         50     8203    92 %       50 %                       47 %
Wirbelwind        Sturm        75     6032    88 %       48 %                       38 %
Sonnenlanze       Licht        80     3011    89 %       48 %                       39 %
Glutfunke         Glut         45     1703    98 %       48 %                       42 %
Sturzflug         Sturm        60     3854    93 %       47 %                       39 %
Wellenschlag      Flut         60     3731    92 %       47 %                       39 %
Nebelhauch        Schatten     50     2110    95 %       46 %                       31 %
Schattenbiss      Schatten     55     3537    98 %       44 %                       31 %
Eissplitter       Frost        45      915    99 %       43 %                       30 %
Spritzer          Flut         45     3701    98 %       43 %                       40 %
Böe               Sturm        45     5690    98 %       42 %                       39 %
Lichtstrahl       Licht        55     3028    99 %       41 %                       23 %
Urgewalt          Normal       95     2243    88 %       40 %                       41 %
Frosthauch        Frost        40      780    98 %       38 %                       27 %
Wuchtschlag       Normal       75      874    95 %       37 %                       24 %
Blattklinge       Flora        45     5845    99 %       37 %                       34 %
Rempler           Normal       40     5821    98 %       23 %                       27 %
Kratzer           Normal       40     1951    99 %       22 %                       20 %
Blitzstart        Normal       40     3705    97 %       15 %                       53 %
```

Statusattacken (Einsätze): Einigeln 3100, Heilglanz 2390, Knurren 1637, Deckung 1586, Schlaflied 1400, Starrblick 993, Nachtschleier 909, Giftsporen 563, Raureif 532

Kaum oder nie gewählt (unter 40 Einsätze): –

## 5. Zusammenfassung

- 70 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Räumerin Gerd (max 40), Schmiedin Hedda (max 41), Hauer Sten (max 46), Fährtenleserin Asa (max 54), Wachender Ulf (max 55), Wachender Bo (max 61).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Okan und Hedda 15 Runden, Hallenmeister Bjarki 15 Runden.
