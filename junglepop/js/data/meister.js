// Meisterkurs der Akademie: je Ast drei Ketten mit vier Feldern und eine Meisterkrone. Nur Daten, die Regeln stehen in js/sim/meister.js.
// Aufbau wie in wissen.js: [Name, Bild, Zeichen, Text]. „|“ im Namen = hier darf eine schmale Anzeige trennen.
export const MEISTER = {
  dschungel: ['d', [
    [['Goldene Mitte', 'nuss', 'hart', 'Jeder zehnte Wurf eines Nusswerfers trifft doppelt so hart.'], ['Blitzstart', 'zwille', 'schnell', 'In den ersten 5 Sekunden jeder Runde sind Zwillenschützen doppelt so schnell.'], ['Lehrlings|lohn', 'nuss', 'billig', 'Stufe 3 kostet bei Nusswerfern und Zwillenschützen 15 % weniger.'], ['Volles Körbchen', 'nuss', 'mehr', 'Nussregen und Kieselhagel dauern 20 % länger.']],
    [['Tanzfieber', 'trommel', 'schnell', 'Affen direkt neben einem Trommler sind 4 % schneller.'], ['Doppelknall', 'boeller', 'mehr', 'Jeder achte Böller explodiert zweimal.'], ['Brocken|brecher', 'boeller', 'hart', 'Böller machen großen Brocken 1 Schaden mehr.'], ['Großes Feuerwerk', 'boeller', 'mehr', 'Die Raketensalve schießt 4 Raketen mehr.']],
    [['Tauwetter', 'eis', 'hart', 'Jedes zehnte Gelee verliert beim Auftauen eine Schicht.'], ['Extraportion', 'eis', 'mehr', 'Eis trifft 2 Gelees mehr.'], ['Klebrige Münzen', 'honig', 'muenze', 'Platzen vier Gelees mit Honig, fällt 1 Münze heraus.'], ['Bienenfleiß', 'honig', 'uhr', 'Der Honigregen lädt 15 % schneller.']]],
    ['Dschungel|fest', '', 'geschenk', 'Einmal je Partie bekommt ein Dschungel-Affe seine Stufe 3 geschenkt.']],
  technik: ['t', [
    [['Entlarvt', 'blasrohr', 'auge', 'Trifft ein Blasrohrschütze ein getarntes Gelee, sehen es alle 3 Sekunden lang.'], ['Nachlade|hilfe', 'moerser', 'schnell', 'Trifft ein Mörser 8 Gelees auf einmal, lädt er doppelt so schnell nach.'], ['Eilpost', 'blasrohr', 'muenze', 'Die Papageienpost bringt 20 % mehr Münzen.'], ['Langer Donner', 'moerser', 'lang', 'Das Trommelfeuer hält eine Sekunde länger.']],
    [['Dicke Ladung', 'doppel', 'gross', 'Bomben des Doppeldeckers explodieren 15 % größer.'], ['Spürnase', 'doppel', 'hart', 'Jede zehnte Nuss aus der Luft sucht sich ihr Ziel selbst.'], ['Leitungs|wasser', 'wasser', 'hart', 'Nasse Gelees bekommen von Blitzen 1 Schaden mehr.'], ['Springtide', 'wasser', 'weit', 'Die Flutwelle schiebt 15 % weiter zurück.']],
    [['Beifang', 'angler', 'muenze', 'Jedes zehnte Gelee am Haken bringt 2 Münzen.'], ['Flottille', 'kapitaen', 'schnell', 'Zwei Affen auf demselben Wasser schießen beide 6 % schneller.'], ['Flacher Kiel', 'kapitaen', 'weit', 'Boote dürfen viel näher am Ufer stehen.'], ['Seemanns|garn', 'angler', 'uhr', 'Enterhaken und Großer Fang laden 15 % schneller.']]],
    ['Meister|schalter', '', 'uhr', 'Neuer Knopf, einmal je Partie: Alle Technik-Fähigkeiten sind sofort bereit.']],
  magie: ['m', [
    [['Heller Stern', 'stern', 'hart', 'Sternenmagier machen großen Brocken 1 Schaden mehr.'], ['Sternkarte', 'stern', 'billig', 'Stufe 4 kostet bei Sternenmagiern 8 % weniger.'], ['Langer Faden', 'stern', 'stern', 'Der Himmelsweber beginnt 5 Grade höher.'], ['Sternenuhr', 'stern', 'uhr', 'Fähigkeiten des Himmelswebers laden 10 % schneller.']],
    [['Einzel|gänger', 'schatten', 'schnell', 'Ein Schattenaffe ohne Nachbarn ist 10 % schneller.'], ['Nachtjagd', 'schatten', 'auge', 'Schattenaffen machen getarnten Gelees 1 Schaden mehr.'], ['Lange Arme', 'titan', 'weit', 'Titanen reichen etwas weiter.'], ['Großer Freund', 'titan', 'billig', 'Dein erster Titan jeder Partie kostet 10 % weniger.']],
    [['Sommer|gewitter', 'schamane', 'hart', 'Steht ein Blitzschamane, trifft alle 20 Sekunden ein Blitz das stärkste Gelee.'], ['Über|schäumen', 'brauer', 'mehr', 'Jedes zehnte Fläschchen zerspringt zweimal.'], ['Blütenlohn', 'ranke', 'muenze', 'Jeder Rankenflüsterer bringt nach der Runde 15 Münzen.'], ['Frosch|konzert', 'brauer', 'mehr', 'Der Froschzauber verwandelt 3 Gelees mehr.']]],
    ['Stillstand', '', 'uhr', 'Neuer Knopf, einmal je Partie: Alle Gelees stehen 4 Sekunden lang still.']],
  helfer: ['f', [
    [['Dicker Tresor', 'obst', 'gross', 'In die Sparkasse passen 20 % mehr Münzen.'], ['Kurze Schlange', 'obst', 'uhr', 'Der Zahltag lädt 15 % schneller.'], ['Guter Boden bleibt', 'obst', 'muenze', 'Obstbauern bringen beim Verkaufen 10 % mehr zurück.'], ['Große Pflanzung', 'obst', 'billig', 'Stufe 3 kostet bei Obstbauern 10 % weniger.']],
    [['Offene Türen', 'dorf', 'billig', 'Dorfälteste kosten 10 % weniger.'], ['Dorfschule', 'dorf', 'buch', 'Affen im Dorfkreis sammeln 10 % mehr Erfahrung.'], ['Morgen|wache', 'dorf', 'auge', 'In den ersten 10 Sekunden jeder Runde sieht jeder im Dorfkreis getarnte Gelees.'], ['Lauter Ruf', 'dorf', 'lang', 'Der Stammesruf wirkt 2 Sekunden länger.']],
    [['Harzige Dornen', 'falle', 'lang', 'Dornen bremsen Gelees kurz, wenn sie weiterlaufen.'], ['Volle Saatkiste', 'falle', 'uhr', 'Die Stachelsaat lädt 15 % schneller.'], ['Altmetall', 'bastler', 'muenze', 'Läuft ein Mini-Geschütz ab, bekommst du 3 Münzen.'], ['Kesseldruck', 'bastler', 'lang', 'Volldampf hält 3 Sekunden länger.']]],
    ['Erntedank', '', 'muenze', 'Nach jeder zehnten Runde schenkt dir das Dorf 5 % deiner Münzen, höchstens 500.']],
  helden: ['h', [
    [['Neuer Schwung', 'held', 'uhr', 'Bei jedem Level-Aufstieg lädt die erste Fähigkeit sofort.'], ['Jetzt erst recht', 'held', 'herz', 'Verlierst du in einer Runde 10 Leben, sind seine Fähigkeiten sofort bereit.'], ['Großer Moment', 'held', 'schnell', 'Nach seiner zweiten Fähigkeit sind alle Affen 3 Sekunden lang 15 % schneller.'], ['Krönung', 'held', 'weit', 'Auf Level 20 reicht dein Held noch weiter.']],
    [['Reisegepäck', 'held', 'stern', 'Dein Held beginnt auf Level 3.'], ['Lernkarten', 'held', 'billig', 'Heldenlevel bis 10 kosten 15 % weniger Münzen.'], ['Meilenstein', 'held', 'stern', 'Nach jeder zehnten Runde steigt dein Held um ein halbes Level.'], ['Altmeister', 'held', 'billig', 'Heldenlevel ab 15 kosten 25 % weniger.']],
    [['Lieblings|team', 'held', 'billig', 'Jeder Held hat eine Lieblingsklasse. Steht er, kostet sie 3 % weniger.'], ['Trophäen|wand', 'held', 'muenze', 'Jeder große Brocken, den dein Held erledigt, bringt 5 Münzen.'], ['Rampenlicht', 'held', 'muenze', 'Nach jeder Heldenfähigkeit bringen Gelees 6 Sekunden lang 15 % mehr Münzen.'], ['Rettende Hand', 'held', 'schild', 'Einmal je Partie wirft dein Held ein dickes Gelee vom Ausgang zum Anfang zurück.']]],
    ['Helden|wechsel', '', 'tausch', 'Neuer Knopf, einmal je Partie: Tausche deinen Helden, sein Level bleibt.']],
  vorrat: ['v', [
    [['Große Tasche', '', 'karte', 'Du darfst je Partie vier statt drei Sofort-Affen einsetzen.'], ['Glückspfote', '', 'karte', 'Wiederholte Siege bringen öfter einen Sofort-Affen, jedes zweite Mal.'], ['Qual der Wahl', '', 'karte', 'Jeder neue Sofort-Affe bringt eine zweite Karte mit. Eine davon behältst du.'], ['Rückfahr|schein', '', 'karte', 'Nach einem Sieg kommt dein bester eingesetzter Sofort-Affe zu dir zurück.']],
    [['Volle Backen', '', 'nuss', 'Jede geschaffte Runde bringt 1 Goldnuss mehr.'], ['Wissbegierig', '', 'buch', 'Du sammelst 10 % mehr Spieler-Erfahrung.'], ['Medaillen|glanz', '', 'medaille', 'Neue Medaillen bringen 50 % mehr Goldnüsse.'], ['Zweiter Schatz', '', 'nuss', 'Wiederholte Siege bringen die Hälfte statt ein Viertel der Goldnüsse.']],
    [['Forstamt', '', 'billig', 'Hindernisse wegräumen kostet 25 % weniger.'], ['Tagesangebot', '', 'billig', 'Der erste Ausbau jeder Runde kostet 5 % weniger.'], ['Ehrlicher Händler', '', 'muenze', 'Verkaufen bringt 80 % zurück.'], ['Notgroschen', '', 'muenze', 'Neuer Knopf, einmal je Partie: Er gibt dir 500 Münzen.']]],
    ['Letzte Rettung', '', 'stern', 'Neuer Knopf, einmal je Partie: Alle kleinen Gelees auf der Karte platzen.']],
};
// Knöpfe, die es je Partie nur einmal gibt. Sie liegen hinter dem goldenen Stern in der unteren Zeile. pause = nur zwischen den Runden, kampf = nur gegen Gelees auf der Karte
export const TRUMPF = {
  tM: { name: 'Meisterschalter', info: 'Technik-Fähigkeiten sind bereit' },
  mM: { name: 'Stillstand', info: 'Alles steht 4 Sekunden still', kampf: 1 },
  vM: { name: 'Letzte Rettung', info: 'Alle kleinen Gelees platzen', kampf: 1 },
  v63: { name: 'Notgroschen', info: 'Sofort 500 Münzen' },
  hM: { name: 'Heldenwechsel', info: 'Anderer Held, gleiches Level', pause: 1 },
};
export const TRUMPF_IDS = Object.keys(TRUMPF);
