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
Schmiedin Hedda               story/nachspiel.js    4    41   96 %   99 %  100 %    10.0   55 %   leicht
Händler Voss                  story/nachspiel.js    5    42   62 %   98 %  100 %    12.8   41 %   
Hüterin Maelis                story/nachspiel.js    6    47   26 %   75 %   93 %    15.8   24 %   
Okan und Hedda                story/nachspiel.js    6    47   35 %   52 %   83 %    15.3   18 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Blitzleviathan 94 %, Scherenkönig 91 %, Himmelsgrat 89 %, Sturmmanta 88 %, Hainkoloss 85 %, Molenkoloss 84 %, Mangrovendrache 83 %, Moorahn 82 %, Donnerhorn 80 %, Gezeitenross 80 %

Schwächste: Pelzling 0 %, Nordschein 7 %, Summling 8 %, Quellmolch 9 %, Wispel 10 %, Glimmko 11 %, Flockel 11 %, Dornschrecke 12 %, Wirbelin 13 %, Schlickling 14 %

Nach Typ: Fels 61 % (49), Funke 57 % (23), Schatten 57 % (31), Flora 55 % (27), Flut 54 % (49), Licht 51 % (28), Sturm 50 % (38), Glut 48 % (24), Frost 41 % (15), Normal 38 % (16)

Nach Kampfrolle: Unterstützer 61 % (7), Verteidiger 60 % (26), Angreifer 51 % (63), Allrounder 49 % (34), Taktiker 42 % (6), Sturmläufer 40 % (36)

### Level 50

Stärkste: Gezeitenross 92 %, Sturmmanta 90 %, Blitzleviathan 89 %, Himmelsgrat 88 %, Mangrovendrache 86 %, Lunarflosse 84 %, Donnerhorn 83 %, Urbock 83 %, Atollwächter 83 %, Urwaldwyrm 82 %

Schwächste: Pelzling 0 %, Tropfling 6 %, Laternchen 8 %, Hoppling 9 %, Glutling 9 %, Frostflosse 10 %, Zischel 10 %, Flockel 11 %, Reifwelpe 12 %, Flimmerechse 12 %

Nach Typ: Fels 61 % (49), Flut 55 % (49), Licht 55 % (28), Funke 54 % (23), Flora 53 % (27), Schatten 53 % (31), Glut 49 % (24), Sturm 49 % (38), Normal 44 % (16), Frost 41 % (15)

Nach Kampfrolle: Unterstützer 63 % (7), Verteidiger 59 % (26), Angreifer 53 % (63), Allrounder 49 % (34), Sturmläufer 38 % (36), Taktiker 37 % (6)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

steinhaut 54 % (2295 Kämpfe), quellkraft 53 % (1745 Kämpfe), statik 53 % (1078 Kämpfe), sporenhaut 53 % (1237 Kämpfe), notkraft 51 % (4954 Kämpfe), lichthuelle 49 % (1064 Kämpfe), nachtjaeger 47 % (989 Kämpfe), rueckenwind 45 % (786 Kämpfe), glutpelz 43 % (1277 Kämpfe), zaeh 40 % (981 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Nachtschlund      Schatten    140       87    95 %       77 %                       53 %
Himmelssturz      Sturm       140      153    93 %       77 %                       65 %
Morgenglanz       Licht       150       48    85 %       74 %                       56 %
Polarglanz        Frost        95      102    84 %       72 %                       47 %
Donnerschlag      Funke        80     1068    88 %       68 %                       58 %
Sonnenernte       Flora       140      145    96 %       67 %                       39 %
Dornenwald        Flora        85      412    88 %       66 %                       59 %
Bergsturz         Fels        150       47    94 %       65 %                       50 %
Orkanstoß         Sturm        90      633    85 %       64 %                       52 %
Felslawine        Fels         85     1896    84 %       62 %                       58 %
Gletscherbruch    Frost       100      104    78 %       61 %                       47 %
Magmasturz        Glut        140      123    89 %       60 %                       35 %
Prismastrahl      Licht        85       74    92 %       60 %                       56 %
Tiefenwoge        Flut        140      125    95 %       59 %                       38 %
Moorschlag        Flora        75      337    90 %       59 %                       48 %
Blitznetz         Funke        65     5772    94 %       58 %                       39 %
Eislanze          Frost        75      353    93 %       57 %                       44 %
Finsterklaue      Schatten     75     2144    91 %       56 %                       38 %
Wurzelgriff       Flora        70     3333    93 %       56 %                       38 %
Feuersturm        Glut         90      542    87 %       55 %                       44 %
Schneetreiben     Frost        80      640    93 %       55 %                       33 %
Gezeitenbruch     Flut         90     1348    85 %       55 %                       48 %
Erdstoß           Fels         70     8869    88 %       54 %                       50 %
Flammenrad        Glut         60     3359    93 %       54 %                       43 %
Saatregen         Flora        55     2266    94 %       54 %                       50 %
Sturzflut         Flut         75     5599    89 %       52 %                       40 %
Sonnenlanze       Licht        80     1755    90 %       52 %                       43 %
Zucken            Funke        45     2920    98 %       51 %                       56 %
Steinwurf         Fels         50     6921    92 %       50 %                       47 %
Wirbelwind        Sturm        75     4617    88 %       49 %                       37 %
Sturzflug         Sturm        60     3498    93 %       48 %                       38 %
Glutfunke         Glut         45     1637    99 %       47 %                       42 %
Urgewalt          Normal       95      967    87 %       47 %                       40 %
Lohe              Glut         75     3717    89 %       46 %                       29 %
Wellenschlag      Flut         60     3386    92 %       45 %                       36 %
Schattenbiss      Schatten     55     2798    97 %       44 %                       34 %
Nebelhauch        Schatten     50     1716    96 %       43 %                       30 %
Spritzer          Flut         45     3533    99 %       42 %                       40 %
Böe               Sturm        45     5533    98 %       41 %                       39 %
Lichtstrahl       Licht        55     1926    99 %       39 %                       24 %
Frosthauch        Frost        40      253    99 %       39 %                       20 %
Wuchtschlag       Normal       75      509    95 %       37 %                       17 %
Blattklinge       Flora        45     5854    99 %       37 %                       35 %
Eissplitter       Frost        45      227    98 %       35 %                       28 %
Rempler           Normal       40     5797    98 %       23 %                       27 %
Kratzer           Normal       40     1937    99 %       22 %                       19 %
Blitzstart        Normal       40     2691    98 %       16 %                       51 %
```

Statusattacken (Einsätze): Einigeln 2566, Heilglanz 1704, Knurren 1586, Schlaflied 1246, Deckung 970, Nachtschleier 935, Starrblick 591, Giftsporen 559, Raureif 302

Kaum oder nie gewählt (unter 40 Einsätze): Urkraftstoß, Gewitterlanze, Ewigfrost

## 5. Zusammenfassung

- 50 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Schmiedin Hedda (max 41).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Okan und Hedda 15 Runden, Kristallsammler Ottfried 14 Runden.
