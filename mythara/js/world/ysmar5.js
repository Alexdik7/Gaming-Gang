// Welt 2 – Ysmar, Etappe W2.5 (docs/WELTEN.md): Gipfelsteig mit der Nordlichthalle (Lichtfolge), Kratersee mit dem Lager der Wachenden
// und der Wachfeuerhalle (Flamme tragen), neue Funktion Tauchen unter dem Eis (flags.tauchen, MAPS[id].tauch), Liedzeilen 7 und 8.
// Die Hallen hängen sich in YS_HALLEN (ysmar2.js) ein; Kampf und Orden laufen dort, hier stehen nur Rätsel, Texte und Karten.
import { say, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from './maps.js';
import { SCHNEE } from './ysmar.js';
import { YS_HALLEN, ysOrden } from './ysmar2.js';
import './ysmar4.js'; // Reihenfolge: Hochwacht und die Hallen 13/14 müssen schon stehen
import { WILD } from '../data/data.js';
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
const FARBEN = ['Grün', 'Blau', 'Violett', 'Weiß'], FCOL = ['#6af0a0', '#6ab0ff', '#c080ff', '#ffffff'];
let folge = null, fpos = 0, flamme = 0; // Lichtfolge der Nordlichthalle und getragene Flamme der Wachfeuerhalle (bewusst nicht gespeichert)
const FLAMME = 8, feuer = s => (s.flags.ys_h16 === 'ok' ? 63 : (s.flags.ys_h16 || 0) | 1); // Bit 0 = Schale am Eingang, brennt immer

const H15 = { n: 15, id: 'ys_halle15', name: 'Nordlichthalle', orden: 'Nordlichtorden', stein: 'funkestein', col: '#f2d040', town: 'gipfelsteig', back: [8, 15],
  lied: 'Siebte Zeile: „Das Licht am Himmel ist ihr Atem.“',
  riddle: 'Ein Dach aus Eis, durch das der Himmel flackert: eine Halle des Typs Funke.\nSprich mit dem Nordlichtfalter. Er zeigt dir eine Folge von Farben.\nBerühre die vier Lichter in genau dieser Reihenfolge. Drei Runden – jede eine Farbe länger.',
  pupils: [['Himmelsleser Tjorven', 'ys_mann', [['knisterwiesel', 58], ['reifkaefer', 58]], 3000, 'Tjorven: Grün, Blau, Grün, Weiß … oder war es Blau, Grün? Ich hab’s vergessen. Kämpfen kann ich mir merken!', 'Das merke ich mir leider auch.'], ['Funkensammlerin Brynja', 'ys_frau', [['frostbrummer', 59], ['knisterwiesel', 59], ['glanzling', 59]], 3100, 'Brynja: Arvid sagt, das Nordlicht wiederholt sich nie. Ich schon. Ich verliere ungern zweimal!', 'Einmal reicht ja.']],
  boss: { name: 'Hallenmeister Arvid', look: 'ys_mann', wx: 'sturm', team: [['frostbrummer', 61], ['erzsalamander', 61], ['blitzhermelin', 62], ['donnerkoenig', 62], ['blitzhermelin', 63]], reward: 5800, epic: true, pre: 'Arvid: Du hast hingesehen, statt zu raten. Dreißig Jahre schaue ich in diesen Himmel, und die meisten Besucher schauen auf ihre Füße. Zeig mir, was du noch siehst.', lose: 'Der Himmel hat es gesehen. Ich auch.' },
  sperre: s => (s.flags.ys_h15 === 'ok' ? null : `Arvid: Erst die Lichtfolge. Sprich mit dem Nordlichtfalter und merk dir die Farben. (Runde ${(s.flags.ys_h15 || 0) + 1} von 3)`),
  reden: s => (s.flags.ys_horn === 'still' ? ['Arvid: Seit das Horn schweigt, ist das Nordlicht ruhiger. Lange Bänder statt Zucken. Es sieht aus wie Atmen im Schlaf.', 'Arvid: Ich habe zwölf Winter lang ein Flackern vermessen und es für Wetter gehalten. Es war jemand, der nicht schlafen durfte.'] : ['Arvid: Das Nordlicht zuckt jede Nacht stärker. Kurze Stöße, kein Rhythmus. Ich habe das nie gesehen, bevor das Horn kam.', 'Arvid: Wenn das Atem ist, dann der von jemandem, der seit zwölf Wintern rennt.']),
  async nach(G, N) {
    await say(['Arvid: Abt Vetle hat dir gesagt, die letzten Zeilen werden „oben gesungen“. Das hier ist oben. Meine Halle hütet die siebte:', H15.lied, 'Arvid: Es ist nicht nur ein schönes Bild. Ich messe das Nordlicht seit dreißig Jahren. Es geht im Takt. Ein und aus. Wie eine Brust.', 'Arvid: Die achte Zeile kennt nur, wer am Kratersee wacht. Die Wachenden haben dort ihr Lager – und ihre eigene Halle. Sie werden dich nicht freundlich empfangen. Aber sie halten sich an die Regel: Wer sieben Zeilen trägt, darf nach der achten fragen.'], N); } };
const H16 = { n: 16, id: 'ys_halle16', name: 'Wachfeuerhalle', orden: 'Wachfeuerorden', stein: 'glutstein', col: '#f07a3a', town: 'kratersee', back: [7, 17],
  lied: 'Achte Zeile: „Lösch das Feuer. Lass sie ruhn.“',
  riddle: 'Stein, Ruß und Glut: die Halle der Wachenden, Typ Glut.\nNur die Schale am Eingang brennt. Nimm dort eine Flamme (A) und trag sie zur nächsten Schale – sie hält nur 8 Schritte.\nJede Schale, die brennt, gibt wieder Flamme. Auch von der anderen Seite der Mauer. Entzünde die Schale neben Sigrun.',
  pupils: [['Wachender Geir', 'ys_seemann', [['zunderwelpe', 61], ['dochtling', 61]], 3300, 'Geir: Du trägst sieben Zeilen. Wir tragen seit zwölf Wintern Holz. Mal sehen, wer müder ist!', 'Ich. Eindeutig ich.'], ['Wachende Dis', 'ys_frau', [['lohwolf', 62], ['laternengeist', 62], ['zunderwelpe', 62]], 3400, 'Dis: Mein Feuer ist in zwölf Wintern nicht einmal ausgegangen. Nicht einmal! Und du gehst jetzt auch nicht einfach vorbei!', 'Es ist … noch an. Gut. Das ist das Wichtigste.']],
  boss: { name: 'Wachmeisterin Sigrun', look: 'ys_frau', team: [['lohwolf', 64], ['laternengeist', 64], ['mittagswaran', 65], ['aschenkaiser', 65], ['lohwolf', 66]], reward: 6200, epic: true, pre: 'Sigrun: Du hast jedes Feuer weitergetragen. Keins ausgehen lassen. Dann weißt du jetzt, was wir tun. Jeden Tag. Seit zwölf Wintern. Und du willst uns sagen, wir sollen aufhören?', lose: 'Ich habe so lange nicht verloren. Es fühlt sich an wie Hinsetzen.' },
  sperre: s => (s.flags.ys_h16 === 'ok' ? null : 'Sigrun: Die Schale neben mir ist kalt. Bring Feuer her – von Schale zu Schale. Die Tafel am Eingang erklärt es.'),
  reden: s => (s.flags.ys_horn === 'still' ? ['Sigrun: Hakon ist heraufgekommen, nachdem du sein Horn angehalten hast. Er hat drei Tage geschlafen. Dann hat er Holz gehackt. Er hackt immer noch.', 'Sigrun: Ich war wütend auf dich. Ich bin es noch. Aber er sieht besser aus.'] : ['Sigrun: Hakons Horn klingt noch. Das hast du ihm gelassen. Das rechne ich dir an.', 'Sigrun: Aber du hast die Zeilen gesammelt. Alle. Du weißt, was sie sagen. Wir wissen es auch.']),
  async nach(G, N) { const f = G.state.flags;
    await say(['Sigrun: Die achte Zeile. Wir haben sie nie vergessen. Wir haben sie nur nie gesungen.', H16.lied, 'Sigrun: Vetle hat das erste Wort getauscht. Die letzte Zeile mussten wir nicht tauschen. Wir haben einfach aufgehört, sie laut zu sagen.', 'Sigrun: Ich habe in jener Nacht meinen Bruder aus dem Wasser gezogen. Zu spät. Sag mir nicht, ich soll das Feuer löschen. Sag es nicht einfach so.'], N);
    f.tauchen = true; sfx.get();
    await say(['Sigrun: … Aber du sollst ihn sehen, bevor du etwas sagst. Wir alle haben ihn gesehen. Einmal. Danach hat keiner mehr gut geschlafen.', 'Sigrun gibt dir ein TAUCHFELL: Robbenhaut, mit Tran gefettet, dazu ein Atemrohr aus Walknochen.', 'Sigrun: Stell dich auf dem Eis vor ein Loch und drück A. Dann kannst du hinuntertauchen. Hier im Kratersee – und in jedem anderen See von Ysmar.', 'Sigrun: Er liegt direkt unter uns. Geh hinunter. Sieh ihm ins Auge. Und dann komm wieder herauf und sag mir die achte Zeile noch einmal.'], N); } };
YS_HALLEN.push(H15, H16);

// Tauchen unter dem Eis: Karten mit MAPS[id].tauch bekommen an Eislöchern die Wahl Angeln / Tauchen
const tauch = (to, x, y, text) => async (G, W) => { const c = await choose([{ label: 'Tauchen', desc: text }, { label: 'Eisfischen', desc: 'Die Schnur ins Loch lassen.' }, { label: 'Doch nicht' }], { title: 'Eisloch', cancel: true, w: 170 }); if (c === 1) return !G.state.flags.eisbohrer; if (c !== 0) return true;
  await say('Du ziehst das Tauchfell über, holst Luft – und lässt dich ins schwarze Wasser gleiten.'); W.busy = false; await W.warp(to, x, y, 'up'); return true; };

// ---------------------------------------------------------------- Hochwacht: der Steig zum Gipfel ist frei
{ const T = MAPS.hochwacht; for (const y of [0, 1]) set('hochwacht', y, 12, '=='); const sg = T.things.find(o => o.t === 'sign' && o.text.startsWith('ZUM GIPFEL')); if (sg) { sg.x = 11; sg.text = 'ZUM GIPFEL\nGipfelsteig, Nordlichthalle, Kratersee. Der Steig ist freigeräumt, sobald der Abt es anordnet.'; }
  T.exits.push({ x: 12, y: 0, w: 2, to: 'gipfelsteig', tx: 11, ty: 28, gate: s => !!s.flags.ys_vetle, gateDeny: 'Zwölf Winter Schnee liegen auf dem Steig. Ein Novize mit Schaufel sagt: „Ohne Wort vom Abt räumt hier keiner. Frag ihn im Schreibsaal – nach der Urschrift.“' });
  MAPS.reusvik.tauch = tauch('unter_spiegel', 6, 10, 'Unter dem Spiegelsee. Dort unten leben Mythen, die nie auftauchen.'); }

// ---------------------------------------------------------------- Gipfelsteig mit Nordlichthalle
{ const g = mk(24, 30); border(g, 'P', 'T'); R(g, 11, 24, 2, 6, '='); R(g, 4, 24, 9, 2, '='); R(g, 4, 16, 2, 8, '='); R(g, 4, 16, 16, 2, '='); R(g, 18, 8, 2, 8, '='); R(g, 11, 8, 9, 2, '='); R(g, 11, 0, 2, 8, '=');
  R(g, 7, 19, 14, 4, 'X'); R(g, 12, 11, 5, 4, 'X'); R(g, 2, 9, 8, 1, 'X'); g[15][8] = '='; R(g, 14, 25, 7, 3, ':'); R(g, 3, 3, 7, 4, ':'); R(g, 14, 3, 7, 4, ':'); for (const [x, y] of [[3, 27], [21, 18], [2, 12], [21, 10], [9, 6], [14, 7]]) g[y][x] = 'P';
  MAPS.gipfelsteig = ys({ name: 'Gipfelsteig', sub: 'Ysmar – unter dem Nordlicht', rows: done(g), seed: 550, music: 'moor', wild: 'gipfelsteig',
    houses: [{ x: 6, y: 11, w: 5, h: 4, door: 2, roof: '#f2d040', wall: '#e8e4d0', to: H15.id, tx: 5, ty: 9 }],
    things: [{ t: 'sign', x: 13, y: 27, text: 'GIPFELSTEIG\nIn Kehren hinauf zum Kratersee. Auf halber Höhe: die Nordlichthalle.' }, { t: 'sign', x: 11, y: 14, text: 'NORDLICHTHALLE\nArena am Gipfelsteig. Wer die Farben des Himmels dreimal richtig wiederholt, darf um den Orden kämpfen.' }, { t: 'lamp', x: 10, y: 26 }, { t: 'lamp', x: 6, y: 18 }, { t: 'lamp', x: 17, y: 15 }, { t: 'lamp', x: 13, y: 5 }],
    npcs: [
      { id: 'gs_t1', look: 'ys_mann', x: 7, y: 23, dir: 'down', name: 'Steigräumer Sverre', sight: 2, trainer: { team: [['knisterwiesel', 58], ['boeenkitz', 58], ['zunderwelpe', 59]], reward: 3000, pre: 'Sverre: Zwölf Winter Schnee, und ich hab die Schaufel! Lass mich kurz was anderes machen – kämpfen zum Beispiel!', lose: 'Zurück an die Schaufel.', after: 'Sverre: Der Abt hat gesagt: räumen. Einfach so, nach zwölf Wintern. Der Mann sieht aus, als hätte er zum ersten Mal ausgeschlafen.' } },
      { id: 'gs_t2', look: 'ys_frau', x: 12, y: 18, dir: 'up', name: 'Gratgängerin Ronja', sight: 2, trainer: { team: [['eisdrachling', 59], ['sturmren', 60], ['glanzling', 59]], reward: 3100, pre: 'Ronja: Hier oben ist die Luft dünn. Wer hier kämpft, kämpft kurz. Bereit?', lose: 'Kurz genug.', after: 'Ronja: Nachts siehst du von hier das Nordlicht über dem Krater. Es flackert genau über dem See. Nirgends sonst.' } },
      { id: 'gs_t3', look: 'ys_seemann', x: 15, y: 7, dir: 'down', name: 'Wachender Bo', sight: 2, trainer: { team: [['lohwolf', 60], ['frostbrummer', 60], ['firnlaeufer', 61]], reward: 3300, pre: 'Bo: Du bist die mit den Zeilen. Sigrun hat gesagt, wir sollen dich prüfen, nicht aufhalten. Ich prüfe gründlich!', lose: 'Geprüft. Bestanden. Leider.', after: 'Bo: Am Kratersee brennen dreißig Feuer. Jedes hat einen Namen. Meins heißt wie meine Mutter.' } },
    ],
    exits: [{ x: 11, y: 29, w: 2, to: 'hochwacht', tx: 12, ty: 1 }, { x: 11, y: 0, w: 2, to: 'kratersee', tx: 13, ty: 26, gate: s => !!s.flags.orden_15, gateDeny: 'Zwei Wachende kreuzen die Speere: „Zum Kratersee? Nur wer sieben Zeilen trägt. Die siebte hütet Arvid in der Nordlichthalle, auf halber Höhe am Steig.“' }] });
  MAPS[H15.id] = { name: H15.name, indoor: true, welt: 2, raetsel: true, tint: [214, 236, 226], music: 'arena', seed: 551, rows: room(11, 11, 'x'), back: { to: 'gipfelsteig', x: H15.back[0], y: H15.back[1] },
    things: [{ t: 'sign', x: 6, y: 9, text: H15.riddle }, { t: 'lamp', x: 0, y: 1 }, { t: 'lamp', x: 10, y: 1 }],
    npcs: [{ id: H15.id + '_boss', look: H15.boss.look, x: 5, y: 1, dir: 'down', name: H15.boss.name }, pupil(H15, 0, 0, 3, 'right'), pupil(H15, 1, 10, 9, 'left'),
      { id: H15.id + '_start', beast: 'polarfalter', x: 5, y: 4, name: 'Nordlichtfalter', glow: () => true },
      ...[[2, 6], [4, 7], [6, 7], [8, 6]].map(([x, y], i) => ({ id: H15.id + '_f' + i, beast: 'glanzling', x, y, name: FARBEN[i] + 'es Licht', glow: () => true }))] };
}
// ---------------------------------------------------------------- Kratersee: Lager der Wachenden, Wachfeuerhalle
{ const g = mk(28, 28); border(g, 'P', 'T'); R(g, 13, 13, 2, 15, '='); R(g, 5, 18, 18, 2, '='); g[17][7] = '='; g[17][20] = '='; R(g, 3, 3, 22, 9, 'e');
  for (const [x, y] of [[7, 5], [19, 6], [10, 9], [16, 8], [22, 10], [5, 10]]) g[y][x] = '~'; for (const [x, y] of [[5, 4], [11, 6], [17, 4], [21, 8], [8, 8], [16, 11], [23, 5], [6, 7]]) g[y][x] = 'X';
  R(g, 3, 22, 7, 4, ':'); R(g, 18, 22, 7, 4, ':'); for (const [x, y] of [[3, 14], [24, 14], [11, 16], [16, 21], [10, 22], [24, 20]]) g[y][x] = 'P';
  MAPS.kratersee = ys({ name: 'Kratersee', sub: 'Ysmar – Lager der Wachenden', rows: done(g), seed: 552, music: 'town', glatt: true, wild: 'kratersee', fisch: WILD.kratersee_eis,
    tauch: tauch('unter_krater', 5, 9, 'Unter dem Kratersee. Dort liegt, was die Wachenden bewachen.'),
    houses: [{ x: 5, y: 13, w: 5, h: 4, door: 2, roof: '#f07a3a', wall: '#6a5a50', to: H16.id, tx: 6, ty: 12 }, { x: 18, y: 13, w: 5, h: 4, door: 2, roof: '#8a4a3a', wall: '#d8c8b0', to: 'ks_zelt', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 15, y: 24, text: 'KRATERSEE\nLager der Wachenden. „Solange ein Feuer brennt, schläft hier niemand.“' }, { t: 'sign', x: 10, y: 17, text: 'WACHFEUERHALLE\nHalle der Wachenden. Wer die Flamme von Schale zu Schale trägt, darf um den Orden kämpfen.' },
      { t: 'sign', x: 15, y: 13, text: 'DER SEE\nBlankes Eis. An den Löchern wird gefischt – und wer ein Tauchfell hat, kann hinunter.' },
      ...[[4, 20], [9, 21], [12, 15], [17, 20], [23, 18], [15, 16], [4, 16], [24, 16], [12, 23], [16, 25]].map(([x, y]) => ({ t: 'stove', x, y, text: 'Ein Wachfeuer. In den Stein daneben ist ein Name geritzt.' })), { t: 'crate', x: 23, y: 17 }, { t: 'crate', x: 11, y: 12 }],
    npcs: [
      { id: 'ks_hakon', look: 'ys_seemann', x: 16, y: 17, dir: 'left', name: 'Feuermeister Hakon', show: s => !!s.flags.ys_horn },
      { id: 'ks_wache', look: 'ys_mann', x: 12, y: 12, dir: 'up', name: 'Wachender Thrain' },
      { id: 'ks_kind', look: 'ys_kind', x: 10, y: 20, dir: 'down', name: 'Runa vom Feuer', wander: 2 },
      { id: 'ks_alt', look: 'ys_frau', x: 19, y: 20, dir: 'down', name: 'Holzträgerin Jorunn' },
    ],
    exits: [{ x: 13, y: 27, w: 2, to: 'gipfelsteig', tx: 11, ty: 1 }] });
  const SCHALEN = [[2, 12], [9, 10], [3, 8], [9, 6], [3, 4], [8, 1]]; // Schale 0 brennt immer; jede weitere liegt in einer Mauer zwischen zwei Gängen
  const rows = ['WWWWWWWWWWWWW', 'xxxxxxxxxxxxx', 'XXXXXXxXXXXXX', 'xxxxxxxxxxxxx', 'xXXXXXXXXXXXX', 'xxxxxxxxxxxxx', 'XXXXXXXXXXXXx', 'xxxxxxxxxxxxx', 'xXXXXXXXXXXXX', 'xxxxxxxxxxxxx', 'XXXXXXXXXXXXx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxmxxxxxx'].map(r => [...r]);
  for (const [x, y] of SCHALEN) rows[y][x] = 'x';
  MAPS[H16.id] = { name: H16.name, indoor: true, welt: 2, raetsel: true, tint: [236, 200, 170], dunkel: s => s.flags.ys_h16 === 'ok', music: 'arena', seed: 553, rows: rows.map(r => r.join('')), back: { to: 'kratersee', x: H16.back[0], y: H16.back[1] },
    schritt(G, W) { if (flamme > 0 && G.state.flags.ys_h16 !== 'ok') { flamme--; W.parts.push({ x: W.p.px + 8, y: W.p.py - 4, vx: 0, vy: -24, l: 0.5, ml: 0.5, c: '#ffb040', z: 2 }); if (flamme === 3) toast('Flamme flackert: noch 3 Schritte'); if (flamme === 0) { sfx.bump(); toast('Die Flamme ist erloschen.'); } } },
    things: [{ t: 'sign', x: 8, y: 12, text: H16.riddle }],
    npcs: [{ id: H16.id + '_boss', look: H16.boss.look, x: 4, y: 1, dir: 'down', name: H16.boss.name, glow: s => s.flags.ys_h16 === 'ok' }, pupil(H16, 0, 12, 12, 'left'), pupil(H16, 1, 0, 1, 'right'),
      ...SCHALEN.map(([x, y], i) => ({ id: H16.id + '_s' + i, beast: 'zunderwelpe', x, y, name: 'Feuerschale', glow: s => feuer(s) >> i & 1 }))] };
  MAPS.ks_zelt = { name: 'Schlafzelt der Wachenden', indoor: true, welt: 2, seed: 554, rows: room(9, 8), back: { to: 'kratersee', x: 20, y: 17 }, things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'bed', x: 8, y: 1 }, { t: 'bed', x: 6, y: 1 }, { t: 'bed', x: 4, y: 1, text: 'Das Bett ist gemacht. Es sieht nicht aus, als hätte je jemand darin gelegen.' }, { t: 'stove', x: 7, y: 5 }], npcs: [{ id: 'ks_wirt', look: 'ys_mann', x: 1, y: 1, dir: 'down', name: 'Zeltwart Egil' }] };
  TRAVEL.push(['kratersee', 13, 20, 'Kratersee (Ysmar)']);
}
// ---------------------------------------------------------------- Unter dem Eis: zwei Tauchgründe
{ const qualle = (id, x, y) => ({ id, beast: 'eisqualle', x, y, name: 'Eisqualle', glow: () => true });
  const a = mk(13, 13, 'X'); R(a, 1, 1, 11, 11, 'x'); a[12][6] = 'm'; for (const [x, y] of [[3, 3], [9, 4], [4, 7], [8, 8], [2, 10], [10, 10], [6, 5]]) a[y][x] = 'X';
  MAPS.unter_spiegel = { name: 'Unter dem Spiegelsee', sub: 'Ysmar – unter dem Eis', indoor: true, welt: 2, tint: [120, 170, 236], dunkel: () => false, music: 'moor', seed: 555, rows: done(a), wild: 'untersee', wildAll: 0.07, back: { to: 'reusvik', x: 14, y: 13 },
    things: [{ t: 'machine', x: 9, y: 1, text: 'Eine Glocke, halb im Schlick. Sie muss vom Kirchboot stammen, das beim Tauwetter gesunken ist. Auf dem Rand steht: „Was fließt, kommt an.“' }],
    npcs: [qualle('us_q0', 2, 2), qualle('us_q1', 10, 6), qualle('us_q2', 5, 9), { id: 'us_robbe', beast: 'firnrobbe', x: 2, y: 6, name: 'Alte Firnrobbe' }] };
  const b = mk(11, 12, 'X'); R(b, 1, 3, 9, 8, 'x'); b[11][5] = 'm'; R(b, 3, 1, 5, 2, 'x'); for (const [x, y] of [[2, 5], [8, 6], [3, 9], [7, 9]]) b[y][x] = 'X'; b[0] = Array(11).fill('W');
  MAPS.unter_krater = { name: 'Unter dem Kratersee', sub: 'Ysmar – die Schlafstätte', indoor: true, welt: 2, tint: [110, 150, 230], dunkel: () => false, music: 'moor', seed: 556, rows: done(b), back: { to: 'kratersee', x: 13, y: 12 },
    things: [],
    npcs: [qualle('uk_q0', 1, 4), qualle('uk_q1', 9, 8), qualle('uk_q2', 2, 8), { id: 'uk_auge', beast: 'firndrache', x: 5, y: 1, name: 'Hinter dem Eis', glow: () => true }] };
}
export function onMap(G, id) { const f = G.state.flags; if (id === 'gipfelsteig') f.ys_gipfelsteig = true; if (id === 'kratersee') { f.ys_kratersee = true; (G.state.visited ||= {}).kratersee = 1; } if (id !== H15.id) folge = null; if (id !== H16.id) flamme = 0; }
export function goal(s) {
  const f = s.flags; if (f.welt !== 2 || !f.ys_vetle) return null;
  if (!f.ys_gipfelsteig) return { t: 'Der Gipfelsteig', d: 'Abt Vetle lässt den Steig räumen. Er beginnt am Nordrand von Hochwacht, hinter dem Schreibsaal. Die letzten beiden Zeilen werden „oben gesungen“.' };
  if (!f.orden_15) return { t: 'Die Nordlichthalle', d: 'Hallenmeister Arvid in der Nordlichthalle (auf halber Höhe am Gipfelsteig, gelbes Dach) hütet die siebte Zeile.' };
  if (!f.ys_kratersee) return { t: 'Zum Kratersee', d: 'Am Ende des Gipfelsteigs liegt der Kratersee mit dem Lager der Wachenden. Dort wird die achte Zeile gehütet.' };
  if (!f.orden_16) return { t: 'Die Wachfeuerhalle', d: 'Wachmeisterin Sigrun in der Wachfeuerhalle am Kratersee (rotes Dach, dunkle Mauern) kennt die achte Zeile.' };
  if (!f.ys_auge) return { t: 'Unter das Eis', d: 'Mit dem Tauchfell kannst du an den Eislöchern des Kratersees hinuntertauchen (auf dem Eis vor ein Loch stellen, A). Sieh dir an, was die Wachenden bewachen.' };
  return { t: 'Das Lied unter dem Eis (8/8)', d: 'Du kennst alle acht Zeilen und hast dem Eiswächter ins Auge gesehen. Sag Sigrun am Kratersee die achte Zeile – die Entscheidung über das Feuer fällt bald; die Geschichte von Ysmar geht weiter.' };
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  // Nordlichthalle: Lichtfolge
  if (n.id === H15.id + '_start') {
    if (f.ys_h15 === 'ok') { await say('Der Falter sitzt still. Über ihm zieht das Nordlicht in langen, ruhigen Bändern.'); return true; }
    const r = f.ys_h15 || 0; folge = Array.from({ length: r + 3 }, () => Math.floor(Math.random() * 4)); for (let i = 1; i < folge.length; i++) if (folge[i] === folge[i - 1]) folge[i] = (folge[i] + 1 + Math.floor(Math.random() * 3)) % 4; fpos = 0;
    await say(`Der Falter öffnet die Flügel. Durch das Eisdach flackert der Himmel. (Runde ${r + 1} von 3)`);
    for (const k of folge) { sfx.blip(); await fadeTo(0.5, 0.12, FCOL[k]); await say(FARBEN[k].toUpperCase()); await fadeTo(0, 0.12, FCOL[k]); }
    await say(`Das waren ${folge.length} Farben: ${folge.map(k => FARBEN[k]).join(' – ')}.\nBerühre jetzt die Lichter in dieser Reihenfolge.`); return true; }
  if (n.id?.startsWith(H15.id + '_f')) { const i = +n.id.slice(-1);
    if (f.ys_h15 === 'ok') { await say(`Das ${FARBEN[i].toLowerCase()}e Licht summt leise.`); return true; }
    if (!folge) { await say(`Ein Glanzling, der ${FARBEN[i].toLowerCase()} leuchtet. Er wartet auf etwas. Sprich zuerst mit dem Nordlichtfalter in der Mitte.`); return true; }
    if (folge[fpos] !== i) { sfx.bump(); E.shake = 0.3; folge = null; await say(`${FARBEN[i]} war falsch. Die Lichter erlöschen kurz. Sprich noch einmal mit dem Falter – er zeigt eine neue Folge.`); return true; }
    fpos++; sfx.get(); await fadeTo(0.35, 0.08, FCOL[i]); await fadeTo(0, 0.12, FCOL[i]);
    if (fpos < folge.length) { toast(`${FARBEN[i]} ✓  (${fpos}/${folge.length})`); return true; }
    folge = null; const r = (f.ys_h15 || 0) + 1;
    if (r >= 3) { f.ys_h15 = 'ok'; E.shake = 0.4; await fadeTo(0.6, 0.2, '#a8ffd8'); await fadeTo(0, 0.7, '#a8ffd8'); await say(['Dreimal richtig. Das Nordlicht über dem Eisdach wird ruhig und breit.', 'Arvid nimmt die Augen vom Himmel und sieht dich an.']); G.autosave?.(); }
    else { f.ys_h15 = r; await say(`Richtig! Runde ${r} geschafft. Sprich wieder mit dem Falter – die nächste Folge ist eine Farbe länger.`); }
    return true; }
  // Wachfeuerhalle: Flamme tragen
  if (n.id?.startsWith(H16.id + '_s')) { const i = +n.id.slice(-1), m = feuer(s);
    if (f.ys_h16 === 'ok') { await say('Die Schale brennt ruhig. Ein Zunderwelpe hat sich darin zusammengerollt.'); return true; }
    if (m >> i & 1) { flamme = FLAMME; sfx.get(); toast(`Flamme genommen: ${FLAMME} Schritte`); return true; }
    if (flamme <= 0) { await say('Eine kalte Feuerschale. Ein Zunderwelpe liegt darin und zittert. Du brauchst eine Flamme von einer brennenden Schale.'); return true; }
    flamme = FLAMME; sfx.get(); E.shake = 0.2; await fadeTo(0.4, 0.1, H16.col); await fadeTo(0, 0.3, H16.col);
    if (i === 5) { f.ys_h16 = 'ok'; await say(['Die letzte Schale fängt Feuer. Der Zunderwelpe darin gähnt und streckt sich.', 'Jetzt brennen alle. Die ganze Halle ist hell. Sigrun sieht in die Flamme, nicht zu dir.']); G.autosave?.(); }
    else { f.ys_h16 = (f.ys_h16 || 0) | 1 << i; toast(`Schale entzündet (${[1, 2, 3, 4, 5].filter(b => f.ys_h16 >> b & 1).length}/5)`); }
    return true; }
  // Unter dem Eis
  if (n.id?.startsWith('us_q') || n.id?.startsWith('uk_q')) { await say('Eine Eisqualle treibt vorbei. Ihr Licht reicht gerade bis zu deinen Händen.'); return true; }
  if (n.id === 'us_robbe') { if (!f.ys_robbe) { f.ys_robbe = true; await say(['Eine alte Firnrobbe. Sie schaut dich lange an. Dann schiebt sie mit der Schnauze etwas aus dem Schlick.']); await G.give('sternsiegel', 2, true); await say('Sie blinzelt einmal und schaut wieder ins Dunkel.'); G.autosave(); } else await say('Die Firnrobbe schaut dich an. Lange. Dann wieder ins Dunkel.'); return true; }
  if (n.id === 'uk_auge') {
    if (!f.ys_auge) { E.shake = 0.3; await say(['Eine Wand aus klarem Eis. Dahinter: etwas so Großes, dass du zuerst nur Schuppen siehst. Jede ist größer als ein Schild.', 'Dann bewegt es sich. Ein Auge, groß wie ein Boot, dreht sich zu dir. Offen. Rot gerändert. Es blinzelt nicht.', 'Über dir, durch das Eis, schimmern dreißig Wachfeuer. Jedes Mal, wenn das Lid sinken will, zuckt es zurück.', 'Der Eiswächter sieht dich an. Er sieht nicht böse aus. Er sieht aus wie jemand, der seit zwölf Wintern darum bittet, sich hinlegen zu dürfen.']);
      f.ys_auge = true; sfx.get(); await fadeTo(0.5, 0.3, '#a8d8ff'); await fadeTo(0, 0.8, '#a8d8ff'); await say('„Lösch das Feuer. Lass sie ruhn.“ – Du verstehst die achte Zeile jetzt.'); G.autosave(); }
    else await say(['Das Auge folgt dir. Offen. Müde.', 'Oben brennen die Feuer.']); return true; }
  // Kratersee
  if (n.id === 'ks_wirt') { await say('Egil: Betten haben wir. Geschlafen wird darin nicht – aber du bist ja keine von uns. Leg dich hin.', N); await fadeTo(1, 0.3); s.team.forEach(restore); s.respawn = { map: 'ks_zelt', x: 4, y: 5 }; sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'ks_hakon') { await say(f.ys_horn === 'still' ? ['Hakon: Du. … Setz dich nicht, ich hacke.', 'Hakon: Ich habe drei Tage geschlafen, nachdem du den Keil gezogen hast. Ich habe von meiner Tochter geträumt. Zum ersten Mal war sie nicht nass.', 'Hakon: Ich weiß nicht, ob du recht hattest. Aber ich hacke lieber Holz, als einen Blasebalg zu treten.'] : ['Hakon: Ich bin heraufgekommen, um nach den Feuern zu sehen. Das Horn läuft allein, der Balg hält.', 'Hakon: Du hast es mir gelassen. Ich habe seitdem jede Nacht wach gelegen und überlegt, ob das eine Gnade war.', f.ys_auge ? 'Hakon: Du warst unten. Ich seh es dir an. … Ich war auch unten. Einmal. Ich hab danach lauter geblasen.' : 'Hakon: Geh zu Sigrun. Sie redet nicht gern. Aber sie lügt nicht.'], N); return true; }
  if (n.id === 'ks_wache') { await say(f.tauchen ? ['Thrain: Du hast ein Tauchfell. Dann hat Sigrun dich hinuntergeschickt.', 'Thrain: Stell dich aufs Eis, vor ein Loch, drück A. Und komm wieder herauf. Das ist der wichtigere Teil.'] : ['Thrain: Der See ist unser. Angeln darfst du. Hinunter darf nur, wen Sigrun schickt.', 'Thrain: Frag nicht, was da unten ist. Frag Sigrun.'], N); return true; }
  if (n.id === 'ks_kind') { await say(['Runa: Ich bin hier oben geboren. Ich heiße wie ein Feuer! Oder das Feuer heißt wie ich, das weiß keiner mehr.', 'Runa: Ich darf nachts Holz nachlegen. Aber ich schlaf immer ein. Dann schimpft keiner. Komisch, oder?'], N); return true; }
  if (n.id === 'ks_alt') { await say(['Jorunn: Dreißig Feuer, drei Fuhren Holz am Tag. Das Holz kommt von unten. Der Wald bei Fjordholm ist halb so groß wie vor zwölf Wintern.', f.ys_auge ? 'Jorunn: Du hast ihn gesehen. Dann weißt du, warum ich seit Jahren jede Fuhre ein bisschen kleiner mache. Es merkt keiner. Ich hoffe, er merkt es.' : 'Jorunn: Ich trage es trotzdem herauf. Man hört nicht einfach mit etwas auf, wofür man so viel getragen hat.'], N); return true; }
  if (n.id === 'hw_vetle' && f.ys_vetle) { await say(!f.ys_gipfelsteig ? ['Vetle: Der Steig ist frei. Ich habe heute Morgen selbst die erste Schaufel genommen. Sie haben mich nach der dritten weggeschickt.', 'Vetle: Er beginnt am Nordrand, hinter diesem Haus. Auf halber Höhe hütet Arvid die siebte Zeile. Oben, am Kratersee, die Wachenden die achte.'] : !f.orden_16 ? ['Vetle: Arvid, dann Sigrun. Sie wird dich hassen, bevor sie dich anhört. Ich habe ihr damals die erste Zeile vorgesungen. Ihr zuerst.'] : ['Vetle: Acht Zeilen. „Lösch das Feuer. Lass sie ruhn.“ Ich habe sie zwölf Winter lang jeden Abend still gelesen.', 'Vetle: Wenn Sigrun dich fragt, was du tun würdest – antworte nicht für mich. Antworte für dich.'], N); return true; }
  if (n.id === 'ragna' && f.ys_vetle) {
    if (!f.orden_15) await say(['Ragna: Der Gipfelsteig ist frei, höre ich. „Oben gesungen“ – dann gehst du nach oben.', 'Ragna: Arvid in der Nordlichthalle ist ein alter Freund. Er redet wenig und schaut viel. Hör ihm zu.'], N);
    else if (!f.orden_16) await say(['Ragna: „Das Licht am Himmel ist ihr Atem.“ Sieben. Die achte liegt bei den Wachenden selbst.', 'Ragna: Sigrun ist keine Feindin. Sie hat nur mehr verloren als ich. Sei ehrlich zu ihr.'], N);
    else if (!f.ys_auge) await say('Ragna: Sie hat dir ein Tauchfell gegeben? Dann will sie, dass du ihn siehst. Geh. Ich habe ihn nie gesehen. Ich glaube, ich hätte es tun sollen.', N);
    else await say(['Ragna: Acht Zeilen. Und du hast ihm ins Auge gesehen.', 'Ragna: Wer wacht, der friert. Wer schläft, der hält. Ein Licht für jeden. Der Berg behält. Was steht, zerbricht. Der Wind trägt fort. Wer schläft, träumt den Sommer her. Das Licht am Himmel ist ihr Atem. Lösch das Feuer. Lass sie ruhn.', 'Ragna: Es ist ein Schlaflied. Es war immer ein Schlaflied. Ich rufe den Rat zusammen – ganz Ysmar muss das entscheiden, nicht du allein und nicht ich.', `Zeilen des Lieds unter dem Eis: ${ysOrden(s)}/8`], N);
    return true; }
  return false;
}
