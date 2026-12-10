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
Schlittenführer Halvar        world/ysmar.js        3    36   67 %   97 %  100 %     6.8   59 %   
Jägerin Thora                 world/ysmar.js        4    38   59 %   97 %   98 %     8.6   55 %   
Bergmann Krull                story/nachspiel.js    4    40   84 %   95 %  100 %    11.4   59 %   
Räumerin Gerd                 world/ysmar2.js       3    40  100 %  100 %  100 %     6.4   78 %   leicht
Schmiedin Hedda               story/nachspiel.js    4    41   96 %   99 %  100 %    10.0   55 %   leicht
Hallenmeister Eirik           world/ysmar2.js       4    41   78 %   95 %  100 %    10.6   51 %   
Bergführer Torleif            world/ysmar2.js       3    41   91 %   99 %  100 %     7.4   57 %   
Händler Voss                  story/nachspiel.js    5    42   62 %   98 %  100 %    12.8   41 %   
Hornrufer Skalde              world/ysmar2.js       3    42   74 %   95 %   99 %     7.6   55 %   
Hallenmeisterin Solveig       world/ysmar2.js       4    45   70 %   92 %   98 %    10.7   47 %    [nebel]
Hauer Sten                    world/ysmar3.js       2    46  100 %  100 %  100 %     6.2   69 %   leicht
Hüterin Maelis                story/nachspiel.js    6    47   26 %   75 %   93 %    15.8   24 %   
Okan und Hedda                story/nachspiel.js    6    47   35 %   52 %   83 %    15.3   18 %   
Wachende Yrsa                 world/ysmar3.js       3    47   88 %   92 %   98 %     8.7   46 %   
Hallenmeister Bjarki          world/ysmar3.js       5    48   59 %   72 %   81 %    15.0   31 %   
Feuermeister Hakon            world/ysmar3.js       4    49   91 %   97 %  100 %     9.7   48 %   
Hallenmeisterin Ran           world/ysmar3.js       5    53   82 %   92 %   99 %    10.8   39 %    [regen]
Eiswanderer Runolf            world/ysmar4.js       3    53   91 %   97 %  100 %     7.5   51 %   
Fährtenleserin Asa            world/ysmar4.js       3    54   93 %  100 %   99 %     9.1   43 %   
Wachender Ulf                 world/ysmar4.js       3    55   96 %  100 %  100 %     6.2   66 %   leicht
Hallenmeister Torvald         world/ysmar4.js       5    57   78 %   94 %   98 %    11.1   41 %    [sturm]
Steigräumer Sverre            world/ysmar5.js       3    59   92 %   98 %  100 %     6.4   62 %   
Hallenmeisterin Liv           world/ysmar4.js       5    60   75 %   90 %   96 %    14.4   37 %   
Gratgängerin Ronja            world/ysmar5.js       3    60   93 %   98 %   99 %     8.0   57 %   
Wachender Bo                  world/ysmar5.js       3    61   98 %   99 %   99 %     8.2   51 %   leicht
Hallenmeister Arvid           world/ysmar5.js       5    63   60 %   68 %   92 %    12.7   25 %    [sturm]
Wachmeisterin Sigrun          world/ysmar5.js       5    66   73 %   94 %   99 %    11.5   42 %   
Feuermeister Hakon            world/ysmar6.js       5    69   78 %   97 %   99 %    10.9   46 %   
Abt Vetle                     world/ysmar6.js       5    70   89 %   95 %   96 %    14.7   35 %   
Wachmeisterin Sigrun          world/ysmar6.js       5    71   49 %   65 %   76 %    12.9   23 %   
Kameltreiber Yusuf            world/solmere.js      3    74  100 %  100 %  100 %     6.5   75 %   leicht
Sprecherin Ragna              world/ysmar6.js       6    74   44 %   64 %   72 %    15.3   13 %   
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
Hallenmeister Tarek           world/solmere3.js     5    90   66 %   83 %   81 %    13.8   24 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Hjarnir 96 %, Sturmmanta 95 %, Gezeitenross 93 %, Blitzleviathan 93 %, Weltensegler 90 %, Klingenfürstin 87 %, Mangrovendrache 87 %, Sternmeduse 86 %, Moorahn 84 %, Scherenkönig 83 %

Schwächste: Pelzling 2 %, Körnling 8 %, Schluchtflatter 9 %, Hoppling 12 %, Schollenkneifer 13 %, Flockenfink 15 %, Zunderwelpe 15 %, Flockel 15 %, Krugmolch 15 %, Eisstint 16 %

Nach Typ: Fels 59 % (62), Funke 56 % (29), Flora 56 % (32), Flut 56 % (64), Licht 54 % (39), Schatten 53 % (47), Sturm 50 % (53), Glut 49 % (29), Frost 46 % (41), Sand 43 % (24), Normal 42 % (22)

Nach Kampfrolle: Unterstützer 59 % (9), Angreifer 54 % (85), Verteidiger 54 % (42), Allrounder 50 % (50), Taktiker 41 % (8), Sturmläufer 40 % (52)

### Level 50

Stärkste: Blitzleviathan 94 %, Sturmmanta 94 %, Himmelsgrat 93 %, Donneraal 89 %, Gezeitenross 87 %, Nordschwinge 86 %, Silberhecht 85 %, Lunarflosse 85 %, Urwaldhirsch 84 %, Sonnenwächter 83 %

Schwächste: Pelzling 0 %, Flockel 2 %, Summling 9 %, Höckerling 10 %, Glimmko 11 %, Flockenfink 12 %, Gratling 12 %, Schilfnatter 13 %, Dünenotter 13 %, Glanzling 14 %

Nach Typ: Fels 60 % (62), Flut 56 % (64), Funke 56 % (29), Licht 53 % (39), Flora 53 % (32), Schatten 51 % (47), Sturm 49 % (53), Glut 49 % (29), Frost 48 % (41), Normal 45 % (22), Sand 44 % (24)

Nach Kampfrolle: Verteidiger 56 % (42), Angreifer 55 % (85), Unterstützer 53 % (9), Allrounder 49 % (50), Sturmläufer 40 % (52), Taktiker 33 % (8)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

statik 53 % (1232 Kämpfe), sporenhaut 52 % (1482 Kämpfe), notkraft 52 % (7022 Kämpfe), lichthuelle 52 % (1563 Kämpfe), quellkraft 52 % (2759 Kämpfe), steinhaut 50 % (4166 Kämpfe), rueckenwind 46 % (1145 Kämpfe), nachtjaeger 46 % (1551 Kämpfe), glutpelz 45 % (1399 Kämpfe), zaeh 41 % (1235 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140      520    96 %       78 %                       63 %
Sonnenernte       Flora       140      705    94 %       75 %                       57 %
Polarglanz        Frost        95      880    88 %       71 %                       61 %
Donnerschlag      Funke        80     4066    88 %       70 %                       64 %
Ewigfrost         Frost       150       96    83 %       69 %                       57 %
Nachtschlund      Schatten    140      398    94 %       67 %                       53 %
Prismastrahl      Licht        85       71    93 %       64 %                       47 %
Gletscherbruch    Frost       100     2761    85 %       63 %                       48 %
Felslawine        Fels         85     9320    83 %       63 %                       65 %
Schneetreiben     Frost        80     1265    92 %       62 %                       44 %
Tiefenwoge        Flut        140     1343    95 %       61 %                       42 %
Dornenwald        Flora        85     1409    90 %       60 %                       63 %
Bergsturz         Fels        150      458    90 %       60 %                       57 %
Gezeitenbruch     Flut         90     3082    85 %       60 %                       53 %
Glutsand          Sand         80      805    95 %       60 %                       55 %
Himmelssturz      Sturm       140      988    94 %       59 %                       44 %
Treibsand         Sand         75     1267    93 %       58 %                       52 %
Erdstoß           Fels         70    12672    88 %       58 %                       53 %
Moorschlag        Flora        75      304    89 %       58 %                       46 %
Blitznetz         Funke        65     5995    93 %       58 %                       40 %
Urkraftstoß       Normal      140      145    93 %       58 %                       47 %
Wurzelgriff       Flora        70     7024    94 %       57 %                       45 %
Sturzflut         Flut         75     9205    89 %       56 %                       46 %
Orkanstoß         Sturm        90     3508    85 %       55 %                       46 %
Eislanze          Frost        75     4010    93 %       55 %                       44 %
Flammenrad        Glut         60     3998    94 %       55 %                       44 %
Saatregen         Flora        55     2913    94 %       54 %                       56 %
Magmasturz        Glut        140      547    95 %       54 %                       31 %
Morgenglanz       Licht       150      383    90 %       54 %                       42 %
Dünenwalze        Sand        100     1252    83 %       53 %                       50 %
Feuersturm        Glut         90     2283    85 %       53 %                       41 %
Steinwurf         Fels         50     8328    93 %       51 %                       49 %
Zucken            Funke        45     3077    98 %       51 %                       55 %
Finsterklaue      Schatten     75     6932    93 %       51 %                       37 %
Mittagsglast      Sand         95     1573    88 %       50 %                       40 %
Lohe              Glut         75     5840    89 %       50 %                       34 %
Wirbelwind        Sturm        75     6871    89 %       49 %                       42 %
Glutfunke         Glut         45     1759    99 %       48 %                       42 %
Wellenschlag      Flut         60     4344    92 %       48 %                       42 %
Sonnenlanze       Licht        80     4984    89 %       47 %                       43 %
Sturzflug         Sturm        60     4504    94 %       47 %                       38 %
Eissplitter       Frost        45     1011    99 %       45 %                       30 %
Nebelhauch        Schatten     50     2174    95 %       45 %                       30 %
Dünenschlag       Sand         45      480    98 %       44 %                       27 %
Spritzer          Flut         45     3801    98 %       43 %                       40 %
Sandwirbel        Sand         40      480    98 %       43 %                       29 %
Schattenbiss      Schatten     55     4246    98 %       43 %                       31 %
Wüstensturm       Sand        150      272    91 %       42 %                       22 %
Frosthauch        Frost        40      988    98 %       41 %                       31 %
Böe               Sturm        45     5750    98 %       41 %                       39 %
Lichtstrahl       Licht        55     3713    98 %       41 %                       22 %
Wuchtschlag       Normal       75     1023    94 %       39 %                       27 %
Urgewalt          Normal       95     3824    88 %       39 %                       38 %
Blattklinge       Flora        45     5919    99 %       37 %                       35 %
Rempler           Normal       40     5852    98 %       23 %                       27 %
Kratzer           Normal       40     1966    99 %       22 %                       19 %
Blitzstart        Normal       40     4134    97 %       14 %                       55 %
```

Statusattacken (Einsätze): Einigeln 3468, Heilglanz 2628, Deckung 2511, Knurren 1723, Schlaflied 1527, Starrblick 1198, Nachtschleier 872, Giftsporen 582, Raureif 525, Flimmerluft 192

Kaum oder nie gewählt (unter 40 Einsätze): –

## 5. Zusammenfassung

- 90 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Räumerin Gerd (max 40), Schmiedin Hedda (max 41), Hauer Sten (max 46), Wachender Ulf (max 55), Wachender Bo (max 61), Kameltreiber Yusuf (max 74), Brunnenwächter Omar (max 77), Karawanenwächter Idris (max 78), Glöckner Zaid (max 80), Ruinengräber Hamid (max 83), Spiegeljäger Nadim (max 86), Pilgerin Layla (max 87), Begegnung (max 87).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Sprecherin Ragna 15 Runden, Okan und Hedda 15 Runden.
