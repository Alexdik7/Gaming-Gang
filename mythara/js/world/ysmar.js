// Welt 2 – Ysmar: Das Lied unter dem Eis (Fahrplan docs/WELTEN.md, Etappe W2.1).
// Fähre ab Salzwacht (alle acht Orden von Vaelis), Hafenstadt Fjordholm, Firnweg mit den ersten Ysmar-Mythen.
// Schnee-Aussehen: MAPS[id].snow + MAPS[id].terr (Gelände-Übersteuerung) – siehe art/tiles.js (snowy, PAL.snow/ice/plank).
import { say, ask, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait } from '../engine.js';
import { MAPS } from './maps.js';
import '../data/ysmar_data.js';
import { restore } from '../data/mon.js';
import { TRAVEL } from '../story/kap3.js';

const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const border = (g, c, alt) => { const h = g.length, w = g[0].length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) g[y][x] = alt && (x * 7 + y * 13) % 5 === 0 ? alt : c; };
const done = g => g.map(r => r.join(''));
const room = (w, h) => { const r = mk(w, h, 'o'); r[0].fill('W'); r[h - 1][w >> 1] = 'm'; return done(r); };
export const SCHNEE = { '.': 'snow', ',': 'snow', ':': 'snow', T: 'snow', P: 'snow', b: 'snow', r: 'snow', f: 'snow', '=': 'plank' };
const ys = o => ({ snow: true, terr: SCHNEE, welt: 2, ...o });
export const ORDEN8 = [1, 2, 3, 4, 5, 6, 7, 8];
const orden = s => ORDEN8.filter(i => s.flags['orden_' + i]).length;

// ---------------------------------------------------------------- Fjordholm: Hafenstadt auf Bohlen
{ const g = mk(28, 26); border(g, 'P', 'T'); R(g, 0, 20, 28, 6, '~'); R(g, 2, 12, 24, 2, '='); R(g, 13, 0, 2, 24, '='); R(g, 7, 10, 1, 2, '='); R(g, 19, 10, 1, 2, '='); R(g, 6, 14, 1, 6, '='); R(g, 6, 19, 8, 1, '='); R(g, 13, 20, 2, 4, 'B');
  R(g, 17, 18, 8, 2, 'e'); R(g, 20, 15, 4, 3, 'e'); for (const [x, y] of [[3, 4], [11, 5], [24, 5], [23, 10], [10, 16], [3, 17]]) g[y][x] = 'P'; for (const [x, y] of [[16, 15], [25, 14]]) g[y][x] = 'r';
  MAPS.fjordholm = ys({ name: 'Fjordholm', sub: 'Ysmar – Tor zum Norden', rows: done(g), seed: 501, music: 'town',
    houses: [{ x: 4, y: 6, w: 6, h: 4, door: 3, roof: '#3a6a9a', wall: '#d8c8b0', to: 'ys_langhaus', tx: 5, ty: 7 }, { x: 17, y: 6, w: 5, h: 4, door: 2, roof: '#8a4a3a', wall: '#d8c8b0', to: 'ys_laden', tx: 4, ty: 6 }, { x: 4, y: 15, w: 5, h: 4, door: 2, roof: '#6a5a4a', wall: '#d8c8b0', to: 'ys_gasthof', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 12, y: 18, text: 'FJORDHOLM\n„Das Eis trägt, wen es kennt.“' }, { t: 'sign', x: 15, y: 3, text: 'Norden: FIRNWEG\nDer Firnpass dahinter ist verschüttet. Räumtrupp unterwegs.' }, { t: 'lamp', x: 12, y: 11 }, { t: 'lamp', x: 15, y: 14 }, { t: 'lamp', x: 5, y: 11 }, { t: 'lamp', x: 21, y: 11 }, { t: 'lamp', x: 12, y: 21 }, { t: 'crate', x: 15, y: 19 }, { t: 'crate', x: 16, y: 19 }, { t: 'stump', x: 24, y: 12 }],
    npcs: [
      { id: 'ys_faehre2', look: 'ys_seemann', x: 14, y: 22, dir: 'up', name: 'Fährmann Leif' },
      { id: 'ys_kind', look: 'ys_kind', x: 10, y: 13, dir: 'down', name: 'Runa', wander: 2 },
      { id: 'ys_fischer', look: 'ys_mann', x: 19, y: 17, dir: 'down', name: 'Eisfischer Olvar' },
      { id: 'ys_alte', look: 'ys_frau', x: 22, y: 13, dir: 'left', name: 'Netzflickerin Sigrun' },
    ],
    exits: [{ x: 13, y: 0, w: 2, to: 'firnweg', tx: 12, ty: 31 }] });
  MAPS.ys_langhaus = { name: 'Langhaus von Fjordholm', indoor: true, welt: 2, seed: 502, rows: room(11, 9), back: { to: 'fjordholm', x: 7, y: 10 }, things: [{ t: 'stove', x: 5, y: 0 }, { t: 'table', x: 2, y: 4 }, { t: 'table', x: 7, y: 4 }, { t: 'shelf', x: 1, y: 0, text: 'Geschnitzte Stäbe, einer für jeden Winter. Die letzten zwölf sind doppelt so lang wie die davor.' }, { t: 'shelf', x: 9, y: 0, text: 'Eine Karte von Ysmar. Acht Zeichen sind eingeritzt – Hallen, wie in Vaelis. Über allen liegt eine dünne Linie: die Eisgrenze. Sie ist dreimal nachgezogen, jedes Mal weiter südlich.' }, { t: 'plant', x: 0, y: 7 }], npcs: [{ id: 'ragna', look: 'ys_ragna', x: 5, y: 2, dir: 'down', name: 'Sprecherin Ragna' }] };
  MAPS.ys_laden = { name: 'Kontor am Fjord', indoor: true, welt: 2, seed: 503, rows: room(9, 8), back: { to: 'fjordholm', x: 19, y: 10 }, things: [{ t: 'counter', x: 3, y: 2 }, { t: 'counter', x: 4, y: 2 }, { t: 'counter', x: 5, y: 2 }, { t: 'shelf', x: 1, y: 0, text: 'Pelzhandschuhe, Tranlampen, Siegel in Robbenleder. Alles riecht nach Rauch.' }, { t: 'crate', x: 8, y: 6 }], npcs: [{ id: 'ys_laden', look: 'ys_mann', x: 4, y: 1, dir: 'down', name: 'Händlerin Ylfa' }] };
  MAPS.ys_gasthof = { name: 'Gasthof Zur Warmen Scholle', indoor: true, welt: 2, seed: 504, rows: room(9, 8), back: { to: 'fjordholm', x: 6, y: 19 }, things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'bed', x: 8, y: 1 }, { t: 'table', x: 5, y: 4 }, { t: 'stove', x: 4, y: 0 }], npcs: [{ id: 'ys_wirt', look: 'ys_frau', x: 1, y: 1, dir: 'down', name: 'Wirtin Bryndis' }] };
}
// ---------------------------------------------------------------- Firnweg: erste Wildnis von Ysmar
{ const g = mk(26, 34); border(g, 'X'); R(g, 12, 2, 2, 32, '='); R(g, 3, 5, 7, 6, ':'); R(g, 16, 7, 7, 6, ':'); R(g, 4, 22, 6, 6, ':'); R(g, 16, 24, 7, 5, ':'); R(g, 15, 15, 8, 6, 'e'); R(g, 17, 16, 4, 4, '~'); R(g, 3, 14, 7, 5, 'e'); R(g, 10, 12, 2, 1, 'X'); R(g, 14, 22, 2, 1, 'X'); R(g, 12, 2, 2, 2, 'X');
  for (const [x, y] of [[4, 3], [22, 4], [10, 20], [23, 22], [3, 30], [21, 30], [9, 9], [15, 5]]) g[y][x] = 'P'; for (const [x, y] of [[11, 16], [14, 28], [6, 12]]) g[y][x] = 'r';
  MAPS.firnweg = ys({ name: 'Firnweg', sub: 'Ysmar – unter dem Polarlicht', rows: done(g), seed: 505, music: 'route', wild: 'firnweg', wildWater: 'firnweg_wasser',
    things: [{ t: 'sign', x: 14, y: 30, text: 'FIRNWEG\nIm hohen Reif leben Mythen, die es nur in Ysmar gibt. Nachts kommt das Polarlicht herunter.' }, { t: 'sign', x: 11, y: 4, text: 'FIRNPASS – GESPERRT\nLawine. Der Räumtrupp aus Fjordholm arbeitet daran. (Die Geschichte von Ysmar geht hier bald weiter.)' }, { t: 'lamp', x: 11, y: 10 }, { t: 'lamp', x: 14, y: 20 }, { t: 'shrine', x: 5, y: 20, text: 'Ein Schrein aus blauem Eis. Darin eingefroren: ein Kristall, der langsam pulsiert – wie etwas, das im Schlaf atmet. Oder eben nicht schläft.' }],
    npcs: [
      { id: 'firn_t1', look: 'ys_mann', x: 11, y: 24, dir: 'right', name: 'Schlittenführer Halvar', sight: 3, trainer: { team: [['zottel', 35], ['flockel', 35], ['reifwelpe', 36]], reward: 1400, pre: 'Halvar: Aus Vaelis? Dann hast du noch nie auf Eis gekämpft. Stell dich breit hin!', lose: 'Fester Stand. Für jemanden aus dem Süden.', after: 'Halvar: Früher war der Fjord im Sommer offen. Jetzt fahre ich das ganze Jahr Schlitten. Gut fürs Geschäft. Schlecht für alles andere.' } },
      { id: 'firn_t2', look: 'ys_frau', x: 15, y: 12, dir: 'left', name: 'Jägerin Thora', sight: 3, trainer: { team: [['flockenfink', 36], ['frostflosse', 36], ['firnwicht', 37], ['firneule', 38]], reward: 1600, pre: 'Thora: Still! … Zu spät. Jetzt ist die Eule weg. Dann eben du.', lose: 'Du bewegst dich leiser, als du redest.', after: 'Thora: Nachts höre ich es unter dem Eis. Ein Ton, immer derselbe. Die Alten sagen, das war früher ein Lied – mit Pausen.' } },
    ],
    exits: [{ x: 12, y: 33, w: 2, to: 'fjordholm', tx: 13, ty: 1 }] }); }
// Fähre in Salzwacht (Ostpier)
(MAPS.salzwacht.npcs ||= []).push({ id: 'ys_faehre', look: 'ys_seemann', x: 28, y: 27, dir: 'up', name: 'Fährmann Leif' });
TRAVEL.push(['fjordholm', 13, 15, 'Fjordholm (Ysmar)']);

const LADEN = [['siegelstein', 60], ['glanzsiegel', 160], ['schlummersiegel', 200], ['heiltrank', 40], ['kraeutertee', 110], ['heilkraut', 35], ['aethertrank', 90], ['froststein', 900]];
async function laden(G, N) {
  const s = G.state; await say('Ylfa: Aus dem Süden? Dann brauchst du alles. Fang mit etwas Warmem an.', N);
  for (;;) { const c = await choose([...LADEN.map(([k, p]) => ({ label: G.item(k).n, right: p + ' Kr', desc: G.item(k).d + `  (Du hast ${s.bag[k] || 0}.)` })), { label: 'Nichts, danke' }], { title: `Kronen: ${s.money}`, cancel: true, w: 190 }); if (c === null || c === LADEN.length) return; const [k, p] = LADEN[c]; if (s.money < p) { await say('Ylfa: Dafür reicht es nicht.', N); continue; } s.money -= p; s.bag[k] = (s.bag[k] || 0) + 1; sfx.get(); toast(`${G.item(k).n} gekauft`); }
}
export function onMap(G, id) { const s = G.state; if (MAPS[id]?.welt === 2) { s.flags.welt = 2; if (id === 'fjordholm') (s.visited ||= {}).fjordholm = 1; } else if (MAPS[id] && !MAPS[id].indoor) delete s.flags.welt; }
// Ziele: in Ysmar die Geschichte von Welt 2, in Vaelis der Hinweis auf die Fähre (sobald Vaelis abgeschlossen ist)
export function goal(s) {
  const f = s.flags;
  if (f.welt === 2) return !f.ys_ragna ? { t: 'Ankunft in Ysmar', d: 'Sprecherin Ragna erwartet dich im Langhaus von Fjordholm (blaues Dach, nordwestlich vom Steg).' } : { t: 'Der Firnweg', d: 'Erkunde den Firnweg nördlich von Fjordholm – dort leben Mythen, die es nur in Ysmar gibt. Der Firnpass dahinter ist noch verschüttet; die Geschichte von Ysmar geht bald weiter.' };
  if (f.kap3 && f.erz && orden(s) === 8 && !f.ysmar) return { t: 'Die Fähre nach Ysmar', d: 'Vaelis ist zur Ruhe gekommen. Am Ostpier von Salzwacht wartet Fährmann Leif – er bringt Hüter mit allen acht Orden nach Norden.' };
  return null;
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  if (n.id === 'ys_faehre') {
    if (!f.kap3) { await say('Leif: Die „Eisschwalbe“ fährt nach Ysmar, hoch im Norden. Aber nicht, solange es unter eurem Berg rumort. Bring das erst in Ordnung.', N); return true; }
    if (orden(s) < 8) { await say([`Leif: Nach Ysmar nehme ich nur Hüter mit allen acht Orden von Vaelis mit. Du trägst ${orden(s) || 'keinen'}.`, 'Leif: Das ist keine Schikane. Da oben hilft dir keiner, wenn du nicht weißt, was du tust.'], N); return true; }
    if (!await ask(f.ysmar ? 'Leif: Wieder nach Fjordholm? (Überfahrt nach Ysmar?)' : 'Leif: Acht Orden. Dann bist du die Person, von der Ragna geschrieben hat. Bereit für den Norden? (Überfahrt nach Ysmar?)', N)) return true;
    await fadeTo(1, 0.5);
    if (!f.ysmar) { f.ysmar = true; await say(['Die „Eisschwalbe“ legt ab. Hinter dir wird Salzwacht klein, dann der Leuchtturm, dann ganz Vaelis.', 'Drei Tage nach Norden. Das Wasser wird dunkler, die Luft schärfer. In der zweiten Nacht hängt grünes Licht am Himmel.', 'Leif: Hörst du das? Unter dem Kiel. Das ist kein Wal. Das ist das Eis. Es singt – seit zwölf Wintern ohne Pause.', 'Am Morgen des vierten Tages: Holzhäuser auf Pfählen, Rauch, Schnee bis ans Wasser. YSMAR.']); }
    s.team.forEach(restore); W.warp('fjordholm', 13, 20, 'up'); await fadeTo(0, 0.5); G.autosave(); return true; }
  if (n.id === 'ys_faehre2') { if (await ask('Leif: Zurück in den Süden? (Überfahrt nach Salzwacht?)', N)) { await fadeTo(1, 0.5); W.warp('salzwacht', 28, 26, 'up'); await fadeTo(0, 0.5); G.autosave(); } return true; }
  if (n.id === 'ragna') {
    if (!f.ys_ragna) { f.ys_ragna = true;
      await say(['Ragna: Du bist also die Antwort auf meinen Brief. Maelis schreibt, du hast in Vaelis drei Wächter gehört – und keinen davon belogen.', 'Ragna: Setz dich ans Feuer. Was ich dir sage, sagt man hier nicht draußen.', 'Ragna: In Vaelis sind die Wächter aufgewacht, weil jemand sie gestört hat. Bei uns ist es umgekehrt. Unsere Wächter dürfen nicht einschlafen.', 'Ragna: Unter dem Eis liegt ein Lied. Früher hatte es Pausen – im Sommer schwieg es, und der Fjord taute. Seit zwölf Wintern schweigt es nie.', 'Ragna: Jemand hält die Eiswächter wach. Ich weiß nicht, wer. Ich weiß nur: Ein Wächter, der nicht schlafen darf, wird irgendwann zornig.', 'Ragna: Acht Hallen hat Ysmar. Ihre Meister kennen je eine Zeile des Lieds. Die erste Halle liegt hinter dem Firnpass – der ist verschüttet, aber meine Leute graben.', 'Ragna: Bis dahin: Lern das Land kennen. Unsere Mythen sind nicht wie eure. Frost bricht Flora und Sturm – und fürchtet Glut und Fels.'], N);
      await G.give('heiltrank', 3, true); await G.give('glanzsiegel', 3, true); G.autosave(); return true; }
    await say(['Ragna: Der Pass ist noch zu. Geduld ist hier oben keine Tugend, sondern Wetter.', 'Ragna: Geh den Firnweg ab. Wenn nachts das Polarlicht herunterkommt, siehst du Mythen, die kein Mensch aus dem Süden je gebunden hat.'], N); return true; }
  if (n.id === 'ys_laden') { await laden(G, N); return true; }
  if (n.id === 'ys_wirt') { await say('Bryndis: Stiefel aus, Mythen ans Feuer. Hier erfriert mir keiner.', N); await fadeTo(1, 0.3); s.team.forEach(restore); s.respawn = { map: 'ys_gasthof', x: 4, y: 5 }; sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'ys_kind') { await say(['Runa: Bist du aus dem Süden? Stimmt es, dass bei euch das Wasser im Winter NICHT hart wird?', 'Runa: Das glaub ich nicht.'], N); return true; }
  if (n.id === 'ys_fischer') { await say(['Olvar: Früher hab ich im Sommer vom Boot aus gefischt. Jetzt säge ich Löcher. Jedes Jahr dickeres Eis.', 'Olvar: Die Frostflossen stört das nicht. Die schwimmen im Kreis, bis es von selbst aufgeht.'], N); return true; }
  if (n.id === 'ys_alte') { await say(['Sigrun: Hörst du es nachts? Die Jungen sagen, das Eis knackt. Unsinn. Eis knackt nicht in Tönen.', 'Sigrun: Meine Großmutter konnte das Lied mitsingen. Es hatte acht Zeilen. Und nach jeder eine Pause, so lang wie ein Sommer.'], N); return true; }
  return false;
}
