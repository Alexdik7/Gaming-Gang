// Welt 2 – Ysmar, Etappe W2.3 (docs/WELTEN.md): Erzhalle (Echo-Rätsel) in Glimmvik, neue Funktion Eisfischen,
// Stollen von Glimmvik mit dem Großen Horn der Wachenden (Entscheidung flags.ys_horn), Reusvik am Spiegelsee, Reusenhalle (Strömung).
// Die Hallen hängen sich in YS_HALLEN (ysmar2.js) ein; Kampf und Orden laufen dort, hier stehen nur Rätsel, Texte und Karten.
import { say, ask, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from './maps.js';
import { SCHNEE } from './ysmar.js';
import { YS_HALLEN, ysOrden } from './ysmar2.js';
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
const pupil = (A, i, x, y, dir) => { const [name, look, team, reward, pre, lose] = A.pupils[i]; return { id: A.id + '_p' + i, look, x, y, dir, name, sight: 4, trainer: { team, reward, pre, lose, after: `${name.split(' ')[1]}: Geh nur. ${A.boss.name.split(' ')[1]} wartet.` } }; };
const echo = s => (typeof s.flags.ys_h11 === 'string' && s.flags.ys_h11[0] === 'e' ? s.flags.ys_h11.slice(1).split(':') : null);

const H11 = { n: 11, id: 'ys_halle11', name: 'Erzhalle', orden: 'Erzorden', stein: 'felsstein', col: '#c8b490', town: 'glimmvik', back: [18, 19],
  lied: 'Dritte Zeile: „Der Berg behält, was man ihm sagt.“',
  riddle: 'Roher Fels, in dem jedes Wort zurückkommt: eine Halle des Typs Fels.\nDrei Schächte, drei Echos. Ruf hinein und zähl, wie oft der Berg antwortet.\nRuf dann der Reihe nach: erst in den Schacht mit einem Echo, dann zwei, dann drei.',
  pupils: [['Hauerin Sigga', 'ys_frau', [['eiszapf', 44], ['stollenmolch', 44]], 1900, 'Sigga: Nicht so laut! Hier drin kommt alles dreimal zurück. Auch Niederlagen. Ich zeig dir, wie das klingt!', 'Verloren. Verloren. Verloren. Ja, danke, Berg.'], ['Steiger Orm', 'ys_mann', [['zottel', 45], ['grubenflatter', 45]], 2000, 'Orm: Bjarki sagt, wer den Berg nicht hört, soll nicht in ihm graben. Hörst du ihn? Dann hör auch mich!', 'Der Berg hat dich gehört. Ich auch.']],
  boss: { name: 'Hallenmeister Bjarki', look: 'ys_mann', team: [['eiszapf', 46], ['zottel', 46], ['schollenkneifer', 46], ['stollenmolch', 47], ['eiszapf', 48]], reward: 4200, epic: true, pre: 'Bjarki: Dreimal gerufen, dreimal richtig gehört. Die meisten rufen nur. Jetzt hör zu, was meine Mythen zu sagen haben.', lose: 'Der Berg behält das. Ich auch.' },
  sperre: s => (s.flags.ys_h11 === 'ok' ? null : 'Bjarki: Noch nicht. Ruf in die drei Schächte – erst der mit einem Echo, dann zwei, dann drei. Die Tafel erklärt es.'),
  reden: () => ['Bjarki: Dreißig Jahre hat der Berg geknackt, wie ein Berg eben knackt. Seit dem Horn summt er. Meine Leute schlafen schlecht.', 'Bjarki: Ich habe nichts gegen die Wachenden. Ich habe etwas gegen ein Horn in MEINEM Stollen.'],
  async nach(G, N) { const f = G.state.flags; f.eisbohrer = true; sfx.get();
    await say(['Bjarki: Und noch etwas. Hinter dem Stollen liegt der Spiegelsee. Die Leute von Reusvik leben von dem, was unter dem Eis schwimmt.', 'Bjarki gibt dir eine EISANGEL: einen Handbohrer, eine kurze Rute, eine Schnur aus Zottelhaar.', 'Bjarki: Stell dich auf dem Eis vor ein Loch und drück A. Unter dem Eis gibt es Mythen, die du sonst nirgends findest.'], N);
    await say(['Bjarki: Ragna sammelt die Zeilen. Meine Halle hütet die dritte:', H11.lied, 'Bjarki: Der Berg behält es. Deshalb wird das Horn im Stollen jede Nacht lauter – der Fels gibt jeden Ton zurück und legt ihn auf den nächsten.', 'Bjarki: Meine Leute lassen dich jetzt durch. Geh hinein. Hör es dir an. Und dann entscheide, was du Ragna sagst.'], N); } };
const H12 = { n: 12, id: 'ys_halle12', name: 'Reusenhalle', orden: 'Reusenorden', stein: 'flutstein', col: '#3a9cf0', town: 'reusvik', back: [6, 21],
  lied: 'Vierte Zeile: „Was fließt, kommt an. Was steht, zerbricht.“',
  riddle: 'Wasser, das nie stillsteht: eine Halle des Typs Flut.\nDie Strömung trägt dich in Pfeilrichtung, bis du festen Boden erreichst.\nLies die Pfeile, bevor du hineinsteigst. Ziel ist die Lücke in der Mauer.',
  pupils: [['Reusenflechter Kol', 'ys_mann', [['eisstint', 48], ['schollenkneifer', 48]], 2200, 'Kol: Ich bin heute viermal im Kreis getrieben. Ich brauche etwas, das sich NICHT bewegt. Steh still und kämpf!', 'Jetzt dreht sich alles wieder.'], ['Eisfischerin Una', 'ys_frau', [['frostflosse', 48], ['lochaal', 49]], 2300, 'Una: Ran sagt, wer gegen die Strömung schwimmt, wird müde, und wer mit ihr schwimmt, kommt an. Ich bin die Strömung!', 'Du bist angekommen. Glückwunsch.']],
  boss: { name: 'Hallenmeisterin Ran', look: 'ys_frau', wx: 'regen', team: [['frostflosse', 50], ['eisstint', 50], ['lochaal', 51], ['flockenfink', 51], ['schollenkneifer', 53]], reward: 4600, epic: true, pre: 'Ran: Du hast dich tragen lassen, statt zu kämpfen. Das können hier oben die wenigsten. Jetzt kämpfen wir trotzdem.', lose: 'Was fließt, kommt an. Du bist angekommen.' },
  reden: s => (s.flags.ys_horn === 'still' ? ['Ran: Seit das Horn im Stollen schweigt, knackt der See nachts. Feine Risse, vom Ufer bis zur Mitte.', 'Ran: Meine Fischer haben Angst. Ich sage ihnen: Eis, das nie knackt, bricht irgendwann auf einmal. Das hier ist das bessere Geräusch.'] : ['Ran: Das Horn klingt noch, also hält das Eis. Sagen die Wachenden. Ich sage: Der See ist seit zwölf Wintern nicht mehr aufgegangen, und die Fische werden jedes Jahr weniger.', 'Ran: Etwas, das nie taut, lebt auch nicht.']),
  async nach(G, N) { const s = G.state;
    await say(['Ran: Du sammelst die Zeilen für Ragna. Meine Halle hütet die vierte:', H12.lied, 'Ran: Hör sie dir zusammen an. Wer wacht, der friert. Ein Licht für jeden. Der Berg behält. Was steht, zerbricht.', 'Ran: Das ist kein Lied über Wächter. Das ist eine Warnung AN die Wächter – oder von ihnen. Vier Zeilen fehlen noch. Sie liegen weiter im Norden, hinter dem See, wo das Eis nie getaut ist.', s.flags.ys_horn === 'still' ? 'Ran: Und danke. Für das Horn. Auch wenn es dir hier nicht jeder dankt.' : 'Ran: Und das Horn im Stollen … du hast es klingen lassen. Ich verstehe, warum. Ich hätte es nicht getan.'], N); } };
YS_HALLEN.push(H11, H12);

// ---------------------------------------------------------------- Glimmvik: Erzhalle, Stollen geöffnet
{ const T = MAPS.glimmvik; set('glimmvik', 17, 20, '.'); set('glimmvik', 0, 12, '=='); set('glimmvik', 1, 12, '==');
  const st = T.things.find(o => o.t === 'stove'); if (st) { st.x = 21; st.y = 21; } const idun = T.npcs.find(n => n.id === 'gv_wache'); if (idun) { idun.x = 22; idun.y = 21; } const tove = T.npcs.find(n => n.id === 'gv_kind'); if (tove) { tove.x = 15; tove.y = 20; }
  T.houses.push({ x: 16, y: 15, w: 5, h: 4, door: 2, roof: '#8a7a68', wall: '#d8ccb8', to: H11.id, tx: 5, ty: 9 });
  T.things.push({ t: 'sign', x: 21, y: 19, text: 'ERZHALLE\nArena von Glimmvik. Wer das Echo des Berges richtig zählt, darf um den Orden kämpfen.' });
  const sg = T.things.find(o => o.t === 'sign' && o.text.startsWith('ZUM STOLLEN')); if (sg) sg.text = 'ZUM STOLLEN\nBetreten nur mit dem Erzorden. Lampe mitnehmen. Nicht pfeifen – der Berg pfeift zurück.';
  T.exits.push({ x: 12, y: 0, w: 2, to: 'stollen', tx: 11, ty: 28, gate: s => !!s.flags.orden_11, gateDeny: 'Zwei Bergleute versperren den Stolleneingang: „Befehl von Bjarki. Hier geht nur rein, wer seinen Erzorden trägt. Die Erzhalle steht im Südosten der Stadt, das graue Dach.“' });
  MAPS[H11.id] = { name: H11.name, indoor: true, welt: 2, tint: [228, 214, 194], music: 'arena', seed: 530, rows: room(11, 11, 'x'), back: { to: 'glimmvik', x: H11.back[0], y: H11.back[1] },
    things: [{ t: 'sign', x: 4, y: 7, text: H11.riddle }, { t: 'lamp', x: 1, y: 1 }, { t: 'lamp', x: 9, y: 1 }, { t: 'rock', x: 0, y: 9 }, { t: 'rock', x: 10, y: 9 }],
    npcs: [{ id: H11.id + '_boss', look: H11.boss.look, x: 5, y: 1, dir: 'down', name: H11.boss.name }, pupil(H11, 0, 1, 6, 'right'), pupil(H11, 1, 9, 5, 'left'),
      ...[2, 5, 8].map((x, i) => ({ id: H11.id + '_e' + i, beast: 'zapfenwicht', x, y: 3, name: 'Echoschacht' }))] };
}
// ---------------------------------------------------------------- Stollen von Glimmvik: dunkel, Begegnungen auf jedem Schritt
{ const g = mk(24, 30, 'X'); R(g, 11, 22, 2, 8, 'x'); R(g, 4, 22, 9, 2, 'x'); R(g, 4, 14, 2, 10, 'x'); R(g, 4, 14, 12, 2, 'x'); R(g, 14, 8, 8, 8, 'x'); R(g, 17, 2, 1, 6, 'x'); R(g, 11, 2, 7, 2, 'x'); R(g, 11, 0, 2, 3, 'x');
  MAPS.stollen = { name: 'Stollen von Glimmvik', sub: 'Ysmar – wo der Berg summt', indoor: true, welt: 2, tint: [200, 196, 214], dunkel: () => false, music: 'moor', seed: 531, rows: done(g), wild: 'stollen', wildAll: 0.05,
    things: [{ t: 'lamp', x: 12, y: 26 }, { t: 'lamp', x: 10, y: 22 }, { t: 'lamp', x: 4, y: 20 }, { t: 'lamp', x: 10, y: 14 }, { t: 'lamp', x: 14, y: 12 }, { t: 'lamp', x: 21, y: 15 }, { t: 'lamp', x: 13, y: 2 },
      { t: 'machine', x: 15, y: 9, text: 'Das Große Horn. Ein Rohr aus Walknochen und Kupfer, so lang wie ein Boot, in den Fels gekeilt. Ein Blasebalg treibt es an. Der Ton geht nicht durch die Ohren – er geht durch die Füße.' },
      { t: 'stove', x: 20, y: 9, text: 'Ein Wachfeuer. Daneben liegen Decken, ein Kochtopf, ein Brettspiel. Hier wohnt jemand.' },
      { t: 'sign', x: 10, y: 28, text: 'STOLLEN VON GLIMMVIK\nNorden: Reusvik am Spiegelsee. In den Gängen leben Mythen – sie zeigen sich bei jedem Schritt.' }],
    npcs: [
      { id: 'st_t1', look: 'ys_mann', x: 8, y: 22, dir: 'down', name: 'Hauer Sten', sight: 1, trainer: { team: [['stollenmolch', 46], ['eiszapf', 46]], reward: 2000, pre: 'Sten: Halt! … Ach, ein Mensch. Ich dachte, der Berg hätte was gesagt. Egal – kämpf, das beruhigt.', lose: 'Besser. Jetzt summt nur noch der Fels.', after: 'Sten: Weiter hinten wird es lauter. Da haben die Wachenden ihr Lager. Bjarki hat uns verboten, hinzugehen. Wir gehen trotzdem. Die haben Suppe.' } },
      { id: 'st_t2', look: 'ys_frau', x: 4, y: 18, dir: 'right', name: 'Wachende Yrsa', sight: 1, trainer: { team: [['grubenflatter', 46], ['dochtling', 47], ['zottel', 47]], reward: 2200, pre: 'Yrsa: Du kommst von Ragna. Du willst das Horn. Dann musst du an mir vorbei – und ich habe seit zwölf Wintern nicht geschlafen!', lose: 'Ich bin … so müde.', after: 'Yrsa: Hakon steht am Horn. Er hat es gebaut. Er hat beim Tauwetter mehr verloren als wir alle zusammen. Sei nicht grob zu ihm.' } },
      { id: 'st_hakon', look: 'ys_seemann', x: 17, y: 7, dir: 'down', name: 'Feuermeister Hakon', show: s => !s.flags.ys_horn },
    ],
    exits: [{ x: 11, y: 29, w: 2, to: 'glimmvik', tx: 12, ty: 1 }, { x: 11, y: 0, w: 2, to: 'reusvik', tx: 13, ty: 28 }] }; }
// ---------------------------------------------------------------- Reusvik am Spiegelsee: Eisfischen
{ const g = mk(28, 30); border(g, 'P', 'T'); R(g, 13, 14, 2, 16, '='); R(g, 4, 22, 20, 2, '='); g[21][6] = '='; g[21][20] = '=';
  R(g, 3, 3, 22, 10, 'e'); for (const [x, y] of [[7, 5], [12, 7], [18, 5], [21, 9], [9, 10], [15, 10], [4, 8]]) g[y][x] = '~'; for (const [x, y] of [[5, 6], [10, 4], [16, 8], [20, 6], [13, 11], [8, 8], [22, 4], [17, 11], [6, 11]]) g[y][x] = 'X';
  R(g, 3, 25, 6, 3, ':'); R(g, 19, 25, 6, 3, ':'); R(g, 3, 14, 5, 2, ':'); R(g, 20, 14, 5, 2, ':');
  for (const [x, y] of [[10, 16], [17, 15], [11, 26], [16, 27], [24, 20], [3, 21]]) g[y][x] = 'P';
  MAPS.reusvik = ys({ name: 'Reusvik', sub: 'Ysmar – am Spiegelsee', rows: done(g), seed: 532, music: 'town', glatt: true, wild: 'reusvik', fisch: WILD.reusvik_eis,
    houses: [{ x: 4, y: 17, w: 5, h: 4, door: 2, roof: '#3a9cf0', wall: '#e0ecf4', to: H12.id, tx: 6, ty: 13 }, { x: 18, y: 17, w: 5, h: 4, door: 2, roof: '#8a4a3a', wall: '#d8c8b0', to: 'rv_gasthof', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 15, y: 26, text: 'REUSVIK AM SPIEGELSEE\n„Was fließt, kommt an.“' }, { t: 'sign', x: 9, y: 21, text: 'REUSENHALLE\nArena von Reusvik. Wer sich von der Strömung zu Ran tragen lässt, darf um den Orden kämpfen.' },
      { t: 'sign', x: 15, y: 14, text: 'SPIEGELSEE\nBlankes Eis – nur mit Schlitten. An den Löchern beißt es: Stell dich auf dem Eis davor und drück A (Eisangel nötig).' },
      { t: 'sign', x: 12, y: 2, text: 'Hinter dem See: DAS EWIGE EIS\nKein Weg. Noch nicht. (Die Geschichte von Ysmar geht hier bald weiter.)' }, { t: 'lamp', x: 12, y: 16 }, { t: 'lamp', x: 15, y: 21 }, { t: 'lamp', x: 12, y: 24 }, { t: 'crate', x: 16, y: 13 }, { t: 'crate', x: 11, y: 13 }],
    npcs: [
      { id: 'rv_fischer', look: 'ys_mann', x: 10, y: 14, dir: 'up', name: 'Eisfischer Gorm' },
      { id: 'rv_kind', look: 'ys_kind', x: 16, y: 24, dir: 'down', name: 'Ylvi', wander: 2 },
      { id: 'rv_alt', look: 'ys_frau', x: 11, y: 21, dir: 'down', name: 'Netzmacherin Hild' },
    ],
    exits: [{ x: 13, y: 29, w: 2, to: 'stollen', tx: 11, ty: 1 }] });
  MAPS[H12.id] = { name: H12.name, indoor: true, welt: 2, raetsel: true, tint: [198, 226, 248], music: 'arena', seed: 533, back: { to: 'reusvik', x: H12.back[0], y: H12.back[1] },
    rows: ['WWWWWWWWWWWWW', 'xxxxxxxxxxxxx', 'XXXXXXxXXXXXX', 'X31xx4xxXx124', '31114142xx3X4', 'X2x4133X3XX14', '23xx212211x24', '12x32x3x1xXx4', '1X34x1X433141', '442x3X2XXX244', 'X1xX423344x11', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxmxxxxxx'],
    things: [{ t: 'sign', x: 8, y: 12, text: H12.riddle }, { t: 'lamp', x: 0, y: 1 }, { t: 'lamp', x: 12, y: 1 }, { t: 'lamp', x: 0, y: 13 }, { t: 'lamp', x: 12, y: 13 }],
    npcs: [{ id: H12.id + '_boss', look: H12.boss.look, x: 6, y: 1, dir: 'down', name: H12.boss.name }, pupil(H12, 0, 2, 12, 'right'), pupil(H12, 1, 10, 11, 'left')] };
  MAPS.rv_gasthof = { name: 'Gasthof Zum Vollen Netz', indoor: true, welt: 2, seed: 534, rows: room(9, 8), back: { to: 'reusvik', x: 20, y: 21 }, things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'bed', x: 8, y: 1 }, { t: 'table', x: 5, y: 4 }, { t: 'stove', x: 4, y: 0 }], npcs: [{ id: 'rv_wirt', look: 'ys_frau', x: 1, y: 1, dir: 'down', name: 'Wirtin Jorid' }] };
  TRAVEL.push(['reusvik', 13, 20, 'Reusvik (Ysmar)']);
}
export function onMap(G, id) { if (id === 'reusvik') { G.state.flags.ys_reusvik = true; (G.state.visited ||= {}).reusvik = 1; } }
export function goal(s) {
  const f = s.flags; if (f.welt !== 2 || !f.orden_10) return null;
  if (!f.orden_11) return { t: 'Die Erzhalle', d: 'Der Stollen hinter Glimmvik ist offen, aber Bjarkis Bergleute lassen nur durch, wer den Erzorden trägt. Die Erzhalle steht im Südosten von Glimmvik (graues Dach).' };
  if (!f.ys_horn) return { t: 'Das Große Horn', d: 'Im Stollen nördlich von Glimmvik haben die Wachenden ihr Lager. Dort steht das Horn, das den Berg summen lässt.' };
  if (!f.ys_reusvik) return { t: 'Zum Spiegelsee', d: 'Am Nordausgang des Stollens liegt Reusvik am Spiegelsee. Mit der Eisangel kannst du dort an den Eislöchern fischen.' };
  if (!f.orden_12) return { t: 'Die Reusenhalle', d: 'Hallenmeisterin Ran in der Reusenhalle von Reusvik (blaues Dach) hütet die vierte Zeile des Lieds unter dem Eis.' };
  return { t: 'Das Lied unter dem Eis (4/8)', d: 'Vier Zeilen kennst du. Die übrigen liegen hinter dem Spiegelsee im Ewigen Eis – der Weg dorthin öffnet sich bald; die Geschichte von Ysmar geht weiter.' };
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  if (n.id?.startsWith(H11.id + '_e')) { const i = +n.id.slice(-1);
    if (f.ys_h11 === 'ok') { await say('Der Schacht ist still. Der Berg hat genug gehört.'); return true; }
    let q = echo(s); if (!q) { const P = ['123', '132', '213', '231', '312', '321']; q = [P[Math.floor(Math.random() * 6)], '0']; }
    const cnt = +q[0][i], pos = +q[1]; sfx.bump(); E.shake = 0.12 * cnt;
    await say(`Du rufst in den Schacht. Der Berg antwortet: ${['„Ho!“', '„Ho! … Ho!“', '„Ho! … Ho! … Ho!“'][cnt - 1]}  (${cnt} Echo${cnt > 1 ? 's' : ''})`);
    if (cnt === pos + 1) { if (pos + 1 >= 3) { f.ys_h11 = 'ok'; sfx.get(); E.shake = 0.5; await fadeTo(0.4, 0.2, H11.col); await fadeTo(0, 0.5, H11.col); await say('Eins, zwei, drei. Der ganze Berg brummt einmal tief – und vor Bjarki fällt der Steinriegel.'); } else { f.ys_h11 = 'e' + q[0] + ':' + (pos + 1); toast(`Der Berg merkt es sich (${pos + 1}/3)`); } }
    else { f.ys_h11 = 'e' + q[0] + ':0'; if (pos > 0) toast('Falsche Reihenfolge – der Berg fängt von vorn an'); else toast(`Gemerkt: ${cnt} Echo${cnt > 1 ? 's' : ''}. Fang mit dem Schacht an, der nur einmal antwortet.`); }
    return true; }
  if (n.id === 'st_hakon') {
    if (!f.ys_hakon) { await say(['Hakon: Bleib stehen. Hinter mir steht das Horn, und an das Horn kommt keiner.', 'Hakon: Ich habe es gebaut. Zwölf Winter her. In der Nacht nach dem Tauwetter, als der Fjord das Unterdorf geholt hat. Meine Frau. Meine Tochter. Das Haus.', 'Hakon: Der Wächter unter dem Berg war eingeschlafen. Also habe ich etwas gebaut, das ihn weckt. Und er hält das Eis seitdem. Jeden Tag. Sag mir, was daran falsch ist.'], N);
      if (!await ask('Hakon: Du willst trotzdem vorbei? Dann zeig mir, dass du weißt, was du tust. (Kampf beginnen?)', N)) return true;
      if (!await G.duel({ name: 'Feuermeister Hakon', look: 'ys_seemann', team: [['dochtling', 47], ['grubenflatter', 48], ['stollenmolch', 48], ['firneule', 49]], reward: 3000, epic: true, lose: 'Ich bin … zu müde für das hier.' })) return true;
      f.ys_hakon = true; s.team.forEach(restore); G.autosave(); }
    await say(['Hakon tritt zur Seite. Der Blasebalg hebt und senkt sich. Der Ton steht im Raum wie eine Wand.', 'Hakon: Da ist es. Ein Keil hält den Balg. Zieh ihn, und es ist still. Nach zwölf Wintern.', 'Hakon: Ich halte dich nicht auf. Ich kann nicht mehr. Aber ich sage dir: Wenn er einschläft und das Eis loslässt, dann warst du es.'], N);
    const c = await choose(['Den Keil ziehen – das Horn verstummt', 'Den Keil lassen – das Horn klingt weiter', 'Noch nicht entscheiden'], { title: 'Das Große Horn', cancel: true, w: 220 }); if (c === null || c === 2) return true;
    f.ys_horn = c === 0 ? 'still' : 'laut'; sfx.get(); E.shake = 0.6; await fadeTo(0.6, 0.3, c === 0 ? '#000' : '#ffc050'); await fadeTo(0, 0.8, c === 0 ? '#000' : '#ffc050');
    if (c === 0) await say(['Du ziehst den Keil. Der Balg fällt zusammen. Der Ton reißt ab.', 'Stille. Zum ersten Mal seit zwölf Wintern. Dann, tief unten: ein langes Ausatmen. Der Fels knackt – wie ein Berg eben knackt.', 'Hakon setzt sich neben das Feuer. Er sagt nichts. Nach einer Weile schläft er ein.']);
    else await say(['Du lässt den Keil, wo er ist. Der Ton geht weiter durch deine Füße.', 'Hakon: … Danke. Ich weiß, dass Ragna das nicht hören will.', 'Hakon: Geh durch. Am See fragst du Ran nach der vierten Zeile. Vielleicht steht darin, wer von uns recht hat.']);
    W.npcs = W.npcs.filter(x => x !== n); G.autosave(); return true; }
  if (n.id === 'ragna' && f.orden_10) {
    if (!f.orden_11) await say(['Ragna: Der Rat hat zugestimmt: Der Stollen von Glimmvik ist offen. Bjarkis Leute bewachen ihn – hol dir zuerst seinen Orden in der Erzhalle.', 'Ragna: Und frag ihn nach der dritten Zeile.'], N);
    else if (!f.ys_horn) await say('Ragna: Ein Horn im Stollen? Das erklärt das Summen. Geh hinein. Was du dort tust, entscheidest du – ich war nicht dabei, als das Unterdorf ertrank.', N);
    else if (!f.orden_12) await say(f.ys_horn === 'still' ? ['Ragna: Du hast es zum Schweigen gebracht. Gut. Oder schlimm. Wir werden es am Eis sehen.', 'Ragna: Hinter dem Stollen liegt Reusvik. Ran hütet die vierte Zeile.'] : ['Ragna: Du hast es klingen lassen. Ich hätte anders entschieden. Aber ich habe auch niemanden verloren.', 'Ragna: Hinter dem Stollen liegt Reusvik. Ran hütet die vierte Zeile.'], N);
    else await say(['Ragna: Vier Zeilen. Wer wacht, der friert. Ein Licht für jeden. Der Berg behält. Was steht, zerbricht.', 'Ragna: Die andere Hälfte liegt im Ewigen Eis. Dorthin ist seit Menschengedenken niemand gegangen. Ruh dich aus. Ich lasse den Weg erkunden.', `Zeilen des Lieds unter dem Eis: ${ysOrden(s)}/8`], N);
    return true; }
  if (n.id === 'rv_wirt') { await say('Jorid: Fischsuppe steht auf dem Ofen, Decken liegen am Feuer. Frag nicht, was drin ist. Es ist Fisch.', N); await fadeTo(1, 0.3); s.team.forEach(restore); s.respawn = { map: 'rv_gasthof', x: 4, y: 5 }; sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'rv_fischer') { await say(f.eisbohrer ? ['Gorm: Eine Eisangel von Bjarki? Dann weißt du ja, wie es geht: aufs Eis, vor ein Loch, A.', 'Gorm: Nachts beißen die Aale. Die großen stehen ganz unten und kommen nur selten. Geduld.'] : ['Gorm: Ohne Eisangel schaust du nur in ein Loch. Bjarki in Glimmvik gibt eine heraus, wenn du seinen Orden trägst.'], N); return true; }
  if (n.id === 'rv_kind') { await say(['Ylvi: Ich kann übers Eis rutschen, ohne umzufallen! Bis zum Stein und zurück!', 'Ylvi: Papa sagt, früher konnte man im Sommer im See schwimmen. Das glaub ich nicht. Wo soll denn da das Eis hin?'], N); return true; }
  if (n.id === 'rv_alt') { await say(f.ys_horn === 'still' ? ['Hild: Hörst du? Der See knackt wieder. Das hat er zuletzt getan, als ich ein Mädchen war.', 'Hild: Die Jungen fürchten sich. Ich finde, es klingt wie jemand, der sich endlich streckt.'] : ['Hild: Jedes Jahr flechte ich die Reusen enger. Jedes Jahr ist weniger drin.', 'Hild: Ein See, der nie auftaut, ist wie ein Netz, das man nie einholt. Irgendwann ist nichts mehr da, was sich lohnt.'], N); return true; }
  return false;
}
