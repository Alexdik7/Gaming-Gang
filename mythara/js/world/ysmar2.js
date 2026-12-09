// Welt 2 – Ysmar, Etappe W2.2 (docs/WELTEN.md): Schollenhalle (Eis-Rutschrätsel) in Fjordholm, Schlitten als neue Funktion,
// Firnpass mit den Wachenden, Lampenstadt Glimmvik, Laternenhalle (dunkler Irrgarten).
// Orden von Ysmar zählen ab 9 (flags.orden_9 …) und stehen bewusst NICHT in ARENEN (dort wird „alle acht Orden von Vaelis“ gezählt).
import { say, ask, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from './maps.js';
import { SCHNEE } from './ysmar.js';
import { restore } from '../data/mon.js';
import { TRAVEL } from '../story/kap3.js';

const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const border = (g, c, alt) => { const h = g.length, w = g[0].length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) g[y][x] = alt && (x * 7 + y * 13) % 5 === 0 ? alt : c; };
const done = g => g.map(r => r.join(''));
const room = (w, h) => { const r = mk(w, h, 'o'); r[0].fill('W'); r[h - 1][w >> 1] = 'm'; return done(r); };
const ys = o => ({ snow: true, terr: SCHNEE, welt: 2, ...o });
const set = (id, y, x, c) => { const r = MAPS[id].rows; r[y] = r[y].slice(0, x) + c + r[y].slice(x + c.length); };

// Hallen von Ysmar: n = Ordensnummer. lied = Zeile des Lieds unter dem Eis (wie die Strophen in Vaelis).
export const YS_HALLEN = [
  { n: 9, id: 'ys_halle9', name: 'Schollenhalle', orden: 'Schollenorden', stein: 'froststein', col: '#a8e4f4', town: 'fjordholm', back: [23, 6],
    lied: 'Erste Zeile: „Wer wacht, der friert. Wer friert, der hält.“',
    riddle: 'Kalter Atem über blankem Eis: eine Halle des Typs Frost.\nAuf dem Eis hält dich nichts – du rutschst, bis etwas im Weg ist.\nFinde die Bahn zur Lücke in der Mauer.',
    pupils: [['Eisläuferin Liv', 'ys_frau', [['reifwelpe', 37], ['frostflosse', 37]], 1500, 'Liv: Eirik sagt, auf Eis gewinnt, wer zuerst stillsteht. Ich übe noch. Halt mich auf!', 'Stillgestanden. Unfreiwillig.'], ['Schollenspringer Aki', 'ys_kind', [['flockenfink', 37], ['zottel', 38]], 1600, 'Aki: Ich bin heute schon elfmal gegen die Mauer gerutscht. Jetzt bist du dran!', 'Zwölfmal.']],
    boss: { name: 'Hallenmeister Eirik', look: 'ys_seemann', team: [['flockel', 38], ['frostflosse', 39], ['reifwelpe', 39], ['firnwicht', 41]], reward: 3400, epic: true, pre: 'Eirik: Du bist nicht ein einziges Mal gestürzt. Das Eis mag dich. Mal sehen, ob ich das auch tue.', lose: 'Das Eis trägt dich. Und ich widerspreche dem Eis nicht.' } },
  { n: 10, id: 'ys_halle10', name: 'Laternenhalle', orden: 'Laternenorden', stein: 'schattenstein', col: '#ffc050', town: 'glimmvik', back: [6, 9],
    lied: 'Zweite Zeile: „Ein Licht für jeden, der im Dunkeln geht.“',
    riddle: 'Hier brennt kein Licht, das du nicht selbst entzündest: eine Halle des Typs Schatten.\nIrgendwo in den Gängen schlafen drei Dochtlinge.\nWeck sie – dann zeigt sich der Weg zu Solveig.',
    pupils: [['Lampenputzer Njal', 'ys_mann', [['eiszapf', 41], ['dochtling', 41]], 1700, 'Njal: Wer da? Ich seh nichts. Ich seh seit drei Jahren nichts, ich arbeite hier. KÄMPF!', 'Ich hab nichts gesehen. Aber gespürt.'], ['Dochtzieherin Ase', 'ys_frau', [['glimmermotte', 42], ['schneeschleicher', 42]], 1800, 'Ase: Bis hierher im Dunkeln gefunden? Dann hast du gute Ohren. Mal sehen, was du sonst noch hast.', 'Geh. Sie wartet oben – gleich hinter der Lücke.']],
    boss: { name: 'Hallenmeisterin Solveig', look: 'ys_ragna', wx: 'nebel', team: [['dochtling', 42], ['schneeschleicher', 43], ['glimmermotte', 43], ['dochtling', 45]], reward: 3800, epic: true, pre: 'Solveig: Drei Lichter. Mehr braucht es nie. Die meisten zünden zu viele an und sehen dann nur noch sich selbst.', lose: 'Du hast im Dunkeln hergefunden und im Hellen gewonnen. Beides zählt.' } },
];
export const ysOrden = s => YS_HALLEN.filter(a => s.flags['orden_' + a.n]).length;
const H9 = ['WWWWWWWWWWWWW', 'xxxxxxxxxxxxx', 'XXXXXXxXXXXXX', 'eeeeeeeeeeeee', 'eXeeeeeXeeeee', 'eeeeeeeeXeeee', 'eeeeeeeeXXeee', 'XeeXeeeeeeeee', 'eeeeeXeeeeeee', 'eeeeeeXeeeeeX', 'eeeeeeeeeeeee', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxmxxxxxx'];
const H10 = ['WWWWWWWWWWWWW', 'ccccccccccccc', 'XXXXXXXcXXXXX', 'XcccccccccccX', 'XcXcXXXXXXXcX', 'XcXcXcccccXcX', 'XXXcXcXXXXXcX', 'XcccXcccXcccX', 'XcXXXXXcXcXXX', 'XcXcccXcXcXcX', 'XcXcXcXcXcXcX', 'XcccXcXcccccX', 'ccccccccccccc', 'ccccccccccccc', 'ccccccmcccccc'];
const DOCHT = [[1, 5], [9, 5], [11, 9]];
const pupil = (A, i, x, y, dir) => { const [name, look, team, reward, pre, lose] = A.pupils[i]; return { id: A.id + '_p' + i, look, x, y, dir, name, sight: 4, trainer: { team, reward, pre, lose, after: `${name.split(' ')[1]}: Geh nur. ${A.boss.name.split(' ')[1]} wartet.` } }; };

// ---------------------------------------------------------------- Fjordholm: Schollenhalle
{ const A = YS_HALLEN[0], T = MAPS.fjordholm; set('fjordholm', 5, 24, '.');
  T.houses.push({ x: 21, y: 2, w: 5, h: 4, door: 2, roof: '#a8e4f4', wall: '#eef4f8', to: A.id, tx: 6, ty: 13 });
  T.things.push({ t: 'sign', x: 24, y: 6, text: 'SCHOLLENHALLE\nArena von Fjordholm. Wer übers Eis zu Eirik findet, darf um den Orden kämpfen.' });
  MAPS[A.id] = { name: A.name, indoor: true, welt: 2, glatt: true, raetsel: true, tint: [206, 232, 250], music: 'arena', seed: 520, rows: H9, back: { to: 'fjordholm', x: A.back[0], y: A.back[1] },
    things: [{ t: 'sign', x: 8, y: 12, text: A.riddle }, { t: 'lamp', x: 0, y: 1 }, { t: 'lamp', x: 12, y: 1 }, { t: 'lamp', x: 0, y: 13 }, { t: 'lamp', x: 12, y: 13 }],
    npcs: [{ id: A.id + '_boss', look: A.boss.look, x: 6, y: 1, dir: 'down', name: A.boss.name }, pupil(A, 0, 2, 12, 'right'), pupil(A, 1, 10, 11, 'left')] };
}
// ---------------------------------------------------------------- Firnweg: Der Pass ist geräumt – Durchlass nur mit Schollenorden
{ for (let y = 0; y < 4; y++) set('firnweg', y, 12, '=='); const T = MAPS.firnweg;
  T.exits.push({ x: 12, y: 0, w: 2, to: 'firnpass', tx: 12, ty: 38, gate: s => !!s.flags.orden_9, gateDeny: 'Räumtrupp: Halt! Der Pass ist frei, aber hinter der Kuppe liegt blankes Eis. Ohne Schlitten kommst du da nicht rüber – und den gibt Eirik nur, wer den Schollenorden trägt. Die Schollenhalle steht in Fjordholm.' });
  const sg = T.things.find(o => o.t === 'sign' && o.text.startsWith('FIRNPASS')); if (sg) sg.text = 'FIRNPASS\nNach Norden: Glimmvik, die Stadt der tausend Lampen. Achtung: blankes Eis – nur mit Schlitten.';
}
// ---------------------------------------------------------------- Firnpass: Eisfelder, Stollenwesen, die Wachenden
{ const g = mk(26, 40); border(g, 'X'); R(g, 12, 0, 2, 40, '=');
  R(g, 3, 33, 7, 4, ':'); R(g, 16, 33, 7, 4, ':'); R(g, 3, 17, 8, 6, ':'); R(g, 16, 18, 7, 5, ':'); R(g, 4, 4, 6, 5, ':'); R(g, 16, 5, 6, 4, '~');
  R(g, 2, 26, 22, 5, 'e'); for (const [x, y] of [[2, 27], [3, 29], [4, 26], [6, 28], [7, 30], [8, 27], [9, 29], [10, 26], [11, 28], [12, 29], [13, 27], [14, 30], [15, 28], [16, 26], [17, 29], [18, 27], [19, 30], [21, 28], [22, 26], [23, 29]]) g[y][x] = 'X';
  R(g, 2, 12, 9, 1, 'X'); R(g, 15, 12, 9, 1, 'X');
  for (const [x, y] of [[4, 24], [21, 24], [10, 32], [15, 37], [5, 14], [20, 15], [10, 10], [23, 10], [3, 3], [22, 3]]) g[y][x] = 'P'; for (const [x, y] of [[9, 24], [17, 14], [6, 37]]) g[y][x] = 'r';
  MAPS.firnpass = ys({ name: 'Firnpass', sub: 'Ysmar – blankes Eis', rows: done(g), seed: 521, music: 'route', glatt: true, wild: 'firnpass', wildWater: 'firnpass_wasser',
    things: [{ t: 'sign', x: 14, y: 33, text: 'FIRNPASS\nVor dir liegt blankes Eis. Mit dem Schlitten rutschst du geradeaus, bis etwas im Weg ist. Such dir eine freie Bahn.' }, { t: 'sign', x: 14, y: 3, text: 'Norden: GLIMMVIK\n„Wo eine Lampe brennt, ist einer von uns.“' }, { t: 'lamp', x: 11, y: 32 }, { t: 'lamp', x: 14, y: 24 }, { t: 'lamp', x: 11, y: 9 },
      { t: 'stove', x: 10, y: 14, text: 'Ein Wachfeuer in einer Eisenschale. Jemand legt hier regelmäßig nach – die Asche ist tief, das Holz frisch.' }],
    npcs: [
      { id: 'fp_t1', look: 'ys_frau', x: 11, y: 35, dir: 'right', name: 'Räumerin Gerd', sight: 3, trainer: { team: [['zottel', 39], ['eiszapf', 39], ['firnwicht', 40]], reward: 1800, pre: 'Gerd: Drei Wochen Schnee geschaufelt, und du spazierst einfach durch? Erst zeigst du mir, dass es sich gelohnt hat!', lose: 'Hat sich gelohnt.', after: 'Gerd: Die Lawine kam nicht von allein. Oben am Hang brennt nachts ein Feuer. Da bläst einer ins Horn, bis der Berg wackelt.' } },
      { id: 'fp_t2', look: 'ys_mann', x: 14, y: 22, dir: 'left', name: 'Bergführer Torleif', sight: 3, trainer: { team: [['schneeschleicher', 40], ['flockenfink', 40], ['schollenkneifer', 41]], reward: 1900, pre: 'Torleif: Übers Eis gekommen, ohne zu stürzen? Dann stürz jetzt.', lose: 'Na gut. Ich stürze.', after: 'Torleif: Hinter der Engstelle steht einer von den Wachenden. Red nicht mit ihm über Schlaf. Das nimmt er persönlich.' } },
      { id: 'fp_rufer', look: 'ys_seemann', x: 11, y: 13, dir: 'right', name: 'Hornrufer Skalde', sight: 3, trainer: { team: [['firneule', 41], ['nordschein', 41], ['zottel', 42]], reward: 2400, pre: 'Skalde: Halt. Hörst du das Horn? Solange es klingt, schläft unter dem Eis niemand ein. Und du gehst hier nicht weiter und erzählst Ragna davon!', lose: 'Das Horn … ist mir aus der Hand gefallen.',
        after: 'Skalde: Wir sind die Wachenden. Wir halten sie wach, ja. Weißt du, was geschieht, wenn ein Eiswächter einschläft? Das Eis lässt los. Der Fjord steigt. Fjordholm steht auf Pfählen – wie lange, glaubst du?' } },
    ],
    exits: [{ x: 12, y: 39, w: 2, to: 'firnweg', tx: 12, ty: 1 }, { x: 12, y: 0, w: 2, to: 'glimmvik', tx: 12, ty: 24 }] }); }
// ---------------------------------------------------------------- Glimmvik: Stadt der tausend Lampen
{ const A = YS_HALLEN[1], g = mk(26, 26); border(g, 'P', 'T'); R(g, 12, 2, 2, 24, '='); R(g, 2, 12, 22, 2, '='); R(g, 6, 9, 1, 3, '='); R(g, 18, 9, 1, 3, '='); R(g, 6, 14, 1, 2, '='); R(g, 12, 0, 2, 2, 'X');
  for (const [x, y] of [[3, 3], [22, 3], [10, 5], [15, 5], [3, 22], [22, 22], [10, 20], [16, 21]]) g[y][x] = 'P'; for (const [x, y] of [[9, 16], [20, 17]]) g[y][x] = 'r';
  MAPS.glimmvik = ys({ name: 'Glimmvik', sub: 'Ysmar – Stadt der tausend Lampen', rows: done(g), seed: 522, music: 'town',
    houses: [{ x: 4, y: 5, w: 5, h: 4, door: 2, roof: '#6a4a98', wall: '#d8d0e0', to: A.id, tx: 6, ty: 13 }, { x: 16, y: 5, w: 5, h: 4, door: 2, roof: '#8a4a3a', wall: '#d8c8b0', to: 'gv_gasthof', tx: 4, ty: 6 }, { x: 4, y: 16, w: 5, h: 4, door: 2, roof: '#c89038', wall: '#e0d4b8', to: 'gv_lampen', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 14, y: 22, text: 'GLIMMVIK\n„Wo eine Lampe brennt, ist einer von uns.“' }, { t: 'sign', x: 9, y: 9, text: 'LATERNENHALLE\nArena von Glimmvik. Wer im Dunkeln drei Lichter findet, darf um den Orden kämpfen.' }, { t: 'sign', x: 14, y: 3, text: 'ZUM STOLLEN – GESPERRT\nIm Berg singt es. Kein Zutritt, bis die Sprecherin entscheidet. (Die Geschichte von Ysmar geht hier bald weiter.)' },
      ...[[11, 4], [14, 8], [11, 11], [14, 14], [11, 18], [14, 20], [3, 11], [8, 14], [17, 11], [22, 14], [20, 11], [5, 11], [3, 14], [18, 14]].map(([x, y]) => ({ t: 'lamp', x, y })),
      { t: 'stove', x: 19, y: 18, text: 'Ein Wachfeuer in einer Eisenschale, mitten in der Stadt. Niemand in Glimmvik scheint es seltsam zu finden.' }],
    npcs: [
      { id: 'gv_kumpel', look: 'ys_mann', x: 10, y: 13, dir: 'down', name: 'Bergmann Ivar', wander: 2 },
      { id: 'gv_kind', look: 'ys_kind', x: 16, y: 16, dir: 'down', name: 'Tove', wander: 2 },
      { id: 'gv_wache', look: 'ys_frau', x: 20, y: 18, dir: 'left', name: 'Feuerhüterin Idun' },
      { id: 'gv_alt', look: 'ys_frau', x: 15, y: 10, dir: 'left', name: 'Lampenmutter Greta' },
    ],
    exits: [{ x: 12, y: 25, w: 2, to: 'firnpass', tx: 12, ty: 1 }] });
  MAPS[A.id] = { name: A.name, indoor: true, welt: 2, tint: [186, 174, 228], raetsel: true, dunkel: s => s.flags.ys_h10 === 7, music: 'arena', seed: 523, rows: H10, back: { to: 'glimmvik', x: A.back[0], y: A.back[1] },
    things: [{ t: 'sign', x: 8, y: 13, text: A.riddle }, { t: 'lamp', x: 0, y: 13 }, { t: 'lamp', x: 12, y: 13 }],
    npcs: [{ id: A.id + '_boss', look: A.boss.look, x: 6, y: 1, dir: 'down', name: A.boss.name }, pupil(A, 0, 2, 13, 'right'), pupil(A, 1, 11, 3, 'left'),
      ...DOCHT.map(([x, y], i) => ({ id: A.id + '_d' + i, beast: 'dochtling', x, y, name: 'Dochtling', glow: s => (s.flags.ys_h10 || 0) >> i & 1 }))] };
  MAPS.gv_gasthof = { name: 'Gasthof Zum Letzten Licht', indoor: true, welt: 2, seed: 524, rows: room(9, 8), back: { to: 'glimmvik', x: 18, y: 9 }, things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'bed', x: 8, y: 1 }, { t: 'table', x: 5, y: 4 }, { t: 'stove', x: 4, y: 0 }], npcs: [{ id: 'gv_wirt', look: 'ys_mann', x: 1, y: 1, dir: 'down', name: 'Wirt Brage' }] };
  MAPS.gv_lampen = { name: 'Lampenmacherei', indoor: true, welt: 2, seed: 525, rows: room(9, 8), back: { to: 'glimmvik', x: 6, y: 20 }, things: [{ t: 'counter', x: 3, y: 2 }, { t: 'counter', x: 4, y: 2 }, { t: 'counter', x: 5, y: 2 }, { t: 'lamp', x: 0, y: 1 }, { t: 'lamp', x: 8, y: 1 }, { t: 'shelf', x: 1, y: 0, text: 'Hunderte Lampen, jede mit einem eingeritzten Namen. Manche Namen sind durchgestrichen. Die Lampen brennen trotzdem.' }, { t: 'crate', x: 8, y: 6 }], npcs: [{ id: 'gv_laden', look: 'ys_frau', x: 4, y: 1, dir: 'down', name: 'Lampenmacherin Dagrun' }] };
  TRAVEL.push(['glimmvik', 13, 15, 'Glimmvik (Ysmar)']);
}
const LADEN = [['glanzsiegel', 160], ['schlummersiegel', 200], ['heiltrank', 40], ['kraeutertee', 110], ['heilkraut', 35], ['aethertrank', 90], ['schattenstein', 900], ['lichtstein', 900]];
async function laden(G, N) {
  const s = G.state; await say('Dagrun: Jede Lampe hier hat einen Namen. Deine noch nicht. Was brauchst du?', N);
  for (;;) { const c = await choose([...LADEN.map(([k, p]) => ({ label: G.item(k).n, right: p + ' Kr', desc: G.item(k).d + `  (Du hast ${s.bag[k] || 0}.)` })), { label: 'Nichts, danke' }], { title: `Kronen: ${s.money}`, cancel: true, w: 190 }); if (c === null || c === LADEN.length) return; const [k, p] = LADEN[c]; if (s.money < p) { await say('Dagrun: Dafür reicht es nicht.', N); continue; } s.money -= p; s.bag[k] = (s.bag[k] || 0) + 1; sfx.get(); toast(`${G.item(k).n} gekauft`); }
}
export function onMap(G, id) { if (id === 'glimmvik') { G.state.flags.ys_glimmvik = true; (G.state.visited ||= {}).glimmvik = 1; } }
// Ziele in Ysmar ab dem Gespräch mit Ragna
export function goal(s) {
  const f = s.flags; if (f.welt !== 2 || !f.ys_ragna) return null;
  if (!f.orden_9) return { t: 'Die Schollenhalle', d: 'Der Firnpass ist geräumt, aber dahinter liegt blankes Eis. Hallenmeister Eirik in der Schollenhalle von Fjordholm (hellblaues Dach im Nordosten) vergibt Orden und Schlitten.' };
  if (!f['t:fp_rufer']) return { t: 'Über den Firnpass', d: 'Mit dem Schlitten über das Eisfeld am Firnpass (nördlich des Firnwegs). Am Hang soll nachts jemand ins Horn blasen.' };
  if (!f.ys_glimmvik) return { t: 'Nach Glimmvik', d: 'Die Wachenden halten die Eiswächter wach. Hinter dem Firnpass liegt Glimmvik, die Stadt der tausend Lampen.' };
  if (!f.orden_10) return { t: 'Die Laternenhalle', d: 'Hallenmeisterin Solveig in der Laternenhalle von Glimmvik (violettes Dach) kennt die zweite Zeile des Lieds unter dem Eis.' };
  return { t: 'Der Stollen von Glimmvik', d: 'Zwei Zeilen des Lieds kennst du. Im Berg hinter Glimmvik singt es – der Stollen ist noch gesperrt; die Geschichte von Ysmar geht bald weiter.' };
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name }, A = YS_HALLEN.find(a => n.id?.startsWith(a.id + '_'));
  if (A && A.n === 10 && n.beast) { const i = +n.id.slice(-1), m = f.ys_h10 || 0;
    if (m >> i & 1) { await say('Der Dochtling brennt ruhig und sieht dir nach.'); return true; }
    f.ys_h10 = m | 1 << i; sfx.get(); E.shake = 0.2; const k = [0, 1, 2].filter(b => f.ys_h10 >> b & 1).length;
    if (f.ys_h10 === 7) { await fadeTo(0.5, 0.2, A.col); await fadeTo(0, 0.6, A.col); await say(['Der dritte Dochtling flammt auf. Auf einmal ist die ganze Halle hell – jeder Gang, jede Mauer.', 'Oben, hinter der Lücke in der Mauer, hebt Solveig die Hand.']); }
    else { await say(`Du hauchst den Dochtling an. Er blinzelt, gähnt – und brennt. (${k}/3)`); }
    return true; }
  if (A && n.id.endsWith('_boss')) { const who = A.boss.name.split(' ')[1];
    if (f['orden_' + A.n]) { const c = await choose(['Reden', 'Die Zeile noch einmal hören', 'Rückkampf'], { title: A.boss.name, cancel: true, w: 200 }); if (c === null) return true;
      if (c === 0) await say(A.reden ? A.reden(s) : A.n === 9 ? ['Eirik: Mein Vater hat diese Halle gebaut, als der Fjord im Sommer noch offen war. Damals musste man das Eis hier drin künstlich kühlen.', 'Eirik: Heute müsste ich heizen, wenn ich es loswerden wollte.'] : ['Solveig: Die Wachenden sind keine Fremden. Die Hälfte von Glimmvik legt nachts Holz in ihre Feuer.', 'Solveig: Sie haben Angst vor dem Wasser. Ich habe Angst vor einem Wächter, der zwölf Winter nicht geschlafen hat. Wir haben beide recht. Das ist das Schlimme.'], N);
      else if (c === 1) await say([`${who} sagt sie leise:`, A.lied, `Zeilen des Lieds unter dem Eis: ${ysOrden(s)}/8`], N);
      else if (await ask(`${who}: Ein Rückkampf? Gern. (Kampf beginnen?)`, N)) { const won = await G.duel({ ...A.boss, team: A.boss.team.map(([sp, l]) => [sp, l + 6]), reward: 2500, lose: 'Wieder du. Gut so.' }); if (won) s.team.forEach(restore); }
      return true; }
    if (A.sperre?.(s)) { await say(A.sperre(s), N); return true; } // Hallen aus späteren Etappen (ysmar3.js) bringen sperre/nach/reden selbst mit
    if (A.n === 10 && f.ys_h10 !== 7) { await say(`Solveig: Ich höre dich, aber ich sehe dich nicht. Weck erst die drei Dochtlinge in den Gängen. (${[0, 1, 2].filter(b => (f.ys_h10 || 0) >> b & 1).length}/3)`, N); return true; }
    if (!await ask(A.boss.pre + ' (Kampf um den Orden beginnen?)', N)) return true;
    if (!await G.duel(A.boss)) return true;
    f['orden_' + A.n] = true; sfx.get(); await fadeTo(0.6, 0.2, '#fff8d0'); await fadeTo(0, 0.8, '#fff8d0');
    await say([`${s.name} erhält den ${A.orden}!`, `${who}: Und das hier. Gib es einer Mythe, die es verdient.`], N); await G.give(A.stein, 1, true); s.team.forEach(restore);
    if (A.n === 9) { f.schlitten = true; sfx.get();
      await say(['Eirik: Und noch etwas. Hinter dem Firnweg liegt blankes Eis, da kommst du zu Fuß nicht rüber.', 'Eirik gibt dir einen SCHLITTEN aus Birkenholz, die Kufen mit Robbenfell bespannt.', 'Eirik: Lauf einfach aufs Eis. Du rutschst geradeaus, bis etwas im Weg ist. Lenken kannst du erst, wenn du stehst. Wie im Leben.'], N);
      await say(['Eirik: Ragna sammelt die Zeilen des alten Lieds. Meine Halle hütet die erste:', A.lied, 'Eirik: Mein Großvater hat sie anders gesungen. „Wer wacht, der friert. Wer schläft, der hält.“ Irgendwann hat jemand ein Wort getauscht. Sag das Ragna.'], N); }
    else if (A.nach) await A.nach(G, N);
    else { await say(['Solveig: Du willst wissen, wer die Eiswächter wach hält. Geh hinaus und schau dich um: Jedes Wachfeuer in dieser Stadt gehört dazu.', 'Solveig: Die Wachenden glauben, der Fjord ertrinkt, wenn die Wächter schlafen. Vor zwölf Wintern gab es ein Tauwetter, das hat das halbe Unterdorf mitgenommen. Seitdem brennen die Feuer.', 'Solveig: Meine Halle hütet die zweite Zeile:', A.lied, 'Solveig: Ein Licht für JEDEN. Auch für die unter dem Eis. Sie halten sie wach – aber leuchten tut ihnen keiner. Im Stollen hinter der Stadt singt es seit Wochen lauter. Ragna muss das wissen.'], N); }
    toast(`Orden von Ysmar: ${ysOrden(s)}/8`); G.autosave(); return true; }
  if (n.id === 'ragna' && f.ys_ragna) {
    if (!f.orden_9) await say(['Ragna: Der Räumtrupp meldet: Der Pass ist frei. Aber dahinter liegt blankes Eis, und sie lassen nur durch, wer Eiriks Orden trägt.', 'Ragna: Die Schollenhalle steht im Nordosten der Stadt, das hellblaue Dach. Eirik hütet die erste Zeile des Lieds. Hör gut zu, wenn er sie sagt.'], N);
    else if (!f.ys_wort) { f.ys_wort = true; await say(['Ragna: „Wer friert, der hält“? … Nein. Nein, das stimmt nicht. Meine Mutter sang „wer schläft, der hält“.', 'Ragna: Jemand hat das Lied umgeschrieben. Ein einziges Wort – und aus einem Schlaflied wird ein Befehl zum Wachbleiben.', 'Ragna: Geh über den Pass nach Glimmvik. Solveig in der Laternenhalle kennt die zweite Zeile. Und sei vorsichtig: Dort oben brennen Feuer, die keiner von uns angezündet hat.'], N); await G.give('kraeutertee', 2, true); G.autosave(); }
    else if (!f.orden_10) await say('Ragna: Über den Pass, dann nach Glimmvik. Solveig hütet die zweite Zeile. Und zähl die Wachfeuer, an denen du vorbeikommst.', N);
    else await say(['Ragna: Ein Licht für jeden, der im Dunkeln geht. Auch für die Wächter also.', 'Ragna: Die Wachenden sind keine Feinde, das macht es schwerer. Ich lasse den Stollen von Glimmvik öffnen, sobald der Rat zustimmt. Ruh dich aus.'], N);
    return true; }
  if (n.id === 'gv_laden') { await laden(G, N); return true; }
  if (n.id === 'gv_wirt') { await say('Brage: Bett ist warm, Lampe bleibt an. Hier schläft keiner im Dunkeln.', N); await fadeTo(1, 0.3); s.team.forEach(restore); s.respawn = { map: 'gv_gasthof', x: 4, y: 5 }; sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'gv_kumpel') { await say(['Ivar: Dreißig Jahre im Stollen. Früher hat der Berg geknackt. Jetzt summt er. Immer derselbe Ton.', 'Ivar: Die Eiszapfe fallen davon von der Decke. Ich trag jetzt zwei Helme.'], N); return true; }
  if (n.id === 'gv_kind') { await say(['Tove: Meine Lampe heißt wie ich. Wenn ich groß bin, krieg ich eine größere.', 'Tove: Mama sagt, die Lampe von Opa brennt auch noch. Opa ist beim Tauwetter geblieben.'], N); return true; }
  if (n.id === 'gv_alt') { await say(['Greta: Tausend Lampen, sagen sie. Es sind elfhundertzwölf. Ich zähle jeden Abend.', 'Greta: Geht eine aus, zünde ich sie wieder an. Egal, wessen Name draufsteht. Ein Licht für jeden – so steht es im Lied.'], N); return true; }
  if (n.id === 'gv_wache') { await say(f.orden_10 ? ['Idun: Solveig hat dir also alles erzählt. Dann weißt du, warum ich hier stehe.', 'Idun: Ich habe beim Tauwetter zwei Brüder verloren. Sag mir, dass der Fjord nicht steigt, wenn sie einschlafen. Sag es mir, und ich lösche das Feuer selbst.', 'Idun: … Eben. Du weißt es auch nicht.'] : ['Idun: Nicht anfassen. Das Feuer brennt seit zwölf Wintern. Ich lege nach, wenn die anderen schlafen.', 'Idun: Jemand muss wach sein. Immer.'], N); return true; }
  return false;
}
