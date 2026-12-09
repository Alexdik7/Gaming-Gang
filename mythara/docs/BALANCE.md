# Mythara – Balance-Bericht (automatisch erzeugt)

Erzeugt mit `node mythara/tools/sim.mjs --bericht` · 120 Läufe je Kampf und Stufe · fester Zufall.
Gerechnet wird mit der echten Schadensformel und Gegner-Entscheidung des Spiels (`js/battle/rules.js`). Nicht abgebildet: Items, freiwilliges Auswechseln, AP, Bindung, Doppelkampf-Regeln. Die Zahlen sind deshalb Richtwerte – ein Mensch mit Tränken gewinnt öfter.

## 1. Feste Gegner gegen drei Musterteams

Siegquote des Musterteams, wenn es 3 Level unter, gleichauf oder 3 Level über dem stärksten Gegner-Level liegt. „Runden“ und „Rest-KP“ gelten für gleiches Level.

```
Gegner                        Datei               Team  max   −3     ±0     +3   Runden Rest-KP  Auffällig
Hüterlehrling Pia             world/maps.js         2     6    0 %   77 %  100 %     5.0   26 %   
Helix-Vermesser Dorn          world/maps.js         2     7    0 %   38 %   89 %     5.3   21 %   SCHWER
Hallenmeisterin Malve         story/arena.js        3     8    7 %   47 %   99 %     9.4   19 %   
Hüter Corvin                  world/maps.js         2     8    0 %   53 %   95 %     7.3   11 %   
Begegnung                     story/kap1b.js        1     9   84 %  100 %  100 %     3.5   74 %   
Helix-Wache                   world/maps.js         2     9    4 %   66 %   91 %     6.3   25 %   
Direktorin Vey                story/kap1b.js        3    10    2 %   62 %   98 %     8.0   28 %   
Soot                          story/kap1b.js        2    10   23 %   84 %   99 %     5.8   42 %   
Helix-Wache                   world/maps.js         2    10   23 %   95 %  100 %     6.8   54 %   
Angler Hauke                  world/maps.js         2    10   57 %   99 %  100 %     6.9   61 %   
Wanderin Imke                 world/maps.js         2    11   38 %   93 %   99 %     6.0   39 %   
Helix-Posten                  story/kap2.js         2    12   43 %   96 %  100 %     6.8   40 %   
Helix-Kurier Brandt           world/maps.js         2    12   34 %   73 %   99 %     6.1   44 %   
Helix-Posten                  story/kap2.js         3    13   27 %   87 %   98 %     9.4   32 %   
Kopfgeldjäger Rask            world/maps.js         2    13   43 %   99 %  100 %     7.7   37 %   
Hafenmeisterin Brigga         story/kap2.js         3    14   34 %   93 %  100 %     9.6   29 %   
Kapitänin Nessa               story/kap2.js         3    14   11 %   79 %  100 %     8.7   24 %   
Helix-Patrouille              world/maps.js         2    14   15 %   64 %   99 %     6.2   29 %   
Hallenmeisterin Ylva          story/arena.js        3    15    3 %   62 %   96 %     8.2   26 %    [sturm]
Helix-Patrouille              world/maps.js         3    15   13 %   63 %  100 %     8.3   34 %   
Plattform-Wache               world/maps.js         2    15   51 %   98 %  100 %     6.8   43 %   
Plattform-Wache               world/maps.js         2    15   10 %   80 %   99 %     7.0   29 %   
Schicht-Leiterin              world/maps.js         3    16   38 %   77 %   99 %     9.3   38 %   
Erzsucher Bolko               world/maps.js         2    17   49 %   96 %  100 %     5.7   58 %   
Kräuterfrau Senta             world/maps.js         3    18    9 %   78 %   99 %     9.6   35 %   
Helix-Jäger                   story/kap3.js         3    19    8 %   61 %   99 %     9.7   20 %   
Helix-Geologin Rieke          world/maps.js         2    19   40 %   97 %  100 %     6.2   45 %   
Bergmann Krull                story/kap3.js         3    20   21 %   78 %   98 %     8.3   42 %   
Zentral-Wache                 world/maps.js         2    22   51 %   93 %   98 %     5.7   53 %   
Zentral-Wache                 world/maps.js         2    23   34 %   76 %   95 %     6.2   40 %   
Hallenmeister Korv            story/arena.js        4    24   67 %  100 %  100 %     9.2   47 %    [regen]
Sicherheitschef Dorn          world/maps.js         3    24   23 %   65 %   97 %     9.5   29 %   
Generaldirektorin Varn        story/kap3b.js        5    26   10 %   54 %   93 %    13.1   11 %   
Torfstecher Hauke             world/moor.js         3    29   94 %  100 %  100 %     8.7   60 %   
Irrlichtjägerin Frida         world/moor.js         4    29   22 %   53 %   88 %    11.7   16 %   
Hallenmeisterin Ebba          story/arena.js        5    31   26 %   59 %   99 %    12.0   15 %    [hitze]
Kristallsammler Ottfried      world/moor.js         4    34   69 %   98 %  100 %    11.9   64 %   
Tovin                         world/moor.js         2    34   94 %  100 %  100 %     6.7   62 %   
Die Kristallräuber            world/moor.js         4    35   26 %   62 %   98 %     9.8   29 %   
Hallenmeisterin Runhild       story/arena.js        5    38   12 %   76 %   88 %    14.1   36 %    [nebel]
Bergmann Krull                story/nachspiel.js    4    46   72 %   89 %   97 %    11.4   51 %   
Schmiedin Hedda               story/nachspiel.js    4    47   93 %   98 %  100 %    11.3   42 %   
Händler Voss                  story/nachspiel.js    5    48   67 %   92 %   99 %    14.9   34 %   
Hüterin Maelis                story/nachspiel.js    6    53   26 %   57 %   85 %    16.4   18 %   
Okan und Hedda                story/nachspiel.js    6    53   38 %   64 %   82 %    16.1   23 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Sturmmanta 94 %, Blitzleviathan 89 %, Himmelsgrat 88 %, Monsununke 87 %, Sonnenwächter 84 %, Gezeitenross 83 %, Irrlichtfalter 82 %, Riffwurzel 81 %, Gewitterrochen 80 %, Sturmgespenst 79 %

Schwächste: Pelzling 0 %, Hoppling 4 %, Glimmko 11 %, Silberling 11 %, Zündkäfer 14 %, Dämmerkauz 14 %, Zwickling 14 %, Flimmerechse 14 %, Summling 15 %, Zischel 15 %

Nach Typ: Fels 59 % (45), Flora 58 % (27), Schatten 55 % (31), Licht 55 % (25), Funke 55 % (23), Flut 53 % (47), Sturm 51 % (35), Glut 45 % (24), Normal 39 % (16)

Nach Kampfrolle: Verteidiger 59 % (23), Unterstützer 57 % (6), Angreifer 51 % (59), Allrounder 51 % (31), Taktiker 44 % (6), Sturmläufer 39 % (32)

### Level 50

Stärkste: Urwaldhirsch 96 %, Gezeitenross 90 %, Irrmoor 84 %, Donnerkönig 83 %, Blitzleviathan 82 %, Urfarn 81 %, Sturmmanta 80 %, Moorkönig 80 %, Himmelsgrat 79 %, Urbock 78 %

Schwächste: Pelzling 2 %, Glutling 5 %, Summling 7 %, Wispel 8 %, Dornschrecke 8 %, Glimmerling 11 %, Zwickling 12 %, Pelzbrumm 13 %, Staubwusel 13 %, Flatterik 15 %

Nach Typ: Fels 59 % (45), Licht 55 % (25), Funke 55 % (23), Schatten 54 % (31), Flora 54 % (27), Flut 52 % (47), Glut 50 % (24), Sturm 50 % (35), Normal 44 % (16)

Nach Kampfrolle: Verteidiger 59 % (23), Unterstützer 59 % (6), Angreifer 51 % (59), Allrounder 51 % (31), Sturmläufer 40 % (32), Taktiker 39 % (6)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

steinhaut 57 % (1489 Kämpfe), sporenhaut 55 % (1208 Kämpfe), statik 53 % (1101 Kämpfe), lichthuelle 53 % (921 Kämpfe), notkraft 51 % (4614 Kämpfe), quellkraft 50 % (1640 Kämpfe), nachtjaeger 47 % (996 Kämpfe), rueckenwind 45 % (817 Kämpfe), glutpelz 43 % (1235 Kämpfe), zaeh 39 % (963 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140       49    94 %       88 %                       76 %
Urkraftstoß       Normal      140       40    98 %       80 %                       46 %
Nachtschlund      Schatten    140      167    94 %       72 %                       55 %
Donnerschlag      Funke        80     1452    84 %       68 %                       58 %
Bergsturz         Fels        150      147    90 %       67 %                       60 %
Himmelssturz      Sturm       140      220    94 %       66 %                       53 %
Sonnenernte       Flora       140      172    93 %       65 %                       51 %
Dornenwald        Flora        85      479    91 %       65 %                       60 %
Felslawine        Fels         85     2351    85 %       60 %                       57 %
Orkanstoß         Sturm        90      778    84 %       60 %                       50 %
Blitznetz         Funke        65     4936    93 %       59 %                       41 %
Morgenglanz       Licht       150       81    83 %       57 %                       27 %
Gezeitenbruch     Flut         90     1534    84 %       55 %                       50 %
Erdstoß           Fels         70     7178    88 %       55 %                       49 %
Saatregen         Flora        55     1968    93 %       53 %                       51 %
Flammenrad        Glut         60     2900    93 %       53 %                       42 %
Moorschlag        Flora        75      527    87 %       53 %                       46 %
Wirbelwind        Sturm        75     4325    88 %       52 %                       40 %
Wurzelgriff       Flora        70     3296    94 %       52 %                       33 %
Finsterklaue      Schatten     75     2005    92 %       52 %                       39 %
Feuersturm        Glut         90      782    85 %       51 %                       40 %
Tiefenwoge        Flut        140      293    82 %       51 %                       21 %
Sonnenlanze       Licht        80     1835    90 %       50 %                       42 %
Prismastrahl      Licht        85      140    92 %       50 %                       34 %
Zucken            Funke        45     2709    98 %       49 %                       53 %
Steinwurf         Fels         50     6355    93 %       48 %                       46 %
Magmasturz        Glut        140      187    92 %       47 %                       27 %
Sturzflut         Flut         75     5451    88 %       47 %                       35 %
Sturzflug         Sturm        60     2828    93 %       47 %                       40 %
Glutfunke         Glut         45     1573    98 %       47 %                       38 %
Wellenschlag      Flut         60     2707    92 %       45 %                       35 %
Nebelhauch        Schatten     50     1424    97 %       45 %                       29 %
Schattenbiss      Schatten     55     2684    98 %       44 %                       32 %
Lohe              Glut         75     3354    89 %       44 %                       28 %
Spritzer          Flut         45     3089    98 %       44 %                       39 %
Böe               Sturm        45     4968    99 %       42 %                       41 %
Urgewalt          Normal       95      955    88 %       42 %                       38 %
Wuchtschlag       Normal       75      559    92 %       41 %                       15 %
Lichtstrahl       Licht        55     1261    98 %       41 %                       24 %
Blattklinge       Flora        45     4795    99 %       39 %                       38 %
Rempler           Normal       40     5220    98 %       22 %                       26 %
Kratzer           Normal       40     1728    99 %       22 %                       20 %
Blitzstart        Normal       40     2279    98 %       15 %                       49 %
```

Statusattacken (Einsätze): Einigeln 2253, Knurren 1606, Schlaflied 1434, Heilglanz 1368, Deckung 1131, Nachtschleier 756, Starrblick 494, Giftsporen 452

Kaum oder nie gewählt (unter 40 Einsätze): –

## 5. Zusammenfassung

- 45 feste Gegner gerechnet, davon auffällig schwer: Helix-Vermesser Dorn (max 7, 38 %).
- Auffällig leicht: keiner.
- Längste Kämpfe: Hüterin Maelis 16 Runden, Okan und Hedda 16 Runden, Händler Voss 15 Runden, Hallenmeisterin Runhild 14 Runden, Generaldirektorin Varn 13 Runden.
