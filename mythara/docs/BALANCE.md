# Mythara – Balance-Bericht (automatisch erzeugt)

Erzeugt mit `node mythara/tools/sim.mjs --bericht` · 120 Läufe je Kampf und Stufe · fester Zufall.
Gerechnet wird mit der echten Schadensformel und Gegner-Entscheidung des Spiels (`js/battle/rules.js`). Nicht abgebildet: Items, freiwilliges Auswechseln, AP, Bindung, Doppelkampf-Regeln. Die Zahlen sind deshalb Richtwerte – ein Mensch mit Tränken gewinnt öfter.

## 1. Feste Gegner gegen drei Musterteams

Siegquote des Musterteams, wenn es 3 Level unter, gleichauf oder 3 Level über dem stärksten Gegner-Level liegt. „Runden“ und „Rest-KP“ gelten für gleiches Level.

```
Gegner                        Datei               Team  max   −3     ±0     +3   Runden Rest-KP  Auffällig
Hüterlehrling Pia             world/maps.js         2     6    0 %   78 %  100 %     5.0   27 %   
Helix-Vermesser Dorn          world/maps.js         2     7    0 %   45 %   97 %     5.3   23 %   
Hüter Corvin                  world/maps.js         2     8    0 %   57 %   96 %     7.3    9 %   
Begegnung                     story/kap1b.js        1     9   80 %  100 %  100 %     3.4   73 %   
Helix-Wache                   world/maps.js         2     9    3 %   66 %   88 %     6.6   23 %   
Direktorin Vey                story/kap1b.js        3    10    3 %   63 %   96 %     7.8   29 %   
Soot                          story/kap1b.js        2    10   22 %   79 %  100 %     5.6   39 %   
Helix-Wache                   world/maps.js         2    10   33 %  100 %  100 %     6.7   56 %   
Angler Hauke                  world/maps.js         2    10   59 %  100 %  100 %     6.8   63 %   
Wanderin Imke                 world/maps.js         2    11   43 %   91 %   98 %     6.1   36 %   
Helix-Posten                  story/kap2.js         2    12   41 %   97 %  100 %     6.9   40 %   
Helix-Kurier Brandt           world/maps.js         2    12   38 %   68 %   98 %     6.4   38 %   
Helix-Posten                  story/kap2.js         3    13   33 %   78 %   99 %     8.9   30 %   
Kopfgeldjäger Rask            world/maps.js         2    13   44 %   95 %  100 %     7.4   36 %   
Hafenmeisterin Brigga         story/kap2.js         3    14   21 %   91 %  100 %     9.3   30 %   
Kapitänin Nessa               story/kap2.js         3    14   10 %   81 %  100 %     8.2   26 %   
Helix-Patrouille              world/maps.js         2    14   21 %   63 %  100 %     6.1   29 %   
Hallenmeisterin Ylva          story/arena.js        3    15    7 %   60 %   97 %     8.4   25 %    [sturm]
Helix-Patrouille              world/maps.js         3    15   13 %   58 %  100 %     8.5   30 %   
Plattform-Wache               world/maps.js         2    15   49 %   99 %  100 %     7.1   43 %   
Plattform-Wache               world/maps.js         2    15   10 %   78 %   99 %     6.8   26 %   
Schicht-Leiterin              world/maps.js         3    16   34 %   70 %   99 %     9.1   36 %   
Erzsucher Bolko               world/maps.js         2    17   60 %   94 %   99 %     5.6   57 %   
Kräuterfrau Senta             world/maps.js         3    18   12 %   78 %   98 %     9.6   33 %   
Helix-Jäger                   story/kap3.js         3    19   10 %   60 %   98 %     9.3   20 %   
Helix-Geologin Rieke          world/maps.js         2    19   40 %   97 %  100 %     6.2   47 %   
Bergmann Krull                story/kap3.js         3    20   15 %   71 %   98 %     9.0   36 %   
Zentral-Wache                 world/maps.js         2    22   50 %   89 %   98 %     5.7   50 %   
Zentral-Wache                 world/maps.js         2    23   38 %   74 %   95 %     6.2   40 %   
Hallenmeister Korv            story/arena.js        4    24   68 %   98 %  100 %     8.9   50 %    [regen]
Sicherheitschef Dorn          world/maps.js         3    24   29 %   71 %   90 %     9.1   32 %   
Generaldirektorin Varn        story/kap3b.js        5    26   14 %   57 %   91 %    13.1    9 %   
Torfstecher Hauke             world/moor.js         3    29   95 %  100 %  100 %     8.9   61 %   
Irrlichtjägerin Frida         world/moor.js         4    29   20 %   58 %   88 %    11.9   13 %   
Hallenmeisterin Ebba          story/arena.js        5    32   10 %   37 %   95 %    12.0    7 %   SCHWER [hitze]
Kristallsammler Ottfried      world/moor.js         4    34   75 %   97 %  100 %    11.7   62 %   
Tovin                         world/moor.js         2    34   92 %  100 %  100 %     6.5   65 %   
Die Kristallräuber            world/moor.js         4    35   33 %   59 %   96 %    10.0   26 %   
Hallenmeisterin Runhild       story/arena.js        5    38   15 %   78 %   90 %    13.7   36 %    [nebel]
Bergmann Krull                story/nachspiel.js    4    46   78 %   86 %   99 %    11.8   48 %   
Schmiedin Hedda               story/nachspiel.js    4    47   95 %   97 %  100 %    11.2   44 %   
Händler Voss                  story/nachspiel.js    5    48   63 %   94 %   98 %    14.9   38 %   
Hüterin Maelis                story/nachspiel.js    6    53   28 %   59 %   89 %    16.4   18 %   
Okan und Hedda                story/nachspiel.js    6    53   34 %   58 %   82 %    16.4   19 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Sturmmanta 89 %, Hainkoloss 87 %, Blitzleviathan 86 %, Riffwurzel 83 %, Schwarmkaiser 83 %, Monsununke 82 %, Mangrovendrache 80 %, Diamanthorn 80 %, Himmelsgrat 79 %, Weltensegler 79 %

Schwächste: Pelzling 4 %, Glutling 4 %, Zwickling 9 %, Flimmerechse 12 %, Glimmko 14 %, Schwalbling 15 %, Glutgeist 15 %, Wispel 16 %, Summling 17 %, Zischel 17 %

Nach Typ: Fels 59 % (45), Flora 57 % (27), Funke 55 % (23), Flut 53 % (47), Schatten 53 % (31), Licht 52 % (25), Sturm 50 % (35), Glut 45 % (24), Normal 45 % (16)

Nach Kampfrolle: Unterstützer 60 % (6), Verteidiger 59 % (23), Angreifer 51 % (59), Allrounder 51 % (31), Taktiker 42 % (6), Sturmläufer 40 % (32)

### Level 50

Stärkste: Blitzleviathan 96 %, Sturmmanta 94 %, Gezeitenross 93 %, Urwaldhirsch 89 %, Weltensegler 83 %, Glanzgeist 82 %, Scherenkönig 81 %, Moorkönig 80 %, Filzbrocken 78 %, Sternenfalter 78 %

Schwächste: Pelzling 2 %, Summling 5 %, Laternchen 11 %, Silberling 12 %, Wispel 12 %, Flatterik 12 %, Hoppling 13 %, Quellmolch 14 %, Nebelluchs 15 %, Schlickling 15 %

Nach Typ: Fels 59 % (45), Funke 54 % (23), Sturm 54 % (35), Schatten 54 % (31), Flora 53 % (27), Licht 53 % (25), Flut 53 % (47), Glut 49 % (24), Normal 45 % (16)

Nach Kampfrolle: Verteidiger 59 % (23), Unterstützer 58 % (6), Angreifer 53 % (59), Allrounder 51 % (31), Sturmläufer 39 % (32), Taktiker 37 % (6)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

steinhaut 55 % (1528 Kämpfe), sporenhaut 55 % (1227 Kämpfe), quellkraft 54 % (1662 Kämpfe), lichthuelle 51 % (943 Kämpfe), notkraft 50 % (4417 Kämpfe), statik 50 % (1112 Kämpfe), rueckenwind 48 % (826 Kämpfe), nachtjaeger 46 % (1028 Kämpfe), glutpelz 44 % (1229 Kämpfe), zaeh 43 % (1010 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140       60    93 %       90 %                       80 %
Nachtschlund      Schatten    140      146    92 %       70 %                       53 %
Donnerschlag      Funke        80     1438    84 %       68 %                       60 %
Himmelssturz      Sturm       140      239    95 %       66 %                       58 %
Bergsturz         Fels        150      135    89 %       64 %                       56 %
Dornenwald        Flora        85      521    92 %       64 %                       60 %
Sonnenernte       Flora       140      165    95 %       61 %                       38 %
Felslawine        Fels         85     2378    82 %       60 %                       56 %
Orkanstoß         Sturm        90      798    84 %       60 %                       52 %
Blitznetz         Funke        65     5063    94 %       58 %                       41 %
Tiefenwoge        Flut        140      165    92 %       58 %                       26 %
Gezeitenbruch     Flut         90     1433    85 %       57 %                       51 %
Morgenglanz       Licht       150       80    93 %       55 %                       35 %
Erdstoß           Fels         70     7171    88 %       54 %                       49 %
Finsterklaue      Schatten     75     1953    92 %       54 %                       38 %
Saatregen         Flora        55     2003    94 %       53 %                       51 %
Flammenrad        Glut         60     2840    93 %       53 %                       42 %
Prismastrahl      Licht        85      139    93 %       53 %                       34 %
Wirbelwind        Sturm        75     4159    89 %       52 %                       41 %
Feuersturm        Glut         90      813    85 %       52 %                       42 %
Sonnenlanze       Licht        80     1793    88 %       51 %                       42 %
Moorschlag        Flora        75      475    87 %       51 %                       48 %
Wurzelgriff       Flora        70     3243    95 %       51 %                       34 %
Zucken            Funke        45     2727    98 %       50 %                       55 %
Sturzflut         Flut         75     4881    88 %       49 %                       37 %
Steinwurf         Fels         50     6286    93 %       48 %                       45 %
Sturzflug         Sturm        60     2920    93 %       46 %                       42 %
Nebelhauch        Schatten     50     1521    98 %       45 %                       28 %
Lohe              Glut         75     3428    90 %       45 %                       29 %
Wellenschlag      Flut         60     2739    92 %       45 %                       36 %
Schattenbiss      Schatten     55     2620    98 %       44 %                       31 %
Spritzer          Flut         45     3136    99 %       44 %                       38 %
Magmasturz        Glut        140      209    96 %       43 %                       24 %
Glutfunke         Glut         45     1334    99 %       43 %                       33 %
Böe               Sturm        45     4876    99 %       43 %                       41 %
Urgewalt          Normal       95      982    90 %       41 %                       37 %
Wuchtschlag       Normal       75      613    91 %       41 %                       16 %
Blattklinge       Flora        45     4399    99 %       38 %                       39 %
Lichtstrahl       Licht        55     1596    98 %       38 %                       20 %
Rempler           Normal       40     4609    98 %       23 %                       27 %
Kratzer           Normal       40     1678    99 %       21 %                       16 %
Blitzstart        Normal       40     2251    98 %       15 %                       49 %
```

Statusattacken (Einsätze): Einigeln 2149, Schlaflied 1501, Knurren 1398, Heilglanz 1300, Deckung 1033, Nachtschleier 673, Giftsporen 531, Starrblick 473

Kaum oder nie gewählt (unter 40 Einsätze): Urkraftstoß

## 5. Zusammenfassung

- 44 feste Gegner gerechnet, davon auffällig schwer: Hallenmeisterin Ebba (max 32, 37 %).
- Auffällig leicht: keiner.
- Längste Kämpfe: Hüterin Maelis 16 Runden, Okan und Hedda 16 Runden, Händler Voss 15 Runden, Hallenmeisterin Runhild 14 Runden, Generaldirektorin Varn 13 Runden.
