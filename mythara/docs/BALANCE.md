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
Schlittenführer Halvar        world/ysmar.js        3    36   73 %   90 %  100 %     7.3   57 %   
Jägerin Thora                 world/ysmar.js        4    38   63 %   94 %   98 %     9.0   51 %   
Bergmann Krull                story/nachspiel.js    4    40   84 %   95 %  100 %    11.4   59 %   
Räumerin Gerd                 world/ysmar2.js       3    40  100 %  100 %  100 %     7.0   78 %   leicht
Schmiedin Hedda               story/nachspiel.js    4    41   96 %   99 %  100 %    10.0   55 %   leicht
Hallenmeister Eirik           world/ysmar2.js       4    41   74 %   93 %  100 %    10.7   50 %   
Bergführer Torleif            world/ysmar2.js       3    41   91 %   99 %  100 %     7.3   57 %   
Händler Voss                  story/nachspiel.js    5    42   62 %   98 %  100 %    12.8   41 %   
Hornrufer Skalde              world/ysmar2.js       3    42   76 %   95 %   99 %     7.5   54 %   
Hallenmeisterin Solveig       world/ysmar2.js       4    45   73 %   93 %   98 %    11.4   45 %    [nebel]
Hauer Sten                    world/ysmar3.js       2    46  100 %  100 %  100 %     6.0   67 %   leicht
Hüterin Maelis                story/nachspiel.js    6    47   26 %   75 %   93 %    15.8   24 %   
Okan und Hedda                story/nachspiel.js    6    47   35 %   52 %   83 %    15.3   18 %   
Wachende Yrsa                 world/ysmar3.js       3    47   86 %   93 %   99 %     9.0   48 %   
Hallenmeister Bjarki          world/ysmar3.js       5    48   58 %   68 %   86 %    14.8   34 %   
Feuermeister Hakon            world/ysmar3.js       4    49   89 %   98 %  100 %     9.5   49 %   
Hallenmeisterin Ran           world/ysmar3.js       5    53   75 %   97 %   96 %    11.1   42 %    [regen]
Eiswanderer Runolf            world/ysmar4.js       3    53   93 %   98 %  100 %     7.5   50 %   
Fährtenleserin Asa            world/ysmar4.js       3    54   92 %   99 %  100 %     8.5   47 %   
Wachender Ulf                 world/ysmar4.js       3    55   98 %  100 %  100 %     6.4   64 %   leicht
Hallenmeister Torvald         world/ysmar4.js       5    57   79 %   89 %   98 %    11.3   35 %    [sturm]
Steigräumer Sverre            world/ysmar5.js       3    59   95 %   99 %  100 %     6.1   63 %   
Hallenmeisterin Liv           world/ysmar4.js       5    60   78 %   96 %   98 %    14.0   41 %   
Gratgängerin Ronja            world/ysmar5.js       3    60   96 %   98 %   98 %     8.0   56 %   leicht
Wachender Bo                  world/ysmar5.js       3    61   96 %  100 %  100 %     8.2   54 %   leicht
Hallenmeister Arvid           world/ysmar5.js       5    63   64 %   73 %   93 %    12.2   27 %    [sturm]
Wachmeisterin Sigrun          world/ysmar5.js       5    66   73 %   88 %   95 %    11.8   38 %   
Feuermeister Hakon            world/ysmar6.js       5    69   80 %   93 %   99 %    11.4   41 %   
Abt Vetle                     world/ysmar6.js       5    70   88 %   94 %   98 %    14.3   36 %   
Wachmeisterin Sigrun          world/ysmar6.js       5    71   47 %   68 %   83 %    12.7   27 %   
Kameltreiber Yusuf            world/solmere.js      3    74  100 %  100 %  100 %     6.5   75 %   leicht
Sprecherin Ragna              world/ysmar6.js       6    74   41 %   66 %   85 %    15.7   15 %   
Falknerin Samira              world/solmere.js      4    76   77 %   93 %   95 %    11.6   31 %   
Brunnenwächter Omar           world/solmere.js      3    77   99 %  100 %  100 %     5.2   72 %   leicht
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Hjarnir 92 %, Donnerhorn 90 %, Sturmmanta 88 %, Moorahn 88 %, Gewitterrochen 85 %, Riffwurzel 85 %, Weltensegler 84 %, Kraterhirsch 83 %, Himmelsgrat 82 %, Diamanthorn 81 %

Schwächste: Pelzling 0 %, Flockel 5 %, Höckerling 6 %, Glutohr 7 %, Reifgeist 8 %, Körnling 10 %, Flatterik 11 %, Glutling 13 %, Reifwelpe 13 %, Schwalbling 13 %

Nach Typ: Fels 61 % (57), Flut 56 % (62), Flora 55 % (30), Funke 55 % (29), Licht 54 % (37), Schatten 53 % (43), Sturm 50 % (49), Glut 49 % (29), Frost 45 % (41), Normal 41 % (22), Sand 37 % (16)

Nach Kampfrolle: Verteidiger 58 % (36), Unterstützer 57 % (9), Angreifer 53 % (81), Allrounder 49 % (49), Taktiker 41 % (7), Sturmläufer 40 % (50)

### Level 50

Stärkste: Gezeitenross 94 %, Sturmmanta 93 %, Hjarnir 91 %, Sonnenschlange 86 %, Blitzleviathan 84 %, Himmelsgrat 84 %, Torfkoloss 84 %, Moorahn 84 %, Mittagswaran 83 %, Scherenkönig 80 %

Schwächste: Pelzling 0 %, Stachelkorn 2 %, Dünenotter 4 %, Silberling 4 %, Flockel 4 %, Glutohr 6 %, Staubspatz 7 %, Zwickling 10 %, Glimmko 12 %, Flockenfink 12 %

Nach Typ: Fels 61 % (57), Funke 56 % (29), Flut 55 % (62), Flora 54 % (30), Licht 54 % (37), Schatten 52 % (43), Glut 50 % (29), Frost 49 % (41), Sturm 48 % (49), Normal 45 % (22), Sand 39 % (16)

Nach Kampfrolle: Verteidiger 59 % (36), Unterstützer 55 % (9), Angreifer 54 % (81), Allrounder 48 % (49), Sturmläufer 38 % (50), Taktiker 38 % (7)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

statik 54 % (1209 Kämpfe), sporenhaut 53 % (1360 Kämpfe), quellkraft 53 % (2516 Kämpfe), notkraft 51 % (6577 Kämpfe), steinhaut 51 % (4034 Kämpfe), lichthuelle 50 % (1443 Kämpfe), nachtjaeger 47 % (1390 Kämpfe), rueckenwind 46 % (992 Kämpfe), glutpelz 45 % (1447 Kämpfe), zaeh 40 % (1220 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140      490    96 %       78 %                       66 %
Sonnenernte       Flora       140      347    97 %       76 %                       58 %
Donnerschlag      Funke        80     3733    88 %       71 %                       64 %
Polarglanz        Frost        95      934    88 %       71 %                       61 %
Ewigfrost         Frost       150       77    83 %       69 %                       59 %
Nachtschlund      Schatten    140      284    91 %       68 %                       50 %
Magmasturz        Glut        140      373    92 %       65 %                       44 %
Felslawine        Fels         85     7316    84 %       63 %                       66 %
Gletscherbruch    Frost       100     2765    84 %       63 %                       50 %
Dornenwald        Flora        85      700    89 %       61 %                       64 %
Dünenwalze        Sand        100      449    85 %       60 %                       55 %
Prismastrahl      Licht        85       72    93 %       60 %                       60 %
Treibsand         Sand         75      489    90 %       60 %                       47 %
Schneetreiben     Frost        80     1293    93 %       60 %                       44 %
Bergsturz         Fels        150      294    90 %       60 %                       52 %
Glutsand          Sand         80      256    92 %       59 %                       53 %
Erdstoß           Fels         70    12116    88 %       59 %                       53 %
Moorschlag        Flora        75      319    89 %       58 %                       47 %
Himmelssturz      Sturm       140      644    93 %       58 %                       43 %
Blitznetz         Funke        65     5961    94 %       58 %                       40 %
Gezeitenbruch     Flut         90     2379    84 %       57 %                       50 %
Wurzelgriff       Flora        70     4907    94 %       56 %                       43 %
Orkanstoß         Sturm        90     2497    85 %       56 %                       48 %
Urkraftstoß       Normal      140      100    97 %       56 %                       48 %
Eislanze          Frost        75     4021    92 %       56 %                       43 %
Flammenrad        Glut         60     3959    93 %       55 %                       44 %
Tiefenwoge        Flut        140      905    92 %       55 %                       37 %
Finsterklaue      Schatten     75     4975    92 %       54 %                       39 %
Saatregen         Flora        55     2534    93 %       54 %                       52 %
Feuersturm        Glut         90     2152    84 %       53 %                       39 %
Morgenglanz       Licht       150      214    89 %       53 %                       40 %
Steinwurf         Fels         50     8129    92 %       52 %                       50 %
Zucken            Funke        45     3090    98 %       51 %                       55 %
Sturzflut         Flut         75     8742    89 %       51 %                       39 %
Lohe              Glut         75     5560    88 %       50 %                       35 %
Sonnenlanze       Licht        80     3715    89 %       48 %                       40 %
Wellenschlag      Flut         60     3922    91 %       48 %                       40 %
Wirbelwind        Sturm        75     6274    89 %       48 %                       39 %
Glutfunke         Glut         45     1765    99 %       48 %                       40 %
Sturzflug         Sturm        60     4119    94 %       46 %                       39 %
Mittagsglast      Sand         95      339    89 %       46 %                       42 %
Nebelhauch        Schatten     50     2145    95 %       45 %                       31 %
Dünenschlag       Sand         45      425    99 %       44 %                       21 %
Eissplitter       Frost        45      953    98 %       44 %                       34 %
Spritzer          Flut         45     3744    99 %       43 %                       40 %
Schattenbiss      Schatten     55     3836    98 %       43 %                       31 %
Lichtstrahl       Licht        55     3242    99 %       43 %                       24 %
Wüstensturm       Sand        150      105    90 %       42 %                       26 %
Böe               Sturm        45     5731    98 %       41 %                       39 %
Urgewalt          Normal       95     2905    89 %       40 %                       38 %
Sandwirbel        Sand         40      257   100 %       39 %                       23 %
Frosthauch        Frost        40      969    98 %       39 %                       29 %
Blattklinge       Flora        45     5979    99 %       37 %                       34 %
Wuchtschlag       Normal       75     1017    95 %       37 %                       26 %
Ringen            Normal       30       42   100 %       29 %                       14 %
Rempler           Normal       40     5823    98 %       23 %                       27 %
Kratzer           Normal       40     1962    99 %       21 %                       20 %
Blitzstart        Normal       40     3868    97 %       14 %                       54 %
```

Statusattacken (Einsätze): Einigeln 3246, Heilglanz 2523, Deckung 2078, Knurren 1633, Schlaflied 1501, Starrblick 1138, Nachtschleier 928, Giftsporen 584, Raureif 534, Flimmerluft 74

Kaum oder nie gewählt (unter 40 Einsätze): –

## 5. Zusammenfassung

- 77 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Räumerin Gerd (max 40), Schmiedin Hedda (max 41), Hauer Sten (max 46), Wachender Ulf (max 55), Gratgängerin Ronja (max 60), Wachender Bo (max 61), Kameltreiber Yusuf (max 74), Brunnenwächter Omar (max 77).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Sprecherin Ragna 16 Runden, Okan und Hedda 15 Runden.
