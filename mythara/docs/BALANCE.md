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
Schlittenführer Halvar        world/ysmar.js        3    36   71 %   97 %  100 %     7.5   56 %   
Jägerin Thora                 world/ysmar.js        4    38   57 %   91 %   98 %     8.7   50 %   
Bergmann Krull                story/nachspiel.js    4    40   84 %   95 %  100 %    11.4   59 %   
Räumerin Gerd                 world/ysmar2.js       3    40  100 %  100 %  100 %     6.5   81 %   leicht
Schmiedin Hedda               story/nachspiel.js    4    41   96 %   99 %  100 %    10.0   55 %   leicht
Hallenmeister Eirik           world/ysmar2.js       4    41   79 %   98 %   99 %    10.7   55 %   
Bergführer Torleif            world/ysmar2.js       3    41   85 %  100 %  100 %     7.4   58 %   
Händler Voss                  story/nachspiel.js    5    42   62 %   98 %  100 %    12.8   41 %   
Hornrufer Skalde              world/ysmar2.js       3    42   75 %   97 %  100 %     7.2   56 %   
Hallenmeisterin Solveig       world/ysmar2.js       4    45   74 %   97 %   99 %    10.9   48 %    [nebel]
Hauer Sten                    world/ysmar3.js       2    46   99 %  100 %  100 %     6.0   69 %   leicht
Hüterin Maelis                story/nachspiel.js    6    47   26 %   75 %   93 %    15.8   24 %   
Okan und Hedda                story/nachspiel.js    6    47   35 %   52 %   83 %    15.3   18 %   
Wachende Yrsa                 world/ysmar3.js       3    47   90 %   91 %   99 %     8.5   47 %   
Hallenmeister Bjarki          world/ysmar3.js       5    48   58 %   70 %   89 %    14.6   32 %   
Feuermeister Hakon            world/ysmar3.js       4    49   93 %   97 %   99 %     9.5   51 %   
Hallenmeisterin Ran           world/ysmar3.js       5    53   83 %   94 %  100 %    11.2   39 %    [regen]
Eiswanderer Runolf            world/ysmar4.js       3    53   94 %   99 %  100 %     7.3   54 %   
Fährtenleserin Asa            world/ysmar4.js       3    54   93 %   98 %   99 %     9.0   43 %   
Wachender Ulf                 world/ysmar4.js       3    55   98 %  100 %  100 %     6.0   69 %   leicht
Hallenmeister Torvald         world/ysmar4.js       5    57   82 %   93 %   98 %    11.3   37 %    [sturm]
Steigräumer Sverre            world/ysmar5.js       3    59   94 %   99 %  100 %     6.4   61 %   
Hallenmeisterin Liv           world/ysmar4.js       5    60   80 %   91 %   98 %    14.1   38 %   
Gratgängerin Ronja            world/ysmar5.js       3    60   92 %   97 %   98 %     8.6   53 %   
Wachender Bo                  world/ysmar5.js       3    61   96 %   99 %   99 %     8.2   52 %   leicht
Hallenmeister Arvid           world/ysmar5.js       5    63   62 %   71 %   93 %    12.2   27 %    [sturm]
Wachmeisterin Sigrun          world/ysmar5.js       5    66   78 %   89 %   96 %    11.5   40 %   
Feuermeister Hakon            world/ysmar6.js       5    69   83 %   95 %   98 %    11.1   46 %   
Abt Vetle                     world/ysmar6.js       5    70   92 %   98 %   99 %    14.9   35 %   
Wachmeisterin Sigrun          world/ysmar6.js       5    71   49 %   81 %   82 %    12.2   31 %   
Kameltreiber Yusuf            world/solmere.js      3    74  100 %  100 %  100 %     6.5   75 %   leicht
Sprecherin Ragna              world/ysmar6.js       6    74   33 %   58 %   74 %    15.4   13 %   
Falknerin Samira              world/solmere.js      4    76   77 %   93 %   95 %    11.6   31 %   
Brunnenwächter Omar           world/solmere.js      3    77   99 %  100 %  100 %     5.2   72 %   leicht
Karawanenwächter Idris        world/solmere2.js     3    78  100 %  100 %  100 %     6.2   82 %   leicht
Dattelpflückerin Mona         world/solmere2.js     3    79   86 %   94 %   98 %     9.4   44 %   
Glöckner Zaid                 world/solmere2.js     3    80   97 %   98 %   98 %     7.0   59 %   leicht
Hallenmeister Rashid          world/solmere2.js     5    81   85 %   95 %   98 %    11.3   50 %   
Hallenmeisterin Naila         world/solmere2.js     5    84   68 %   89 %   93 %    13.3   27 %    [regen]
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Blitzleviathan 96 %, Hjarnir 95 %, Sturmmanta 93 %, Donnerhorn 88 %, Monsununke 84 %, Stalagmor 84 %, Mangrovendrache 83 %, Himmelsgrat 83 %, Erzsalamander 83 %, Maregon 82 %

Schwächste: Pelzling 2 %, Schneehupf 9 %, Staubteufel 9 %, Körnling 11 %, Glimmko 12 %, Glutohr 13 %, Dünenotter 13 %, Summling 13 %, Stachelkorn 13 %, Wellox 13 %

Nach Typ: Fels 60 % (60), Flora 57 % (32), Flut 56 % (64), Funke 55 % (29), Schatten 54 % (43), Licht 53 % (37), Sturm 50 % (51), Glut 50 % (29), Frost 46 % (41), Normal 42 % (22), Sand 37 % (22)

Nach Kampfrolle: Unterstützer 60 % (9), Verteidiger 55 % (40), Angreifer 55 % (82), Allrounder 50 % (50), Sturmläufer 38 % (51), Taktiker 38 % (8)

### Level 50

Stärkste: Firnkoloss 96 %, Blitzleviathan 95 %, Urwaldhirsch 92 %, Sturmmanta 89 %, Hjarnir 88 %, Gezeitenross 87 %, Torfkoloss 85 %, Stalagmor 85 %, Scherenkönig 84 %, Mangrovendrache 84 %

Schwächste: Pelzling 2 %, Flatterik 5 %, Stachelkorn 7 %, Quellmolch 7 %, Staubspatz 8 %, Dünenotter 9 %, Wispel 11 %, Flockel 11 %, Glimmermotte 11 %, Körnling 12 %

Nach Typ: Fels 61 % (60), Flut 55 % (64), Flora 54 % (32), Licht 54 % (37), Funke 54 % (29), Glut 52 % (29), Schatten 52 % (43), Sturm 50 % (51), Frost 49 % (41), Normal 46 % (22), Sand 41 % (22)

Nach Kampfrolle: Unterstützer 58 % (9), Verteidiger 57 % (40), Angreifer 55 % (82), Allrounder 49 % (50), Sturmläufer 40 % (51), Taktiker 34 % (8)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

sporenhaut 55 % (1433 Kämpfe), quellkraft 52 % (2782 Kämpfe), notkraft 51 % (6883 Kämpfe), statik 51 % (1214 Kämpfe), steinhaut 49 % (4043 Kämpfe), lichthuelle 49 % (1456 Kämpfe), rueckenwind 49 % (1080 Kämpfe), glutpelz 48 % (1381 Kämpfe), nachtjaeger 47 % (1384 Kämpfe), zaeh 45 % (1276 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140      537    94 %       77 %                       64 %
Sonnenernte       Flora       140      481    95 %       75 %                       55 %
Polarglanz        Frost        95      824    89 %       71 %                       61 %
Donnerschlag      Funke        80     3779    88 %       70 %                       63 %
Ewigfrost         Frost       150       79    90 %       69 %                       65 %
Nachtschlund      Schatten    140      321    95 %       68 %                       55 %
Magmasturz        Glut        140      375    93 %       65 %                       44 %
Felslawine        Fels         85     7995    83 %       64 %                       66 %
Gletscherbruch    Frost       100     2776    84 %       63 %                       50 %
Tiefenwoge        Flut        140     1188    94 %       62 %                       42 %
Bergsturz         Fels        150      354    91 %       62 %                       57 %
Glutsand          Sand         80      411    94 %       61 %                       55 %
Gezeitenbruch     Flut         90     2686    84 %       61 %                       57 %
Moorschlag        Flora        75      336    89 %       60 %                       48 %
Prismastrahl      Licht        85       70    93 %       60 %                       45 %
Himmelssturz      Sturm       140      780    95 %       60 %                       46 %
Treibsand         Sand         75      954    93 %       59 %                       51 %
Schneetreiben     Frost        80     1329    94 %       59 %                       43 %
Erdstoß           Fels         70    12303    88 %       59 %                       54 %
Urkraftstoß       Normal      140      112    92 %       59 %                       39 %
Dornenwald        Flora        85      959    89 %       59 %                       65 %
Blitznetz         Funke        65     5970    94 %       58 %                       40 %
Wurzelgriff       Flora        70     5903    93 %       57 %                       46 %
Sturzflut         Flut         75     8176    89 %       57 %                       47 %
Eislanze          Frost        75     3976    92 %       56 %                       44 %
Orkanstoß         Sturm        90     2862    84 %       55 %                       48 %
Flammenrad        Glut         60     3970    93 %       55 %                       44 %
Saatregen         Flora        55     2708    93 %       55 %                       55 %
Dünenwalze        Sand        100      978    84 %       53 %                       49 %
Morgenglanz       Licht       150      255    87 %       53 %                       40 %
Feuersturm        Glut         90     2105    85 %       52 %                       40 %
Finsterklaue      Schatten     75     5277    93 %       52 %                       36 %
Zucken            Funke        45     3093    98 %       51 %                       54 %
Steinwurf         Fels         50     8642    92 %       50 %                       47 %
Lohe              Glut         75     5660    88 %       50 %                       35 %
Wirbelwind        Sturm        75     6618    89 %       50 %                       42 %
Glutfunke         Glut         45     1758    99 %       48 %                       42 %
Wellenschlag      Flut         60     4204    92 %       48 %                       41 %
Sonnenlanze       Licht        80     3858    89 %       48 %                       41 %
Sturzflug         Sturm        60     4343    93 %       47 %                       38 %
Eissplitter       Frost        45      945    98 %       46 %                       33 %
Dünenschlag       Sand         45      423   100 %       45 %                       27 %
Nebelhauch        Schatten     50     2154    95 %       45 %                       32 %
Mittagsglast      Sand         95      375    90 %       44 %                       40 %
Spritzer          Flut         45     3818    99 %       43 %                       40 %
Schattenbiss      Schatten     55     3959    98 %       43 %                       31 %
Lichtstrahl       Licht        55     3298    99 %       43 %                       23 %
Wüstensturm       Sand        150      227    90 %       42 %                       22 %
Böe               Sturm        45     5758    98 %       41 %                       38 %
Sandwirbel        Sand         40      345   100 %       41 %                       23 %
Frosthauch        Frost        40      935    98 %       40 %                       29 %
Wuchtschlag       Normal       75     1057    95 %       38 %                       26 %
Urgewalt          Normal       95     3298    89 %       38 %                       38 %
Blattklinge       Flora        45     6015    99 %       37 %                       35 %
Rempler           Normal       40     5865    98 %       23 %                       27 %
Kratzer           Normal       40     1966    99 %       22 %                       19 %
Blitzstart        Normal       40     4002    97 %       14 %                       55 %
```

Statusattacken (Einsätze): Einigeln 3404, Heilglanz 2311, Deckung 2045, Knurren 1658, Schlaflied 1400, Starrblick 1170, Nachtschleier 928, Giftsporen 587, Raureif 511, Flimmerluft 158

Kaum oder nie gewählt (unter 40 Einsätze): –

## 5. Zusammenfassung

- 82 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Räumerin Gerd (max 40), Schmiedin Hedda (max 41), Hauer Sten (max 46), Wachender Ulf (max 55), Wachender Bo (max 61), Kameltreiber Yusuf (max 74), Brunnenwächter Omar (max 77), Karawanenwächter Idris (max 78), Glöckner Zaid (max 80).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Sprecherin Ragna 15 Runden, Okan und Hedda 15 Runden.
