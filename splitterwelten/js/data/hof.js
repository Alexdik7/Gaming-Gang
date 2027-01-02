// Der Hof in Zahlen: Feldfrüchte, Gerichte und ihre Wirkung. Reine Daten ohne Abhängigkeiten, auch der Worker lädt sie.
// FELD: saat = was man sät, frucht = was man erntet, n = Menge, tage = Welttage bis reif auf nassem Acker (trocken doppelt so lang),
// wieder = wächst nach der Ernte ab dieser Stufe weiter, nachts = wächst im Dunkeln viel schneller. Stufen 0–3, 3 ist reif.
export const FELD = {
  korn: { name: 'Goldkorn', saat: 'saat_korn', frucht: 'korn', n: [2, 3], tage: .55 },
  ruebe: { name: 'Glutrübe', saat: 'ruebe', frucht: 'ruebe', n: [2, 4], tage: .6 },
  knolle: { name: 'Erdknolle', saat: 'knolle', frucht: 'knolle', n: [2, 4], tage: .65 },
  kohl: { name: 'Blaukohl', saat: 'saat_kohl', frucht: 'kohl', n: [1, 2], tage: .7 },
  tomate: { name: 'Sonnentomate', saat: 'saat_tomate', frucht: 'tomate', n: [2, 3], tage: .8, wieder: 1 },
  schote: { name: 'Feuerschote', saat: 'saat_schote', frucht: 'schote', n: [2, 3], tage: .8, wieder: 1 },
  kuerbis: { name: 'Laternenkürbis', saat: 'saat_kuerbis', frucht: 'kuerbis', n: [1, 1], tage: 1, wieder: 1 },
  mondbeere: { name: 'Mondbeere', saat: 'saat_mond', frucht: 'mondbeere', n: [2, 3], tage: .8, wieder: 1, nachts: 1 },
};
// Wild wachsen sie je nach Gegend: [jede wievielte Pflanze, Arten]
export const WILD = { wiese: [26, ['korn', 'korn', 'ruebe']], linde: [17, ['ruebe', 'knolle', 'korn']], bluete: [24, ['tomate', 'korn', 'tomate']], moor: [18, ['mondbeere', 'mondbeere', 'knolle']], bernstein: [14, ['kuerbis', 'korn', 'kuerbis']], tann: [11, ['kohl', 'knolle']], firn: [2, ['kohl']], duene: [3, ['schote']] };
// Wirkungen guter Gerichte: Name, was sie tun, Farbe, Zeichen (24er-Feld)
export const WIRK = {
  kraft: ['Kraft', 'Deine Hiebe treffen härter', '#ff7a5c', 'M6 18 17 7M14 4l6 6M4 16l4 4'],
  flink: ['Flink', 'Du läufst schneller', '#8fe07a', 'M4 7h9M3 12h12M4 17h9M15 6l6 6-6 6'],
  grab: ['Fleiß', 'Du baust schneller ab', '#f6b54a', 'M5 20 15 10M7 5c5-2 10 1 12 7-3-3-5-4-7-4.500'],
  nacht: ['Nachtaugen', 'Du siehst im Dunkeln', '#b9a4ff', 'M3 12s4-6 9-6 9 6 9 6-4 6-9 6-9-6-9-6zM12 10v4'],
  herz: ['Goldherzen', 'Vier Herzen zusätzlich', '#ffd35c', 'M12 20 5 13C1 9 5 4 9 5.500L12 8l3-2.500C19 4 23 9 19 13z'],
  sprung: ['Sprungkraft', 'Du springst zwei Blöcke hoch', '#7fd6f2', 'M5 14l7-8 7 8M7 20h10'],
  schild: ['Dicke Haut', 'Treffer tun weniger weh', '#9fb4c8', 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'],
  atem: ['Langer Atem', 'Unter Wasser geht dir die Luft nicht aus', '#5cc8ff', 'M8 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 8h.1'],
  huelle: ['Schutzhülle', 'Die nächsten Treffer prallen ab', '#6fe3d6', 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v8'],
  feder: ['Schweben', 'Du sinkst sanft', '#e9f4ff', 'M20 4C11 4 6 9 5 19M20 4c0 8-4 12-12 12'],
  weit: ['Weite Hand', 'Du reichst viel weiter', '#f6b54a', 'M4 12h15M14 7l5 5-5 5M4 8v8'],
  feuer: ['Feuerfest', 'Lava und Flammen tun dir nichts', '#ff9a3c', 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z'],
  glueck: ['Glück', 'Mehr aus Erz und Ernte', '#ffe27a', 'M12 3l2.500 6 6.500.5-5 4 1.700 6.500L12 16.500 6.300 20 8 13.500l-5-4L9.500 9z'],
};
// Gerichte von der Kochstelle: Kennung, Name, Gruppe, satt, heilt, Wirkung in Sekunden, Zutaten
export const GERICHTE = [
  ['brot', 'Kornbrot', 'back', 7, 0, {}, [['mehl', 2]]],
  ['butterbrot', 'Butterbrot', 'back', 9, 1, { flink: 120 }, [['brot', 1], ['butter', 1]]],
  ['kaesebrot', 'Käsebrot', 'back', 11, 2, { schild: 180 }, [['brot', 1], ['kaese', 1]]],
  ['pfannkuchen', 'Pfannkuchen', 'back', 9, 1, { sprung: 180 }, [['mehl', 1], ['ei', 1], ['milch', 1]]],
  ['apfelkuchen', 'Apfelkuchen', 'back', 12, 3, { flink: 300 }, [['apfel', 3], ['mehl', 1], ['ei', 1], ['butter', 1]]],
  ['kuerbiskuchen', 'Kürbiskuchen', 'back', 12, 3, { glueck: 300 }, [['kuerbis', 1], ['mehl', 1], ['ei', 1], ['zucker', 1]]],
  ['mondtoertchen', 'Mondtörtchen', 'back', 8, 2, { nacht: 480 }, [['mondbeere', 3], ['mehl', 1], ['zucker', 1]]],
  ['ruebensuppe', 'Glutrübensuppe', 'topf', 9, 2, { nacht: 240 }, [['ruebe', 2], ['knolle', 1]]],
  ['kuerbissuppe', 'Kürbissuppe', 'topf', 10, 4, { herz: 300 }, [['kuerbis', 1], ['milch', 1]]],
  ['feuertopf', 'Feuertopf', 'topf', 12, 2, { kraft: 300 }, [['schote', 2], ['tomate', 1], ['braten', 1]]],
  ['omelett', 'Pilzomelett', 'topf', 9, 2, { grab: 180 }, [['ei', 2], ['pilz', 1]]],
  ['bauernpfanne', 'Bauernpfanne', 'topf', 13, 3, { grab: 360 }, [['knolle', 2], ['ei', 1], ['braten', 1]]],
  ['krautwickel', 'Krautwickel', 'topf', 12, 3, { schild: 360 }, [['kohl', 2], ['braten', 1]]],
  ['sonnennudeln', 'Sonnennudeln', 'topf', 13, 2, { flink: 360 }, [['mehl', 2], ['ei', 1], ['tomate', 2]]],
  ['kaeseknolle', 'Käseknolle', 'topf', 11, 4, { herz: 240 }, [['knolle', 2], ['kaese', 1]]],
  ['jagdplatte', 'Jagdplatte', 'topf', 18, 5, { kraft: 360, schild: 360 }, [['braten', 2], ['knolle', 2], ['kohl', 1]]],
  ['festmahl', 'Erntefest', 'topf', 20, 12, { kraft: 420, flink: 420, herz: 420, glueck: 420 }, [['braten', 2], ['brot', 1], ['kuerbis', 1], ['kaese', 1], ['tomate', 2]]],
  ['kompott', 'Dornbeerenkompott', 'trunk', 6, 2, { sprung: 240 }, [['beere', 4], ['zucker', 1]]],
  ['schilftee', 'Schilftee', 'trunk', 2, 1, { atem: 300 }, [['schilf', 1], ['glocke', 1]]],
  ['mondmilch', 'Mondmilch', 'trunk', 5, 6, { nacht: 300 }, [['mondbeere', 2], ['milch', 1]]],
  ['beerensaft', 'Beerensaft', 'trunk', 3, 1, { flink: 180 }, [['beere', 3], ['zucker', 1]]],
];
export const NAMEN = ['Flocke', 'Bruno', 'Mila', 'Krümel', 'Oskar', 'Lotte', 'Wolke', 'Pauli', 'Nuss', 'Frieda', 'Moritz', 'Hummel', 'Keks', 'Selma', 'Anton', 'Mohnchen', 'Tilda', 'Kasimir', 'Luna', 'Bärbel', 'Piet', 'Zimt', 'Greta', 'Knopf', 'Ronja', 'Fiete', 'Perle', 'Gustav', 'Ida', 'Sturm', 'Emmi', 'Balu'];
