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
  // Glutwelt. lava = läuft über Lava, fliegt = Höhe über dem Boden, panzer = panzerung() in sim/glut.js, schwer = Rückstoß, glut = Feuer schadet nicht, Frost umso mehr
  schlackenwaran: { name: 'Schlackenwaran', b: .48, hh: 1.1, leben: 24, geh: 1.3, renn: 6, gruppe: [1, 3], wo: ['asche', 'schwefel', 'saeulen', 'lavasee'], beute: [['fleisch', 1, 2], ['schlacke', 1, 3]], zahm: 4, mag: ['schwefel_d', 'feuerblume'], gibt: ['schlacke', 2, 4, .4], sattel: [1, 9.4, 9.2], lava: 1, glut: 1 },
  funkelmotte: { name: 'Funkelmotte', b: .2, hh: .4, leben: 2, geh: 1.6, renn: 4.6, gruppe: [3, 5], wo: ['glutwald', 'asche', 'tor'], beute: [['funken', 1, 2]], zahm: 2, mag: ['feuerblume', 'glutgras'], gibt: ['funken', 1, 2, .3], fliegt: 1.6, glut: 1 },
  schlackling: { name: 'Schlackling', boese: 1, b: .44, hh: .9, leben: 20, geh: 2.2, renn: 9, stoss: 5, beute: [['schlacke', 1, 3], ['gluteisen_d', 0, 1]], panzer: 1, schwer: 2.5, glut: 1 },
  aschgeist: { name: 'Aschgeist', boese: 1, b: .36, hh: 1.1, leben: 18, geh: 2.4, renn: 4.4, stoss: 4, beute: [['funken', 1, 3], ['schwefel_d', 0, 2]], fliegt: 3.4, glut: 1 },
  obsidianer: { name: 'Obsidianwächter', boese: 1, b: .56, hh: 2.5, leben: 44, geh: 1.5, renn: 2.3, stoss: 9, beute: [['obsidian', 2, 4], ['glut_b', 0, 1], ['glutkristall_d', 1, 1]], panzer: 1, schwer: 1, glut: 1 },
  vulkor: { name: 'Vulkor, der letzte Schmied', boese: 1, boss: 1, b: .95, hh: 4.2, leben: 420, geh: 2.2, renn: 3.4, stoss: 7, beute: [['glutherz', 1, 1], ['glut_b', 5, 8], ['obsidian', 8, 14], ['splitter_d', 2, 4]], panzer: 1, schwer: 0, glut: 1 },
  // Himmelsinseln. flieger = trägt seinen Reiter durch die Luft, himmel = Tageslicht schadet nicht
  wolkenrochen: { name: 'Wolkenrochen', b: .6, hh: .7, leben: 28, geh: 2, renn: 6.5, gruppe: [1, 2], wo: ['hwiese', 'silberhain', 'quell', 'goldsteppe'], beute: [['daune', 1, 3]], zahm: 5, mag: ['sternblume', 'windhalm'], sattel: [.72, 12.5, 0], fliegt: 2.2, flieger: 1, himmel: 1 },
  flauschling: { name: 'Flauschling', b: .38, hh: .85, leben: 10, geh: 1.2, renn: 4.6, gruppe: [3, 5], wo: ['hwiese', 'silberhain', 'goldsteppe', 'htor', 'quell'], beute: [['daune', 1, 2], ['fleisch', 0, 1]], zahm: 3, mag: ['windhalm', 'korn'], gibt: ['daune', 1, 3, .4], himmel: 1 },
  silberschwalbe: { name: 'Silberschwalbe', b: .18, hh: .3, leben: 2, geh: 3.4, renn: 6, gruppe: [3, 6], wo: ['hwiese', 'silberhain', 'goldsteppe', 'quell', 'kristallgrat', 'htor'], beute: [['faser', 0, 1]], fliegt: 4, himmel: 1 },
  boeenfalke: { name: 'Böenfalke', boese: 1, b: .36, hh: .8, leben: 18, geh: 3, renn: 5.5, stoss: 4, beute: [['daune', 1, 2], ['silber_d', 0, 1]], fliegt: 5, himmel: 1 },
  gewitterling: { name: 'Gewitterling', boese: 1, b: .46, hh: .9, leben: 22, geh: 2.2, renn: 3.8, stoss: 5, beute: [['windkristall_d', 1, 2], ['sturmperle_d', 0, 1]], fliegt: 3.2, himmel: 1 },
  saeulenwaechter: { name: 'Säulenwächter', boese: 1, b: .56, hh: 2.5, leben: 44, geh: 1.4, renn: 2.2, stoss: 5, beute: [['hstein_gold', 2, 4], ['silber_b', 0, 1], ['sturmperle_d', 1, 1]], panzer: 1, schwer: 1, himmel: 1 },
  aurun: { name: 'Aurun, der Sturmvogel', boese: 1, boss: 1, b: 1.1, hh: 2.8, leben: 400, geh: 6, renn: 11, stoss: 7, beute: [['himmelsherz', 1, 1], ['silber_b', 5, 8], ['daune', 8, 14], ['splitter_d', 2, 4]], panzer: 1, schwer: 0, fliegt: 8, himmel: 1 },
  // Kristalltiefe. graeber = gräbt Gänge, solange jemand auf ihm reitet; tiefe = Tageszeit spielt keine Rolle
  wuehlbaer: { name: 'Wühlbär', b: .72, hh: 1.35, leben: 40, geh: 1.3, renn: 4.8, gruppe: [1, 2], wo: ['moosgrund', 'pilzwald', 'wurzelhalle', 'sternsee'], beute: [['fell', 1, 3], ['fleisch', 1, 2]], zahm: 4, mag: ['glimmpilz', 'pilz'], sattel: [1.28, 6.6, 9.2], graeber: 1, tiefe: 1 },
  glimmschnecke: { name: 'Glimmschnecke', b: .46, hh: .95, leben: 18, geh: .5, renn: .9, gruppe: [1, 3], wo: ['moosgrund', 'pilzwald', 'sternsee', 'kristallgarten'], beute: [['schleim', 1, 3]], zahm: 3, mag: ['klangblume', 'glimmpilz'], gibt: ['schleim', 1, 2, .4], tiefe: 1 },
  sternfalter: { name: 'Sternfalter', b: .18, hh: .3, leben: 2, geh: 1.6, renn: 4, gruppe: [3, 6], wo: ['moosgrund', 'pilzwald', 'wurzelhalle', 'sternsee', 'kristallgarten', 'ktor'], beute: [['funken', 0, 1]], fliegt: 2.6, tiefe: 1 },
  hallflatter: { name: 'Hallflatter', boese: 1, b: .34, hh: .7, leben: 16, geh: 3, renn: 6.2, stoss: 4, beute: [['faser', 0, 2], ['mondstein_d', 0, 1]], fliegt: 4.5, tiefe: 1 },
  splitterkrebs: { name: 'Splitterkrebs', boese: 1, b: .62, hh: 1, leben: 40, geh: 1.7, renn: 3.4, stoss: 6, beute: [['tsplitter_d', 2, 4], ['echo_d', 1, 1]], panzer: 1, schwer: 1, tiefe: 1 },
  fadenweber: { name: 'Fadenweber', boese: 1, b: .5, hh: .9, leben: 24, geh: 2, renn: 3.6, stoss: 4, beute: [['faser', 2, 5], ['mondstein_d', 0, 1], ['echo_d', 0, 1]], tiefe: 1 },
  mornak: { name: 'Mornak, der Lauscher', boese: 1, boss: 1, b: 1.5, hh: 3, leben: 460, geh: 2.2, renn: 6, stoss: 8, beute: [['tiefenherz', 1, 1], ['mond_b', 5, 8], ['tsplitter_d', 8, 14], ['splitter_d', 2, 4]], panzer: 1, schwer: 1, tiefe: 1 },
  bewohner: { name: 'Bewohner', mensch: 1, b: .28, hh: 1.75, leben: 20, geh: 2, renn: 4.7, beute: [] },
};
// Hof: zahm = so oft füttern, mag = Futter, gibt = [Ding, von, bis, Welttage, Hilfsmittel im Beutel], sattel = [Sitzhöhe über dem Boden, Tempo im Galopp, Sprungkraft]
export const MAX_TIERE = 12, MAX_BOESE = 7, MAX_ZAHM = 36;
