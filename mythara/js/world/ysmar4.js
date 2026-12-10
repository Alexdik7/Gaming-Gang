// Welt 2 – Ysmar, Etappe W2.4 (docs/WELTEN.md): das Ewige Eis hinter dem Spiegelsee, Harschhalle (dünnes Eis), neue Funktion Lagerfeuer-Rast,
// Kloster Hochwacht mit der Urschrift des Lieds (Abt Vetle, flags.ys_vetle) und Prismenhalle (Lichterkreis).
// Die Hallen hängen sich in YS_HALLEN (ysmar2.js) ein; Kampf und Orden laufen dort, hier stehen nur Rätsel, Texte und Karten.
import { say, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from './maps.js';
import { SCHNEE } from './ysmar.js';
import { YS_HALLEN, ysOrden } from './ysmar2.js';
import './ysmar3.js'; // Reihenfolge: Reusvik und die Hallen 11/12 müssen schon stehen
import { restore } from '../data/mon.js';
import { TRAVEL } from '../story/kap3.js';

const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const border = (g, c, alt) => { const h = g.length, w = g[0].length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) g[y][x] = alt && (x * 7 + y * 13) % 5 === 0 ? alt : c; };
const done = g => g.map(r => r.join(''));
const room = (w, h, c = 'o') => { const r = mk(w, h, c); r[0].fill('W'); r[h - 1][w >> 1] = 'm'; return done(r); };
const ys = o => ({ snow: true, terr: SCHNEE, welt: 2, ...o });
const set = (id, y, x, c) => { const r = MAPS[id].rows; r[y] = r[y].slice(0, x) + c + r[y].slice(x + c.length); };
const pupil = (A, i, x, y, dir) => { const [name, look, team, reward, pre, lose] = A.pupils[i]; return { id: A.id + '_p' + i, look, x, y, dir, name, sight: 3, trainer: { team, reward, pre, lose, after: `${name.split(' ')[1]}: Geh nur. ${A.boss.name.split(' ')[1]} wartet.` } }; };
const START14 = 23, licht = s => (s.flags.ys_h14 === 'ok' ? 31 : s.flags.ys_h14 ?? START14); // Lichterkreis: Bitmaske der brennenden Glanzlinge
export const RAST_SCHRITTE = 300;

const H13 = { n: 13, id: 'ys_halle13', name: 'Harschhalle', orden: 'Harschorden', stein: 'sturmstein', col: '#8ad8e8', town: 'ewigeis', back: [6, 16],
  lied: 'Fünfte Zeile: „Der Wind trägt fort, was keiner hält.“',
  riddle: 'Offene Wände, durch die der Wind geht: eine Halle des Typs Sturm.\nDas Eis ist dünn. Jede Scholle trägt dich genau einmal – hinter dir bricht sie.\nBrich JEDE Scholle und komm oben an der Lücke heraus. Bleibt Eis übrig, friert alles wieder zu.',
  pupils: [['Windleserin Embla', 'ys_frau', [['boeenkitz', 52], ['firneule', 53]], 2500, 'Embla: Ich bin dreimal eingebrochen. Meine Stiefel sind Eisklötze. Wärm mich auf – kämpf mit mir!', 'Jetzt ist mir wenigstens warm.'], ['Harschläufer Kjell', 'ys_mann', [['reifkaefer', 53], ['eisdrachling', 53], ['flockenfink', 53]], 2600, 'Kjell: Torvald sagt: Wer zurückschaut, bricht ein. Schau nach vorn – da stehe ich!', 'Ich hätte nach vorn schauen sollen.']],
  boss: { name: 'Hallenmeister Torvald', look: 'ys_seemann', wx: 'sturm', team: [['himmelsgrat', 56], ['polarfalter', 56], ['sturmren', 56], ['nordschwinge', 57], ['firndrache', 57]], reward: 5000, epic: true, pre: 'Torvald: Kein Eis mehr hinter dir. So geht man hier oben: Man lässt nichts stehen, worauf man sich nicht verlassen kann. Jetzt zeig mir den Rest.', lose: 'Der Wind hat gedreht. Gut so.' },
  sperre: s => (s.flags.ys_h13 === 'ok' ? null : 'Torvald: Wie bist du hier heraufgekommen? Erst das Eis. Jede Scholle. Die Tafel am Eingang erklärt es.'),
  reden: s => (s.flags.ys_horn === 'still' ? ['Torvald: Seit das Horn schweigt, kommt der Wind wieder aus zwei Richtungen. Zwölf Winter lang kam er nur von Norden.', 'Torvald: Meine Mythen sind unruhig. Nicht ängstlich. Unruhig, wie vor einem Aufbruch.'] : ['Torvald: Zwölf Winter derselbe Nordwind. Nie eine Flaute, nie ein Dreher. Das Horn hält nicht nur das Eis fest.', 'Torvald: Ein Wind, der nie dreht, ist kein Wetter. Das ist ein Zustand.']),
  async nach(G, N) { const f = G.state.flags; f.lagerfeuer = true; sfx.get();
    await say(['Torvald: Und noch etwas. Von hier bis Hochwacht gibt es kein Dach und keinen Ofen.', 'Torvald gibt dir eine ZUNDERBÜCHSE: Feuerstein, Birkenrinde, ein Bündel Kienspan.', 'Torvald: Öffne draußen den Hüterkompass (SELECT) und wähle „Lagerfeuer“. Dein Team ruht sich aus, und du kannst bis zur Nacht oder zum Morgen warten. Das Holz reicht aber nicht ewig – nach jeder Rast musst du erst wieder ein Stück laufen.'], N);
    await say(['Torvald: Du sammelst das Lied. Meine Halle hütet die fünfte Zeile:', H13.lied, 'Torvald: Was keiner hält. Lies das zweimal. Hier oben hält man seit zwölf Wintern ALLES fest – das Eis, den Wind, die Wächter.', 'Torvald: Im Kloster Hochwacht liegt die Urschrift des Lieds. Die Mönche lassen niemanden daran, der nicht meinen Orden trägt. Jetzt trägst du ihn. Geh nach Norden, über den Riss.'], N); } };
const H14 = { n: 14, id: 'ys_halle14', name: 'Prismenhalle', orden: 'Prismenorden', stein: 'lichtstein', col: '#f8ecb0', town: 'hochwacht', back: [6, 11],
  lied: 'Sechste Zeile: „Wer schläft, der träumt den Sommer her.“',
  riddle: 'Fenster aus Eis, die das Licht brechen: eine Halle des Typs Licht.\nFünf Glanzlinge sitzen im Kreis. Berührst du einen, wechselt er – und seine beiden Nachbarn im Kreis wechseln mit.\nLass alle fünf zugleich leuchten.',
  pupils: [['Novizin Gyda', 'ys_frau', [['glanzling', 56], ['nordschein', 56]], 2800, 'Gyda: Ich habe den Kreis heute elfmal durchgerechnet. Ich brauche etwas, das NICHT logisch ist. Kämpf!', 'Das war leider auch logisch.'], ['Bruder Halvar', 'ys_mann', [['glimmermotte', 56], ['glanzling', 56], ['dochtling', 57]], 2900, 'Halvar: Schwester Liv sagt, Licht lügt nicht. Es zeigt nur, wo man steht. Sieh her, wo ICH stehe!', 'Ich stehe … nicht mehr.']],
  boss: { name: 'Hallenmeisterin Liv', look: 'ys_frau', team: [['auroris', 59], ['sternenfalter', 59], ['laternengeist', 59], ['sonnenwaechter', 60], ['prismar', 60]], reward: 5400, epic: true, pre: 'Liv: Fünf Lichter, und keins davon allein. Du hast verstanden, dass man hier nichts anfasst, ohne die Nachbarn zu bewegen. Das gilt auch für Lieder.', lose: 'Jetzt sehe ich klarer. Danke.' },
  sperre: s => (s.flags.ys_h14 === 'ok' ? null : 'Liv: Ich warte, bis alle fünf leuchten. Jeder Glanzling nimmt seine beiden Nachbarn mit. Die Tafel erklärt es.'),
  reden: s => (s.flags.ys_vetle ? ['Liv: Vetle schläft seit eurem Gespräch besser. Zum ersten Mal seit zwölf Wintern, sagt Bruder Odd.', 'Liv: Eine Lüge ist wie ein Wachfeuer. Man muss ständig nachlegen.'] : ['Liv: Ich war Novizin, als das Tauwetter kam. Ich habe gesehen, wer in jener Nacht im Schreibsaal Licht hatte.', 'Liv: Frag Vetle. Nicht mich.']),
  async nach(G, N) {
    await say(['Liv: Meine Halle hütet die sechste Zeile:', H14.lied, 'Liv: Der Sommer kommt nicht trotz ihres Schlafs. Er kommt DURCH ihn. Die Wächter träumen das Tauwetter – und das Frieren danach. Beides.', 'Liv: Und jetzt die erste Zeile. Unten singt man „wer friert, der hält“. In der Urschrift steht ein anderes Wort. Ich habe es gesehen. Die Tinte darüber ist zwölf Winter alt.', 'Liv: Geh in den Schreibsaal, das große Haus in der Mitte. Frag Abt Vetle. Er wird nicht lügen, wenn man ihn direkt fragt. Das ist sein Unglück.'], N); } };
YS_HALLEN.push(H13, H14);

// ---------------------------------------------------------------- Reusvik: der Weg hinter dem See öffnet sich
{ const T = MAPS.reusvik; for (const y of [0, 1]) set('reusvik', y, 13, '=='); set('reusvik', 2, 13, '==');
  const sg = T.things.find(o => o.t === 'sign' && o.text.startsWith('Hinter dem See')); if (sg) sg.text = 'INS EWIGE EIS\nNur mit dem Reusenorden. Dahinter: kein Dach, kein Ofen, kein Rückweg bei Sturm. Die Bahn über den See liegt genau südlich von hier.';
  T.exits.push({ x: 13, y: 0, w: 2, to: 'ewigeis', tx: 11, ty: 32, gate: s => !!s.flags.orden_12, gateDeny: 'Ein Seil mit roten Wimpeln sperrt den Weg. Auf einem Brett steht: „Ewiges Eis. Nur mit dem Reusenorden.“ Die Reusenhalle steht im Südwesten von Reusvik, das blaue Dach.' }); }

// ---------------------------------------------------------------- Das Ewige Eis: Route mit Eisfeld, Riss und Harschhalle
{ const g = mk(24, 34); border(g, 'P', 'T'); R(g, 11, 26, 2, 8, '='); R(g, 2, 20, 20, 6, 'e'); for (const [x, y] of [[4, 21], [8, 23], [15, 22], [18, 24], [6, 25], [19, 20], [9, 20], [14, 25], [3, 23], [16, 20]]) g[y][x] = 'X';
  R(g, 11, 12, 2, 8, '='); R(g, 6, 16, 6, 2, '='); R(g, 15, 14, 6, 5, ':'); R(g, 3, 27, 6, 4, ':'); R(g, 15, 27, 6, 4, ':');
  R(g, 2, 10, 20, 2, 'X'); R(g, 11, 0, 2, 12, '='); R(g, 3, 4, 6, 4, ':'); R(g, 15, 4, 6, 4, ':'); for (const [x, y] of [[9, 13], [16, 12], [4, 18], [20, 8], [8, 2], [14, 30], [9, 28]]) g[y][x] = 'P';
  MAPS.ewigeis = ys({ name: 'Ewiges Eis', sub: 'Ysmar – wo es nie getaut hat', rows: done(g), seed: 540, music: 'moor', glatt: true, wild: 'ewigeis',
    houses: [{ x: 4, y: 12, w: 5, h: 4, door: 2, roof: '#8ad8e8', wall: '#e4eef4', to: H13.id, tx: 5, ty: 12 }],
    things: [{ t: 'sign', x: 13, y: 31, text: 'DAS EWIGE EIS\nNorden: Harschhalle, dahinter Kloster Hochwacht. Blankes Eis nur mit Schlitten.' }, { t: 'sign', x: 9, y: 15, text: 'HARSCHHALLE\nArena im Ewigen Eis. Wer jede Scholle bricht und trotzdem ankommt, darf um den Orden kämpfen.' },
      { t: 'sign', x: 10, y: 12, text: 'DER RISS\nHier ist das Eis vor zwölf Wintern gebrochen – und in derselben Nacht wieder zugefroren. Die Brücke hält. Meistens.' }, { t: 'lamp', x: 13, y: 26 }, { t: 'lamp', x: 10, y: 19 }, { t: 'lamp', x: 13, y: 9 }, { t: 'lamp', x: 10, y: 2 }, { t: 'crate', x: 14, y: 16 }],
    npcs: [
      { id: 'ee_t1', look: 'ys_mann', x: 8, y: 28, dir: 'right', name: 'Eiswanderer Runolf', sight: 4, trainer: { team: [['reifkaefer', 52], ['schneehupf', 52], ['boeenkitz', 53]], reward: 2500, pre: 'Runolf: Halt! Hinter mir kommt drei Tage lang nichts. Wenn du hier schon verlierst, dreh lieber um!', lose: 'Na gut. Du kommst durch.', after: 'Runolf: Die Halle steht links vom Weg, hinter dem Eisfeld. Torvald baut sie jedes Jahr neu, weil der Wind sie jedes Jahr mitnimmt.' } },
      { id: 'ee_t2', look: 'ys_frau', x: 15, y: 17, dir: 'left', name: 'Fährtenleserin Asa', sight: 3, trainer: { team: [['eisdrachling', 53], ['firnwicht', 53], ['firnlaeufer', 54]], reward: 2600, pre: 'Asa: Pst! Da drüben im Schnee war eben ein Drachling. Jetzt ist er weg. DEINETWEGEN. Dafür kämpfst du!', lose: 'Jetzt ist er erst recht weg.', after: 'Asa: Eisdrachlinge schlüpfen nur hier. In Eis, das nie getaut hat. Wenn es je taut, schlüpft keiner mehr. Sagt man.' } },
      { id: 'ee_t3', look: 'ys_seemann', x: 8, y: 6, dir: 'right', name: 'Wachender Ulf', sight: 4, trainer: { team: [['frostbrummer', 55], ['laternengeist', 55], ['sturmren', 55]], reward: 2800, pre: 'Ulf: Zum Kloster? Die Mönche haben uns das Lied gegeben. Wer es ihnen wegnehmen will, muss an mir vorbei!', lose: 'Ich nehme es dir nicht übel. Ich bin nur müde.', after: 'Ulf: Abt Vetle hat uns damals die erste Zeile vorgesungen. Am Morgen nach dem Tauwetter. Ich weiß noch, wie seine Hände gezittert haben.' } },
      { id: 'ee_aske', look: 'ys_mann', x: 13, y: 12, dir: 'left', name: 'Bruder Aske' },
    ],
    exits: [{ x: 11, y: 33, w: 2, to: 'reusvik', tx: 13, ty: 1 }, { x: 11, y: 0, w: 2, to: 'hochwacht', tx: 12, ty: 24, gate: s => !!s.flags.orden_13, gateDeny: 'Der Nordwind wirft dich zwei Schritte zurück. Ein Mönch ruft herüber: „Ohne Torvalds Orden lassen wir niemanden auf den Grat! Die Harschhalle steht südlich vom Riss, links vom Weg.“' }] });
  MAPS[H13.id] = { name: H13.name, indoor: true, welt: 2, raetsel: true, tint: [206, 232, 244], music: 'arena', seed: 541, back: { to: 'ewigeis', x: H13.back[0], y: H13.back[1] },
    duenn: { start: [5, 12], fest: s => s.flags.ys_h13 === 'ok', async voll(G) { G.state.flags.ys_h13 = 'ok'; sfx.get(); E.shake = 0.4; await fadeTo(0.5, 0.2, H13.col); await fadeTo(0, 0.6, H13.col); await say(['Die letzte Scholle bricht. Einen Atemzug lang ist da nur schwarzes Wasser.', 'Dann fährt der Wind durch die Halle – und das Wasser friert von den Rändern her zu. Dick, weiß, fest. Dieses Eis trägt.']); G.autosave?.(); } },
    rows: ['WWWWWWWWWWW', 'xxxxxxxxxxx', 'XXXXXxXXXXX', 'XXddddddddX', 'XddXdddXXdX', 'XdXXXXddddX', 'XddXXXdddXX', 'XXdXXddddXX', 'XXdXXdddXXX', 'XXdXXddXXXX', 'xxxxxxxxxxx', 'xxxxxxxxxxx', 'xxxxxxxxxxx', 'xxxxxmxxxxx'],
    things: [{ t: 'sign', x: 7, y: 12, text: H13.riddle }, { t: 'lamp', x: 0, y: 1 }, { t: 'lamp', x: 10, y: 1 }, { t: 'lamp', x: 0, y: 12 }, { t: 'lamp', x: 10, y: 12 }],
    npcs: [{ id: H13.id + '_boss', look: H13.boss.look, x: 5, y: 1, dir: 'down', name: H13.boss.name }, pupil(H13, 0, 9, 11, 'left'), pupil(H13, 1, 0, 10, 'right')] };
}
// ---------------------------------------------------------------- Kloster Hochwacht: Urschrift des Lieds, Prismenhalle
{ const g = mk(26, 26); border(g, 'P', 'T'); R(g, 12, 14, 2, 12, '='); R(g, 4, 12, 18, 2, '='); R(g, 12, 9, 2, 3, '='); g[11][6] = '='; g[11][19] = '='; R(g, 3, 17, 7, 5, ':'); R(g, 16, 17, 7, 5, ':');
  for (const [x, y] of [[3, 3], [22, 3], [9, 10], [16, 10], [10, 23], [15, 22], [3, 15], [22, 15]]) g[y][x] = 'P';
  MAPS.hochwacht = ys({ name: 'Kloster Hochwacht', sub: 'Ysmar – über dem Ewigen Eis', rows: done(g), seed: 542, music: 'town', wild: 'hochwacht',
    houses: [{ x: 10, y: 4, w: 6, h: 5, door: 3, roof: '#c8b060', wall: '#e8e0d0', to: 'hw_saal', tx: 5, ty: 8 }, { x: 4, y: 7, w: 5, h: 4, door: 2, roof: '#f8ecb0', wall: '#f0ece0', to: H14.id, tx: 5, ty: 9 }, { x: 17, y: 7, w: 5, h: 4, door: 2, roof: '#8a4a3a', wall: '#d8c8b0', to: 'hw_gast', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 14, y: 20, text: 'KLOSTER HOCHWACHT\n„Wir schreiben auf, was gesungen wird. Wir singen nicht.“' }, { t: 'sign', x: 9, y: 11, text: 'PRISMENHALLE\nArena von Hochwacht. Wer alle fünf Lichter zugleich weckt, darf um den Orden kämpfen.' },
      { t: 'sign', x: 16, y: 9, text: 'SCHREIBSAAL\nHier liegt die Urschrift des Lieds unter dem Eis. Einsicht nur mit dem Prismenorden.' }, { t: 'sign', x: 12, y: 2, text: 'ZUM GIPFEL\nDort schlafen die Eiswächter. Oder sollten es. Der Steig ist verschüttet. (Die Geschichte von Ysmar geht hier bald weiter.)' },
      { t: 'lamp', x: 11, y: 12 }, { t: 'lamp', x: 14, y: 12 }, { t: 'lamp', x: 11, y: 18 }, { t: 'lamp', x: 14, y: 23 }, { t: 'crate', x: 22, y: 11 }],
    npcs: [
      { id: 'hw_odd', look: 'ys_mann', x: 15, y: 15, dir: 'down', name: 'Bruder Odd', wander: 2 },
      { id: 'hw_novize', look: 'ys_kind', x: 8, y: 14, dir: 'right', name: 'Novize Eskil', wander: 2 },
      { id: 'hw_alt', look: 'ys_frau', x: 20, y: 13, dir: 'down', name: 'Schwester Thora' },
    ],
    exits: [{ x: 12, y: 25, w: 2, to: 'ewigeis', tx: 11, ty: 1 }] });
  const KREIS = [[5, 3], [8, 5], [7, 8], [3, 8], [2, 5]];
  MAPS[H14.id] = { name: H14.name, indoor: true, welt: 2, raetsel: true, tint: [250, 240, 206], dunkel: s => s.flags.ys_h14 === 'ok', music: 'arena', seed: 543, rows: room(11, 11, 'x'), back: { to: 'hochwacht', x: H14.back[0], y: H14.back[1] },
    things: [{ t: 'sign', x: 6, y: 9, text: H14.riddle }],
    npcs: [{ id: H14.id + '_boss', look: H14.boss.look, x: 5, y: 1, dir: 'down', name: H14.boss.name, glow: () => true }, pupil(H14, 0, 10, 6, 'left'), pupil(H14, 1, 0, 7, 'right'),
      ...KREIS.map(([x, y], i) => ({ id: H14.id + '_l' + i, beast: 'glanzling', x, y, name: 'Glanzling', glow: s => licht(s) >> i & 1 }))] };
  MAPS.hw_saal = { name: 'Schreibsaal von Hochwacht', indoor: true, welt: 2, seed: 544, tint: [240, 228, 204], rows: room(11, 10), back: { to: 'hochwacht', x: 13, y: 9 },
    things: [{ t: 'shelf', x: 1, y: 0, text: 'Liederrollen aus vier Jahrhunderten. Jede ist zweimal abgeschrieben, falls eine verbrennt.' }, { t: 'shelf', x: 2, y: 0, text: 'Wetterbücher. Zwölf Winter lang steht in jeder Zeile dasselbe: „Nordwind. Frost. Keine Änderung.“' }, { t: 'shelf', x: 8, y: 0, text: 'Ein leeres Fach. Auf dem Schild: „Urschrift – beim Abt.“' }, { t: 'shelf', x: 9, y: 0, text: 'Namenslisten der Wachenden. Hunderte. Hinter vielen steht ein Dorf, das es nicht mehr gibt.' },
      { t: 'table', x: 4, y: 3, text: 'Die Urschrift des Lieds unter dem Eis. Acht Zeilen, die Tinte braun vor Alter. In der ersten Zeile ist ein Wort ausgekratzt und schwarz überschrieben.' }, { t: 'lamp', x: 0, y: 1 }, { t: 'lamp', x: 10, y: 1 }, { t: 'table', x: 1, y: 6 }, { t: 'table', x: 8, y: 6 }],
    npcs: [{ id: 'hw_vetle', look: 'ys_abt', x: 5, y: 2, dir: 'down', name: 'Abt Vetle' }, { id: 'hw_schreiber', look: 'ys_mann', x: 2, y: 7, dir: 'up', name: 'Schreiber Finn' }] };
  MAPS.hw_gast = { name: 'Gästezelle von Hochwacht', indoor: true, welt: 2, seed: 545, rows: room(9, 8), back: { to: 'hochwacht', x: 19, y: 11 }, things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'bed', x: 8, y: 1 }, { t: 'bed', x: 6, y: 1 }, { t: 'table', x: 5, y: 4 }, { t: 'stove', x: 4, y: 0 }], npcs: [{ id: 'hw_wirt', look: 'ys_frau', x: 1, y: 1, dir: 'down', name: 'Schwester Inga' }] };
  TRAVEL.push(['hochwacht', 13, 15, 'Hochwacht (Ysmar)']);
}
export function onMap(G, id) { const f = G.state.flags; if (id === 'ewigeis') f.ys_ewigeis = true; if (id === 'hochwacht') { f.ys_hochwacht = true; (G.state.visited ||= {}).hochwacht = 1; } }
export function goal(s) {
  const f = s.flags; if (f.welt !== 2 || !f.orden_12) return null;
  if (!f.ys_ewigeis) return { t: 'Ins Ewige Eis', d: 'Hinter dem Spiegelsee von Reusvik ist der Weg nach Norden frei. Rutsch mit dem Schlitten in der Mitte über den See und geh am Nordufer weiter.' };
  if (!f.orden_13) return { t: 'Die Harschhalle', d: 'Hallenmeister Torvald in der Harschhalle (Ewiges Eis, links vom Weg hinter dem Eisfeld) hütet die fünfte Zeile. Ohne seinen Orden lässt dich der Wind nicht auf den Grat.' };
  if (!f.ys_hochwacht) return { t: 'Nach Hochwacht', d: 'Nördlich vom Riss führt der Weg zum Kloster Hochwacht. Dort liegt die Urschrift des Lieds. Unterwegs hilft das Lagerfeuer (SELECT → Lagerfeuer).' };
  if (!f.orden_14) return { t: 'Die Prismenhalle', d: 'Hallenmeisterin Liv in der Prismenhalle von Hochwacht (helles Dach im Westen) hütet die sechste Zeile.' };
  if (!f.ys_vetle) return { t: 'Die Urschrift', d: 'Im Schreibsaal von Hochwacht (großes Haus in der Mitte) liegt die Urschrift des Lieds. Frag Abt Vetle nach der ersten Zeile.' };
  return { t: 'Das Lied unter dem Eis (6/8)', d: 'Sechs Zeilen kennst du, und du weißt, wer das Wort getauscht hat. Die letzten beiden Zeilen liegen am Gipfel über Hochwacht – der Steig wird freigeräumt; die Geschichte von Ysmar geht bald weiter.' };
}
// Neue Funktion ab dem Harschorden: Lagerfeuer-Rast im Freien von Ysmar (Hüterkompass). Heilt das Team, lässt auf Wunsch Zeit vergehen.
export async function rast(G) {
  const s = G.state, W = G.world, bis = s.rastAb || 0, st = s.steps || 0;
  if (W.M.indoor || W.M.welt !== 2 || W.p.swim) return say('Ein Lagerfeuer brennt nur draußen im Schnee von Ysmar.');
  if (W.ch(W.p.x, W.p.y) === 'e') return say('Auf blankem Eis schmilzt du dir nur ein Loch unter die Füße. Such dir Schnee oder festen Boden.');
  if (st < bis) return say(`Das Holz ist verbraucht. Sammle unterwegs neues – noch etwa ${bis - st} Schritte.`);
  const c = await choose([{ label: 'Kurz rasten', desc: 'Dein Team erholt sich vollständig.' }, { label: 'Bis zur Nacht bleiben', desc: 'Team erholt sich. Danach ist es dunkel – manche Mythen zeigen sich nur nachts.' }, { label: 'Bis zum Morgen bleiben', desc: 'Team erholt sich. Danach ist es hell.' }, { label: 'Doch nicht' }], { title: 'Lagerfeuer', cancel: true, w: 180 }); if (c === null || c === 3) return;
  sfx.get(); await fadeTo(0.55, 0.4, '#ff9838'); await say(['Du schichtest Kienspan auf, schlägst Funken. Das Feuer fängt.', 'Deine Mythen rücken zusammen. Eine Weile sagt niemand etwas.']); await fadeTo(1, 0.4); s.team.forEach(restore); if (c === 1) s.time = 20.5; if (c === 2) s.time = 7; s.rastAb = st + RAST_SCHRITTE; sfx.heal(); await wait(0.6); await fadeTo(0, 0.5);
  toast(c === 1 ? 'Ausgeruht. Es ist Nacht.' : c === 2 ? 'Ausgeruht. Es ist Morgen.' : 'Dein Team ist ausgeruht.'); G.autosave?.();
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  if (n.id?.startsWith(H14.id + '_l')) { const i = +n.id.slice(-1);
    if (f.ys_h14 === 'ok') { await say('Der Glanzling leuchtet ruhig. Er sieht zufrieden aus.'); return true; }
    let m = licht(s); for (const k of [i, (i + 1) % 5, (i + 4) % 5]) m ^= 1 << k; sfx.get(); E.shake = 0.12;
    if (m === 31) { f.ys_h14 = 'ok'; await fadeTo(0.6, 0.2, H14.col); await fadeTo(0, 0.7, H14.col); await say(['Alle fünf leuchten. Das Licht fällt durch die Eisfenster und zerspringt in Farben.', 'Die ganze Halle ist hell. Oben nickt Liv dir zu.']); G.autosave?.(); }
    else { f.ys_h14 = m; toast(`${[0, 1, 2, 3, 4].filter(b => m >> b & 1).length} von 5 leuchten`); }
    return true; }
  if (n.id === 'hw_vetle') {
    if (!f.orden_14) { await say(['Vetle: Die Urschrift? Sie ist alt und empfindlich. Einsicht bekommt, wer Schwester Livs Orden trägt. So ist die Regel.', 'Vetle: Ich habe die Regel selbst geschrieben. Vor zwölf Wintern.'], N); return true; }
    if (!f.ys_vetle) {
      await say(['Vetle: Du trägst Livs Orden. Dann hat sie es dir gesagt. Sie weiß es seit jener Nacht.', 'Vetle legt die Rolle auf den Tisch. Erste Zeile. Unter der schwarzen Tinte, schräg gegen das Licht, steht das alte Wort: SCHLÄFT.', '„Wer wacht, der friert. Wer schläft, der hält.“', 'Vetle: In der Nacht des Tauwetters kamen sie zu mir herauf. Nass, halb erfroren, ohne Häuser. Sie haben gefragt: Was sagt das Lied? Was sollen wir tun?', 'Vetle: Und im Lied stand: Lasst sie schlafen. Tut nichts. Das Wasser kommt und geht. Das konnte ich ihnen nicht sagen. Nicht in dieser Nacht.', 'Vetle: Also habe ich ein Wort ausgekratzt. Ein einziges. Und ihnen vorgesungen, was sie brauchten: Jemand muss wachen. Ihr könnt etwas tun.'], N);
      await say(f.ys_horn === 'still' ? ['Vetle: Du hast das Horn im Stollen angehalten. Ich habe davon gehört. Ich habe zwölf Winter lang nicht den Mut gehabt, den du an einem Nachmittag hattest.', 'Vetle: Hakon hat es gebaut, weil ich ihm gesagt habe, dass es richtig ist. Wenn du ihn wiedersiehst – es war nicht seine Schuld.'] : ['Vetle: Du hast das Horn im Stollen klingen lassen. Ich verstehe das. Ich habe zwölf Winter lang dasselbe getan: es klingen lassen.', 'Vetle: Hakon hat es gebaut, weil ich ihm gesagt habe, dass es richtig ist. Was daraus geworden ist, ist meine Schuld, nicht seine.'], N);
      await say(['Vetle: Die letzten beiden Zeilen stehen nicht einmal in der Urschrift. Die Stelle ist leer gelassen – mit einem Vermerk: „Wird oben gesungen.“', 'Vetle: Oben. Am Gipfel, wo die Eiswächter liegen. Der Steig ist seit dem Herbst verschüttet. Ich lasse ihn freiräumen. Das ist das Mindeste.', 'Vetle: Und sag Ragna, was hier steht. Sag es allen. Ich hätte es selbst tun müssen.'], N);
      f.ys_vetle = true; sfx.get(); toast(`Zeilen des Lieds unter dem Eis: ${ysOrden(s)}/8`); G.autosave(); return true; }
    await say(['Vetle: Der Steig zum Gipfel wird freigeräumt. Es dauert. Zwölf Winter Schnee liegen darauf.', 'Vetle: Ich schreibe inzwischen das Wort zurück. Mit brauner Tinte. Es soll aussehen, als wäre es nie weg gewesen. Und daneben schreibe ich, dass es weg war.'], N); return true; }
  if (n.id === 'hw_schreiber') { await say(f.ys_vetle ? ['Finn: Der Abt hat uns heute Morgen alle zusammengerufen und es gesagt. Einfach so.', 'Finn: Die Hälfte von uns hat es gewusst. Die andere Hälfte hat es geahnt. Keiner hat je gefragt.'] : ['Finn: Ich schreibe Wetterbücher ab. Zwölf Winter, jede Zeile gleich. Mein Handgelenk kennt den Satz auswendig.', 'Finn: Der Abt schläft schlecht. Er sagt, das sei das Alter. Er war aber schon vor zwölf Wintern alt.'], N); return true; }
  if (n.id === 'hw_wirt') { await say('Inga: Eine Zelle, eine Decke, Gerstenbrei. Mehr haben wir nicht. Weniger braucht man nicht.', N); await fadeTo(1, 0.3); s.team.forEach(restore); s.respawn = { map: 'hw_gast', x: 4, y: 5 }; sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'hw_odd') { await say(['Odd: Wir singen hier nicht. Wir schreiben auf, was andere singen. So bleibt es, wie es ist.', f.ys_vetle ? 'Odd: … Dachten wir.' : 'Odd: Das ist der ganze Sinn eines Klosters: dass sich nichts ändert, was einmal aufgeschrieben wurde.'], N); return true; }
  if (n.id === 'hw_novize') { await say(['Eskil: Ich darf die Glanzlinge füttern! Sie fressen Sonnenlicht. Im Winter stell ich sie ans Fenster.', 'Eskil: Schwester Liv sagt, früher gab es hier Sommer. Mit Gras. Ich hab noch nie Gras gesehen. Ist das weich?'], N); return true; }
  if (n.id === 'hw_alt') { await say(f.ys_horn === 'still' ? ['Thora: Heute Nacht hat der Wind gedreht. Zum ersten Mal, seit ich die Wetterfahne öle.', 'Thora: Ich habe sie vor Schreck fast fallen lassen.'] : ['Thora: Ich öle jeden Morgen die Wetterfahne. Sie zeigt seit zwölf Wintern nach Süden. Der Wind kommt von Norden. Immer.', 'Thora: Ich öle sie trotzdem. Man weiß ja nie.'], N); return true; }
  if (n.id === 'ee_aske') { await say(f.ys_horn === 'still' ? ['Aske: Hörst du das? Der Riss arbeitet. Seit das Horn im Stollen schweigt, knackt er jede Nacht ein Stück weiter auf.', 'Aske: Der Abt hat mich hergeschickt, um es aufzuschreiben. Ich schreibe: „Das Eis bewegt sich.“ Zum ersten Mal seit zwölf Wintern steht etwas Neues im Buch.', f.lagerfeuer ? 'Aske: Wenn du rastest, dann nicht hier. Geh ein Stück vom Riss weg.' : 'Aske: Torvald in der Harschhalle gibt Wanderern eine Zunderbüchse mit. Ohne Feuer kommst du nicht bis Hochwacht.'] : ['Aske: Der Riss ist zu. Fest wie Stein. Das Horn im Stollen hält ihn, sagt man.', 'Aske: Ich messe ihn jeden Tag. Zwölf Winter, dieselbe Zahl. Der Abt will es so genau wissen. Ich glaube, er hofft auf eine andere Zahl.', f.lagerfeuer ? 'Aske: Gute Reise nach Hochwacht. Mach unterwegs Feuer.' : 'Aske: Torvald in der Harschhalle gibt Wanderern eine Zunderbüchse mit. Ohne Feuer kommst du nicht bis Hochwacht.'], N); return true; }
  if (n.id === 'ragna' && f.orden_12) {
    if (!f.orden_13) await say(['Ragna: Der Weg hinter dem Spiegelsee ist erkundet. Dahinter liegt das Ewige Eis – und mittendrin eine Halle, die der Wind jedes Jahr umwirft.', 'Ragna: Torvald hütet die fünfte Zeile. Zieh dich warm an.'], N);
    else if (!f.orden_14) await say(['Ragna: „Der Wind trägt fort, was keiner hält.“ Fünf Zeilen. Und jede sagt dasselbe: Loslassen.', 'Ragna: Im Kloster Hochwacht liegt die Urschrift. Wenn jemand weiß, wer das Wort getauscht hat, dann die Mönche.'], N);
    else if (!f.ys_vetle) await say('Ragna: Sechs Zeilen. Geh in den Schreibsaal von Hochwacht und sieh dir die Urschrift an. Ich will wissen, was in der ersten Zeile wirklich steht.', N);
    else await say(['Ragna: Vetle. Der Abt selbst. … Ich kenne ihn, seit ich ein Kind war. Er hat mir das Lesen beigebracht.', 'Ragna: Ich bin nicht einmal wütend. Ich war in jener Nacht auch da. Wenn er uns die Wahrheit gesungen hätte – ich weiß nicht, ob wir sie ertragen hätten.', 'Ragna: Zwei Zeilen fehlen. Sie werden „oben gesungen“. Dann gehen wir nach oben, sobald der Steig frei ist.', `Zeilen des Lieds unter dem Eis: ${ysOrden(s)}/8`], N);
    return true; }
  return false;
}
