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
Schlittenführer Halvar        world/ysmar.js        3    36   70 %   96 %  100 %     7.7   56 %   
Jägerin Thora                 world/ysmar.js        4    38   60 %   95 %   99 %     8.7   54 %   
Bergmann Krull                story/nachspiel.js    4    40   84 %   95 %  100 %    11.4   59 %   
Räumerin Gerd                 world/ysmar2.js       3    40  100 %  100 %  100 %     6.3   81 %   leicht
Schmiedin Hedda               story/nachspiel.js    4    41   96 %   99 %  100 %    10.0   55 %   leicht
Hallenmeister Eirik           world/ysmar2.js       4    41   68 %   96 %   99 %    10.4   50 %   
Bergführer Torleif            world/ysmar2.js       3    41   91 %   97 %  100 %     7.6   55 %   
Händler Voss                  story/nachspiel.js    5    42   62 %   98 %  100 %    12.8   41 %   
Hornrufer Skalde              world/ysmar2.js       3    42   71 %   95 %  100 %     7.5   53 %   
Hallenmeisterin Solveig       world/ysmar2.js       4    45   75 %   93 %   96 %    11.3   43 %    [nebel]
Hauer Sten                    world/ysmar3.js       2    46  100 %  100 %  100 %     6.2   69 %   leicht
Hüterin Maelis                story/nachspiel.js    6    47   26 %   75 %   93 %    15.8   24 %   
Okan und Hedda                story/nachspiel.js    6    47   35 %   52 %   83 %    15.3   18 %   
Wachende Yrsa                 world/ysmar3.js       3    47   92 %   89 %   99 %     8.7   48 %   
Hallenmeister Bjarki          world/ysmar3.js       5    48   59 %   71 %   83 %    15.0   33 %   
Feuermeister Hakon            world/ysmar3.js       4    49   93 %   98 %  100 %     9.9   46 %   
Hallenmeisterin Ran           world/ysmar3.js       5    53   78 %   92 %   99 %    10.7   41 %    [regen]
Eiswanderer Runolf            world/ysmar4.js       3    53   95 %  100 %   99 %     7.0   56 %   
Fährtenleserin Asa            world/ysmar4.js       3    54   94 %   98 %  100 %     8.8   44 %   
Wachender Ulf                 world/ysmar4.js       3    55   98 %  100 %  100 %     6.4   68 %   leicht
Hallenmeister Torvald         world/ysmar4.js       5    57   83 %   89 %   97 %    11.5   36 %    [sturm]
Steigräumer Sverre            world/ysmar5.js       3    59   95 %   99 %  100 %     6.1   64 %   
Hallenmeisterin Liv           world/ysmar4.js       5    60   71 %   88 %   98 %    14.1   36 %   
Gratgängerin Ronja            world/ysmar5.js       3    60   94 %   99 %  100 %     8.3   55 %   
Wachender Bo                  world/ysmar5.js       3    61   97 %  100 %  100 %     8.0   51 %   leicht
Hallenmeister Arvid           world/ysmar5.js       5    63   54 %   69 %   92 %    12.7   24 %    [sturm]
Wachmeisterin Sigrun          world/ysmar5.js       5    66   72 %   90 %   98 %    11.5   42 %   
Feuermeister Hakon            world/ysmar6.js       5    69   88 %   95 %   99 %    11.4   43 %   
Abt Vetle                     world/ysmar6.js       5    70   86 %   97 %   97 %    14.5   34 %   
Wachmeisterin Sigrun          world/ysmar6.js       5    71   57 %   73 %   83 %    12.3   26 %   
Kameltreiber Yusuf            world/solmere.js      3    74  100 %  100 %  100 %     6.5   75 %   leicht
Sprecherin Ragna              world/ysmar6.js       6    74   42 %   59 %   78 %    15.4   13 %   
Falknerin Samira              world/solmere.js      4    76   77 %   93 %   95 %    11.6   31 %   
Brunnenwächter Omar           world/solmere.js      3    77   99 %  100 %  100 %     5.2   72 %   leicht
Karawanenwächter Idris        world/solmere2.js     3    78  100 %  100 %  100 %     6.2   82 %   leicht
Dattelpflückerin Mona         world/solmere2.js     3    79   86 %   94 %   98 %     9.4   44 %   
Glöckner Zaid                 world/solmere2.js     3    80   97 %   98 %   98 %     7.0   59 %   leicht
Hallenmeister Rashid          world/solmere2.js     5    81   85 %   95 %   98 %    11.3   50 %   
Pilgerin Samar                world/solmere3.js     3    82   93 %   99 %  100 %     9.5   47 %   
Ruinengräber Hamid            world/solmere3.js     3    83  100 %  100 %   99 %     8.2   73 %   leicht
Hallenmeisterin Naila         world/solmere2.js     5    84   68 %   89 %   93 %    13.3   27 %    [regen]
Glöckner Fuad                 world/solmere3.js     3    84   87 %   93 %   97 %     7.7   51 %   
Spiegeljäger Nadim            world/solmere3.js     3    86   98 %   98 %  100 %     9.3   55 %   leicht
Hallenmeisterin Samira        world/solmere3.js     5    87   70 %   82 %   95 %    14.3   32 %   
Pilgerin Layla                world/solmere3.js     3    87   98 %  100 %  100 %     7.2   57 %   leicht
Begegnung                     world/solmere3.js     1    87  100 %  100 %  100 %     3.5   80 %   leicht
Salzträger Rafiq              world/solmere4.js     3    89  100 %  100 %  100 %     6.9   78 %   leicht
Hallenmeister Tarek           world/solmere3.js     5    90   66 %   83 %   81 %    13.8   24 %   
Brunnensucherin Lina          world/solmere4.js     3    90  100 %  100 %   99 %     7.5   64 %   leicht
Glöckner Jamal                world/solmere4.js     3    92   90 %   97 %   97 %     8.7   47 %   
Begegnung                     world/solmere4.js     1    92  100 %  100 %  100 %     3.0   86 %   leicht
Hallenmeisterin Yasmin        world/solmere4.js     5    93   88 %   98 %   97 %    10.6   67 %   
Glöcknerin Aziza              world/solmere4.js     3    93   88 %   96 %   98 %     8.9   45 %   
Großglöckner Harun            world/solmere4.js     5    96   75 %   86 %   91 %    12.4   27 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Hjarnir 94 %, Blitzleviathan 93 %, Molenkoloss 91 %, Mangrovendrache 91 %, Gezeitenross 91 %, Sturmmanta 89 %, Irrlichtfalter 86 %, Scherenkönig 85 %, Urfarn 84 %, Nebelfürst 84 %

Schwächste: Pelzling 0 %, Böenkitz 9 %, Staubspatz 9 %, Hoppling 9 %, Körnling 10 %, Summling 11 %, Glutling 11 %, Flatterik 11 %, Glutohr 13 %, Zunderwelpe 14 %

Nach Typ: Fels 59 % (64), Flut 58 % (66), Flora 56 % (32), Funke 56 % (31), Schatten 55 % (47), Licht 53 % (39), Sturm 48 % (55), Frost 48 % (41), Glut 47 % (29), Normal 41 % (22), Sand 40 % (27)

Nach Kampfrolle: Unterstützer 57 % (9), Verteidiger 56 % (45), Angreifer 54 % (87), Allrounder 50 % (50), Taktiker 42 % (8), Sturmläufer 39 % (53)

### Level 50

Stärkste: Urwaldhirsch 97 %, Blitzleviathan 94 %, Sturmmanta 93 %, Firnpanther 88 %, Hjarnir 88 %, Samumgeist 87 %, Weltensegler 86 %, Gezeitenross 85 %, Lunarflosse 82 %, Scherenkönig 82 %

Schwächste: Pelzling 0 %, Glutohr 4 %, Summling 6 %, Dattelkern 8 %, Flockenfink 11 %, Flatterik 11 %, Frostflosse 11 %, Eisstint 12 %, Körnling 13 %, Nebelluchs 13 %

Nach Typ: Fels 59 % (64), Licht 55 % (39), Flut 55 % (66), Flora 54 % (32), Funke 53 % (31), Schatten 52 % (47), Glut 49 % (29), Frost 49 % (41), Sturm 49 % (55), Normal 46 % (22), Sand 43 % (27)

Nach Kampfrolle: Unterstützer 58 % (9), Angreifer 55 % (87), Verteidiger 54 % (45), Allrounder 50 % (50), Sturmläufer 38 % (53), Taktiker 38 % (8)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

quellkraft 55 % (2775 Kämpfe), sporenhaut 55 % (1431 Kämpfe), lichthuelle 51 % (1575 Kämpfe), steinhaut 51 % (4470 Kämpfe), statik 50 % (1151 Kämpfe), notkraft 49 % (7288 Kämpfe), nachtjaeger 49 % (1539 Kämpfe), rueckenwind 47 % (1188 Kämpfe), glutpelz 44 % (1423 Kämpfe), zaeh 43 % (1258 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Sonnenernte       Flora       140      805    95 %       77 %                       58 %
Gewitterlanze     Funke       140      551    95 %       76 %                       61 %
Polarglanz        Frost        95      879    90 %       73 %                       62 %
Prismastrahl      Licht        85       70    94 %       70 %                       48 %
Donnerschlag      Funke        80     4398    89 %       69 %                       62 %
Ewigfrost         Frost       150       72    93 %       68 %                       52 %
Tiefenwoge        Flut        140     1486    95 %       64 %                       43 %
Nachtschlund      Schatten    140      386    96 %       64 %                       53 %
Gletscherbruch    Frost       100     2729    85 %       62 %                       49 %
Felslawine        Fels         85    10473    83 %       62 %                       64 %
Schneetreiben     Frost        80     1286    93 %       61 %                       45 %
Moorschlag        Flora        75      334    90 %       60 %                       49 %
Dornenwald        Flora        85     1462    90 %       60 %                       65 %
Gezeitenbruch     Flut         90     3363    84 %       59 %                       55 %
Erdstoß           Fels         70    13171    88 %       59 %                       53 %
Urkraftstoß       Normal      140      151    92 %       58 %                       44 %
Himmelssturz      Sturm       140     1076    94 %       58 %                       44 %
Glutsand          Sand         80     1163    94 %       58 %                       54 %
Bergsturz         Fels        150      560    91 %       58 %                       49 %
Blitznetz         Funke        65     5987    94 %       58 %                       41 %
Wurzelgriff       Flora        70     7977    94 %       58 %                       47 %
Saatregen         Flora        55     3130    94 %       56 %                       59 %
Sturzflut         Flut         75    10132    89 %       56 %                       46 %
Treibsand         Sand         75     1798    94 %       56 %                       48 %
Eislanze          Frost        75     3973    92 %       55 %                       44 %
Orkanstoß         Sturm        90     4611    84 %       54 %                       44 %
Flammenrad        Glut         60     4109    94 %       54 %                       43 %
Feuersturm        Glut         90     2246    85 %       53 %                       43 %
Dünenwalze        Sand        100     2004    84 %       53 %                       47 %
Morgenglanz       Licht       150      404    90 %       52 %                       36 %
Zucken            Funke        45     3131    98 %       51 %                       54 %
Finsterklaue      Schatten     75     7691    93 %       50 %                       36 %
Magmasturz        Glut        140      584    94 %       50 %                       29 %
Lohe              Glut         75     5868    88 %       50 %                       33 %
Mittagsglast      Sand         95     1687    88 %       48 %                       38 %
Wirbelwind        Sturm        75     7415    89 %       48 %                       42 %
Steinwurf         Fels         50     9908    92 %       48 %                       43 %
Sonnenlanze       Licht        80     5291    88 %       48 %                       42 %
Wellenschlag      Flut         60     4489    92 %       48 %                       42 %
Glutfunke         Glut         45     1714    99 %       47 %                       41 %
Eissplitter       Frost        45     1063    98 %       47 %                       34 %
Sturzflug         Sturm        60     4662    94 %       46 %                       38 %
Nebelhauch        Schatten     50     2150    96 %       45 %                       31 %
Dünenschlag       Sand         45      501    99 %       44 %                       26 %
Wüstensturm       Sand        150      319    91 %       43 %                       24 %
Spritzer          Flut         45     3937    98 %       43 %                       39 %
Schattenbiss      Schatten     55     4391    98 %       43 %                       32 %
Böe               Sturm        45     5659    98 %       41 %                       39 %
Sandwirbel        Sand         40      502   100 %       41 %                       28 %
Frosthauch        Frost        40      986    98 %       40 %                       30 %
Lichtstrahl       Licht        55     4546    97 %       39 %                       19 %
Wuchtschlag       Normal       75     1118    93 %       39 %                       25 %
Urgewalt          Normal       95     4243    89 %       38 %                       37 %
Blattklinge       Flora        45     6068    99 %       37 %                       35 %
Ringen            Normal       30       44   100 %       24 %                       25 %
Rempler           Normal       40     5851    98 %       23 %                       27 %
Kratzer           Normal       40     1975    99 %       22 %                       19 %
Blitzstart        Normal       40     4286    97 %       14 %                       54 %
```

Statusattacken (Einsätze): Heilglanz 3822, Einigeln 3548, Deckung 2728, Schlaflied 1877, Knurren 1705, Starrblick 1214, Nachtschleier 894, Giftsporen 574, Raureif 531, Flimmerluft 503

Kaum oder nie gewählt (unter 40 Einsätze): –

## 5. Zusammenfassung

- 97 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Räumerin Gerd (max 40), Schmiedin Hedda (max 41), Hauer Sten (max 46), Wachender Ulf (max 55), Wachender Bo (max 61), Kameltreiber Yusuf (max 74), Brunnenwächter Omar (max 77), Karawanenwächter Idris (max 78), Glöckner Zaid (max 80), Ruinengräber Hamid (max 83), Spiegeljäger Nadim (max 86), Pilgerin Layla (max 87), Begegnung (max 87), Salzträger Rafiq (max 89), Brunnensucherin Lina (max 90), Begegnung (max 92).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Sprecherin Ragna 15 Runden, Okan und Hedda 15 Runden.
