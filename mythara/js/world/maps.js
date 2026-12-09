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
  R(g, 13, 22, 2, 2, '.'); g[22][13] = 'r'; g[22][14] = 'r'; R(g, 13, 23, 2, 3, '=');
  MAPS.lindenhain = {
    name: 'Lindenhain', sub: 'Dorf unter den alten Linden', rows: done(g), seed: 3, music: 'town',
    houses: [
      { x: 4, y: 4, w: 5, h: 4, door: 2, roof: '#b84a3a', to: 'home', tx: 4, ty: 6 },
      { x: 16, y: 3, w: 7, h: 5, door: 3, roof: '#3f8a5a', wall: '#ece4d0', to: 'hueterhaus', tx: 5, ty: 8, sign: true, kind: 'guild' },
      { x: 4, y: 13, w: 5, h: 4, door: 2, roof: '#3a78b8', to: 'tovinhaus', tx: 4, ty: 6 },
      { x: 18, y: 13, w: 5, h: 4, door: 2, roof: '#c8983a', to: 'kraemer', tx: 4, ty: 6, kind: 'shop', sign: true },
    ],
    things: [{ t: 'lamp', x: 12, y: 8 }, { t: 'lamp', x: 15, y: 17 }, { t: 'lamp', x: 12, y: 20 }, { t: 'sign', x: 15, y: 2, text: 'Norden: LINDENPFAD\nZur Hüterstation und weiter nach Erlenfurt.' }, { t: 'sign', x: 10, y: 9, text: 'LINDENHAIN\n„Wo der Wind die Blätter zählt.“' }, { t: 'sign', x: 15, y: 21, text: 'Süden: ALTER HOHLWEG\nFelsbrocken versperren den Weg. Dahinter: Glutheim.' }, { t: 'stump', x: 23, y: 9 }, { t: 'crate', x: 23, y: 16 }],
    npcs: [
      { id: 'elder', look: 'elder', x: 11, y: 11, dir: 'down', name: 'Dorfälteste Runa' },
      { id: 'kid', look: 'kid', x: 16, y: 12, dir: 'left', name: 'Mio', wander: 2 },
      { id: 'girl', look: 'girl', x: 22, y: 19, dir: 'down', name: 'Lin' },
      { id: 'tovin_dorf', look: 'tovin', x: 14, y: 6, dir: 'down', name: 'Tovin', show: s => s.flags.starter && !s.flags.tovin1 },
      { id: 'brakk_dorf', look: 'brakk', x: 20, y: 18, dir: 'left', name: 'Händler Brakk', show: s => s.flags.starter },
    ],
    exits: [{ x: 13, y: 25, w: 2, to: 'hohlweg', tx: 12, ty: 1 }, { x: 13, y: 0, w: 2, to: 'lindenpfad', tx: 11, ty: 46, need: 'starter', deny: 'Ohne eigene Kreatur lässt dich niemand in den Wald. Geh erst zu Hüterin Maelis.' }],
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
  R(g, 6, 0, 1, 6, '.'); g[2][6] = 'b'; // Schmugglerpfad der Freien
  MAPS.lindenpfad = {
    name: 'Lindenpfad', sub: 'Alter Waldweg nach Norden', rows: done(g), seed: 8, music: 'route', wild: 'lindenpfad',
    houses: [{ x: 17, y: 12, w: 5, h: 4, door: 2, roof: '#3f8a5a', wall: '#ece4d0', to: 'station', tx: 4, ty: 6, kind: 'guild', sign: true }],
    things: [{ t: 'sign', x: 13, y: 44, text: 'LINDENPFAD\nHohes Gras: Wilde Mythen! Büsche lassen sich mit der Kraft SCHNEIDEN öffnen.' }, { t: 'sign', x: 17, y: 17, text: 'HÜTERSTATION LINDENMARK\nRast, Rat und Reittiere.' }, { t: 'lamp', x: 14, y: 16 }, { t: 'lamp', x: 13, y: 6 }, { t: 'shrine', x: 4, y: 3, text: 'Ein alter Wächter-Schrein. Der Kristall darin ist matt und kalt.' }, { t: 'stump', x: 20, y: 31 }, { t: 'rock', x: 11, y: 2, show: s => !s.flags.pass, text: 'Geröll vom Erdrutsch. Zu schwer für dich allein.' }, { t: 'rock', x: 12, y: 2, show: s => !s.flags.pass, text: 'Geröll vom Erdrutsch. Zu schwer für dich allein.' }],
    npcs: [
      { id: 'falke', look: null, beast: 'sturmfalke', x: 19, y: 32, dir: 'left', name: 'Verletzter Jungvogel', show: s => !s.flags.falke },
      { id: 'wanderer', look: 'smith', x: 7, y: 29, dir: 'right', name: 'Wanderschmied Okan' },
      { id: 'ranger1', look: 'ranger', x: 14, y: 5, dir: 'down', name: 'Hüter Jost' },
    ],
    items: [{ id: 'it_lp1', x: 9, y: 23, item: 'heiltrank', n: 2 }, { id: 'it_lp2', x: 3, y: 19, item: 'siegelstein', n: 3 }],
    exits: [{ x: 11, y: 47, w: 2, to: 'lindenhain', tx: 13, ty: 1 }, { x: 11, y: 0, w: 2, to: 'erlenpass', tx: 11, ty: 38, need: 'pass', deny: 'Geröll versperrt den Pass nach Erlenfurt.' }, { x: 6, y: 0, to: 'erlenpass', tx: 3, ty: 38, need: 'schmuggel', deny: 'Ein zugewucherter Pfad. Ohne jemanden, der ihn kennt, verläufst du dich hier.' }],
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

// ------------------------------------------------------------ Erlenpass: Bergweg mit Trainern, Schmugglerpfad und Folgen der Pass-Entscheidung
{
  const g = mk(24, 40); border(g, 'X', 'T');
  R(g, 13, 32, 8, 5, ':'); R(g, 8, 23, 7, 6, ':'); R(g, 18, 12, 4, 7, ':'); R(g, 3, 10, 6, 6, ':'); R(g, 13, 3, 7, 4, ':');
  R(g, 13, 11, 3, 8, 'X'); R(g, 8, 22, 7, 1, 'X'); R(g, 19, 22, 3, 4, '~'); R(g, 2, 17, 3, 2, 'X'); R(g, 18, 28, 4, 2, 'P');
  scatter(g, ',', 20, 77); scatter(g, 'r', 8, 31); scatter(g, 'P', 8, 52);
  R(g, 11, 30, 2, 10, '='); R(g, 5, 30, 8, 2, '='); R(g, 5, 20, 2, 12, '='); R(g, 5, 20, 13, 2, '='); R(g, 16, 8, 2, 14, '='); R(g, 10, 8, 8, 2, '='); R(g, 10, 0, 2, 10, '=');
  R(g, 3, 32, 1, 8, '.'); R(g, 3, 31, 3, 1, '.');
  MAPS.erlenpass = {
    name: 'Erlenpass', sub: 'Steiler Weg über den Grat', rows: done(g), seed: 14, music: 'route', wild: 'erlenpass',
    things: [{ t: 'sign', x: 13, y: 36, text: 'ERLENPASS\nNorden: Erlenfurt. Achtung, Steinschlag!' }, { t: 'lamp', x: 7, y: 19 }, { t: 'lamp', x: 12, y: 7 }, { t: 'shrine', x: 19, y: 9, text: 'Ein Wächter-Schrein. Feine Risse ziehen sich durch den Kristall – als hätte etwas daran gesaugt.' }, { t: 'stump', x: 9, y: 33 }],
    npcs: [
      { id: 'pia', look: 'kid', x: 8, y: 26, dir: 'left', name: 'Hüterlehrling Pia', sight: 3, trainer: { team: [['flatterik', 5], ['pelzling', 6]], reward: 90, pre: 'Pia: Halt! Wer über den Pass will, muss an mir vorbei. Sagt … äh, sage ich!', lose: 'Uff. Ich übe noch.', after: 'Pia: Windmeisterin Sela in Erlenfurt prüft jeden, der Hüter werden will. Die ist NICHT so nett wie ich.' } },
      { id: 'dorn', look: 'helix', x: 18, y: 13, dir: 'left', name: 'Helix-Vermesser Dorn', sight: 2, trainer: { team: [['funkmaus', 5], ['mooskiesel', 7]], reward: 140, pre: 'Dorn: Du störst eine Messung. Das kostet – Zeit oder Kronen.', lose: 'Meine Messreihe … ruiniert.', after: 'Dorn: Der Äther im Berg fließt bergab, Richtung Fluss. Als würde ihn jemand ziehen. Aber das hast du nicht von mir.' } },
      { id: 'soot_pass', look: 'soot', x: 4, y: 33, dir: 'down', name: '???', show: s => s.flags.pass === 'frei' && !s.flags.sootMet },
      { id: 'falke_frei', look: null, beast: 'sturmfalke', x: 13, y: 7, dir: 'left', name: 'Junger Sturmfalke', show: s => s.flags.falke === 'frei' && !s.flags.falkeGruss },
    ],
    items: [{ id: 'it_ep1', x: 20, y: 34, item: 'heiltrank', n: 2 }, { id: 'it_ep2', x: 4, y: 12, item: 'kraeutertee', n: 1 }, { id: 'it_ep3', x: 21, y: 15, item: 'siegelstein', n: 3 }],
    exits: [{ x: 11, y: 39, w: 2, to: 'lindenpfad', tx: 11, ty: 1 }, { x: 3, y: 39, to: 'lindenpfad', tx: 6, ty: 1 }, { x: 10, y: 0, w: 2, to: 'erlenfurt', tx: 16, ty: 28 }],
  };
}
// ------------------------------------------------------------ Erlenfurt: Stadt am Fluss, drei Fraktionen unter einem Dach
{
  const g = mk(34, 30); border(g, 'T', 'P');
  R(g, 22, 10, 6, 2, ','); R(g, 6, 10, 5, 2, ','); R(g, 20, 22, 3, 4, 'T'); R(g, 2, 23, 3, 4, 'T'); R(g, 29, 16, 3, 3, 'T');
  scatter(g, ',', 24, 19); 
  R(g, 16, 0, 2, 30, '='); R(g, 4, 20, 26, 2, '='); R(g, 4, 8, 26, 2, '='); R(g, 8, 27, 8, 1, '='); R(g, 18, 27, 9, 1, '=');
  R(g, 0, 12, 34, 1, 's'); R(g, 0, 16, 34, 1, 's'); R(g, 0, 13, 34, 3, '~'); R(g, 16, 12, 2, 5, 'B'); g[27][26] = 'b';
  R(g, 12, 17, 1, 1, 'B'); R(g, 12, 16, 1, 1, 'B');
  R(g, 30, 20, 4, 2, '='); // Oststraße zur Küste
  MAPS.erlenfurt = {
    name: 'Erlenfurt', sub: 'Stadt an der alten Furt', rows: done(g), seed: 21, music: 'city',
    houses: [
      { x: 5, y: 3, w: 7, h: 5, door: 3, roof: '#3f8a5a', wall: '#ece4d0', to: 'gildenhalle', tx: 5, ty: 8, sign: true, kind: 'guild' },
      { x: 21, y: 3, w: 7, h: 5, door: 3, roof: '#7a4ab0', wall: '#dcd8e8', to: 'helixlab', tx: 5, ty: 8, sign: true },
      { x: 5, y: 16, w: 6, h: 4, door: 3, roof: '#b84a3a', to: 'gasthof', tx: 5, ty: 6, sign: true, kind: 'heal' },
      { x: 21, y: 16, w: 5, h: 4, door: 2, roof: '#c8983a', to: 'markt', tx: 4, ty: 6, sign: true, kind: 'shop' },
      { x: 6, y: 23, w: 5, h: 4, door: 2, roof: '#3a78b8', to: 'fischerhaus', tx: 4, ty: 6 },
      { x: 24, y: 23, w: 5, h: 4, door: 2, roof: '#4a4458', wall: '#c8c0b8', to: 'keller', tx: 4, ty: 6 },
    ],
    things: [{ t: 'lamp', x: 15, y: 11 }, { t: 'lamp', x: 18, y: 17 }, { t: 'lamp', x: 15, y: 22 }, { t: 'lamp', x: 18, y: 7 }, { t: 'lamp', x: 12, y: 22 }, { t: 'lamp', x: 20, y: 7 },
      { t: 'sign', x: 18, y: 26, text: 'ERLENFURT\n„Drei Wege führen über den Fluss. Nur einer davon ist eine Brücke.“' }, { t: 'sign', x: 18, y: 2, text: 'Norden: HELIX-AUSSENPOSTEN\nZutritt nur mit Erlaubnis.' }, { t: 'sign', x: 15, y: 17, text: 'ERLENBRÜCKE\nErbaut mit Mitteln des Konsortiums Helix. Davor: 300 Jahre Furt, gepflegt von der Gilde.' },
      { t: 'crate', x: 27, y: 19 }, { t: 'crate', x: 28, y: 19 }, { t: 'stump', x: 30, y: 22 }],
    npcs: [
      { id: 'tovin2', look: 'tovin', x: 16, y: 15, dir: 'down', name: 'Tovin', show: s => !s.flags.tovin2 },
      { id: 'wache_n', look: 'helix', x: 15, y: 2, dir: 'right', name: 'Helix-Wache' },
      { id: 'fischerin', look: 'girl', x: 12, y: 17, dir: 'up', name: 'Anglerin Jule' },
      { id: 'bote', look: 'kid', x: 20, y: 21, dir: 'left', name: 'Botenjunge Enno', wander: 2 },
      { id: 'buerger', look: 'elder', x: 10, y: 9, dir: 'right', name: 'Alter Henrik', wander: 1 },
      { id: 'marktfrau', look: 'mum', x: 26, y: 20, dir: 'down', name: 'Marktfrau Tilda' },
    ],
    exits: [{ x: 16, y: 29, w: 2, to: 'erlenpass', tx: 10, ty: 1 }, { x: 33, y: 20, h: 2, to: 'kuestenweg', tx: 1, ty: 13, need: 'kap1', deny: 'Die Küstenstraße nach Salzwacht ist weit. Erst solltest du klären, was am Außenposten vor sich geht.' }, { x: 16, y: 0, w: 2, to: 'aussenposten', tx: 10, ty: 20, need: 'zugang', deny: 'Wache: Kein Durchgang zum Außenposten. Bring ein Sturmsiegel, einen Passierschein – oder lass es.' }],
  };
}
// ------------------------------------------------------------ Helix-Außenposten: die Ätherpumpe am Fluss
{
  const g = mk(22, 22); border(g, 'T', 'P');
  R(g, 3, 10, 5, 8, ':'); R(g, 14, 13, 5, 6, ':'); R(g, 2, 3, 18, 3, '~'); R(g, 2, 6, 18, 1, 's'); R(g, 15, 8, 4, 3, 'X');
  scatter(g, ',', 10, 61); R(g, 10, 7, 2, 15, '='); R(g, 8, 8, 6, 1, '=');
  MAPS.aussenposten = {
    name: 'Helix-Außenposten', sub: 'Ätherpumpe Erlenfurt', rows: done(g), seed: 33, music: 'route', wild: 'aue',
    things: [{ t: 'machine', x: 8, y: 6, text: 'Die Ätherpumpe. Dicke Rohre führen in den Fluss. Das Wasser darum ist trüb und warm.' }, { t: 'machine', x: 12, y: 6, text: 'Ein Messschrank. Alle Zeiger stehen am Anschlag.' }, { t: 'crate', x: 7, y: 9 }, { t: 'crate', x: 14, y: 9 }, { t: 'lamp', x: 9, y: 12 }, { t: 'lamp', x: 12, y: 16 }, { t: 'sign', x: 12, y: 19, text: 'KONSORTIUM HELIX\nÄtherpumpe 3 – Betreten verboten.' }],
    npcs: [
      { id: 'hw1', look: 'helix', x: 8, y: 16, dir: 'right', name: 'Helix-Wache', sight: 3, trainer: { skip: s => s.flags.zugang === 'helix', team: [['funkmaus', 9], ['gratbock', 9]], reward: 180, pre: 'Wache: Stehen bleiben! Hier kommt niemand ohne Schein durch.', lose: 'Zentrale? Wir haben ein Problem.', after: 'Wache: Seit die Pumpe läuft, kommt jede Nacht dieses … Ding vom Berg. Mir ist das nicht geheuer.' } },
      { id: 'hw2', look: 'helix', x: 13, y: 12, dir: 'left', name: 'Helix-Wache', sight: 3, trainer: { skip: s => s.flags.zugang === 'helix', team: [['nachtkauz', 10], ['quellmolch', 9]], reward: 180, pre: 'Wache: Noch einer! Raus hier!', lose: 'Ich werd dafür nicht gut genug bezahlt.', after: 'Wache: Die Direktorin sagt, alles sei im grünen Bereich. Schau dir die Zeiger an und sag mir, ob das grün ist.' } },
      { id: 'sturmgroll', look: null, beast: 'sturmgroll', x: 10, y: 8, dir: 'down', name: 'Sturmgroll', show: s => !s.flags.kap1 },
    ],
    items: [{ id: 'it_ap1', x: 4, y: 8, item: 'kraeutertee', n: 2 }, { id: 'it_ap2', x: 18, y: 18, item: 'siegelstein', n: 4 }],
    exits: [{ x: 10, y: 21, w: 2, to: 'erlenfurt', tx: 16, ty: 1 }],
  };
}
MAPS.gildenhalle = { name: 'Gildenhalle', indoor: true, seed: 12, rows: room(11, 10, g => { R(g, 3, 3, 5, 5, 'c'); R(g, 0, 1, 11, 1, 'x'); }), back: { to: 'erlenfurt', x: 8, y: 8 },
  things: [{ t: 'shelf', x: 1, y: 0, text: 'Wetterchroniken von Erlenfurt. Die letzten Seiten sind voller Ausrufezeichen.' }, { t: 'shelf', x: 2, y: 0 }, { t: 'shelf', x: 8, y: 0 }, { t: 'machine', x: 4, y: 0, text: 'Ein Äther-Messgerät wie bei Maelis. Die Nadel schlägt nach Norden aus.' }, { t: 'plant', x: 0, y: 8 }, { t: 'plant', x: 10, y: 8 }],
  npcs: [{ id: 'sela', look: 'sela', x: 5, y: 2, dir: 'down', name: 'Windmeisterin Sela' }, { id: 'lehrling', look: 'ranger', x: 2, y: 5, dir: 'right', name: 'Hüter Corvin', trainer: { team: [['wirbelin', 8], ['gratbock', 8]], reward: 160, pre: 'Corvin: Bevor du die Windmeisterin störst – zeig erst mir, was du kannst.', lose: 'Sauber gekämpft.', after: 'Corvin: Sela hat früher mit Maelis zusammen gelernt. Frag sie nicht, wer die Bessere war.' } }] };
MAPS.helixlab = { name: 'Helix-Station', indoor: true, seed: 15, rows: room(11, 10, g => { R(g, 0, 1, 11, 9, 'x'); g[9][5] = 'm'; }), back: { to: 'erlenfurt', x: 24, y: 8 },
  things: [{ t: 'machine', x: 1, y: 0, text: 'Ein Äther-Speicher. Er summt wie ein gefangenes Gewitter.' }, { t: 'machine', x: 4, y: 0 }, { t: 'machine', x: 8, y: 0, text: 'Auf dem Schirm: eine Karte von Vaelis mit drei roten Kreisen. Einer liegt genau hier.' }, { t: 'counter', x: 2, y: 5 }, { t: 'counter', x: 3, y: 5 }, { t: 'crate', x: 10, y: 8 }, { t: 'crate', x: 0, y: 8 }],
  npcs: [{ id: 'vey', look: 'vey', x: 5, y: 2, dir: 'down', name: 'Direktorin Vey' }, { id: 'forscher', look: 'helix', x: 3, y: 4, dir: 'down', name: 'Forscher Albin' }, { id: 'objekt14', look: null, beast: 'sturmfalke', x: 8, y: 5, dir: 'left', name: 'Objekt 14', show: s => s.flags.falke === 'helix' && !s.flags.kap1 }] };
MAPS.gasthof = { name: 'Gasthof Zur Furt', indoor: true, seed: 17, rows: room(11, 8, g => R(g, 6, 3, 4, 3, 'c')), back: { to: 'erlenfurt', x: 8, y: 20 },
  things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'counter', x: 3, y: 2 }, { t: 'stove', x: 5, y: 0 }, { t: 'table', x: 7, y: 4 }, { t: 'bed', x: 10, y: 1 }, { t: 'plant', x: 0, y: 6 }],
  npcs: [{ id: 'wirt', look: 'smith', x: 2, y: 1, dir: 'down', name: 'Wirt Bodo', big: true }, { id: 'gast', look: 'elder', x: 6, y: 4, dir: 'right', name: 'Flößer Arne' }] };
MAPS.markt = { name: 'Markthalle', indoor: true, seed: 18, rows: room(9, 8, g => R(g, 1, 3, 5, 1, 'x')), back: { to: 'erlenfurt', x: 23, y: 20 },
  things: [{ t: 'counter', x: 2, y: 2 }, { t: 'counter', x: 3, y: 2 }, { t: 'counter', x: 4, y: 2 }, { t: 'shelf', x: 6, y: 0 }, { t: 'shelf', x: 7, y: 0 }, { t: 'crate', x: 0, y: 6 }],
  npcs: [{ id: 'haendlerin', look: 'girl', x: 3, y: 1, dir: 'down', name: 'Händlerin Rike', big: true }] };
MAPS.fischerhaus = { name: 'Fischerhaus', indoor: true, seed: 19, rows: room(9, 8, g => R(g, 2, 3, 4, 3, 'c')), back: { to: 'erlenfurt', x: 8, y: 27 },
  things: [{ t: 'bed', x: 7, y: 1 }, { t: 'stove', x: 4, y: 0 }, { t: 'table', x: 3, y: 4 }, { t: 'shelf', x: 1, y: 0, text: 'Ein Glas mit Flusswasser, beschriftet: „Vor der Pumpe“. Daneben ein zweites, trüb: „Jetzt“.' }],
  npcs: [{ id: 'fischer', look: 'smith', x: 5, y: 2, dir: 'down', name: 'Fischer Malte' }] };
MAPS.keller = { name: 'Kohlenkeller', indoor: true, seed: 20, rows: room(9, 8, g => { R(g, 0, 1, 9, 7, 'x'); g[7][4] = 'm'; }), back: { to: 'erlenfurt', x: 26, y: 27 },
  things: [{ t: 'crate', x: 0, y: 1 }, { t: 'crate', x: 1, y: 1 }, { t: 'crate', x: 8, y: 1 }, { t: 'table', x: 3, y: 3, text: 'Eine Karte von Erlenfurt. Unter der Stadt sind mit Kohle Gänge eingezeichnet.' }, { t: 'crate', x: 8, y: 6 }],
  npcs: [{ id: 'soot', look: 'soot', x: 4, y: 2, dir: 'down', name: 'Soot' }, { id: 'freier', look: 'ranger', x: 7, y: 4, dir: 'left', name: 'Freier Kjell' }] };

// ============================================================ KAPITEL 2: Küste
// ------------------------------------------------------------ Küstenweg: oben die Klippenstraße, unten der Strand
{
  const g = mk(40, 28); border(g, 'T', 'P');
  R(g, 4, 5, 8, 5, ':'); R(g, 16, 4, 8, 6, ':'); R(g, 28, 6, 7, 5, ':'); R(g, 13, 8, 2, 3, 'T'); R(g, 25, 3, 2, 3, 'P');
  scatter(g, ',', 26, 91); scatter(g, 'r', 5, 17);
  R(g, 0, 19, 40, 3, 's'); R(g, 0, 22, 40, 6, '~'); R(g, 8, 16, 10, 2, 'X'); R(g, 24, 16, 9, 2, 'X'); R(g, 2, 15, 36, 1, '.'); R(g, 2, 18, 36, 1, 's');
  R(g, 20, 17, 3, 2, ':'); R(g, 0, 13, 40, 2, '='); R(g, 30, 22, 1, 3, 'B'); R(g, 5, 23, 3, 2, 's');
  MAPS.kuestenweg = {
    name: 'Küstenweg', sub: 'Zwischen Klippe und Brandung', rows: done(g), seed: 41, music: 'route', wild: 'kueste', wildWater: 'meer',
    things: [{ t: 'sign', x: 3, y: 12, text: 'KÜSTENWEG\nOsten: Salzwacht. Westen: Erlenfurt.' }, { t: 'lamp', x: 10, y: 12 }, { t: 'lamp', x: 22, y: 12 }, { t: 'lamp', x: 34, y: 12 }, { t: 'stump', x: 15, y: 20 }, { t: 'crate', x: 31, y: 20, text: 'Strandgut. Auf der Kiste klebt ein Helix-Etikett: „Pumpe 7 – Ersatzteile“.' }, { t: 'sign', x: 19, y: 15, text: 'Zum Strand. Achtung: Bei Flut steigt das Wasser schnell!' }],
    npcs: [
      { id: 'kw_angler', look: 'smith', x: 12, y: 20, dir: 'right', name: 'Angler Hauke', sight: 3, trainer: { team: [['quellmolch', 10], ['tangling', 10]], reward: 200, pre: 'Hauke: Seit Wochen beißt nichts. Dann kämpf wenigstens du mit mir!', lose: 'Na, das war wenigstens ein Fang.', after: 'Hauke: Draußen auf See steht eine Plattform, groß wie ein Dorf. Seitdem schwimmt hier alles Richtung Süden davon.' } },
      { id: 'kw_wand', look: 'girl', x: 21, y: 11, dir: 'down', name: 'Wanderin Imke', sight: 2, trainer: { team: [['gratbock', 11], ['wirbelin', 11]], reward: 220, pre: 'Imke: Du kommst aus Erlenfurt? Dann hast du die Geschichte mit der Pumpe miterlebt! Zeig, was du draufhast!', lose: 'Okay, die Gerüchte stimmen.', after: 'Imke: In Salzwacht ist das Leuchtfeuer aus. Nachts traut sich kein Schiff mehr in den Hafen.' } },
      { id: 'kw_kurier', look: 'helix', x: 33, y: 12, dir: 'down', name: 'Helix-Kurier Brandt', sight: 2, trainer: { team: [['funkmaus', 12], ['nachtkauz', 12]], reward: 260, pre: 'Brandt: Eilsendung für die Zentrale. Wer im Weg steht, wird überrannt.', lose: 'Die Sendung kommt zu spät. Großartig.', after: 'Brandt: Vizedirektor Kron mag keine Überraschungen. Du bist eine.' } },
      { id: 'kw_jaeger', look: 'soot', x: 27, y: 15, dir: 'up', name: 'Kopfgeldjäger Rask', sight: 2, show: s => s.flags.pumpe === 'kaputt', trainer: { team: [['russling', 13], ['gratbock', 13]], reward: 400, pre: 'Rask: Helix zahlt 2000 Kronen für den, der Pumpe 3 versenkt hat. Du siehst aus wie 2000 Kronen.', lose: 'Vergiss, dass du mich gesehen hast.', after: 'Rask: Ich bin nicht der Einzige mit deinem Steckbrief. Halt in Salzwacht den Kopf unten.' } },
    ],
    items: [{ id: 'it_kw1', x: 6, y: 23, item: 'kraeutertee', n: 2 }, { id: 'it_kw2', x: 36, y: 20, item: 'siegelstein', n: 4 }, { id: 'it_kw3', x: 18, y: 6, item: 'aethertrank', n: 1 }, { id: 'it_kw4', x: 30, y: 24, item: 'heiltrank', n: 3 }],
    exits: [{ x: 0, y: 13, h: 2, to: 'erlenfurt', tx: 32, ty: 20 }, { x: 39, y: 13, h: 2, to: 'salzwacht', tx: 1, ty: 12 }],
  };
}
// ------------------------------------------------------------ Salzwacht: Hafenstadt mit Leuchtturm, davor die Gezeiteninsel
{
  const g = mk(38, 34); border(g, 'T', 'P'); R(g, 14, 6, 3, 3, 'T'); R(g, 32, 13, 3, 4, 'P'); R(g, 2, 15, 2, 6, 'T');
  scatter(g, ',', 24, 57);
  R(g, 0, 26, 38, 8, '~'); R(g, 0, 12, 20, 2, '='); R(g, 18, 4, 2, 22, '='); R(g, 12, 16, 14, 2, '='); R(g, 4, 24, 30, 2, '='); R(g, 20, 11, 10, 1, '=');
  R(g, 9, 11, 1, 1, '='); R(g, 25, 23, 1, 1, '='); R(g, 8, 22, 1, 2, '='); R(g, 14, 22, 1, 2, '='); R(g, 24, 10, 1, 1, '=');
  R(g, 10, 26, 1, 5, 'B'); R(g, 19, 26, 2, 6, 'B'); R(g, 28, 26, 1, 2, 'B'); R(g, 29, 29, 7, 3, 's'); R(g, 31, 29, 3, 1, '.');
  MAPS.salzwacht = {
    name: 'Salzwacht', sub: 'Hafen am Ende der Küstenstraße', rows: done(g), seed: 47, music: 'city', wildWater: 'meer',
    houses: [
      { x: 6, y: 6, w: 7, h: 5, door: 3, roof: '#3f8a5a', wall: '#ece4d0', to: 'hafenamt', tx: 5, ty: 8, sign: true, kind: 'guild' },
      { x: 22, y: 6, w: 5, h: 4, door: 2, roof: '#3a78b8', to: 'sw_haus', tx: 4, ty: 6 },
      { x: 28, y: 5, w: 4, h: 6, door: 1, roof: '#c83a3a', wall: '#f4f4f8', to: 'leuchtturm', tx: 3, ty: 6 },
      { x: 5, y: 18, w: 6, h: 4, door: 3, roof: '#b84a3a', to: 'sw_gasthof', tx: 5, ty: 6, sign: true, kind: 'heal' },
      { x: 12, y: 18, w: 5, h: 4, door: 2, roof: '#c8983a', to: 'sw_markt', tx: 4, ty: 6, sign: true, kind: 'shop' },
      { x: 22, y: 18, w: 7, h: 5, door: 3, roof: '#7a4ab0', wall: '#dcd8e8', to: 'kontor', tx: 5, ty: 8, sign: true },
    ],
    things: [{ t: 'lamp', x: 17, y: 11 }, { t: 'lamp', x: 20, y: 15 }, { t: 'lamp', x: 17, y: 23 }, { t: 'lamp', x: 22, y: 23 }, { t: 'lamp', x: 11, y: 23 }, { t: 'lamp', x: 30, y: 23 }, { t: 'lamp', x: 7, y: 11 },
      { t: 'sign', x: 3, y: 11, text: 'SALZWACHT\n„Solange das Feuer brennt, kommt jeder heim.“' }, { t: 'sign', x: 27, y: 12, text: 'LEUCHTTURM\nDas Feuer ist erloschen. Nachts kein Auslaufen!' }, { t: 'sign', x: 21, y: 25, text: 'SÜDSTEG\nLiegeplatz der „Sturmschwalbe“. Im Südosten: die Gezeiteninsel.' },
      { t: 'crate', x: 5, y: 23 }, { t: 'crate', x: 6, y: 23 }, { t: 'crate', x: 32, y: 23 }, { t: 'crate', x: 27, y: 23, text: 'Kisten mit Helix-Siegel. Daneben ein Zettel: „Nicht stürzen. Nicht fragen.“' },
      { t: 'shrine', x: 32, y: 29, text: 'Der Schrein des Gezeitenwächters. Der Kristall pulsiert schwach, wie ein Herz im Schlaf.' }],
    npcs: [
      { id: 'nessa', look: 'nessa', x: 20, y: 30, dir: 'left', name: 'Kapitänin Nessa' },
      { id: 'matrose', look: 'kid', x: 19, y: 28, dir: 'right', name: 'Schiffsjunge Pit' },
      { id: 'tovin3', look: 'tovin', x: 19, y: 24, dir: 'down', name: 'Tovin', show: s => s.flags.schwimmen && !s.flags.tovin3 },
      { id: 'sw_wache', look: 'helix', x: 4, y: 11, dir: 'down', name: 'Helix-Posten', show: s => s.flags.pumpe !== 'drossel' },
      { id: 'sw_fischer', look: 'smith', x: 10, y: 27, dir: 'down', name: 'Fischer Tjark' },
      { id: 'sw_kind', look: 'girl', x: 15, y: 17, dir: 'down', name: 'Fenja', wander: 2 },
      { id: 'sw_alte', look: 'elder', x: 23, y: 16, dir: 'left', name: 'Netzflickerin Gesa' },
      { id: 'sw_bote', look: 'kid', x: 28, y: 25, dir: 'left', name: 'Hafenjunge Lasse', wander: 1 },
    ],
    exits: [{ x: 0, y: 12, h: 2, to: 'kuestenweg', tx: 38, ty: 13 }, { x: 2, y: 33, w: 26, to: 'see', tx: 2, ty: 1, need: 'insel', deny: 'Dahinter beginnt die offene See. Ohne zu wissen, was dort wartet, schwimmst du nicht hinaus.' }],
  };
}
MAPS.hafenamt = { name: 'Hafenamt', indoor: true, seed: 51, rows: room(11, 10, g => { R(g, 3, 4, 5, 3, 'c'); R(g, 0, 1, 11, 1, 'x'); }), back: { to: 'salzwacht', x: 9, y: 11 },
  things: [{ t: 'shelf', x: 1, y: 0, text: 'Logbücher. Die letzten Einträge: „Feuer aus.“ „Feuer aus.“ „Kutter Möwe überfällig.“' }, { t: 'shelf', x: 8, y: 0 }, { t: 'machine', x: 4, y: 0, text: 'Ein Äther-Messgerät. Die Nadel pendelt im Takt – wie Ebbe und Flut, nur viel zu schnell.' }, { t: 'table', x: 4, y: 5, text: 'Seekarten. Jemand hat südlich des Hafens ein großes rotes Viereck eingezeichnet: „Pumpe 7“.' }, { t: 'plant', x: 10, y: 8 }, { t: 'crate', x: 0, y: 8 }],
  npcs: [{ id: 'maelis2', look: 'maelis', x: 4, y: 2, dir: 'down', name: 'Hüterin Maelis' }, { id: 'brigga', look: 'brigga', x: 7, y: 2, dir: 'down', name: 'Hafenmeisterin Brigga' }] };
MAPS.kontor = { name: 'Helix-Kontor', indoor: true, seed: 52, rows: room(11, 10, g => { R(g, 0, 1, 11, 9, 'x'); R(g, 3, 4, 5, 3, 'c'); g[9][5] = 'm'; }), back: { to: 'salzwacht', x: 25, y: 23 },
  things: [{ t: 'machine', x: 1, y: 0, text: 'Ein Modell der Großpumpe: eine Plattform auf acht Stelzen, mitten im Meer.' }, { t: 'machine', x: 8, y: 0 }, { t: 'shelf', x: 4, y: 0, text: 'Akten. Auf einer steht: „Objekt 14 – entflogen. Suche eingestellt? NEIN.“' }, { t: 'counter', x: 2, y: 5 }, { t: 'counter', x: 3, y: 5 }, { t: 'crate', x: 10, y: 8 }],
  npcs: [{ id: 'kron', look: 'kron', x: 6, y: 2, dir: 'down', name: 'Vizedirektor Kron' }, { id: 'schreiber', look: 'helix', x: 3, y: 4, dir: 'down', name: 'Schreiberin Mette' }] };
MAPS.sw_gasthof = { name: 'Gasthof Zum Anker', indoor: true, seed: 53, rows: room(11, 8, g => R(g, 6, 3, 4, 3, 'c')), back: { to: 'salzwacht', x: 8, y: 22 },
  things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'counter', x: 3, y: 2 }, { t: 'stove', x: 5, y: 0 }, { t: 'table', x: 7, y: 4 }, { t: 'bed', x: 10, y: 1 }, { t: 'plant', x: 0, y: 6 }],
  npcs: [{ id: 'wirtin2', look: 'mum', x: 2, y: 1, dir: 'down', name: 'Wirtin Antje', big: true }, { id: 'sw_gast', look: 'smith', x: 6, y: 4, dir: 'right', name: 'Steuermann Ubbo' }] };
MAPS.sw_markt = { name: 'Hafenmarkt', indoor: true, seed: 54, rows: room(9, 8, g => R(g, 1, 3, 5, 1, 'x')), back: { to: 'salzwacht', x: 14, y: 22 },
  things: [{ t: 'counter', x: 2, y: 2 }, { t: 'counter', x: 3, y: 2 }, { t: 'counter', x: 4, y: 2 }, { t: 'shelf', x: 6, y: 0 }, { t: 'shelf', x: 7, y: 0 }, { t: 'crate', x: 0, y: 6 }],
  npcs: [{ id: 'haendler2', look: 'girl', x: 3, y: 1, dir: 'down', name: 'Händlerin Swantje', big: true }] };
MAPS.sw_haus = { name: 'Fischerhaus', indoor: true, seed: 55, rows: room(9, 8, g => R(g, 2, 3, 4, 3, 'c')), back: { to: 'salzwacht', x: 24, y: 10 },
  things: [{ t: 'bed', x: 7, y: 1 }, { t: 'stove', x: 4, y: 0 }, { t: 'table', x: 3, y: 4 }, { t: 'shelf', x: 1, y: 0, text: 'Ein gerahmtes Bild: ein junger Mann vor einem Kutter. „Möwe – Jungfernfahrt“.' }],
  npcs: [{ id: 'sw_mutter', look: 'elder', x: 5, y: 2, dir: 'down', name: 'Witwe Heike', show: s => !s.flags.jorin }, { id: 'sw_mutter2', look: 'elder', x: 5, y: 2, dir: 'down', name: 'Heike', show: s => s.flags.jorin }, { id: 'jorin_haus', look: 'kid', x: 4, y: 2, dir: 'down', name: 'Jorin', show: s => s.flags.jorin }] };
MAPS.leuchtturm = { name: 'Leuchtturm', indoor: true, seed: 56, rows: room(7, 8, g => { R(g, 0, 1, 7, 7, 'x'); g[7][3] = 'm'; }), back: { to: 'salzwacht', x: 29, y: 11 },
  things: [{ t: 'machine', x: 2, y: 0, text: 'Die Feuerschale des Leuchtturms. Kalt. Am Rand kleben noch Reste von etwas, das einmal geleuchtet hat.' }, { t: 'crate', x: 0, y: 6 }, { t: 'shelf', x: 5, y: 0 }, { t: 'bed', x: 6, y: 2 }],
  npcs: [{ id: 'oll', look: 'oll', x: 3, y: 3, dir: 'down', name: 'Leuchtturmwärter Oll' }] };

// ------------------------------------------------------------ Offene See: nur schwimmend. Riff mit Wrack, Sandbänke, Patrouillen auf Bojen, im Süden der Steg zur Plattform
{
  const g = mk(30, 36, '~');
  R(g, 4, 8, 4, 3, 's');
  R(g, 20, 13, 6, 4, 's');
  R(g, 19, 12, 3, 1, 'X');
  R(g, 25, 12, 2, 3, 'X');
  R(g, 22, 17, 4, 1, 'X');
  R(g, 10, 5, 3, 2, 'X');
  R(g, 3, 22, 2, 3, 'X');
  R(g, 24, 26, 3, 2, 'X');
  R(g, 6, 28, 3, 2, 's');
  g[18][10] = 'B'; g[26][17] = 'B'; R(g, 13, 32, 4, 4, 'B');
  MAPS.see = {
    name: 'Offene See', sub: 'Südlich von Salzwacht', sea: true, rows: done(g), seed: 63, music: 'route', wildWater: 'see',
    things: [{ t: 'crate', x: 21, y: 14, text: 'Zerschlagene Planken. Am größten Stück steht in blauer Farbe: „Möwe“.' }, { t: 'stump', x: 24, y: 15, text: 'Der abgebrochene Mast der „Möwe“.' }, { t: 'sign', x: 16, y: 32, text: 'GROSSPUMPE 7\nKonsortium Helix. Betreten auf eigene Gefahr.' }, { t: 'lamp', x: 13, y: 32 }],
    npcs: [
      { id: 'jorin', look: 'kid', x: 22, y: 15, dir: 'left', name: 'Schiffbrüchiger', show: s => !s.flags.jorin },
      { id: 'see_p1', look: 'helix', x: 10, y: 18, dir: 'right', name: 'Helix-Patrouille', sight: 4, trainer: { skip: s => s.flags.logbuch === 'helix', team: [['sturmrochen', 14], ['quellmolch', 14]], reward: 320, pre: 'Patrouille: Sperrgebiet! Dreh um, oder du gehst baden – noch mehr als jetzt!', lose: 'Funk an Plattform: Wir haben ein Problem.', after: 'Patrouille: Nachts fahren Kähne raus, ohne Licht. Ich frag nicht, was die laden. Ich will’s nicht wissen.' } },
      { id: 'see_p2', look: 'helix', x: 17, y: 26, dir: 'up', name: 'Helix-Patrouille', sight: 4, trainer: { skip: s => s.flags.logbuch === 'helix', team: [['funkmaus', 14], ['korallin', 15], ['gischtmoewe', 14]], reward: 340, pre: 'Patrouille: Niemand nähert sich Pumpe 7. Anweisung vom Vizedirektor!', lose: 'Ich hab’s versucht. Mehr steht nicht im Vertrag.', after: 'Patrouille: Das Wasser um die Stelzen ist warm wie Badewasser. Und manchmal bewegt sich der Boden.' } },
    ],
    items: [{ id: 'it_see1', x: 5, y: 9, item: 'kraeutertee', n: 2 }, { id: 'it_see2', x: 7, y: 28, item: 'aethertrank', n: 2 }, { id: 'it_see3', x: 25, y: 16, item: 'siegelstein', n: 5 }],
    exits: [{ x: 0, y: 0, w: 28, to: 'salzwacht', tx: 2, ty: 32 }, { x: 14, y: 35, w: 2, to: 'plattform', tx: 9, ty: 18 }],
  };
}
// ------------------------------------------------------------ Großpumpe 7: Plattform auf Stelzen
{
  const g = mk(20, 20, '~'); R(g, 3, 2, 14, 14, 'x'); R(g, 9, 16, 2, 4, 'B'); R(g, 7, 3, 6, 2, 'c');
  MAPS.plattform = {
    name: 'Großpumpe 7', sub: 'Helix-Plattform auf offener See', sea: true, rows: done(g), seed: 71, music: 'city', 
    things: [{ t: 'machine', x: 4, y: 2, text: 'Druckanzeige. Der Zeiger schlägt im Takt gegen den Anschlag.' }, { t: 'machine', x: 14, y: 2, text: 'Schaltpult: NOTABSCHALTUNG · UMBAU · SPRENGBOLZEN (versiegelt).' }, { t: 'crate', x: 3, y: 14 }, { t: 'crate', x: 4, y: 14 }, { t: 'crate', x: 16, y: 13 }, { t: 'crate', x: 16, y: 6 }, { t: 'lamp', x: 8, y: 15 }, { t: 'lamp', x: 11, y: 15 }, { t: 'lamp', x: 3, y: 8 }, { t: 'lamp', x: 16, y: 9 }],
    npcs: [
      { id: 'pw1', look: 'helix', x: 5, y: 13, dir: 'right', name: 'Plattform-Wache', sight: 4, trainer: { skip: s => !!s.flags.logbuch, team: [['funkmaus', 15], ['gratbock', 15]], reward: 360, pre: 'Wache: Eindringling auf Deck!', lose: 'Deck … nicht gesichert.', after: 'Wache: Hörst du das Grollen? Das kommt nicht von den Maschinen.' } },
      { id: 'pw2', look: 'helix', x: 14, y: 11, dir: 'left', name: 'Plattform-Wache', sight: 4, trainer: { skip: s => !!s.flags.logbuch, team: [['nachtkauz', 15], ['sturmrochen', 15]], reward: 360, pre: 'Wache: Stehen bleiben! Der Schacht ist gesperrt!', lose: 'Ich kündige. Jetzt.', after: 'Wache: Wir sollten längst evakuiert sein. Kron sagt, erst wenn die Quote stimmt.' } },
      { id: 'pw3', look: 'helix', x: 6, y: 10, dir: 'right', name: 'Schicht-Leiterin', sight: 4, trainer: { skip: s => s.flags.logbuch === 'helix', team: [['korallin', 15], ['blitzmarder', 16], ['nachtkauz', 15]], reward: 480, pre: 'Schichtleiterin: Mir egal, wer dich schickt. Auf meiner Schicht geht niemand zum Kern.', lose: 'Dann geh. Und wenn du schon dabei bist: Schalt das Ding ab.', after: 'Schichtleiterin: Ich hab drei Meldungen geschrieben. Alle drei liegen bei Kron in der Schublade.' } },
      { id: 'tovin4', look: 'tovin', x: 9, y: 6, dir: 'down', name: 'Tovin', show: s => !s.flags.tovin4 },
      { id: 'kron2', look: 'kron', x: 13, y: 4, dir: 'left', name: 'Vizedirektor Kron' },
      { id: 'maregon', look: null, beast: 'maregon', x: 9, y: 3, dir: 'down', name: 'Gezeitenbote', show: s => !s.flags.kap2 },
    ],
    items: [{ id: 'it_pl1', x: 15, y: 14, item: 'kraeutertee', n: 2 }],
    exits: [{ x: 9, y: 19, w: 2, to: 'see', tx: 14, ty: 34 }],
  };
}

// ============================================================ KAPITEL 3: Glutberge
// ------------------------------------------------------------ Hohlweg: Schlucht nach Süden, Abzweige hinter Felsbrocken
{
  const g = mk(26, 44); border(g, 'X', 'X');
  R(g, 4, 6, 7, 5, ':'); R(g, 15, 12, 7, 6, ':'); R(g, 4, 22, 6, 6, ':'); R(g, 15, 30, 7, 6, ':'); R(g, 3, 36, 5, 4, 's');
  R(g, 2, 12, 9, 2, 'X'); R(g, 13, 19, 11, 2, 'X'); R(g, 2, 29, 9, 2, 'X'); R(g, 11, 6, 1, 6, 'X'); R(g, 14, 22, 1, 7, 'X'); R(g, 18, 3, 5, 3, 'X'); R(g, 17, 38, 6, 3, 'X');
  scatter(g, ',', 14, 71); scatter(g, 'P', 5, 33);
  R(g, 12, 0, 2, 44, '='); R(g, 12, 9, 6, 2, '='); R(g, 6, 16, 8, 2, '='); R(g, 12, 25, 8, 2, '='); R(g, 6, 33, 8, 2, '=');
  g[8][11] = 'r'; g[14][14] = 'r'; g[17][5] = 'r'; g[24][11] = 'r'; g[27][15] = 'r'; g[36][9] = 'r'; g[2][12] = 'r'; g[2][13] = 'r';
  R(g, 14, 13, 1, 1, '='); R(g, 5, 18, 1, 1, '.');
  MAPS.hohlweg = {
    name: 'Alter Hohlweg', sub: 'Schlucht zum Glutberg', rows: done(g), seed: 83, music: 'route', wild: 'hohlweg',
    things: [{ t: 'sign', x: 14, y: 4, text: 'ALTER HOHLWEG\nSüden: Glutheim. Felsbrocken lassen sich mit dem FELSBRECHER zertrümmern.' }, { t: 'lamp', x: 11, y: 15 }, { t: 'lamp', x: 14, y: 32 }, { t: 'shrine', x: 4, y: 37, text: 'Ein Wächter-Schrein, halb im Geröll. Der Kristall ist warm – und pocht unregelmäßig, wie ein Herz, das stolpert.' }, { t: 'stump', x: 20, y: 28 }],
    npcs: [
      { id: 'hw_t1', look: 'smith', x: 15, y: 10, dir: 'left', name: 'Erzsucher Bolko', sight: 2, trainer: { team: [['schlackenbock', 17], ['gratbock', 17]], reward: 420, pre: 'Bolko: Wer den Hohlweg geht, sucht entweder Erz oder Ärger. Du hast keine Hacke dabei.', lose: 'Ärger also. Gefunden.', after: 'Bolko: Die Adern werden kalt. Zwanzig Jahre such ich hier Erz – noch nie war der Berg so still und so unruhig zugleich.' } },
      { id: 'hw_t2', look: 'girl', x: 9, y: 17, dir: 'right', name: 'Kräuterfrau Senta', sight: 3, trainer: { team: [['russfalter', 18], ['glutling', 18], ['moosfels', 18]], reward: 460, pre: 'Senta: Vorsicht, du trittst auf meine Aschenblumen! Dafür gibt’s Kampf.', lose: 'Na gut. Die wachsen nach.', after: 'Senta: Aschenblumen blühen nur auf warmem Boden. Dieses Jahr blühen sie nur noch direkt am Weg. Dahinter ist alles kalt.' } },
      { id: 'hw_t3', look: 'helix', x: 15, y: 26, dir: 'left', name: 'Helix-Geologin Rieke', sight: 2, trainer: { team: [['aschmolch', 19], ['blitzmarder', 19]], reward: 520, pre: 'Rieke: Messgebiet der Zentrale. Sie stören eine Langzeitmessung von elf Minuten.', lose: 'Zwölf Minuten wären es geworden. Mein Rekord.', after: 'Rieke: Unter uns: Die Bohrung ist tiefer, als im Antrag steht. Viel tiefer. Ich hab aufgehört, die Zahlen nach oben zu melden.' } },
      { id: 'objekt14', look: null, beast: 'sturmfalke', x: 20, y: 29, dir: 'left', name: 'Sturmfalke', show: s => s.flags.falkeWild },
    ],
    items: [{ id: 'it_hw1', x: 8, y: 8, item: 'kraeutertee', n: 3 }, { id: 'it_hw2', x: 18, y: 14, item: 'aethertrank', n: 2 }, { id: 'it_hw3', x: 5, y: 24, item: 'siegelstein', n: 5 }, { id: 'it_hw4', x: 17, y: 32, item: 'kraeutertee', n: 2 }, { id: 'it_hw5', x: 6, y: 38, item: 'aethertrank', n: 2 }],
    exits: [{ x: 12, y: 0, w: 2, to: 'lindenhain', tx: 13, ty: 24 }, { x: 12, y: 43, w: 2, to: 'glutheim', tx: 16, ty: 1 }],
  };
}
// ------------------------------------------------------------ Glutheim: Bergstadt unter dem Glutberg
{
  const g = mk(34, 30); border(g, 'X', 'X'); R(g, 26, 22, 5, 4, '~'); R(g, 25, 23, 1, 2, 's'); R(g, 2, 24, 3, 3, 'P'); R(g, 28, 4, 3, 3, 'X');
  scatter(g, ',', 14, 29); scatter(g, 'r', 3, 77);
  R(g, 16, 0, 2, 30, '=');
  R(g, 4, 9, 26, 2, '=');
  R(g, 4, 20, 25, 2, '=');
  R(g, 8, 8, 1, 1, '=');
  R(g, 24, 8, 1, 1, '=');
  R(g, 8, 19, 1, 1, '=');
  R(g, 27, 19, 1, 1, '=');
  R(g, 11, 22, 1, 6, '=');
  R(g, 8, 27, 4, 1, '=');
  R(g, 22, 15, 1, 5, '=');
  R(g, 11, 28, 9, 2, '=');
  MAPS.glutheim = {
    name: 'Glutheim', sub: 'Stadt der Schmiede und Stollen', rows: done(g), seed: 87, music: 'city',
    houses: [
      { x: 5, y: 3, w: 7, h: 5, door: 3, roof: '#d8a83a', wall: '#ece4d0', to: 'ratshaus', tx: 5, ty: 8, sign: true },
      { x: 21, y: 3, w: 7, h: 5, door: 3, roof: '#3f8a5a', wall: '#ece4d0', to: 'aschenwacht', tx: 5, ty: 8, sign: true, kind: 'guild' },
      { x: 5, y: 15, w: 6, h: 4, door: 3, roof: '#b84a3a', to: 'gh_gasthof', tx: 5, ty: 6, sign: true, kind: 'heal' },
      { x: 20, y: 11, w: 5, h: 4, door: 2, roof: '#6a5a58', wall: '#c8c0b8', to: 'krullhaus', tx: 4, ty: 6 },
      { x: 6, y: 23, w: 5, h: 4, door: 2, roof: '#c8983a', to: 'gh_markt', tx: 4, ty: 6, sign: true, kind: 'shop' },
      { x: 13, y: 23, w: 8, h: 5, door: 4, roof: '#7a4ab0', wall: '#dcd8e8', to: 'zentrale', tx: 7, ty: 20, sign: true, need: 'rat', deny: 'Das Tor zur Helix-Zentrale ist verriegelt. Ohne Beschluss des Rats von Glutheim kommt hier niemand durch.' },
      { x: 24, y: 15, w: 6, h: 4, door: 3, roof: '#a83a2a', wall: '#d8c8b8', to: 'schmiede', tx: 5, ty: 6, sign: true },
    ],
    things: [{ t: 'lamp', x: 15, y: 8 }, { t: 'lamp', x: 18, y: 12 }, { t: 'lamp', x: 15, y: 19 }, { t: 'lamp', x: 22, y: 23 }, { t: 'lamp', x: 10, y: 8 }, { t: 'lamp', x: 26, y: 19 },
      { t: 'sign', x: 18, y: 3, text: 'GLUTHEIM\n„Der Berg gibt. Der Berg nimmt. Der Rat zählt nach.“' }, { t: 'sign', x: 12, y: 27, text: 'HELIX-ZENTRALE\nZutritt nur mit Beschluss des Rats von Glutheim.' }, { t: 'sign', x: 24, y: 23, text: 'HEISSE QUELLE\nSeit der Bohrung nur noch lauwarm.' }, { t: 'crate', x: 13, y: 24 }, { t: 'stump', x: 29, y: 12 }],
    npcs: [
      { id: 'gh_wache', look: 'helix', x: 15, y: 29, dir: 'up', name: 'Torwache' },
      { id: 'gh_kind', look: 'girl', x: 13, y: 12, dir: 'down', name: 'Mila', wander: 2 },
      { id: 'gh_alter', look: 'elder', x: 20, y: 21, dir: 'left', name: 'Alter Ruprecht' },
      { id: 'tovin_gh', look: 'tovin', x: 14, y: 21, dir: 'right', name: 'Tovin', show: s => s.flags.tovinAlly },
    ],
    exits: [{ x: 16, y: 0, w: 2, to: 'hohlweg', tx: 12, ty: 42 }],
  };
}
MAPS.ratshaus = { name: 'Ratshaus', indoor: true, seed: 91, rows: room(11, 10, g => { R(g, 2, 3, 7, 4, 'c'); R(g, 0, 1, 11, 1, 'x'); }), back: { to: 'glutheim', x: 8, y: 8 },
  things: [{ t: 'shelf', x: 1, y: 0, text: 'Ratsprotokolle aus zweihundert Jahren. Das dickste Buch: „Pachtvertrag Helix – mit Anhängen“.' }, { t: 'shelf', x: 9, y: 0 }, { t: 'table', x: 4, y: 4, text: 'Der Ratstisch. Drei Stühle, ein Hammer, ein Tintenfass.' }, { t: 'plant', x: 0, y: 8 }, { t: 'plant', x: 10, y: 8 }],
  npcs: [{ id: 'alma', look: 'elder', x: 5, y: 2, dir: 'down', name: 'Ratsvorsteherin Alma' }, { id: 'voss', look: 'kron', x: 8, y: 5, dir: 'left', name: 'Händler Voss' }] };
MAPS.schmiede = { name: 'Schmiede', indoor: true, seed: 92, rows: room(11, 8, g => R(g, 0, 1, 11, 7, 'x')), back: { to: 'glutheim', x: 27, y: 19 },
  things: [{ t: 'stove', x: 2, y: 0 }, { t: 'stove', x: 8, y: 0 }, { t: 'crate', x: 0, y: 6 }, { t: 'crate', x: 10, y: 6 }, { t: 'table', x: 4, y: 4, text: 'Halbfertige Hufeisen, Grubenlampen und – ganz hinten – ein Kettenglied, so dick wie dein Arm. „Bestellung Zentrale“.' }],
  npcs: [{ id: 'hedda', look: 'smith', x: 5, y: 2, dir: 'down', name: 'Schmiedin Hedda' }, { id: 'okan2', look: 'smith', x: 8, y: 3, dir: 'left', name: 'Wanderschmied Okan' }] };
MAPS.krullhaus = { name: 'Krulls Haus', indoor: true, seed: 93, rows: room(9, 8, g => R(g, 2, 3, 4, 3, 'c')), back: { to: 'glutheim', x: 22, y: 15 },
  things: [{ t: 'bed', x: 7, y: 1 }, { t: 'stove', x: 4, y: 0 }, { t: 'shelf', x: 1, y: 0, text: 'Grubenlampen, säuberlich aufgereiht. Unter jeder ein Name. Drei sind mit schwarzem Band umwickelt.' }, { t: 'table', x: 3, y: 4 }],
  npcs: [{ id: 'krull', look: 'smith', x: 5, y: 2, dir: 'down', name: 'Bergmann Krull' }] };
MAPS.aschenwacht = { name: 'Aschenwacht', indoor: true, seed: 94, rows: room(11, 10, g => { R(g, 3, 4, 5, 3, 'c'); R(g, 0, 1, 11, 1, 'x'); }), back: { to: 'glutheim', x: 24, y: 8 },
  things: [{ t: 'machine', x: 1, y: 0, text: 'Ein Äther-Messgerät. Die Nadel liegt flach am rechten Anschlag und zittert nicht einmal mehr.' }, { t: 'shelf', x: 8, y: 0 }, { t: 'bed', x: 10, y: 2 }, { t: 'crate', x: 0, y: 8 }, { t: 'plant', x: 10, y: 8 }],
  npcs: [{ id: 'falk', look: 'ranger', x: 5, y: 2, dir: 'down', name: 'Brandmeister Falk' }] };
MAPS.gh_gasthof = { name: 'Gasthof Zum Kessel', indoor: true, seed: 95, rows: room(11, 8, g => R(g, 6, 3, 4, 3, 'c')), back: { to: 'glutheim', x: 8, y: 19 },
  things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'counter', x: 3, y: 2 }, { t: 'stove', x: 5, y: 0 }, { t: 'table', x: 7, y: 4 }, { t: 'bed', x: 10, y: 1 }, { t: 'plant', x: 0, y: 6 }],
  npcs: [{ id: 'wirt3', look: 'mum', x: 2, y: 1, dir: 'down', name: 'Wirtin Burga', big: true }] };
MAPS.gh_markt = { name: 'Bergmarkt', indoor: true, seed: 96, rows: room(9, 8, g => R(g, 1, 3, 5, 1, 'x')), back: { to: 'glutheim', x: 8, y: 27 },
  things: [{ t: 'counter', x: 2, y: 2 }, { t: 'counter', x: 3, y: 2 }, { t: 'counter', x: 4, y: 2 }, { t: 'shelf', x: 6, y: 0 }, { t: 'shelf', x: 7, y: 0 }, { t: 'crate', x: 0, y: 6 }],
  npcs: [{ id: 'haendler3', look: 'girl', x: 3, y: 1, dir: 'down', name: 'Händlerin Jutta', big: true }] };

// ------------------------------------------------------------ Helix-Zentrale: die große Halle
MAPS.zentrale = { name: 'Helix-Zentrale', indoor: true, seed: 101, music: 'city', rows: room(15, 22, g => { R(g, 0, 1, 15, 21, 'x'); R(g, 5, 2, 5, 3, 'c'); R(g, 6, 9, 3, 3, 'W'); g[21][7] = 'm'; }), back: { to: 'glutheim', x: 17, y: 28 },
  things: [{ t: 'machine', x: 1, y: 0, text: 'Speicherbank 1 von 40. Der Füllstand: 71 %.' }, { t: 'machine', x: 4, y: 0 }, { t: 'machine', x: 9, y: 0, text: 'Das Hauptpult. Drei Zeiger: STURM – GEZEITEN – GLUT. Alle drei im roten Bereich.' }, { t: 'machine', x: 12, y: 0 }, { t: 'counter', x: 1, y: 6 }, { t: 'counter', x: 2, y: 6 }, { t: 'counter', x: 12, y: 13 }, { t: 'counter', x: 13, y: 13 }, { t: 'crate', x: 0, y: 12 }, { t: 'crate', x: 14, y: 5 }, { t: 'crate', x: 0, y: 19 }, { t: 'crate', x: 14, y: 19 }, { t: 'shelf', x: 6, y: 12, text: 'Der Schacht der Kernbohrung, gesichert mit dickem Glas. Tief unten pulsiert rotes Licht.' }, { t: 'plant', x: 14, y: 20 }],
  npcs: [
    { id: 'z1', look: 'helix', x: 3, y: 17, dir: 'right', name: 'Zentral-Wache', sight: 4, trainer: { skip: s => s.flags.rat !== 'freie', team: [['blitzmarder', 22], ['nachtkauz', 22]], reward: 600, pre: 'Wache: Eindringling in Halle A!', lose: 'Halle A … verloren.', after: 'Wache: Wir haben Befehl, niemanden zum Pult zu lassen. Niemand hat gesagt, was wir tun sollen, wenn es nicht klappt.' } },
    { id: 'z2', look: 'helix', x: 11, y: 15, dir: 'left', name: 'Zentral-Wache', sight: 4, trainer: { skip: s => s.flags.rat !== 'freie', team: [['schlackenbock', 22], ['sturmrochen', 23]], reward: 600, pre: 'Wache: Stehen bleiben! Der Streik endet hier!', lose: 'Sag den Kumpeln … ich hätt mitgemacht, wenn ich mich getraut hätte.', after: 'Wache: Mein Bruder fährt unter Tage ein. Der steht jetzt draußen vor dem Tor. Auf der anderen Seite.' } },
    { id: 'z3', look: 'kron', x: 4, y: 8, dir: 'right', name: 'Sicherheitschef Dorn', sight: 5, trainer: { skip: s => s.flags.rat === 'helix', team: [['aschmolch', 23], ['moosfels', 23], ['blitzmarder', 24]], reward: 900, pre: 'Dorn: Ratssiegel, Streik, mir gleich. An MIR kommt keiner vorbei zur Direktorin.', lose: 'Dann … melde ich Sie an.', after: 'Dorn: Dreißig Jahre Sicherheit. Und das Gefährlichste im Haus war die ganze Zeit der Schacht.' } },
    { id: 'z_forscher', look: 'girl', x: 12, y: 7, dir: 'left', name: 'Forscherin Lenya' },
    { id: 'tovin_z', look: 'tovin', x: 9, y: 19, dir: 'left', name: 'Tovin', show: s => s.flags.tovinAlly },
    { id: 'varn', look: 'vey', x: 7, y: 2, dir: 'down', name: 'Generaldirektorin Varn' },
  ],
  items: [{ id: 'akte_1', x: 1, y: 7, item: 'akte', n: 1 }, { id: 'akte_2', x: 13, y: 14, item: 'akte', n: 1, show: s => s.flags.rat !== 'gilde' }, { id: 'akte_3', x: 13, y: 3, item: 'akte', n: 1 }, { id: 'it_z1', x: 1, y: 14, item: 'kraeutertee', n: 2 }, { id: 'it_z2', x: 13, y: 9, item: 'aethertrank', n: 2 }] };
MAPS.kern = { name: 'Kernbohrung', indoor: true, seed: 103, music: 'route', rows: room(13, 13, g => { R(g, 0, 1, 13, 12, 'x'); R(g, 4, 2, 5, 4, 'c'); g[12][6] = 'm'; }), back: { to: 'zentrale', x: 7, y: 4 },
  things: [{ t: 'shrine', x: 5, y: 0, text: 'Der Schrein des Glutwächters. Ein Bohrkopf aus Helix-Stahl steckt mitten im Kristall.' }, { t: 'crate', x: 0, y: 10 }, { t: 'crate', x: 12, y: 10 }, { t: 'stove', x: 1, y: 3 }, { t: 'stove', x: 11, y: 3 }, { t: 'stove', x: 2, y: 8 }, { t: 'stove', x: 10, y: 8 }],
  npcs: [{ id: 'ignarok', look: null, beast: 'ignarok', x: 6, y: 3, dir: 'down', name: 'Glutbote', show: s => !s.flags.kap3 }] };
