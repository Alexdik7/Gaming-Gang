// Joker: einmalige Karten für Goldnüsse. Ein Joker wird gekauft, liegt im Vorrat und ist nach dem Einsatz weg. Wie viele je Partie gehen, steht in JOKER_MAX.
// c = Preis in Goldnüssen, weg = wird auf den Weg gelegt, kampf = geht nur, wenn Gelees da sind. Der Rest sind die Zahlen zur Wirkung (t in Sekunden).
export const JOKER_MAX = 5;
export const JOKER = {
  kletten: { n: 'Klettenhaufen', c: 15, weg: 1, z: 60, d: 'Zupft auf dem Weg zusammen 60 Schichten weg. Der Rest bleibt für die nächste Runde liegen.' },
  guss: { n: 'Zuckerguss', c: 20, weg: 1, F: 95, f: .5, d: 'Bis zum Ende der Runde läuft hier alles nur halb so schnell. Große Brocken bremst er weniger.' },
  kasten: { n: 'Verbandskasten', c: 25, l: 25, d: 'Du bekommst sofort 25 Leben dazu.' },
  sack: { n: 'Münzsack', c: 30, m: 500, d: 'Du bekommst sofort 500 Münzen für deine Partie.' },
  mine: { n: 'Kokosmine', c: 35, weg: 1, n5: 5, F: 88, D: 12, B: 300, d: 'Wartet auf den ersten großen Brocken und kracht dann fünfmal, je 300 Schaden für jeden Brocken.' },
  wach: { n: 'Muntermacher', c: 35, kampf: 1, t: 15, f: .5, d: 'Alle Affen greifen 15 Sekunden lang um die Hälfte schneller an.' },
  siesta: { n: 'Siesta-Glocke', c: 45, kampf: 1, t: 6, d: 'Alle Gelees halten 6 Sekunden Mittagsschlaf, auch die großen Brocken.' },
  regen: { n: 'Kokosregen', c: 60, kampf: 1, n5: 3, D: 4, B: 250, d: 'Dreimal regnet es auf jedes Gelee. Jedes Mal 4 Schichten, bei großen Brocken 250 Schaden.' },
};
export const JOKER_IDS = Object.keys(JOKER);
// Zum Ausprobieren bekommt jeder einmal diese drei
export const JOKER_START = { kletten: 1, guss: 1, sack: 1 };
