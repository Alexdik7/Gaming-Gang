# Mythara – Balance-Bericht (automatisch erzeugt)

Erzeugt mit `node mythara/tools/sim.mjs --bericht` · 120 Läufe je Kampf und Stufe · fester Zufall.
Gerechnet wird mit der echten Schadensformel und Gegner-Entscheidung des Spiels (`js/battle/rules.js`). Nicht abgebildet: Items, freiwilliges Auswechseln, AP, Bindung, Doppelkampf-Regeln. Die Zahlen sind deshalb Richtwerte – ein Mensch mit Tränken gewinnt öfter.

## 1. Feste Gegner gegen drei Musterteams

Siegquote des Musterteams, wenn es 3 Level unter, gleichauf oder 3 Level über dem stärksten Gegner-Level liegt. „Runden“ und „Rest-KP“ gelten für gleiches Level.

```
Gegner                        Datei               Team  max   −3     ±0     +3   Runden Rest-KP  Auffällig
Hüterlehrling Pia             world/maps.js         2     6    0 %   73 %  100 %     5.0   26 %   
Helix-Vermesser Dorn          world/maps.js         2     7    0 %   43 %   96 %     5.3   23 %   
Hallenmeisterin Malve         story/arena.js        3     8    7 %   47 %   99 %     9.4   19 %   
Hüter Corvin                  world/maps.js         2     8    0 %   57 %   98 %     7.4   11 %   
Begegnung                     story/kap1b.js        1     9   80 %  100 %  100 %     3.5   71 %   
Helix-Wache                   world/maps.js         2     9    3 %   63 %   92 %     6.6   25 %   
Direktorin Vey                story/kap1b.js        3    10    3 %   69 %   97 %     8.0   31 %   
Soot                          story/kap1b.js        2    10   17 %   82 %  100 %     5.8   41 %   
Helix-Wache                   world/maps.js         2    10   23 %   99 %  100 %     6.8   57 %   
Angler Hauke                  world/maps.js         2    10   54 %   99 %  100 %     6.8   60 %   
Wanderin Imke                 world/maps.js         2    11   40 %   86 %   98 %     6.6   33 %   
Hallenmeisterin Ylva          story/arena.js        3    12   20 %   80 %  100 %     7.4   41 %    [sturm]
Helix-Posten                  story/kap2.js         2    12   41 %   94 %  100 %     6.9   39 %   
Helix-Kurier Brandt           world/maps.js         2    12   36 %   74 %  100 %     6.6   42 %   
Helix-Posten                  story/kap2.js         3    13   23 %   83 %   99 %     9.1   31 %   
Kopfgeldjäger Rask            world/maps.js         2    13   40 %   98 %  100 %     7.4   39 %   
Hallenmeister Tjark           story/arena.js        3    14   35 %   78 %  100 %     9.6   31 %   
Hafenmeisterin Brigga         story/kap2.js         3    14   28 %   97 %  100 %     9.3   32 %   
Kapitänin Nessa               story/kap2.js         3    14    6 %   85 %  100 %     8.6   25 %   
Helix-Patrouille              world/maps.js         2    14   23 %   68 %  100 %     6.0   29 %   
Helix-Patrouille              world/maps.js         3    15   13 %   56 %  100 %     8.7   30 %   
Plattform-Wache               world/maps.js         2    15   50 %   97 %  100 %     7.2   42 %   
Plattform-Wache               world/maps.js         2    15    9 %   75 %  100 %     6.9   24 %   
Schicht-Leiterin              world/maps.js         3    16   35 %   79 %  100 %     9.2   39 %   
Hallenmeister Korv            story/arena.js        4    17   15 %   73 %   99 %     9.8   40 %    [regen]
Erzsucher Bolko               world/maps.js         2    17   61 %   98 %  100 %     5.5   59 %   
Kräuterfrau Senta             world/maps.js         3    18    6 %   78 %  100 %    10.0   33 %   
Helix-Jäger                   story/kap3.js         3    19    8 %   57 %   98 %     9.4   18 %   
Helix-Geologin Rieke          world/maps.js         2    19   43 %   99 %  100 %     6.3   45 %   
Bergmann Krull                story/kap3.js         3    20   13 %   82 %   94 %     8.6   43 %   
Hallenmeisterin Gunda         story/arena.js        4    21   47 %   97 %  100 %     8.6   59 %   
Hallenmeisterin Ebba          story/arena.js        5    25   25 %   92 %  100 %    11.2   31 %    [hitze]
Torfstecher Hauke             world/moor.js         3    27  100 %  100 %  100 %     8.2   69 %   leicht
Irrlichtjägerin Frida         world/moor.js         4    27   46 %   94 %   99 %    11.3   35 %   
Hallenmeisterin Runhild       story/arena.js        5    30   18 %   52 %   83 %    16.0   15 %    [nebel]
Zentral-Wache                 world/maps.js         2    31   92 %  100 %  100 %     5.8   60 %   
Kristallsammler Ottfried      world/moor.js         4    31   83 %   98 %  100 %    14.1   52 %   
Tovin                         world/moor.js         2    31   97 %  100 %  100 %     6.6   64 %   leicht
Hallenmeisterin Lioba         story/arena.js        4    32   35 %   73 %   99 %    16.6   18 %   
Zentral-Wache                 world/maps.js         2    32   43 %   59 %   98 %     8.7   16 %   
Die Kristallräuber            world/moor.js         4    32   27 %   49 %   89 %    10.7   18 %   
Sicherheitschef Dorn          world/maps.js         3    33   42 %   89 %   98 %     8.8   51 %   
Generaldirektorin Varn        story/kap3b.js        4    34   22 %   71 %  100 %    12.9   22 %   
Bergmann Krull                story/nachspiel.js    4    46   73 %   89 %   98 %    12.1   47 %   
Schmiedin Hedda               story/nachspiel.js    4    47   90 %   98 %  100 %    11.1   43 %   
Händler Voss                  story/nachspiel.js    5    48   68 %   92 %   99 %    14.5   38 %   
Hüterin Maelis                story/nachspiel.js    6    53   25 %   60 %   93 %    16.0   21 %   
Okan und Hedda                story/nachspiel.js    6    53   34 %   57 %   76 %    16.2   21 %   
```

Auffällig: SCHWER = unter 40 % bei gleichem Level · zäh = unter 60 % selbst mit +3 · leicht = über 95 % mit −3.

## 2. Turnier Art gegen Art (1 gegen 1, gleiches Level, beide Seiten überlegt)

### Level 20

Stärkste: Sturmmanta 96 %, Weltensegler 91 %, Blitzleviathan 90 %, Urfarn 85 %, Hainkoloss 85 %, Riffwurzel 83 %, Scherenkönig 82 %, Atollwächter 81 %, Urwaldhirsch 80 %, Sternenfalter 79 %

Schwächste: Pelzling 2 %, Glimmko 9 %, Flatterik 9 %, Schwalbling 11 %, Schlickling 11 %, Glutling 12 %, Flimmerechse 13 %, Tangling 14 %, Quellmolch 14 %, Rußling 15 %

Nach Typ: Fels 59 % (45), Funke 57 % (23), Flut 55 % (47), Flora 53 % (27), Schatten 53 % (31), Sturm 51 % (35), Licht 51 % (25), Glut 45 % (24), Normal 41 % (16)

Nach Kampfrolle: Verteidiger 59 % (23), Unterstützer 55 % (6), Angreifer 51 % (59), Allrounder 50 % (31), Sturmläufer 41 % (32), Taktiker 41 % (6)

### Level 50

Stärkste: Sturmmanta 91 %, Blitzleviathan 89 %, Lunarflosse 87 %, Riffwurzel 86 %, Sternkauz 85 %, Gezeitenross 83 %, Urwaldhirsch 83 %, Sternenfalter 82 %, Atollwächter 80 %, Sonnenwächter 78 %

Schwächste: Pelzling 0 %, Wispel 7 %, Hoppling 9 %, Zündkäfer 9 %, Flatterik 10 %, Summling 13 %, Glimmerling 13 %, Glutling 13 %, Wellox 16 %, Dämmerkauz 16 %

Nach Typ: Fels 58 % (45), Licht 56 % (25), Schatten 56 % (31), Funke 54 % (23), Flora 54 % (27), Flut 54 % (47), Sturm 50 % (35), Glut 49 % (24), Normal 40 % (16)

Nach Kampfrolle: Verteidiger 57 % (23), Unterstützer 55 % (6), Angreifer 53 % (59), Allrounder 52 % (31), Taktiker 41 % (6), Sturmläufer 40 % (32)

Hinweis: Auf Level 20 treten Grund- und Endformen gegeneinander an (jede Art, wie sie ist) – Grundformen stehen darum unten. Aussagekräftig sind Ausreißer innerhalb derselben Stufe.

## 3. Fähigkeiten (Siegquote im Turnier)

quellkraft 54 % (1662 Kämpfe), steinhaut 54 % (1601 Kämpfe), sporenhaut 54 % (1202 Kämpfe), statik 52 % (1058 Kämpfe), notkraft 51 % (4453 Kämpfe), lichthuelle 50 % (951 Kämpfe), nachtjaeger 48 % (1043 Kämpfe), rueckenwind 46 % (810 Kämpfe), glutpelz 43 % (1209 Kämpfe), zaeh 40 % (983 Kämpfe)

## 4. Attacken (aus allen simulierten Kämpfen, ab 40 Einsätzen)

```
Attacke           Typ       Stärke Einsätze  trifft  Ø Schaden (Anteil Ziel-KP)  K.o.-Anteil
Gewitterlanze     Funke       140       49    96 %       91 %                       87 %
Urkraftstoß       Normal      140       40    88 %       73 %                       46 %
Himmelssturz      Sturm       140      224    96 %       69 %                       59 %
Donnerschlag      Funke        80      994    87 %       66 %                       56 %
Nachtschlund      Schatten    140      157    96 %       65 %                       42 %
Dornenwald        Flora        85      476    89 %       64 %                       59 %
Bergsturz         Fels        150      150    89 %       63 %                       57 %
Sonnenernte       Flora       140      175    93 %       63 %                       37 %
Felslawine        Fels         85     2456    84 %       60 %                       54 %
Orkanstoß         Sturm        90      674    85 %       60 %                       52 %
Gezeitenbruch     Flut         90     1386    84 %       58 %                       50 %
Blitznetz         Funke        65     5696    93 %       57 %                       39 %
Moorschlag        Flora        75      311    91 %       57 %                       45 %
Tiefenwoge        Flut        140      131    94 %       55 %                       30 %
Morgenglanz       Licht       150       91    82 %       54 %                       40 %
Flammenrad        Glut         60     3085    94 %       54 %                       43 %
Feuersturm        Glut         90      766    85 %       54 %                       42 %
Erdstoß           Fels         70     8256    88 %       53 %                       48 %
Finsterklaue      Schatten     75     2303    91 %       53 %                       38 %
Sturzflut         Flut         75     5064    88 %       53 %                       41 %
Saatregen         Flora        55     2260    93 %       53 %                       50 %
Wurzelgriff       Flora        70     3494    94 %       53 %                       34 %
Zucken            Funke        45     2871    98 %       51 %                       55 %
Sonnenlanze       Licht        80     2046    91 %       50 %                       40 %
Wirbelwind        Sturm        75     4287    89 %       49 %                       38 %
Steinwurf         Fels         50     6908    92 %       49 %                       46 %
Prismastrahl      Licht        85       79    95 %       49 %                       37 %
Sturzflug         Sturm        60     3202    93 %       48 %                       38 %
Glutfunke         Glut         45     1607    98 %       46 %                       41 %
Wellenschlag      Flut         60     3093    91 %       45 %                       36 %
Schattenbiss      Schatten     55     2544    98 %       45 %                       36 %
Lohe              Glut         75     3597    88 %       44 %                       27 %
Nebelhauch        Schatten     50     1581    95 %       43 %                       29 %
Spritzer          Flut         45     3592    99 %       43 %                       40 %
Magmasturz        Glut        140      216    97 %       43 %                       27 %
Böe               Sturm        45     5485    98 %       42 %                       38 %
Urgewalt          Normal       95      980    89 %       41 %                       38 %
Wuchtschlag       Normal       75      437    95 %       41 %                       17 %
Blattklinge       Flora        45     5520    99 %       38 %                       35 %
Lichtstrahl       Licht        55     1691    99 %       37 %                       23 %
Rempler           Normal       40     5799    98 %       23 %                       28 %
Kratzer           Normal       40     1920    99 %       22 %                       21 %
Blitzstart        Normal       40     2555    98 %       15 %                       49 %
```

Statusattacken (Einsätze): Einigeln 2391, Heilglanz 1711, Knurren 1601, Schlaflied 1370, Deckung 1176, Nachtschleier 829, Starrblick 609, Giftsporen 558

Kaum oder nie gewählt (unter 40 Einsätze): –

## 5. Zusammenfassung

- 48 feste Gegner gerechnet, davon auffällig schwer: keiner.
- Auffällig leicht: Torfstecher Hauke (max 27), Tovin (max 31).
- Längste Kämpfe: Hallenmeisterin Lioba 17 Runden, Okan und Hedda 16 Runden, Hüterin Maelis 16 Runden, Hallenmeisterin Runhild 16 Runden, Händler Voss 14 Runden.
