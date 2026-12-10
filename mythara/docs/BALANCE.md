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
Schlittenführer Halvar        world/ysmar.js        3    36   75 %   94 %  100 %     7.5   56 %   
Jägerin Thora                 world/ysmar.js        4    38   54 %   94 %  100 %     9.2   52 %   
Bergmann Krull                story/nachspiel.js    4    40   84 %   95 %  100 %    11.4   59 %   
Räumerin Gerd                 world/ysmar2.js       3    40  100 %  100 %  100 %     6.5   80 %   leicht
Schmiedin Hedda               story/nachspiel.js    4    41   96 %   99 %  100 %    10.0   55 %   leicht
Hallenmeister Eirik           world/ysmar2.js       4    41   76 %   91 %   99 %    10.6   51 %   
Bergführer Torleif            world/ysmar2.js       3    41   93 %   99 %  100 %     8.0   51 %   
Händler Voss                  story/nachspiel.js    5    42   62 %   98 %  100 %    12.8   41 %   
Hornrufer Skalde              world/ysmar2.js       3    42   80 %   96 %  100 %     7.6   56 %   
Hallenmeisterin Solveig       world/ysmar2.js       4    45   73 %   93 %   98 %    10.8   49 %    [nebel]
Hauer Sten                    world/ysmar3.js       2    46  100 %  100 %  100 %     6.1   68 %   leicht
Hüterin Maelis                story/nachspiel.js    6    47   26 %   75 %   93 %    15.8   24 %   
Okan und Hedda                story/nachspiel.js    6    47   35 %   52 %   83 %    15.3   18 %   
Wachende Yrsa                 world/ysmar3.js       3    47   85 %   91 %  100 %     8.9   46 %   
Hallenmeister Bjarki          world/ysmar3.js       5    48   57 %   76 %   84 %    14.7   33 %   
Feuermeister Hakon            world/ysmar3.js       4    49   92 %   97 %   99 %    10.2   45 %   
Hallenmeisterin Ran           world/ysmar3.js       5    53   75 %   95 %   97 %    11.0   39 %    [regen]
Eiswanderer Runolf            world/ysmar4.js       3    53   93 %   99 %  100 %     7.5   51 %   
Fährtenleserin Asa            world/ysmar4.js       3    54   93 %   99 %   99 %     9.0   43 %   
Wachender Ulf                 world/ysmar4.js       3    55   98 %  100 %   99 %     6.4   65 %   leicht
Hallenmeister Torvald         world/ysmar4.js       5    57   85 %   96 %   98 %    11.3   40 %    [sturm]
Steigräumer Sverre            world/ysmar5.js       3    59   93 %   98 %  100 %     6.4   61 %   
Hallenmeisterin Liv           world/ysmar4.js       5    60   78 %   92 %   98 %    14.0   39 %   
Gratgängerin Ronja            world/ysmar5.js       3    60   93 %   97 %   99 %     8.1   55 %   
Wachender Bo                  world/ysmar5.js       3    61   98 %  100 %  100 %     7.7   54 %   leicht
Hallenmeister Arvid           world/ysmar5.js       5    63   60 %   72 %   93 %    12.5   27 %    [sturm]
Wachmeisterin Sigrun          world/ysmar5.js       5    66   78 %   93 %   97 %    11.3   43 %   
Feuermeister Hakon            world/ysmar6.js       5    69   83 %   94 %   98 %    11.4   43 %   
Abt Vetle                     world/ysmar6.js       5    70   83 %   98 %   98 %    14.8   34 %   
Wachmeisterin Sigrun          world/ysmar6.js       5    71   62 %   68 %   84 %    12.8   23 %   
Kameltreiber Yusuf            world/solmere.js      3    74  100 %  100 %  100 %     6.5   75 %   leicht
Sprecherin Ragna              world/ysmar6.js       6    74   46 %   59 %   79 %    15.6   12 %   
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
Lastträger Yusri              world/solmere5.js     3    95   98 %  100 %  100 %     7.7   70 %   leicht
Großglöckner Harun            world/solmere4.js     5    96   75 %   86 %   91 %    12.4   27 %   
Glöckner ohne Glocke          world/solmere5.js     3    96   93 %   98 %   99 %     8.1   46 %   
Pilgerin Huda                 world/solmere5.js     3    97   94 %   94 %   98 %     9.3   42 %   
Tempeldiener Faruk            world/solmere5.js     3    98   74 %   78 %   81 %    10.9   39 %   
Begegnung                     world/solmere5.js     1    98  100 %  100 %  100 %     3.3   73 %   leicht
Hallenmeister Kamal           world/solmere5.js     5    99   80 %   93 %   90 %    11.0   41 %   
Hallenmeisterin Amira         world/solmere5.js     5    99   58 %   53 %   68 %    15.5   12 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Blitzleviathan 100 %, Hjarnir 95 %, Sonnenwächter 95 %, Moorahn 89 %, Sturmmanta 88 %, Mangrovendrache 87 %, Gewitterrochen 86 %, Firnkoloss 86 %, Blitzläufer 85 %, Samumschwinge 84 %

Schwächste: Pelzling 0 %, Flockel 9 %, Hoppling 10 %, Zunderwelpe 11 %, Grubenflatter 12 %, Glutling 15 %, Robbling 15 %, Dochtling 15 %, Dämmerkauz 15 %, Summling 15 %

Nach Typ: Fels 60 % (64), Flut 55 % (66), Funke 55 % (31), Flora 55 % (34), Schatten 53 % (47), Licht 52 % (42), Sturm 48 % (55), Frost 47 % (41), Glut 47 % (32), Normal 43 % (22), Sand 42 % (29)

Nach Kampfrolle: Unterstützer 57 % (9), Verteidiger 56 % (46), Angreifer 54 % (89), Allrounder 49 % (52), Sturmläufer 39 % (53), Taktiker 39 % (8)

### Level 50

Stärkste: Hjarnir 91 %, Mangrovendrache 89 %, Himmelsgrat 89 %, Sturmmanta 88 %, Gezeitenross 88 %, Blitzleviathan 87 %, Atollwächter 86 %, Stalagmor 85 %, Moorahn 83 %, Zisternenwaran 83 %

Schwächste: Pelzling 0 %, Flockel 7 %, Flatterik 7 %, Körnling 7 %, Dünenotter 8 %, Eiszapf 9 %, Stachelkorn 10 %, Summling 11 %, Flockenfink 12 %, Dochtling 12 %

Nach Typ: Fels 59 % (64), Funke 56 % (31), Flut 55 % (66), Flora 55 % (34), Licht 52 % (42), Schatten 51 % (47), Glut 51 % (32), Sturm 50 % (55), Frost 49 % (41), Normal 45 % (22), Sand 43 % (29)

Nach Kampfrolle: Angreifer 57 % (89), Unterstützer 56 % (9), Verteidiger 54 % (46), Allrounder 49 % (52), Sturmläufer 38 % (53), Taktiker 29 % (8)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

statik 55 % (1201 Kämpfe), sporenhaut 53 % (1638 Kämpfe), quellkraft 51 % (2766 Kämpfe), steinhaut 51 % (4377 Kämpfe), notkraft 51 % (7444 Kämpfe), lichthuelle 51 % (1641 Kämpfe), glutpelz 47 % (1522 Kämpfe), nachtjaeger 47 % (1517 Kämpfe), rueckenwind 47 % (1198 Kämpfe), zaeh 42 % (1260 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140      545    96 %       79 %                       64 %
Sonnenernte       Flora       140     1071    95 %       76 %                       57 %
Polarglanz        Frost        95      886    85 %       70 %                       63 %
Donnerschlag      Funke        80     4746    88 %       68 %                       62 %
Tiefenwoge        Flut        140     1668    95 %       64 %                       43 %
Nachtschlund      Schatten    140      430    95 %       64 %                       51 %
Gletscherbruch    Frost       100     2789    83 %       63 %                       48 %
Felslawine        Fels         85    11783    83 %       61 %                       63 %
Prismastrahl      Licht        85       69    91 %       60 %                       40 %
Himmelssturz      Sturm       140     1368    94 %       59 %                       47 %
Moorschlag        Flora        75      321    89 %       59 %                       47 %
Schneetreiben     Frost        80     1356    94 %       59 %                       45 %
Gezeitenbruch     Flut         90     3726    84 %       59 %                       54 %
Ewigfrost         Frost       150       90    92 %       59 %                       58 %
Erdstoß           Fels         70    13696    88 %       58 %                       53 %
Glutsand          Sand         80     1581    94 %       58 %                       54 %
Dornenwald        Flora        85     2093    89 %       58 %                       63 %
Blitznetz         Funke        65     5995    94 %       58 %                       40 %
Treibsand         Sand         75     2292    94 %       57 %                       50 %
Bergsturz         Fels        150      643    90 %       57 %                       51 %
Wurzelgriff       Flora        70     9071    94 %       57 %                       47 %
Eislanze          Frost        75     4091    93 %       56 %                       43 %
Saatregen         Flora        55     3299    94 %       56 %                       60 %
Urkraftstoß       Normal      140      177    92 %       56 %                       39 %
Sturzflut         Flut         75    10761    88 %       56 %                       47 %
Morgenglanz       Licht       150      414    89 %       55 %                       44 %
Flammenrad        Glut         60     4117    93 %       54 %                       43 %
Orkanstoß         Sturm        90     5144    84 %       54 %                       44 %
Feuersturm        Glut         90     2839    85 %       52 %                       41 %
Dünenwalze        Sand        100     2208    84 %       52 %                       46 %
Magmasturz        Glut        140      653    93 %       52 %                       31 %
Zucken            Funke        45     3099    98 %       51 %                       55 %
Mittagsglast      Sand         95     2052    89 %       50 %                       39 %
Finsterklaue      Schatten     75     8413    93 %       50 %                       36 %
Steinwurf         Fels         50     9659    92 %       49 %                       45 %
Lohe              Glut         75     6237    88 %       49 %                       32 %
Wirbelwind        Sturm        75     7770    89 %       48 %                       43 %
Wellenschlag      Flut         60     4668    92 %       48 %                       41 %
Sonnenlanze       Licht        80     6076    89 %       48 %                       43 %
Glutfunke         Glut         45     1788    99 %       47 %                       41 %
Dünenschlag       Sand         45      649    98 %       46 %                       31 %
Sturzflug         Sturm        60     4786    93 %       46 %                       37 %
Eissplitter       Frost        45      941    98 %       45 %                       33 %
Nebelhauch        Schatten     50     2183    95 %       45 %                       30 %
Wüstensturm       Sand        150      332    91 %       44 %                       25 %
Spritzer          Flut         45     3986    99 %       43 %                       39 %
Schattenbiss      Schatten     55     4491    98 %       42 %                       31 %
Sandwirbel        Sand         40      563    99 %       42 %                       26 %
Frosthauch        Frost        40      967    98 %       42 %                       32 %
Böe               Sturm        45     5635    98 %       42 %                       39 %
Lichtstrahl       Licht        55     4389    98 %       41 %                       21 %
Urgewalt          Normal       95     4715    89 %       39 %                       38 %
Blattklinge       Flora        45     6107    99 %       37 %                       35 %
Wuchtschlag       Normal       75     1199    93 %       37 %                       25 %
Rempler           Normal       40     5834    98 %       23 %                       27 %
Kratzer           Normal       40     1976    99 %       22 %                       20 %
Blitzstart        Normal       40     4359    97 %       14 %                       55 %
```

Statusattacken (Einsätze): Heilglanz 3697, Einigeln 3655, Deckung 2896, Knurren 1763, Schlaflied 1451, Starrblick 1189, Nachtschleier 937, Giftsporen 637, Raureif 572, Flimmerluft 339

Kaum oder nie gewählt (unter 40 Einsätze): –

## 5. Zusammenfassung

- 104 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Räumerin Gerd (max 40), Schmiedin Hedda (max 41), Hauer Sten (max 46), Wachender Ulf (max 55), Wachender Bo (max 61), Kameltreiber Yusuf (max 74), Brunnenwächter Omar (max 77), Karawanenwächter Idris (max 78), Glöckner Zaid (max 80), Ruinengräber Hamid (max 83), Spiegeljäger Nadim (max 86), Pilgerin Layla (max 87), Begegnung (max 87), Salzträger Rafiq (max 89), Brunnensucherin Lina (max 90), Begegnung (max 92), Lastträger Yusri (max 95), Begegnung (max 98).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Sprecherin Ragna 16 Runden, Hallenmeisterin Amira 15 Runden.
