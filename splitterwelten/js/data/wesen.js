// Die Wesen: Maße, Kraft, Lebensraum, Beute. Ihr Verhalten steht in js/sim/wesen.js, ihr Aussehen in js/render/tiere.js
export const WESEN = {
  wollhorn: { name: 'Wollhorn', b: .42, hh: 1.25, leben: 10, geh: 1.3, renn: 5, gruppe: [3, 5], wo: ['wiese', 'linde', 'bluete', 'firn'], beute: [['fell', 1, 2], ['fleisch', 1, 2]], zahm: 3, mag: ['korn', 'ruebe'], gibt: ['wolle', 2, 3, .5, 'schere'] },
  sprungohr: { name: 'Sprungohr', b: .25, hh: .6, leben: 4, geh: 1.6, renn: 6.4, gruppe: [1, 3], wo: ['wiese', 'linde', 'bernstein', 'bluete', 'duene'], beute: [['fleisch', 1, 1], ['fell', 0, 1]], zahm: 2, mag: ['ruebe', 'beere'], gibt: ['saat', 1, 2, .4] },
  moosruecken: { name: 'Moosrücken', b: .42, hh: .75, leben: 16, geh: .7, renn: .9, gruppe: [1, 2], wo: ['moor', 'linde', 'strand', 'tann'], beute: [['faser', 2, 4], ['beere', 1, 3]], zahm: 3, mag: ['kohl', 'beere'], gibt: ['kappe', 1, 3, .5] },
  steinkeiler: { name: 'Steinkeiler', b: .48, hh: 1.15, leben: 22, geh: 1.3, renn: 8.2, gruppe: [1, 2], wo: ['zacken', 'tann', 'firn', 'bernstein'], stoss: 5, beute: [['fleisch', 2, 3], ['fell', 1, 2]], zahm: 6, mag: ['knolle', 'kohl'], sattel: [1.2, 8, 8.8] },
  glockler: { name: 'Glockler', b: .46, hh: 1.35, leben: 18, geh: 1.1, renn: 4.4, gruppe: [2, 3], wo: ['wiese', 'linde', 'moor', 'bluete'], beute: [['fleisch', 2, 3], ['fell', 1, 1]], zahm: 3, mag: ['korn', 'kohl'], gibt: ['milch', 1, 2, .35, 'krug'] },
  pluster: { name: 'Pluster', b: .24, hh: .62, leben: 4, geh: 1.2, renn: 4.2, gruppe: [3, 5], wo: ['wiese', 'linde', 'strand', 'bernstein'], beute: [['fleisch', 1, 1], ['faser', 0, 2]], zahm: 2, mag: ['korn', 'saat_korn'], gibt: ['ei', 1, 2, .3] },
  windlaeufer: { name: 'Windläufer', b: .44, hh: 1.75, leben: 20, geh: 1.7, renn: 8.6, gruppe: [2, 3], wo: ['wiese', 'bernstein', 'duene', 'firn'], beute: [['fleisch', 1, 2], ['fell', 1, 2]], zahm: 5, mag: ['apfel', 'ruebe', 'korn'], sattel: [1.24, 11.5, 10.6] },
  splitterling: { name: 'Splitterling', boese: 1, b: .3, hh: .8, leben: 10, geh: 2.4, renn: 4.9, stoss: 3, beute: [['staub', 1, 3]] },
  hohlgaenger: { name: 'Hohlgänger', boese: 1, b: .34, hh: 2.3, leben: 26, geh: 1.5, renn: 3.1, stoss: 6, beute: [['kohle_d', 1, 3], ['eisen_d', 0, 1]] },
  speiling: { name: 'Speiling', boese: 1, b: .36, hh: 1, leben: 14, geh: 2, renn: 3.6, stoss: 3, beute: [['quarz_d', 0, 2], ['staub', 1, 2]] },
  bewohner: { name: 'Bewohner', mensch: 1, b: .28, hh: 1.75, leben: 20, geh: 2, renn: 4.7, beute: [] },
};
// Hof: zahm = so oft füttern, mag = Futter, gibt = [Ding, von, bis, Welttage, Hilfsmittel im Beutel], sattel = [Sitzhöhe über dem Boden, Tempo im Galopp, Sprungkraft]
export const MAX_TIERE = 12, MAX_BOESE = 7, MAX_ZAHM = 36;
