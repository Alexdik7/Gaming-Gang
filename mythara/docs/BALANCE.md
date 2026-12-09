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
Bergmann Krull                story/nachspiel.js    4    40   84 %   95 %  100 %    11.4   59 %   
Schmiedin Hedda               story/nachspiel.js    4    41   96 %   99 %  100 %    10.0   55 %   leicht
Händler Voss                  story/nachspiel.js    5    42   62 %   98 %  100 %    12.8   41 %   
Hüterin Maelis                story/nachspiel.js    6    47   26 %   75 %   93 %    15.8   24 %   
Okan und Hedda                story/nachspiel.js    6    47   35 %   52 %   83 %    15.3   18 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Blitzleviathan 86 %, Sturmmanta 85 %, Klingenfürstin 84 %, Molenkoloss 83 %, Himmelsgrat 82 %, Nebelfürst 81 %, Gezeitenross 80 %, Irrlichtfalter 80 %, Donnerkönig 79 %, Scherenkönig 79 %

Schwächste: Pelzling 0 %, Summling 8 %, Glimmko 8 %, Tropfling 10 %, Flimmerechse 11 %, Quellmolch 11 %, Zwickling 13 %, Glimmerling 13 %, Flatterik 13 %, Glutling 13 %

Nach Typ: Fels 57 % (45), Funke 55 % (23), Flora 55 % (27), Schatten 55 % (31), Flut 54 % (47), Licht 53 % (25), Sturm 51 % (35), Glut 45 % (24), Normal 41 % (16)

Nach Kampfrolle: Verteidiger 58 % (23), Unterstützer 55 % (6), Angreifer 52 % (59), Allrounder 50 % (31), Sturmläufer 41 % (32), Taktiker 37 % (6)

### Level 50

Stärkste: Sturmmanta 91 %, Hainkoloss 90 %, Blitzleviathan 90 %, Moorahn 90 %, Monsununke 85 %, Himmelsgrat 83 %, Urwaldhirsch 83 %, Urfarn 81 %, Gezeitenross 80 %, Scherenkönig 80 %

Schwächste: Pelzling 0 %, Summling 5 %, Silberling 8 %, Quellmolch 10 %, Flatterik 12 %, Laternchen 13 %, Wispel 14 %, Zwickling 15 %, Flimmerechse 15 %, Dornschrecke 16 %

Nach Typ: Fels 58 % (45), Funke 57 % (23), Flora 56 % (27), Flut 54 % (47), Schatten 54 % (31), Licht 53 % (25), Sturm 49 % (35), Glut 48 % (24), Normal 43 % (16)

Nach Kampfrolle: Verteidiger 59 % (23), Unterstützer 55 % (6), Angreifer 52 % (59), Allrounder 52 % (31), Sturmläufer 39 % (32), Taktiker 35 % (6)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

steinhaut 56 % (1554 Kämpfe), sporenhaut 55 % (1192 Kämpfe), statik 52 % (1108 Kämpfe), notkraft 52 % (4413 Kämpfe), lichthuelle 51 % (954 Kämpfe), quellkraft 50 % (1687 Kämpfe), nachtjaeger 47 % (992 Kämpfe), rueckenwind 45 % (809 Kämpfe), glutpelz 41 % (1242 Kämpfe), zaeh 40 % (1009 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140       43    98 %       89 %                       79 %
Himmelssturz      Sturm       140      155    90 %       75 %                       61 %
Bergsturz         Fels        150       56    93 %       74 %                       56 %
Nachtschlund      Schatten    140       89    93 %       74 %                       49 %
Sonnenernte       Flora       140      151    97 %       68 %                       41 %
Donnerschlag      Funke        80      894    89 %       67 %                       54 %
Dornenwald        Flora        85      380    88 %       66 %                       59 %
Morgenglanz       Licht       150       50    86 %       65 %                       51 %
Magmasturz        Glut        140      106    86 %       64 %                       43 %
Orkanstoß         Sturm        90      656    84 %       64 %                       53 %
Prismastrahl      Licht        85       80    95 %       62 %                       54 %
Felslawine        Fels         85     1784    83 %       60 %                       56 %
Moorschlag        Flora        75      302    89 %       60 %                       47 %
Blitznetz         Funke        65     5855    94 %       58 %                       39 %
Gezeitenbruch     Flut         90     1129    84 %       56 %                       48 %
Finsterklaue      Schatten     75     2195    91 %       56 %                       39 %
Feuersturm        Glut         90      545    88 %       56 %                       45 %
Wurzelgriff       Flora        70     3303    93 %       55 %                       36 %
Saatregen         Flora        55     2274    94 %       54 %                       50 %
Flammenrad        Glut         60     3253    93 %       53 %                       43 %
Erdstoß           Fels         70     8461    88 %       53 %                       48 %
Sturzflut         Flut         75     5478    88 %       51 %                       40 %
Sonnenlanze       Licht        80     1797    90 %       51 %                       40 %
Zucken            Funke        45     2942    97 %       50 %                       56 %
Steinwurf         Fels         50     6735    92 %       50 %                       47 %
Wirbelwind        Sturm        75     4525    89 %       49 %                       37 %
Sturzflug         Sturm        60     3101    93 %       48 %                       40 %
Urgewalt          Normal       95      947    88 %       46 %                       42 %
Glutfunke         Glut         45     1573    98 %       46 %                       40 %
Wellenschlag      Flut         60     3120    92 %       46 %                       38 %
Tiefenwoge        Flut        140      167    93 %       44 %                       26 %
Lohe              Glut         75     3581    89 %       44 %                       28 %
Schattenbiss      Schatten     55     2664    97 %       44 %                       34 %
Spritzer          Flut         45     3359    98 %       43 %                       41 %
Nebelhauch        Schatten     50     1675    96 %       43 %                       29 %
Böe               Sturm        45     5502    98 %       41 %                       39 %
Wuchtschlag       Normal       75      510    95 %       38 %                       15 %
Lichtstrahl       Licht        55     1852    98 %       37 %                       22 %
Blattklinge       Flora        45     6099    99 %       36 %                       33 %
Rempler           Normal       40     5785    98 %       23 %                       27 %
Kratzer           Normal       40     1905    99 %       22 %                       20 %
Blitzstart        Normal       40     2580    98 %       16 %                       51 %
```

Statusattacken (Einsätze): Einigeln 2386, Knurren 1584, Heilglanz 1521, Schlaflied 1265, Deckung 990, Nachtschleier 918, Starrblick 603, Giftsporen 564

Kaum oder nie gewählt (unter 40 Einsätze): Urkraftstoß

## 5. Zusammenfassung

- 48 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31), Schmiedin Hedda (max 41).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Hallenmeisterin Runhild 16 Runden, Hüterin Maelis 16 Runden, Okan und Hedda 15 Runden, Kristallsammler Ottfried 14 Runden.
