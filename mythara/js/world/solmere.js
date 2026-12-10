// Welt 3 – Solmere: Die Stunde, die nicht vergeht (Fahrplan docs/WELTEN.md, Etappe W3.1).
// Schiff ab Fjordholm (nach dem Thing von Ysmar, flags.ys_solmere), Hafenstadt Safrana, Dünenweg mit den ersten Solmere-Mythen.
// Wüsten-Aussehen: MAPS[id].sand + MAPS[id].terr (WUESTE) – Bäume werden Palmen, Tannen Kakteen (world.js), Gras wird trocken.
// In ganz Solmere steht die Sonne still (world.update: welt 3 → Zeit 12:30, bis flags.so_nacht).
import { say, ask, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait } from '../engine.js';
import { MAPS } from './maps.js';
import '../data/solmere_data.js';
import './ysmar6.js'; // Reihenfolge: Fjordholm muss schon stehen
import { restore } from '../data/mon.js';
import { TRAVEL } from '../story/kap3.js';

const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const border = (g, c, alt) => { const h = g.length, w = g[0].length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) g[y][x] = alt && (x * 7 + y * 13) % 5 === 0 ? alt : c; };
const done = g => g.map(r => r.join(''));
const room = (w, h) => { const r = mk(w, h, 'o'); r[0].fill('W'); r[h - 1][w >> 1] = 'm'; return done(r); };
export const WUESTE = { '.': 'sand', ',': 'sand', ':': 'sand', T: 'sand', P: 'sand', b: 'sand', r: 'sand', f: 'sand' };
export const so = o => ({ sand: true, terr: WUESTE, welt: 3, ...o });
const HAUS = { roof: '#d89048', wall: '#f0dcb0' };

// ---------------------------------------------------------------- Safrana: Hafenstadt aus Sandstein
{ const g = mk(28, 26); border(g, 'T', 'P'); R(g, 0, 20, 28, 6, '~'); R(g, 2, 12, 24, 2, '='); R(g, 13, 0, 2, 20, '='); R(g, 10, 10, 8, 6, '='); R(g, 6, 14, 1, 5, '='); R(g, 21, 10, 1, 2, '='); R(g, 7, 10, 1, 2, '='); R(g, 13, 20, 2, 4, 'B');
  R(g, 18, 16, 6, 3, '~'); for (const [x, y] of [[17, 16], [24, 17], [20, 19], [3, 4], [24, 4], [10, 18], [3, 18]]) g[y][x] = 'T'; for (const [x, y] of [[11, 4], [23, 9], [25, 14]]) g[y][x] = 'P'; for (const [x, y] of [[16, 18], [9, 8]]) g[y][x] = 'r';
  MAPS.safrana = so({ name: 'Safrana', sub: 'Solmere – Stadt ohne Abend', rows: done(g), seed: 601, music: 'town',
    houses: [{ x: 4, y: 6, w: 6, h: 4, door: 3, roof: '#3a4a8a', wall: '#f0dcb0', to: 'so_stundenhaus', tx: 5, ty: 7 }, { x: 18, y: 6, w: 5, h: 4, door: 3, ...HAUS, to: 'so_basar', tx: 4, ty: 6 }, { x: 4, y: 15, w: 5, h: 4, door: 2, roof: '#a83a2a', wall: '#f0dcb0', to: 'so_karawanserei', tx: 4, ty: 6 }],
    things: [{ t: 'sundial', x: 13, y: 12, text: 'Die Sonnenuhr von Safrana. Der Zeiger wirft keinen Schatten. Jemand hat mit Kreide acht Striche um den Rand gezogen – und daneben geschrieben: „Hier war einmal Abend.“' }, { t: 'sign', x: 12, y: 18, text: 'SAFRANA\n„Guten Mittag.“ (Einen anderen Gruß gibt es hier seit hundert Jahren nicht.)' }, { t: 'sign', x: 15, y: 3, text: 'Norden: DÜNENWEG\nDahinter die Karawanenstraße nach Qasr. Bei Sandsturm gesperrt.' }, { t: 'crate', x: 11, y: 20, text: 'Wasserfässer. Jedes trägt ein Siegel und einen Namen. Wasser wird in Safrana nicht verkauft – es wird zugeteilt.' }, { t: 'crate', x: 16, y: 20, text: 'Leere Fässer. Sehr viele leere Fässer.' }],
    npcs: [
      { id: 'so_schiff2', look: 'so_kapitaen', x: 14, y: 22, dir: 'up', name: 'Kapitänin Dalia' },
      { id: 'so_kind', look: 'so_kind', x: 11, y: 14, dir: 'down', name: 'Nuri', wander: 2 },
      { id: 'so_wasser', look: 'so_mann', x: 17, y: 15, dir: 'right', name: 'Wasserwart Hamid' },
      { id: 'so_alte', look: 'so_frau', x: 22, y: 13, dir: 'left', name: 'Weberin Shirin' },
      { id: 'so_schlaefer', look: 'so_mann', x: 9, y: 11, dir: 'down', name: 'Müder Händler' },
    ],
    exits: [{ x: 13, y: 0, w: 2, to: 'duenenweg', tx: 12, ty: 31 }] });
  MAPS.so_stundenhaus = { name: 'Stundenhaus von Safrana', indoor: true, welt: 3, seed: 602, rows: room(11, 9), back: { to: 'safrana', x: 7, y: 10 }, things: [{ t: 'machine', x: 5, y: 0 }, { t: 'table', x: 2, y: 4 }, { t: 'table', x: 7, y: 4 }, { t: 'shelf', x: 1, y: 0, text: 'Sanduhren, Hunderte. Jede läuft. Ein Lehrling dreht sie reihum um – so zählt Safrana seine Tage.' }, { t: 'shelf', x: 9, y: 0, text: 'Ein Kalender mit sechsunddreißigtausend Strichen. Über dem ersten steht: „Heute ist die Sonne nicht untergegangen. Morgen bestimmt.“' }],
    npcs: [{ id: 'zafira', look: 'so_zafira', x: 5, y: 2, dir: 'down', name: 'Stundenmeisterin Zafira' }, { id: 'so_lehrling', look: 'so_kind', x: 2, y: 2, dir: 'right', name: 'Lehrling Tarek' }] };
  MAPS.so_basar = { name: 'Basar am Kai', indoor: true, welt: 3, seed: 603, rows: room(9, 8), back: { to: 'safrana', x: 21, y: 10 }, things: [{ t: 'counter', x: 3, y: 2 }, { t: 'counter', x: 4, y: 2 }, { t: 'counter', x: 5, y: 2 }, { t: 'shelf', x: 1, y: 0, text: 'Tücher gegen die Sonne, Datteln, Siegel in Wachspapier. Und Schlafmasken – das meistverkaufte Stück im Haus.' }, { t: 'crate', x: 7, y: 5 }], npcs: [{ id: 'so_laden', look: 'so_frau', x: 4, y: 1, dir: 'down', name: 'Händlerin Leyla' }] };
  MAPS.so_karawanserei = { name: 'Karawanserei Zum Kühlen Krug', indoor: true, welt: 3, seed: 604, rows: room(9, 8), back: { to: 'safrana', x: 6, y: 19 }, things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'bed', x: 8, y: 1, text: 'Ein Bett unter dicken Vorhängen. Dunkel ist es hier trotzdem nicht ganz.' }, { t: 'table', x: 5, y: 4 }, { t: 'plant', x: 4, y: 0 }], npcs: [{ id: 'so_wirt', look: 'so_mann', x: 1, y: 1, dir: 'down', name: 'Wirt Kasim' }, { id: 'so_gast', look: 'so_frau', x: 6, y: 4, dir: 'left', name: 'Karawanenführerin Asma' }] };
}
// ---------------------------------------------------------------- Dünenweg: erste Wildnis von Solmere
{ const g = mk(26, 34); border(g, 'X'); R(g, 12, 2, 2, 32, '='); R(g, 3, 5, 7, 6, ':'); R(g, 16, 6, 7, 6, ':'); R(g, 4, 23, 6, 6, ':'); R(g, 16, 25, 7, 5, ':'); R(g, 15, 15, 8, 6, '.'); R(g, 17, 16, 5, 4, '~'); R(g, 3, 14, 6, 5, 'X'); R(g, 4, 15, 4, 3, ':'); R(g, 5, 18, 2, 1, ':'); R(g, 10, 12, 2, 1, 'X'); R(g, 14, 22, 2, 1, 'X'); R(g, 12, 2, 2, 2, 'X');
  for (const [x, y] of [[16, 15], [22, 15], [16, 20], [22, 20], [19, 21], [4, 3], [21, 3]]) g[y][x] = 'T'; for (const [x, y] of [[10, 20], [23, 23], [3, 30], [21, 31], [9, 9], [15, 4], [10, 27], [23, 13]]) g[y][x] = 'P'; for (const [x, y] of [[11, 16], [14, 28], [9, 13], [15, 10]]) g[y][x] = 'r';
  MAPS.duenenweg = so({ name: 'Dünenweg', sub: 'Solmere – unter der stehenden Sonne', rows: done(g), seed: 605, music: 'route', wild: 'duenenweg', wildWater: 'duenenweg_wasser',
    things: [{ t: 'sign', x: 14, y: 30, text: 'DÜNENWEG\nIm trockenen Gras leben Mythen, die es nur in Solmere gibt. Bei flirrender Hitze zeigen sich Luftspiegelungen.' }, { t: 'sign', x: 11, y: 4, text: 'KARAWANENSTRASSE – GESPERRT\nSandsturm über dem Pass. Die Karawane nach Qasr wartet auf Windstille. (Die Geschichte von Solmere geht hier bald weiter.)' }, { t: 'sign', x: 15, y: 17, text: 'OASE DER DREI PALMEN\nEs waren einmal dreißig.' }, { t: 'crate', x: 14, y: 14, text: 'Ein Wasserfass am Wegrand, halb voll. Ein Zettel: „Nimm einen Schluck. Lass zwei.“' }],
    npcs: [
      { id: 'due_t1', look: 'so_mann', x: 11, y: 24, dir: 'right', name: 'Kameltreiber Yusuf', sight: 3, trainer: { team: [['hoeckerling', 73], ['koernling', 73], ['glutohr', 74]], reward: 3200, pre: 'Yusuf: Aus dem Norden? Du schwitzt wie ein Krug. Zeig, ob deine Mythen die Sonne aushalten!', lose: 'Zäh. Für jemanden, der Schnee kennt.' } },
      { id: 'due_t2', look: 'so_frau', x: 15, y: 12, dir: 'left', name: 'Falknerin Samira', sight: 3, trainer: { team: [['staubspatz', 74], ['duenenotter', 74], ['duenenwicht', 75], ['duenenfalke', 76]], reward: 3500, pre: 'Samira: Mein Falke steht seit dem Frühstück über dir. Welches Frühstück, weiß hier allerdings keiner mehr.', lose: 'Er kommt herunter. Das tut er nur, wenn er Respekt hat.' } },
      { id: 'due_t3', look: 'so_waechter', x: 6, y: 16, dir: 'down', name: 'Brunnenwächter Omar', sight: 2, trainer: { team: [['stachelkorn', 75], ['schattenstachel', 76], ['sonnenfenn', 77]], reward: 3800, pre: 'Omar: Der Brunnen hier ist seit vierzig Jahren trocken. Ich bewache ihn trotzdem. Irgendwer muss.', lose: 'Vielleicht bewache ich das Falsche.' } },
      { id: 'due_durst', look: 'so_kind', x: 18, y: 21, dir: 'up', name: 'Mädchen an der Oase' },
    ],
    exits: [{ x: 12, y: 33, w: 2, to: 'safrana', tx: 13, ty: 1 }] }); }
// Schiff in Fjordholm (Steg) – erst wenn der Seefahrer im Langhaus gesprochen hat
MAPS.fjordholm.npcs.push({ id: 'so_schiff', look: 'so_kapitaen', x: 13, y: 23, dir: 'up', name: 'Kapitänin Dalia', show: s => !!s.flags.ys_solmere });
TRAVEL.push(['safrana', 13, 15, 'Safrana (Solmere)']);

const LADEN = [['glanzsiegel', 160], ['schlummersiegel', 200], ['glutsiegel', 220], ['kraeutertee', 110], ['heilkraut', 35], ['aethertrank', 90], ['sandstein', 900], ['lichtstein', 900]];
async function laden(G, N) {
  const s = G.state; await say('Leyla: Guten Mittag! Bei mir gibt es alles außer Schatten. Der ist aus.', N);
  for (;;) { const c = await choose([...LADEN.map(([k, p]) => ({ label: G.item(k).n, right: p + ' Kr', desc: G.item(k).d + `  (Du hast ${s.bag[k] || 0}.)` })), { label: 'Nichts, danke' }], { title: `Kronen: ${s.money}`, cancel: true, w: 190 }); if (c === null || c === LADEN.length) return; const [k, p] = LADEN[c]; if (s.money < p) { sfx.bump(); toast('Zu wenig Kronen.'); continue; } s.money -= p; await G.give(k, 1, true); }
}
export function onMap(G, id) { const s = G.state; if (MAPS[id]?.welt === 3) { s.flags.welt = 3; if (id === 'safrana') (s.visited ||= {}).safrana = 1; } }
export function goal(s) {
  const f = s.flags;
  if (f.welt === 3) return !f.so_zafira ? { t: 'Ankunft in Solmere', d: 'Stundenmeisterin Zafira erwartet dich im Stundenhaus von Safrana (blaues Dach, nordwestlich vom Kai).' } : { t: 'Der Dünenweg', d: 'Erkunde den Dünenweg nördlich von Safrana – dort leben Mythen, die es nur in Solmere gibt. Über der Karawanenstraße dahinter tobt noch der Sandsturm; die Geschichte von Solmere geht bald weiter.' };
  if (f.welt === 2 && f.ys_solmere && !f.solmere) return { t: 'Das Schiff nach Solmere', d: 'Am Steg von Fjordholm liegt die „Mittagsstern“ mit roten Segeln. Kapitänin Dalia nimmt dich mit nach Süden – in das Land, in dem es nie Abend wird.' };
  return null;
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  if (n.id === 'so_schiff') {
    if (!await ask(f.solmere ? 'Dalia: Wieder nach Safrana? (Überfahrt nach Solmere?)' : 'Dalia: Du bist die Stimme von Ysmar? Mein Steuermann hat dich im Langhaus gefunden. Die „Mittagsstern“ ist klar zum Auslaufen. (Überfahrt nach Solmere?)', N)) return true;
    await fadeTo(1, 0.5);
    if (!f.solmere) { f.solmere = true; await say(['Die „Mittagsstern“ dreht den Bug nach Süden. Das Eis im Fjord knirscht ein letztes Mal an der Bordwand.', 'Neun Tage. Das Wasser wird erst grau, dann grün, dann so blau, dass es wehtut. Du legst die Felljacke ab, dann die zweite.', 'Am siebten Tag steigt die Sonne mittags höher als sonst. Am achten bleibt sie oben.', 'Dalia: Schau auf deine Füße. … Siehst du? Kein Schatten mehr. Ab hier ist immer Mittag. Seit hundert Jahren.', 'Dalia: Schlaf, wenn du müde bist. Auf den Abend wartest du hier vergeblich.', 'Am zehnten Tag – oder dem, was du dafür hältst: weiße Mauern, Kuppeln, Palmen, flirrende Luft. SOLMERE.']); }
    s.team.forEach(restore); W.warp('safrana', 13, 20, 'up'); await fadeTo(0, 0.5); G.autosave(); return true; }
  if (n.id === 'so_schiff2') { if (await ask('Dalia: Zurück in den Norden? Nimm eine Jacke mit. (Überfahrt nach Fjordholm?)', N)) { await fadeTo(1, 0.5); W.warp('fjordholm', 13, 20, 'up'); await fadeTo(0, 0.5); G.autosave(); } return true; }
  if (n.id === 'zafira') {
    if (!f.so_zafira) { f.so_zafira = true;
      await say(['Zafira: Guten Mittag. Verzeih – wir haben keinen anderen Gruß mehr.', 'Zafira: Du hast im Norden einen Wächter schlafen gelegt oder wach gehalten, ich weiß nicht, was von beidem, und es geht mich nichts an. Bei uns liegt die Sache andersherum.', 'Zafira: Unser Wächter heißt Solvane. Er hat die Sonne jeden Tag über den Himmel getragen, von der Morgenkante bis zur Abendkante. Vor hundert Jahren hat er sich am höchsten Punkt hingelegt.', 'Zafira: Seitdem steht sie dort. Kein Abend. Keine Nacht. Kein Tau. Ein Brunnen nach dem anderen fällt trocken. Wir haben noch Wasser für – ich habe es ausgerechnet – elf Jahre.', 'Zafira: Wir haben Glocken geläutet, Trommeln geschlagen, Feuer gelegt. Er wacht nicht auf.', 'Zafira: Acht Hallen stehen an der alten Sonnenstraße. Jede hütet eine Stunde – ein Stundenglas, in dem der Sand von damals liegt. Wer alle acht trägt, darf in den Sonnentempel.', 'Zafira: Geh die Hallen ab. Hör zu, was die Hallenmeister über die Stunden wissen. Und frag sie eine Sache, die ich mich nicht zu fragen traue:', 'Zafira: Ob er eingeschlafen ist. Oder ob ihn jemand darum gebeten hat.', 'Zafira: Nimm das. Gegen die Sonne hilft es nicht, aber gegen fast alles andere.'], N);
      await G.give('kraeutertee', 3, true); await G.give('glanzsiegel', 3, true); G.autosave(); return true; }
    await say(['Zafira: Über der Karawanenstraße steht der Sandsturm. Er legt sich, wann er will – Stunden zähle ich, nicht Wetter.', 'Zafira: Geh den Dünenweg ab. Wenn die Luft flirrt, siehst du Mythen, die es nur gibt, weil es hier nie kühl wird.'], N); return true; }
  if (n.id === 'so_lehrling') { await say(['Tarek: Ich drehe die Sanduhren um. Alle. Wenn ich eine vergesse, ist in Safrana eine Stunde lang gestern.', 'Tarek: Das ist zweimal passiert. Beim zweiten Mal hat es keiner gemerkt.'], N); return true; }
  if (n.id === 'so_laden') { await laden(G, N); return true; }
  if (n.id === 'so_wirt') { await say('Kasim: Vorhänge zu, Krug ans Bett. Wann du aufwachst, ist Mittag – das kann ich dir versprechen.', N); await fadeTo(1, 0.3); s.team.forEach(restore); s.respawn = { map: 'so_karawanserei', x: 4, y: 5 }; sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'so_gast') { await say(['Asma: Ich führe Karawanen nach Qasr. Früher sind wir nachts gezogen, nach den Sternen. Meine Großmutter konnte das noch.', 'Asma: Ich habe nie einen Stern gesehen. Ich weiß nur, wie man sie zeichnet.'], N); return true; }
  if (n.id === 'so_kind') { await say(['Nuri: Bist du aus dem Norden? Stimmt es, dass es bei euch DUNKEL wird? Einfach so, draußen?', 'Nuri: Und dann? Fallt ihr nicht hin?'], N); return true; }
  if (n.id === 'so_wasser') { await say(['Hamid: Ein Krug am Tag für jeden. „Tag“ heißt: einmal alle Sanduhren im Stundenhaus. Frag nicht, wie wir uns darauf geeinigt haben.', 'Hamid: Das Becken hier war einmal ein Teich mit Booten. Mein Vater ist darin geschwommen.'], N); return true; }
  if (n.id === 'so_alte') { await say(['Shirin: Meine Urgroßmutter hat den letzten Abend gesehen. Sie hat gesagt, er war rot. Und dass alle auf den Dächern standen.', 'Shirin: Sie hat auch gesagt, die Leute hätten gejubelt, als die Sonne stehen blieb. Am ersten Tag. Das erzählt man heute nicht mehr so gern.'], N); return true; }
  if (n.id === 'so_schlaefer') { await say(['Händler: … Hm? Ich schlafe nicht. Ich ruhe die Augen aus.', 'Händler: Weißt du, was das Schlimmste ist? Man wird müde, und nichts sagt einem, dass man es darf.'], N); return true; }
  if (n.id === 'due_durst') { await say(['Mädchen: Im Wasser wohnt ein Fisch mit einer Blume auf dem Rücken. Ich hab ihn gesehen! Einmal.', 'Mädchen: Papa sagt, solange der da ist, bleibt die Oase. Darum sag ich keinem, wo. Dir auch nicht.'], N); return true; }
  return false;
}
