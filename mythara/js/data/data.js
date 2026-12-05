// Inhalte als Daten: Typen, Attacken, Arten (mit Bauplan für die lebenden Kampf-Figuren), Items, Begegnungen
export const TYPES = {
  normal: { n: 'Normal', c: '#b8b4a8' }, flora: { n: 'Flora', c: '#5cc86a' }, glut: { n: 'Glut', c: '#f07a3a' }, flut: { n: 'Flut', c: '#3a9cf0' }, sturm: { n: 'Sturm', c: '#8ad8e8' },
  fels: { n: 'Fels', c: '#b09060' }, funke: { n: 'Funke', c: '#f2d040' }, schatten: { n: 'Schatten', c: '#8060b8' }, licht: { n: 'Licht', c: '#f8ecb0' },
};
// stark gegen / schwach gegen
const S = { flora: ['flut', 'fels'], glut: ['flora', 'schatten'], flut: ['glut', 'fels'], sturm: ['flora', 'flut'], fels: ['glut', 'funke', 'sturm'], funke: ['flut', 'sturm'], schatten: ['licht', 'normal'], licht: ['schatten'] };
const Wk = { flora: ['glut', 'flora', 'sturm'], glut: ['flut', 'glut', 'fels'], flut: ['flora', 'flut', 'funke'], sturm: ['fels', 'funke'], fels: ['flora', 'flut'], funke: ['flora', 'fels', 'funke'], schatten: ['schatten'], licht: ['licht', 'fels'], normal: ['fels'] };
export const eff = (atk, defs) => defs.reduce((m, d) => m * (S[atk]?.includes(d) ? 2 : Wk[atk]?.includes(d) ? 0.5 : 1), 1);

// Attacken: p Stärke, a Genauigkeit, k Art (phys/spez/stat), fx Effektbild, e Zusatz
export const MOVES = {
  rempler: { n: 'Rempler', t: 'normal', k: 'phys', p: 40, a: 100, fx: 'hit' }, kratzer: { n: 'Kratzer', t: 'normal', k: 'phys', p: 40, a: 100, fx: 'slash' },
  knurren: { n: 'Knurren', t: 'normal', k: 'stat', p: 0, a: 100, fx: 'roar', e: { stat: 'atk', by: -1 } }, einigeln: { n: 'Einigeln', t: 'normal', k: 'stat', p: 0, a: 100, fx: 'buff', e: { stat: 'def', by: 1, self: true } },
  blattklinge: { n: 'Blattklinge', t: 'flora', k: 'phys', p: 45, a: 100, fx: 'leaf' }, saatregen: { n: 'Saatregen', t: 'flora', k: 'spez', p: 55, a: 95, fx: 'leaf' }, wurzelgriff: { n: 'Wurzelgriff', t: 'flora', k: 'spez', p: 70, a: 95, fx: 'leaf' },
  glutfunke: { n: 'Glutfunke', t: 'glut', k: 'spez', p: 45, a: 100, fx: 'fire' }, flammenrad: { n: 'Flammenrad', t: 'glut', k: 'phys', p: 60, a: 95, fx: 'fire' }, lohe: { n: 'Lohe', t: 'glut', k: 'spez', p: 75, a: 90, fx: 'fire' },
  spritzer: { n: 'Spritzer', t: 'flut', k: 'spez', p: 45, a: 100, fx: 'water' }, wellenschlag: { n: 'Wellenschlag', t: 'flut', k: 'phys', p: 60, a: 95, fx: 'water' }, sturzflut: { n: 'Sturzflut', t: 'flut', k: 'spez', p: 75, a: 90, fx: 'water' },
  boe: { n: 'Böe', t: 'sturm', k: 'spez', p: 45, a: 100, fx: 'wind' }, sturzflug: { n: 'Sturzflug', t: 'sturm', k: 'phys', p: 60, a: 95, fx: 'wind' }, wirbelwind: { n: 'Wirbelwind', t: 'sturm', k: 'spez', p: 75, a: 90, fx: 'wind' },
  steinwurf: { n: 'Steinwurf', t: 'fels', k: 'phys', p: 50, a: 95, fx: 'rock' }, erdstoss: { n: 'Erdstoß', t: 'fels', k: 'phys', p: 70, a: 90, fx: 'rock' },
  zucken: { n: 'Zucken', t: 'funke', k: 'spez', p: 45, a: 100, fx: 'spark' }, blitznetz: { n: 'Blitznetz', t: 'funke', k: 'spez', p: 65, a: 95, fx: 'spark' },
  schattenbiss: { n: 'Schattenbiss', t: 'schatten', k: 'phys', p: 55, a: 100, fx: 'dark' }, nachtschleier: { n: 'Nachtschleier', t: 'schatten', k: 'stat', p: 0, a: 100, fx: 'dark', e: { stat: 'acc', by: -1 } },
  lichtstrahl: { n: 'Lichtstrahl', t: 'licht', k: 'spez', p: 55, a: 100, fx: 'light' }, heilglanz: { n: 'Heilglanz', t: 'licht', k: 'stat', p: 0, a: 100, fx: 'heal', e: { heal: 0.4 } },
};
// Arten. rig: Bauplan (quad/biped/bird/blob/serpent) + Merkmale. b: Grundwerte [KP, Ang, Vert, SpA, SpV, Init]
const sp = (name, types, b, rig, learn, o = {}) => ({ name, types, b, ...rig, rig, learn, ...o });
export const SPECIES = {
  spross: sp('Sprössel', ['flora'], [48, 50, 50, 55, 50, 45], { plan: 'quad', main: '#7cc86a', belly: '#f4f0c8', accent: '#3f9a4a', glow: '#f8e060', ears: 'leaf', tail: 'leaf', horn: 'bud', size: 0.82 }, [[1, 'rempler'], [1, 'knurren'], [5, 'blattklinge'], [10, 'saatregen'], [16, 'wurzelgriff']], { evo: ['hainhirsch', 16], lore: 'Ein junges Waldkitz mit einer Knospe zwischen den Ohren. Sie öffnet sich nur bei Menschen, denen es vertraut.', cry: 520 }),
  hainhirsch: sp('Hainhirsch', ['flora'], [68, 72, 68, 78, 70, 64], { plan: 'quad', main: '#5aa858', belly: '#f4f0c8', accent: '#2f7a3a', glow: '#f8e060', ears: 'leaf', tail: 'leaf', horn: 'antler', mane: true, size: 1.05 }, [[1, 'blattklinge'], [1, 'saatregen'], [16, 'wurzelgriff']], { lore: 'Sein Geweih trägt im Frühling Blüten. Wo es schläft, wächst über Nacht Moos.', cry: 380 }),
  glimmko: sp('Glimmko', ['glut'], [44, 55, 42, 60, 46, 58], { plan: 'quad', main: '#f08a4a', belly: '#fff0c8', accent: '#c84a2a', glow: '#ffd040', ears: 'point', tail: 'flame', size: 0.8 }, [[1, 'kratzer'], [1, 'knurren'], [5, 'glutfunke'], [10, 'flammenrad'], [16, 'lohe']], { evo: ['lohfuchs', 16], lore: 'Ein Fuchswelpe, dessen Schweif wie eine Kerze glimmt. Je mutiger er ist, desto heller.', cry: 640 }),
  lohfuchs: sp('Lohfuchs', ['glut'], [62, 78, 58, 84, 62, 82], { plan: 'quad', main: '#e06a30', belly: '#fff0c8', accent: '#a83a1a', glow: '#ffe060', ears: 'point', tail: 'flame', mane: true, size: 1.05 }, [[1, 'glutfunke'], [1, 'flammenrad'], [16, 'lohe']], { lore: 'Er läuft so schnell, dass seine Pfoten Funkenspuren hinterlassen.', cry: 460 }),
  wellox: sp('Wellox', ['flut'], [52, 48, 54, 52, 54, 42], { plan: 'biped', main: '#4aa8e8', belly: '#e8f8ff', accent: '#2a6ab8', glow: '#a8f0ff', ears: 'round', tail: 'fin', size: 0.8 }, [[1, 'rempler'], [1, 'einigeln'], [5, 'spritzer'], [10, 'wellenschlag'], [16, 'sturzflut']], { evo: ['stromotter', 16], lore: 'Ein Otterjunges, das auf dem Rücken schwimmt und dabei Steine sortiert. Niemand weiß, wonach.', cry: 580 }),
  stromotter: sp('Stromotter', ['flut'], [74, 68, 74, 72, 74, 58], { plan: 'biped', main: '#3a8ad8', belly: '#e8f8ff', accent: '#1f4a98', glow: '#a8f0ff', ears: 'round', tail: 'fin', mane: true, size: 1.05 }, [[1, 'spritzer'], [1, 'wellenschlag'], [16, 'sturzflut']], { lore: 'Es baut Dämme, die ganze Dörfer vor Hochwasser schützen.', cry: 420 }),
  pelzling: sp('Pelzling', ['normal'], [42, 44, 38, 30, 38, 50], { plan: 'quad', main: '#c8a070', belly: '#f8ecd8', accent: '#8a6040', glow: '#ffffff', ears: 'round', tail: 'fluff', size: 0.7 }, [[1, 'rempler'], [4, 'knurren'], [8, 'kratzer']], { lore: 'Lebt in jedem Gebüsch der Lindenmark und sammelt alles, was glänzt.', cry: 700 }),
  flatterik: sp('Flatterik', ['sturm'], [40, 46, 36, 42, 38, 60], { plan: 'bird', main: '#8ab8d8', belly: '#f4f8ff', accent: '#4a78a8', glow: '#ffe890', size: 0.72 }, [[1, 'rempler'], [4, 'boe'], [9, 'sturzflug']], { lore: 'Ein zerzauster Spatz, der Gegenwind liebt. Er fliegt immer dorthin, wo ein Sturm aufzieht.', cry: 900 }),
  sturmfalke: sp('Sturmfalke', ['sturm'], [62, 80, 58, 70, 60, 96], { plan: 'bird', main: '#5a88c8', belly: '#f4f8ff', accent: '#2a4a88', glow: '#ffe060', crest: true, size: 1.0 }, [[1, 'boe'], [1, 'sturzflug'], [20, 'wirbelwind']], { lore: 'Man sagt, die Sturmfalken tragen die Stimmen der Wächter über das Land.', cry: 760 }),
  mooskiesel: sp('Mooskiesel', ['fels', 'flora'], [50, 52, 66, 34, 48, 24], { plan: 'blob', main: '#8a8e80', belly: '#b8bca8', accent: '#5cb060', glow: '#c8f090', size: 0.8 }, [[1, 'rempler'], [1, 'einigeln'], [6, 'steinwurf'], [11, 'blattklinge']], { lore: 'Ein Stein, der beschlossen hat, lebendig zu sein. Das Moos auf seinem Kopf ist sein ganzer Stolz.', cry: 220 }),
  funkmaus: sp('Zischel', ['funke'], [38, 42, 36, 56, 44, 66], { plan: 'quad', main: '#f2d24a', belly: '#fff8d8', accent: '#c88a20', glow: '#fff8a0', ears: 'long', tail: 'thin', size: 0.66 }, [[1, 'rempler'], [5, 'zucken'], [11, 'blitznetz']], { lore: 'Knistert, wenn es sich freut. Nachts leuchten seine Ohrspitzen wie kleine Laternen.', cry: 1000 }),
  nachtkauz: sp('Dämmerkauz', ['schatten', 'sturm'], [50, 48, 46, 62, 56, 48], { plan: 'bird', main: '#5a4a80', belly: '#c8b8e8', accent: '#2a2048', glow: '#f8e060', crest: true, size: 0.85 }, [[1, 'rempler'], [1, 'nachtschleier'], [7, 'schattenbiss'], [12, 'boe']], { lore: 'Erscheint nur nachts. Sein Ruf klingt wie eine Frage, auf die niemand antwortet.', cry: 300 }),
};
export const ITEMS = {
  siegelstein: { n: 'Siegelstein', d: 'Ein Kristall, der einen Bund mit einer geschwächten wilden Mythe schließt.', ball: 1 }, heiltrank: { n: 'Heiltrank', d: 'Heilt 30 KP.', heal: 30 }, kraeutertee: { n: 'Kräutertee', d: 'Heilt 80 KP.', heal: 80 },
  bericht: { n: 'Maelis’ Bericht', d: 'Versiegelte Messwerte für die Hüterstation.', key: 1 }, pfeife: { n: 'Windpfeife', d: 'Ruft deinen Windläufer. Im Freien B drücken.', key: 1 }, rankenklinge: { n: 'Rankenklinge', d: 'Feldkraft SCHNEIDEN: Deine Kreatur zerteilt Dornbüsche.', key: 1 }, jungvogel: { n: 'Verletzter Jungvogel', d: 'Ein junger Sturmfalke mit gebrochenem Flügel. Er braucht Hilfe.', key: 1 },
};
// Begegnungen: [Art, Gewicht, Level von, bis, nur 'night'/'day'?]
export const WILD = { lindenpfad: [['pelzling', 34, 2, 4], ['flatterik', 28, 2, 4], ['mooskiesel', 16, 3, 5], ['funkmaus', 12, 3, 5, 'day'], ['nachtkauz', 22, 3, 5, 'night']] };
