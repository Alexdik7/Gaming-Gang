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
Schlittenführer Halvar        world/ysmar.js        3    36   73 %   92 %  100 %     7.6   57 %   
Jägerin Thora                 world/ysmar.js        4    38   52 %   97 %  100 %     8.7   55 %   
Bergmann Krull                story/nachspiel.js    4    40   84 %   95 %  100 %    11.4   59 %   
Räumerin Gerd                 world/ysmar2.js       3    40  100 %  100 %  100 %     6.5   79 %   leicht
Schmiedin Hedda               story/nachspiel.js    4    41   96 %   99 %  100 %    10.0   55 %   leicht
Hallenmeister Eirik           world/ysmar2.js       4    41   78 %   95 %   98 %    10.7   51 %   
Bergführer Torleif            world/ysmar2.js       3    41   92 %   98 %   99 %     7.3   59 %   
Händler Voss                  story/nachspiel.js    5    42   62 %   98 %  100 %    12.8   41 %   
Hornrufer Skalde              world/ysmar2.js       3    42   78 %   95 %   99 %     7.3   56 %   
Hallenmeisterin Solveig       world/ysmar2.js       4    45   78 %   93 %   95 %    10.8   48 %    [nebel]
Hauer Sten                    world/ysmar3.js       2    46  100 %  100 %  100 %     6.2   69 %   leicht
Hüterin Maelis                story/nachspiel.js    6    47   26 %   75 %   93 %    15.8   24 %   
Okan und Hedda                story/nachspiel.js    6    47   35 %   52 %   83 %    15.3   18 %   
Wachende Yrsa                 world/ysmar3.js       3    47   93 %   95 %   98 %     8.5   47 %   
Hallenmeister Bjarki          world/ysmar3.js       5    48   63 %   79 %   90 %    15.0   33 %   
Feuermeister Hakon            world/ysmar3.js       4    49   94 %   98 %  100 %     9.8   47 %   
Hallenmeisterin Ran           world/ysmar3.js       5    53   78 %   91 %  100 %    11.0   38 %    [regen]
Eiswanderer Runolf            world/ysmar4.js       3    53   94 %   98 %  100 %     7.3   54 %   
Fährtenleserin Asa            world/ysmar4.js       3    54   93 %   96 %   98 %     8.7   44 %   
Wachender Ulf                 world/ysmar4.js       3    55   96 %   99 %  100 %     6.3   67 %   leicht
Hallenmeister Torvald         world/ysmar4.js       5    57   77 %   91 %   95 %    11.0   37 %    [sturm]
Steigräumer Sverre            world/ysmar5.js       3    59   98 %  100 %  100 %     6.4   61 %   leicht
Hallenmeisterin Liv           world/ysmar4.js       5    60   76 %   91 %   98 %    13.8   37 %   
Gratgängerin Ronja            world/ysmar5.js       3    60   94 %   98 %   98 %     7.9   58 %   
Wachender Bo                  world/ysmar5.js       3    61   98 %   99 %  100 %     8.0   53 %   leicht
Hallenmeister Arvid           world/ysmar5.js       5    63   61 %   78 %   91 %    12.3   29 %    [sturm]
Wachmeisterin Sigrun          world/ysmar5.js       5    66   70 %   92 %   99 %    11.3   43 %   
Feuermeister Hakon            world/ysmar6.js       5    69   79 %   96 %  100 %    11.4   41 %   
Abt Vetle                     world/ysmar6.js       5    70   88 %   94 %  100 %    14.4   34 %   
Wachmeisterin Sigrun          world/ysmar6.js       5    71   64 %   73 %   84 %    12.4   29 %   
Kameltreiber Yusuf            world/solmere.js      3    74  100 %  100 %  100 %     6.5   75 %   leicht
Sprecherin Ragna              world/ysmar6.js       6    74   44 %   61 %   73 %    15.4   15 %   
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
Großglöckner Harun            world/solmere6.js     5   100   69 %   88 %   93 %    12.3   29 %   
Hallenmeister Tarek           world/solmere6.js     5   100   55 %   72 %   83 %    13.8   22 %   
Hallenmeisterin Amira         world/solmere6.js     5   100   46 %   65 %   81 %    15.5   20 %   
Stundenmeisterin Zafira       world/solmere6.js     6   100   59 %   78 %   93 %    15.8   23 %   
Begegnung                     world/solmere6.js     1   100  100 %  100 %  100 %     5.5   75 %   leicht
Begegnung                     world/solmere6.js     1   100  100 %  100 %  100 %     5.1   76 %   leicht
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Hjarnir 95 %, Blitzleviathan 90 %, Atollwächter 90 %, Scherenkönig 89 %, Himmelsgrat 88 %, Sturmmanta 87 %, Solvane 87 %, Donnerhorn 86 %, Urwaldhirsch 84 %, Hainkoloss 83 %

Schwächste: Pelzling 2 %, Dünenotter 7 %, Summling 9 %, Zunderwelpe 11 %, Tropfling 11 %, Hoppling 13 %, Zwickling 13 %, Reifkäfer 14 %, Grubenflatter 15 %, Oasenbarbe 15 %

Nach Typ: Fels 60 % (64), Flut 55 % (66), Flora 55 % (34), Licht 55 % (43), Funke 54 % (31), Schatten 53 % (47), Sturm 49 % (55), Glut 48 % (32), Frost 46 % (41), Sand 42 % (30), Normal 40 % (22)

Nach Kampfrolle: Unterstützer 60 % (9), Angreifer 55 % (89), Verteidiger 54 % (46), Allrounder 49 % (53), Sturmläufer 38 % (53), Taktiker 37 % (8)

### Level 50

Stärkste: Hjarnir 95 %, Sturmmanta 92 %, Blitzleviathan 91 %, Lunarflosse 86 %, Urwaldhirsch 86 %, Scherenkönig 84 %, Firnkoloss 83 %, Himmelsgrat 82 %, Kraterhirsch 81 %, Donneraal 81 %

Schwächste: Pelzling 2 %, Glimmko 5 %, Rußfalter 8 %, Staubspatz 9 %, Summling 10 %, Nebelluchs 11 %, Zischel 12 %, Staubteufel 12 %, Flockel 12 %, Glutohr 12 %

Nach Typ: Fels 59 % (64), Flut 56 % (66), Licht 56 % (43), Funke 54 % (31), Flora 53 % (34), Glut 50 % (32), Schatten 50 % (47), Sturm 49 % (55), Frost 48 % (41), Normal 45 % (22), Sand 45 % (30)

Nach Kampfrolle: Angreifer 55 % (89), Unterstützer 55 % (9), Verteidiger 54 % (46), Allrounder 49 % (53), Sturmläufer 39 % (53), Taktiker 38 % (8)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

lichthuelle 53 % (1766 Kämpfe), quellkraft 53 % (2689 Kämpfe), sporenhaut 52 % (1644 Kämpfe), statik 52 % (1199 Kämpfe), notkraft 51 % (7456 Kämpfe), rueckenwind 49 % (1178 Kämpfe), steinhaut 49 % (4447 Kämpfe), nachtjaeger 46 % (1503 Kämpfe), glutpelz 45 % (1496 Kämpfe), zaeh 42 % (1288 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140      579    95 %       77 %                       63 %
Polarglanz        Frost        95      896    90 %       73 %                       64 %
Sonnenernte       Flora       140     1302    95 %       73 %                       54 %
Donnerschlag      Funke        80     5017    88 %       66 %                       61 %
Tiefenwoge        Flut        140     1728    95 %       66 %                       45 %
Nachtschlund      Schatten    140      436    96 %       65 %                       53 %
Gletscherbruch    Frost       100     2762    84 %       63 %                       48 %
Ewigfrost         Frost       150       72    89 %       62 %                       64 %
Himmelssturz      Sturm       140     1527    95 %       62 %                       51 %
Schneetreiben     Frost        80     1215    92 %       61 %                       44 %
Felslawine        Fels         85    12639    83 %       61 %                       64 %
Morgenglanz       Licht       150      584    90 %       60 %                       47 %
Gezeitenbruch     Flut         90     4178    85 %       60 %                       54 %
Erdstoß           Fels         70    14073    88 %       58 %                       52 %
Moorschlag        Flora        75      322    89 %       58 %                       48 %
Glutsand          Sand         80     1777    93 %       58 %                       54 %
Bergsturz         Fels        150      738    91 %       58 %                       48 %
Dornenwald        Flora        85     2671    89 %       58 %                       62 %
Treibsand         Sand         75     2455    94 %       58 %                       51 %
Blitznetz         Funke        65     6023    94 %       57 %                       40 %
Sturzflut         Flut         75    10889    89 %       56 %                       48 %
Wurzelgriff       Flora        70    10035    94 %       56 %                       47 %
Saatregen         Flora        55     3421    94 %       56 %                       60 %
Eislanze          Frost        75     4089    92 %       55 %                       43 %
Urkraftstoß       Normal      140      180    96 %       55 %                       39 %
Flammenrad        Glut         60     4152    93 %       54 %                       43 %
Dünenwalze        Sand        100     2732    83 %       54 %                       48 %
Orkanstoß         Sturm        90     6056    84 %       53 %                       44 %
Prismastrahl      Licht        85      110    95 %       53 %                       35 %
Feuersturm        Glut         90     3013    85 %       52 %                       41 %
Zucken            Funke        45     3101    97 %       51 %                       55 %
Steinwurf         Fels         50     8921    93 %       50 %                       49 %
Finsterklaue      Schatten     75     9423    93 %       50 %                       36 %
Mittagsglast      Sand         95     2846    89 %       50 %                       38 %
Sonnenlanze       Licht        80     6642    89 %       49 %                       44 %
Wellenschlag      Flut         60     4634    93 %       48 %                       43 %
Lohe              Glut         75     6412    89 %       48 %                       33 %
Glutfunke         Glut         45     1807    99 %       48 %                       40 %
Wirbelwind        Sturm        75     8123    89 %       48 %                       44 %
Sturzflug         Sturm        60     4872    93 %       46 %                       38 %
Eissplitter       Frost        45     1164    98 %       46 %                       28 %
Dünenschlag       Sand         45      648    99 %       46 %                       25 %
Wüstensturm       Sand        150      370    92 %       45 %                       26 %
Magmasturz        Glut        140      749    95 %       45 %                       24 %
Nebelhauch        Schatten     50     2198    95 %       45 %                       31 %
Spritzer          Flut         45     3992    99 %       44 %                       40 %
Lichtstrahl       Licht        55     4110    99 %       43 %                       23 %
Sandwirbel        Sand         40      570   100 %       43 %                       26 %
Frosthauch        Frost        40      925    98 %       42 %                       32 %
Schattenbiss      Schatten     55     4469    98 %       42 %                       31 %
Böe               Sturm        45     5698    98 %       42 %                       39 %
Wuchtschlag       Normal       75     1134    94 %       38 %                       25 %
Urgewalt          Normal       95     5142    89 %       38 %                       38 %
Blattklinge       Flora        45     6115    99 %       37 %                       34 %
Ringen            Normal       30       56    98 %       30 %                       22 %
Rempler           Normal       40     5870    98 %       23 %                       27 %
Kratzer           Normal       40     1977    99 %       22 %                       19 %
Blitzstart        Normal       40     4565    97 %       14 %                       55 %
```

Statusattacken (Einsätze): Einigeln 3669, Deckung 3261, Heilglanz 2965, Knurren 1748, Schlaflied 1392, Starrblick 1261, Giftsporen 921, Nachtschleier 896, Raureif 528, Flimmerluft 460

Kaum oder nie gewählt (unter 40 Einsätze): –

## 5. Zusammenfassung

- 110 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Räumerin Gerd (max 40), Schmiedin Hedda (max 41), Hauer Sten (max 46), Wachender Ulf (max 55), Steigräumer Sverre (max 59), Wachender Bo (max 61), Kameltreiber Yusuf (max 74), Brunnenwächter Omar (max 77), Karawanenwächter Idris (max 78), Glöckner Zaid (max 80), Ruinengräber Hamid (max 83), Spiegeljäger Nadim (max 86), Pilgerin Layla (max 87), Begegnung (max 87), Salzträger Rafiq (max 89), Brunnensucherin Lina (max 90), Begegnung (max 92), Lastträger Yusri (max 95), Begegnung (max 98), Begegnung (max 100), Begegnung (max 100).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Stundenmeisterin Zafira 16 Runden, Hallenmeisterin Amira 16 Runden.
