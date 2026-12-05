// Karten werden mit kleinen Bau-Helfern erzeugt (statt von Hand gezählter Zeichenzeilen)
// Boden: . Gras  , Blumen  : hohes Gras  = Weg  s Sand  ~ Wasser  B Steg  X Fels   Objekte: T Baum  P Tanne  b Busch (schneidbar)  r Stein  f Zaun
// Innen: o Holz  c Teppich  x Stein  W Wand  m Ausgangsmatte  (Leerzeichen = nichts)
const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const border = (g, c, alt, n = 2) => { const h = g.length, w = g[0].length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < n || y < n || x >= w - n || y >= h - n) g[y][x] = alt && (x * 7 + y * 13) % 5 === 0 ? alt : c; };
const scatter = (g, c, n, seed, on = '.') => { let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < n * 6 && n > 0; i++) { const x = Math.floor(r() * g[0].length), y = Math.floor(r() * g.length); if (g[y][x] === on) { g[y][x] = c; n--; } } };
const done = g => g.map(r => r.join(''));

export const MAPS = {};

// ------------------------------------------------------------ Lindenhain: Heimatdorf im Wald
{
  const g = mk(30, 26); border(g, 'T', 'P');
  R(g, 13, 0, 2, 22, '='); R(g, 4, 9, 20, 2, '='); R(g, 4, 18, 18, 2, '='); R(g, 5, 8, 2, 1, '='); R(g, 19, 8, 2, 1, '='); R(g, 5, 17, 2, 1, '='); R(g, 19, 17, 2, 1, '=');
  R(g, 21, 20, 6, 4, '~'); R(g, 20, 21, 1, 2, '~'); R(g, 22, 19, 3, 1, 's'); R(g, 24, 21, 1, 2, 'B');
  R(g, 2, 3, 2, 1, 'T'); R(g, 10, 3, 2, 2, 'T'); R(g, 25, 4, 3, 2, 'T'); R(g, 9, 13, 2, 2, 'T'); R(g, 25, 12, 2, 3, 'P'); R(g, 2, 21, 4, 3, 'T');
  R(g, 3, 8, 1, 1, 'f'); R(g, 9, 8, 2, 1, 'f'); R(g, 3, 5, 1, 3, 'f');
  scatter(g, ',', 26, 11); scatter(g, 'r', 3, 5);
  R(g, 13, 22, 2, 2, '.'); g[22][13] = 'r'; g[22][14] = 'r';
  MAPS.lindenhain = {
    name: 'Lindenhain', sub: 'Dorf unter den alten Linden', rows: done(g), seed: 3, music: 'town',
    houses: [
      { x: 4, y: 4, w: 5, h: 4, door: 2, roof: '#b84a3a', to: 'home', tx: 4, ty: 6 },
      { x: 16, y: 3, w: 7, h: 5, door: 3, roof: '#3f8a5a', wall: '#ece4d0', to: 'hueterhaus', tx: 5, ty: 8, sign: true, kind: 'guild' },
      { x: 4, y: 13, w: 5, h: 4, door: 2, roof: '#3a78b8', to: 'tovinhaus', tx: 4, ty: 6 },
      { x: 18, y: 13, w: 5, h: 4, door: 2, roof: '#c8983a', to: 'kraemer', tx: 4, ty: 6, kind: 'shop', sign: true },
    ],
    things: [{ t: 'lamp', x: 12, y: 8 }, { t: 'lamp', x: 15, y: 17 }, { t: 'lamp', x: 12, y: 20 }, { t: 'sign', x: 15, y: 2, text: 'Norden: LINDENPFAD\nZur Hüterstation und weiter nach Erlenfurt.' }, { t: 'sign', x: 10, y: 9, text: 'LINDENHAIN\n„Wo der Wind die Blätter zählt.“' }, { t: 'sign', x: 15, y: 21, text: 'Süden: ALTER HOHLWEG\nSeit dem letzten Sturm verschüttet.' }, { t: 'stump', x: 23, y: 9 }, { t: 'crate', x: 23, y: 16 }],
    npcs: [
      { id: 'elder', look: 'elder', x: 11, y: 11, dir: 'down', name: 'Dorfälteste Runa' },
      { id: 'kid', look: 'kid', x: 16, y: 12, dir: 'left', name: 'Mio', wander: 2 },
      { id: 'girl', look: 'girl', x: 22, y: 19, dir: 'down', name: 'Lin' },
      { id: 'tovin_dorf', look: 'tovin', x: 14, y: 6, dir: 'down', name: 'Tovin', show: s => s.flags.starter && !s.flags.tovin1 },
      { id: 'brakk_dorf', look: 'brakk', x: 20, y: 18, dir: 'left', name: 'Händler Brakk', show: s => s.flags.starter },
    ],
    exits: [{ x: 13, y: 0, w: 2, to: 'lindenpfad', tx: 11, ty: 46, need: 'starter', deny: 'Ohne eigene Kreatur lässt dich niemand in den Wald. Geh erst zu Hüterin Maelis.' }],
    start: { x: 6, y: 8 },
  };
}
// ------------------------------------------------------------ Lindenpfad: der erste Weg (verzweigt, mit Abkürzung und Station)
{
  const g = mk(24, 48); border(g, 'T', 'P');
  R(g, 11, 30, 2, 18, '='); R(g, 5, 30, 8, 2, '='); R(g, 5, 16, 2, 16, '='); R(g, 5, 16, 12, 2, '='); R(g, 15, 4, 2, 14, '='); R(g, 11, 0, 2, 6, '='); R(g, 11, 4, 6, 2, '=');
  R(g, 14, 34, 7, 8, ':'); R(g, 2, 34, 6, 5, ':'); R(g, 8, 20, 6, 7, ':'); R(g, 18, 20, 4, 6, ':'); R(g, 3, 6, 6, 6, ':');
  R(g, 17, 26, 5, 4, '~'); R(g, 16, 27, 1, 2, '~'); R(g, 13, 28, 4, 1, 'T'); R(g, 7, 12, 8, 1, 'T'); R(g, 9, 26, 5, 1, 'P'); R(g, 2, 14, 3, 2, 'T'); R(g, 18, 8, 4, 2, 'X'); R(g, 19, 10, 3, 1, 'X');
  g[32][13] = 'b'; R(g, 13, 33, 1, 1, 'T'); // Abkürzung: Busch zwischen Weg und Wiese
  R(g, 8, 18, 1, 2, 'b'); // Busch vor dem versteckten Fund
  scatter(g, ',', 30, 23); scatter(g, 'r', 5, 9); scatter(g, 'T', 10, 41);
  MAPS.lindenpfad = {
    name: 'Lindenpfad', sub: 'Alter Waldweg nach Norden', rows: done(g), seed: 8, music: 'route', wild: 'lindenpfad',
    houses: [{ x: 17, y: 12, w: 5, h: 4, door: 2, roof: '#3f8a5a', wall: '#ece4d0', to: 'station', tx: 4, ty: 6, kind: 'guild', sign: true }],
    things: [{ t: 'sign', x: 13, y: 44, text: 'LINDENPFAD\nHohes Gras: Wilde Mythen! Büsche lassen sich mit der Kraft SCHNEIDEN öffnen.' }, { t: 'sign', x: 17, y: 17, text: 'HÜTERSTATION LINDENMARK\nRast, Rat und Reittiere.' }, { t: 'lamp', x: 14, y: 16 }, { t: 'lamp', x: 13, y: 6 }, { t: 'shrine', x: 4, y: 3, text: 'Ein alter Wächter-Schrein. Der Kristall darin ist matt und kalt.' }, { t: 'stump', x: 20, y: 31 }],
    npcs: [
      { id: 'falke', look: null, beast: 'sturmfalke', x: 19, y: 32, dir: 'left', name: 'Verletzter Jungvogel', show: s => !s.flags.falke },
      { id: 'wanderer', look: 'smith', x: 7, y: 29, dir: 'right', name: 'Wanderschmied Okan' },
      { id: 'ranger1', look: 'ranger', x: 14, y: 5, dir: 'down', name: 'Hüter Jost', show: s => !s.flags.kap1 },
    ],
    items: [{ id: 'it_lp1', x: 9, y: 23, item: 'heiltrank', n: 2 }, { id: 'it_lp2', x: 3, y: 19, item: 'siegelstein', n: 3 }],
    exits: [{ x: 11, y: 47, w: 2, to: 'lindenhain', tx: 13, ty: 1 }, { x: 11, y: 0, w: 2, to: null, deny: 'Hüter Jost: Der Weg nach Erlenfurt ist noch gesperrt. (Kapitel 2 folgt.)' }],
  };
}
// ------------------------------------------------------------ Innenräume
const room = (w, h, deco) => { const g = mk(w, h, 'o'); R(g, 0, 0, w, 1, 'W'); deco?.(g); g[h - 1][w >> 1] = 'm'; return done(g); };
MAPS.home = { name: 'Dein Zuhause', indoor: true, seed: 2, rows: room(9, 8, g => R(g, 2, 3, 4, 3, 'c')), back: { to: 'lindenhain', x: 6, y: 8 },
  things: [{ t: 'bed', x: 7, y: 1 }, { t: 'shelf', x: 1, y: 0, text: 'Bücher über die Sturmwächter. Oma hat sie alle zweimal gelesen.' }, { t: 'table', x: 3, y: 3 }, { t: 'stove', x: 5, y: 0 }, { t: 'plant', x: 0, y: 5 }],
  npcs: [{ id: 'mum', look: 'mum', x: 5, y: 2, dir: 'down', name: 'Mama' }] };
MAPS.hueterhaus = { name: 'Hüterhaus', indoor: true, seed: 4, rows: room(11, 10, g => { R(g, 3, 4, 5, 3, 'c'); R(g, 0, 1, 11, 1, 'x'); }), back: { to: 'lindenhain', x: 19, y: 8 },
  things: [{ t: 'machine', x: 1, y: 0, text: 'Ein Äther-Messgerät. Die Nadel zittert unruhig.' }, { t: 'shelf', x: 4, y: 0, text: 'Feldtagebücher der Gilde – Jahrgänge bis weit vor deiner Geburt.' }, { t: 'shelf', x: 9, y: 0 }, { t: 'table', x: 4, y: 4, solidW: 2 }, { t: 'plant', x: 10, y: 7 }, { t: 'crate', x: 0, y: 7 }],
  npcs: [{ id: 'maelis', look: 'maelis', x: 5, y: 2, dir: 'down', name: 'Hüterin Maelis' }] };
MAPS.tovinhaus = { name: 'Tovins Zuhause', indoor: true, seed: 6, rows: room(9, 8, g => R(g, 5, 3, 3, 3, 'c')), back: { to: 'lindenhain', x: 6, y: 17 },
  things: [{ t: 'bed', x: 1, y: 1 }, { t: 'shelf', x: 7, y: 0 }, { t: 'table', x: 5, y: 3 }, { t: 'plant', x: 8, y: 6 }],
  npcs: [{ id: 'tovin_papa', look: 'smith', x: 3, y: 4, dir: 'right', name: 'Tovins Vater' }] };
MAPS.kraemer = { name: 'Krämerladen', indoor: true, seed: 7, rows: room(9, 8, g => R(g, 1, 3, 5, 1, 'x')), back: { to: 'lindenhain', x: 20, y: 17 },
  things: [{ t: 'counter', x: 2, y: 2 }, { t: 'counter', x: 3, y: 2 }, { t: 'counter', x: 4, y: 2 }, { t: 'shelf', x: 6, y: 0 }, { t: 'shelf', x: 7, y: 0 }, { t: 'crate', x: 0, y: 6 }, { t: 'crate', x: 8, y: 5 }],
  npcs: [{ id: 'kraemerin', look: 'girl', x: 3, y: 1, dir: 'down', name: 'Krämerin Edda', big: true }] };
MAPS.station = { name: 'Hüterstation', indoor: true, seed: 9, rows: room(9, 8, g => R(g, 2, 3, 5, 2, 'c')), back: { to: 'lindenpfad', x: 19, y: 16 },
  things: [{ t: 'bed', x: 7, y: 1 }, { t: 'shelf', x: 0, y: 0 }, { t: 'machine', x: 2, y: 0 }, { t: 'stove', x: 5, y: 0 }, { t: 'plant', x: 8, y: 6 }],
  npcs: [{ id: 'stallmeisterin', look: 'ranger', x: 4, y: 2, dir: 'down', name: 'Stallmeisterin Idun' }] };
