// Welt 3 – Solmere, Etappe W3.5 (docs/WELTEN.md): Aufstieg zum Sonnentempel. Sonnentreppe (Tor am Glockenfels mit orden_22), Pilgerstation Hochrast
// mit der Zenithalle (Tragjoch ausgleichen: Bitmaske so_h23, Steine 7/5/4/3/2/1, rechts müssen 11 liegen), Rußglas als neue Funktion
// (an Lichtflecken zu Solvane hinaufsehen: flags.russglas, so_blick1–3), Lichttreppe, Tempelhof mit dem Abendgarten
// (vier Fragen zur Geschichte: Bitmaske so_h24). Der Sonnentempel selbst bleibt bis W3.6 verschlossen.
import { say, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from './maps.js';
import { so } from './solmere.js';
import { SO_HALLEN, pupil, hall } from './solmere2.js';
import './solmere4.js';
import { restore, mkMon } from '../data/mon.js';
import { TRAVEL } from '../story/kap3.js';

const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const border = (g, c, alt) => { const h = g.length, w = g[0].length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) g[y][x] = alt && (x * 7 + y * 13) % 5 === 0 ? alt : c; };
const done = g => g.map(r => r.join(''));
const room = (w, h) => { const r = mk(w, h, 'o'); r[0].fill('W'); r[h - 1][w >> 1] = 'm'; return done(r); };
const set = (id, y, x, c) => { const r = MAPS[id].rows; r[y] = r[y].slice(0, x) + c + r[y].slice(x + c.length); };

const LAST = [7, 5, 4, 3, 2, 1], joch = s => (typeof s.flags.so_h23 === 'number' ? s.flags.so_h23 : 0), rechts = m => LAST.reduce((a, w, i) => a + (m >> i & 1 ? w : 0), 0);
const FRAGEN = [
  ['Wer hat Solvane zuerst gebeten?', ['Die Glöckner', 'Ein Kind', 'Der Rat der Brunnen'], 1, 'Leila. Sie war sieben.'],
  ['Warum ist er stehen geblieben?', ['Er ist eingeschlafen', 'Er war zu müde', 'Die Stadt hat ihn darum gebeten'], 2, 'Wir haben gebeten. Er hat es getan.'],
  ['Was hat das Land danach getan?', ['Es hat gedankt', 'Es hat vergessen', 'Es hat ihn abgelöst'], 1, 'Vergessen. Mit Absicht.'],
  ['Was tut er seit hundert Jahren?', ['Er hält', 'Er schläft', 'Er wartet auf den Abend'], 0, 'Er hält. Und keiner hat gefragt, wie lange noch.'],
];
const blicke = s => [1, 2, 3].filter(k => s.flags['so_blick' + k]).length;

SO_HALLEN.push(
  { n: 23, id: 'so_halle23', name: 'Zenithalle', orden: 'Zenitorden', stein: 'glutstein', col: '#ff9040',
    stunde: 'Siebte Stunde: „Er hält. Seit hundert Jahren hält er.“',
    riddle: 'Unter dem höchsten Punkt der Sonne: eine Halle des Typs Glut.\nSechs Steinträger tragen 7, 5, 4, 3, 2 und 1 Zentner. Alle stehen am linken Ende des Tragjochs.\nSchick so viele nach rechts, dass beide Seiten GLEICH schwer sind. Erst dann hält das Joch – und Kamal kämpft.',
    pupils: [['Lastträger Hakim', 'so_mann', [['glutskarab', 96], ['hoeckerling', 96], ['sonnenfenn', 96]], 5800, 'Hakim: Ich trage Wasser die Treppe hoch. Jeden Tag. Vierhundert Stufen. Ein Kampf ist für mich eine PAUSE!', 'Pause vorbei.'], ['Jochmeisterin Selma', 'so_frau', [['sonnenskarab', 97], ['karawan', 97]], 5900, 'Selma: Ein Joch verzeiht nichts. Ein Zentner zu viel links, und du läufst im Kreis. Mal sehen, wohin du läufst.', 'Geradeaus. Über mich drüber.']],
    boss: { name: 'Hallenmeister Kamal', look: 'so_waechter', team: [['sonnenfenn', 96], ['vulkanlurch', 96], ['aschenkaiser', 97], ['mittagswaran', 97], ['sonnenskarab', 99]], reward: 10800, epic: true, pre: 'Kamal: Elf links, elf rechts. Jetzt weißt du, wie sich das anfühlt, wenn etwas im Gleichgewicht ist. Er weiß es seit hundert Jahren nicht mehr.', lose: 'Gut getragen. Setz ab.' },
    sperre: s => (s.flags.so_h23 === 'ok' ? null : `Kamal: Das Joch hängt schief. Links ${22 - rechts(joch(s))}, rechts ${rechts(joch(s))}. Erst wenn es hält.`),
    reden: () => ['Kamal: Wir tragen hier alles hinauf. Wasser, Brot, Öl. Ich habe mit vierzehn angefangen. Mein Rücken ist der eines Achtzigjährigen.', 'Kamal: Und ich darf abends absetzen. Verstehst du jetzt, was die siebte Stunde sagt?'],
    async nach(G, N) { const f = G.state.flags; f.russglas = true; sfx.get();
      await say(['Kamal gibt dir ein RUSSGLAS: eine Scheibe, über einer Öllampe geschwärzt.', 'Kamal: Auf der Lichttreppe über uns gibt es drei Stellen, an denen das Licht senkrecht herunterfällt. Wir nennen sie Lichtflecke.', 'Kamal: Stell dich hinein, halt das Glas vors Auge – und sieh hinauf. Die Gärtnerinnen am Tempel lassen niemanden vor, der ihn nicht angesehen hat. Dreimal.'], N);
      await say(['Kamal: Meine Halle hütet die siebte Stunde:', this.stunde, 'Kamal: Keine Bitte mehr, kein Vergessen, kein Wecken. Nur das. Er hält.', 'Kamal: Die Leute unten glauben, die Sonne stehe still. Tut sie nicht. Sie zieht – jeden Augenblick will sie weiter. Er hält dagegen.'], N); } },
  { n: 24, id: 'so_halle24', name: 'Abendgarten', orden: 'Abendorden', stein: 'florastein', col: '#c890d0',
    stunde: 'Achte Stunde: „Sag ihm, dass er absetzen darf.“',
    riddle: 'Der einzige Garten von Solmere, mit Tüchern beschattet: eine Halle des Typs Flora.\nVier Gärtnerinnen, vier Beete, vier Fragen. Die Antworten hast du unterwegs gesammelt.\nEin Beet blüht nur für die Wahrheit.',
    pupils: [['Gärtnerin Iman', 'so_frau', [['abendbluete', 97], ['palmwedler', 97], ['schattenstachel', 97]], 6000, 'Iman: Jede Pflanze hier trage ich zweimal am Tag in den Schatten und wieder heraus. Tritt auf eine, und ich trage DICH raus!', 'Ich gieße dann mal weiter.'], ['Tuchspannerin Rasha', 'so_frau', [['daemmerlilie', 98], ['lotoskarpfen', 98]], 6100, 'Rasha: Über diesem Garten hängt die einzige Dämmerung von Solmere. Ich habe sie genäht. Stör sie nicht!', 'Sie hält. Ich nicht.']],
    boss: { name: 'Hallenmeisterin Amira', look: 'so_zafira', team: [['palmwedler', 96], ['lotoskarpfen', 96], ['klingenfuerstin', 97], ['urwaldwyrm', 97], ['daemmerlilie', 99]], reward: 12000, epic: true, pre: 'Amira: Vier Beete blühen. Du kennst die ganze Geschichte – als Erste seit sehr langer Zeit, und nicht einmal von hier.', lose: 'Ja. Du bist die Richtige für den letzten Satz.' },
    sperre: s => (s.flags.so_h24 === 'ok' ? null : 'Amira: Erst die Beete. Vier Fragen. Meine Gärtnerinnen stellen sie – und sie merken, wenn du rätst.'),
    reden: () => ['Amira: Meine Großmutter hat diesen Garten angelegt, damit etwas in Solmere weiß, wie Abend geht. Die Lilien öffnen sich nur unter den Tüchern.', 'Amira: Wenn er absetzt, nehme ich die Tücher ab. Darauf warte ich, seit ich laufen kann.'],
    async nach(G, N) { await say(['Amira: Meine Halle hütet die achte Stunde. Sie ist keine Erzählung mehr. Sie ist ein Auftrag:', this.stunde, 'Amira: Hundert Jahre hat niemand diesen Satz gesagt. Erst wusste man nicht, ob man darf. Dann wusste man nicht mehr, dass man muss.', 'Amira: Er hört nicht auf Glocken. Er hört auf Bitten – das hat er bewiesen. Also muss jemand hinaufgehen und ihn bitten.', 'Amira: Der Tempel ist versiegelt, von innen. Hol Zafira. Hol Harun. Hol jeden, der eine Stunde hütet. Für das Siegel braucht es alle acht.']); } },
);
const [A23, A24] = SO_HALLEN.slice(-2);

// ---------------------------------------------------------------- Glockensteig: der Aufstieg ist offen
{ set('glockensteig', 0, 10, '=='); set('glockensteig', 1, 10, '=='); const T = MAPS.glockensteig;
  T.exits.push({ x: 10, y: 0, w: 2, to: 'sonnentreppe', tx: 10, ty: 33, gate: s => !!s.flags.orden_22, gateDeny: 'Ein Glöckner versperrt die Stufen: Der Aufstieg zum Sonnentempel gehört uns. Kein Fremder geht hinauf, solange der Großglöckner es nicht erlaubt. Harun steht in der Glockenhalle.' });
  const sg = T.things.find(o => o.t === 'sign' && o.text.startsWith('ZUM SONNENTEMPEL')); if (sg) sg.text = 'ZUM SONNENTEMPEL\nDie Sonnentreppe. Vierhundert Stufen bis Hochrast. Harun hat den Aufstieg freigegeben.'; }
// ---------------------------------------------------------------- Sonnentreppe
{ const g = mk(22, 36); border(g, 'X'); R(g, 2, 25, 13, 1, 'X'); R(g, 7, 15, 13, 1, 'X'); R(g, 2, 7, 13, 1, 'X');
  R(g, 10, 26, 2, 10, '='); R(g, 10, 26, 8, 2, '='); R(g, 16, 16, 2, 12, '='); R(g, 4, 16, 14, 2, '='); R(g, 4, 8, 2, 10, '='); R(g, 4, 8, 14, 2, '='); R(g, 16, 2, 2, 8, '='); R(g, 10, 2, 8, 2, '='); R(g, 10, 0, 2, 4, '=');
  R(g, 3, 28, 6, 4, ':'); R(g, 8, 19, 7, 4, ':'); R(g, 8, 11, 7, 3, ':'); R(g, 3, 3, 6, 3, ':'); for (const [x, y] of [[14, 31], [19, 22], [3, 22], [19, 12], [8, 5], [13, 29]]) g[y][x] = 'r'; for (const [x, y] of [[18, 31], [3, 13], [19, 5]]) g[y][x] = 'P';
  MAPS.sonnentreppe = so({ name: 'Sonnentreppe', sub: 'Solmere – vierhundert Stufen', rows: done(g), seed: 650, music: 'route', wild: 'sonnentreppe', houses: [],
    things: [{ t: 'sign', x: 12, y: 33, text: 'SONNENTREPPE\nVierhundert Stufen bis Hochrast. Jede zehnte trägt den Namen dessen, der sie gestiftet hat. Die Namen sind abgetreten.' }, { t: 'shrine', x: 14, y: 24, text: 'Ein Stufenschrein. Die Gestalt mit der Scheibe kniet hier auf einem Bein. Jemand hat ihr ein Kissen aus Stein unter das Knie gemeißelt – später, in anderer Handschrift.' }, { t: 'shrine', x: 7, y: 14, text: 'Ein Stufenschrein. Die Gestalt steht. Unter ihren Füßen sind Risse in den Fels gehauen, als sänke sie ein.' }, { t: 'sign', x: 12, y: 3, text: 'Oben: HOCHRAST\nWasser, Schatten, ein Bett. Die Zenithalle.' }, { t: 'well', x: 7, y: 18, text: 'Eine Zisterne am Treppenabsatz. Die Lastträger füllen sie eimerweise von unten auf.' }],
    items: [{ id: 'it_st1', x: 3, y: 4, item: 'aethertrank', n: 3 }, { id: 'it_st2', x: 19, y: 27, item: 'glanzsiegel', n: 3 }],
    npcs: [
      { id: 'st_t1', look: 'so_mann', x: 14, y: 28, dir: 'up', name: 'Lastträger Yusri', sight: 2, trainer: { team: [['glutskarab', 94], ['hoeckerling', 94], ['salzscherer', 95]], reward: 5600, pre: 'Yusri: Platz da! Ich habe zwei Krüge auf dem Rücken und keinen Blick für dich. Oder warte – absetzen, kämpfen, weitertragen. Das geht!', lose: 'Und wieder aufladen.', after: 'Yusri: Seit die Glocken schweigen, höre ich zum ersten Mal meine eigenen Schritte auf der Treppe. Ich bin lauter, als ich dachte.' } },
      { id: 'st_t2', look: 'so_waechter', x: 12, y: 18, dir: 'up', name: 'Glöckner ohne Glocke', sight: 2, trainer: { team: [['hallschwinge', 95], ['gongskarab', 95], ['samumgeist', 96]], reward: 6000, pre: 'Glöckner: Harun hat es uns gesagt. Dass er nicht schläft. Dass er nie geschlafen hat. Ich weiß nicht, wohin mit meinen Händen – also KÄMPF mit mir!', lose: 'Danke. Das hat geholfen.', after: 'Glöckner: Ich gehe hinauf. Ich will ihm sagen, dass es mir leidtut. Sechzig Jahre Lärm. Ich weiß nicht, ob man sich dafür entschuldigen kann.' } },
      { id: 'st_alt', look: 'so_frau', x: 8, y: 10, dir: 'left', name: 'Rastende Pilgerin' },
    ],
    exits: [{ x: 10, y: 35, w: 2, to: 'glockensteig', tx: 10, ty: 2 }, { x: 10, y: 0, w: 2, to: 'hochrast', tx: 11, ty: 18 }] }); }
// ---------------------------------------------------------------- Hochrast: Pilgerstation unter dem Zenit
{ const g = mk(24, 20); border(g, 'X', 'r'); R(g, 11, 0, 2, 20, '='); R(g, 2, 10, 20, 2, '='); R(g, 6, 8, 1, 2, '='); R(g, 17, 8, 1, 2, '='); R(g, 15, 14, 3, 3, '~');
  for (const [x, y] of [[3, 3], [20, 3], [3, 16], [20, 13]]) g[y][x] = 'T';
  MAPS.hochrast = so({ name: 'Hochrast', sub: 'Solmere – Pilgerstation unter dem Zenit', rows: done(g), seed: 651, music: 'town', wildWater: 'qasr_zisterne',
    houses: [{ x: 4, y: 4, w: 5, h: 4, door: 2, roof: '#ff9040', wall: '#f8e8d0', to: A23.id, tx: 6, ty: 13 }, { x: 15, y: 4, w: 5, h: 4, door: 2, roof: '#a83a2a', wall: '#f0dcb0', to: 'hr_rasthaus', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 13, y: 17, text: 'HOCHRAST\n„Hier setzt jeder ab.“' }, { t: 'sign', x: 9, y: 8, text: 'ZENITHALLE\nArena von Hochrast. Wer das Joch ins Gleichgewicht bringt, darf um den Orden kämpfen.' }, { t: 'sign', x: 13, y: 2, text: 'ZUR LICHTTREPPE\nDie letzten Stufen zum Sonnentempel. Das Licht blendet – nur mit Rußglas und Zenitorden.' }, { t: 'crate', x: 8, y: 13, text: 'Wasserkrüge, von unten heraufgetragen. Auf jedem ein Kreidestrich: so oft war er schon oben.' }, { t: 'crate', x: 9, y: 13, text: 'Ein Krug mit vierhundert Strichen. Jemand hat einen Kranz darumgelegt.' }],
    npcs: [
      { id: 'hr_kind', look: 'so_kind', x: 14, y: 9, dir: 'down', name: 'Trägerkind Dina', wander: 2 },
      { id: 'hr_alt', look: 'so_mann', x: 5, y: 13, dir: 'right', name: 'Alter Lastträger' },
      { id: 'hr_frau', look: 'so_frau', x: 19, y: 12, dir: 'left', name: 'Pilgerin aus Qasr' },
      { id: 'hr_wache', look: 'so_waechter', x: 10, y: 3, dir: 'right', name: 'Treppenwächterin' },
    ],
    exits: [{ x: 11, y: 19, w: 2, to: 'sonnentreppe', tx: 10, ty: 1 }, { x: 11, y: 0, w: 2, to: 'lichttreppe', tx: 10, ty: 31, gate: s => !!s.flags.orden_23, gateDeny: 'Treppenwächterin: Weiter oben ist das Licht so hart, dass man nach zehn Stufen nichts mehr sieht. Ohne Rußglas kehrst du um – Kamal in der Zenithalle gibt eines, wenn du seinen Orden trägst.' }] });
  MAPS.hr_rasthaus = { name: 'Rasthaus Zum Abgesetzten Krug', indoor: true, welt: 3, seed: 652, rows: room(9, 8), back: { to: 'hochrast', x: 17, y: 8 }, things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'counter', x: 5, y: 2 }, { t: 'counter', x: 6, y: 2 }, { t: 'bed', x: 8, y: 4 }, { t: 'plant', x: 4, y: 0 }], npcs: [{ id: 'hr_wirt', look: 'so_frau', x: 1, y: 1, dir: 'down', name: 'Wirtin Maha' }, { id: 'hr_laden', look: 'so_mann', x: 6, y: 1, dir: 'down', name: 'Händler Sami' }] };
  const H23 = ['WWWWWWWWWWWWW', 'xxxxxxxxxxxxx', 'XXXXXXxXXXXXX', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxmxxxxxx'];
  hall(A23, 'hochrast', [6, 8], H23, { seed: 653, tint: [255, 220, 180], things: [{ t: 'sign', x: 8, y: 13, text: A23.riddle }, { t: 'lamp', x: 0, y: 1 }, { t: 'lamp', x: 12, y: 1 }, { t: 'crate', x: 6, y: 6, text: 'Die Mitte des Tragjochs: ein Balken aus Zedernholz, blank gegriffen. Links und rechts hängen die Körbe.' }],
    npcs: [{ id: A23.id + '_boss', look: A23.boss.look, x: 6, y: 1, dir: 'down', name: A23.boss.name },
      ...LAST.map((w, i) => ({ id: A23.id + '_l' + i, beast: 'ruinenwicht', x: 1 + i * 2 + (i > 2 ? 1 : 0), y: 8, name: `Steinträger (${w} Zentner)`, glow: s => s.flags.so_h23 === 'ok' || !!(joch(s) >> i & 1) })), pupil(A23, 0, 1, 12, 'right'), pupil(A23, 1, 11, 10, 'left')] });
  TRAVEL.push(['hochrast', 12, 13, 'Hochrast (Solmere)']);
}
// ---------------------------------------------------------------- Lichttreppe + Tempelhof
{ const g = mk(22, 34); border(g, 'X'); R(g, 7, 23, 13, 1, 'X'); R(g, 2, 14, 13, 1, 'X'); R(g, 7, 6, 13, 1, 'X');
  R(g, 10, 24, 2, 10, '='); R(g, 4, 24, 8, 2, '='); R(g, 4, 15, 2, 11, '='); R(g, 4, 15, 14, 2, '='); R(g, 16, 7, 2, 10, '='); R(g, 4, 7, 14, 2, '='); R(g, 4, 2, 2, 7, '='); R(g, 4, 2, 8, 2, '='); R(g, 10, 0, 2, 4, '=');
  R(g, 13, 27, 6, 4, ':'); R(g, 8, 18, 7, 4, ':'); R(g, 7, 10, 7, 3, ':'); R(g, 14, 2, 5, 3, ':'); for (const [x, y] of [[8, 29], [3, 20], [19, 19], [3, 10], [19, 10], [9, 4]]) g[y][x] = 'r';
  MAPS.lichttreppe = so({ name: 'Lichttreppe', sub: 'Solmere – unter seinen Füßen', rows: done(g), seed: 654, music: 'route', wild: 'lichttreppe', houses: [], tint: [255, 250, 225],
    things: [{ t: 'sign', x: 12, y: 31, text: 'LICHTTREPPE\nSieh nicht ohne Rußglas hinauf. Drei Lichtflecke liegen am Weg. Die Gärtnerinnen fragen danach.' }, { t: 'sign', x: 12, y: 3, text: 'Oben: TEMPELHOF\nDer Abendgarten. Der Sonnentempel.' }, { t: 'shrine', x: 14, y: 14, text: 'Der letzte Stufenschrein. Keine Gestalt mehr – nur zwei Fußabdrücke im Stein, tief eingesunken, und darüber nichts als Himmel.' }],
    items: [{ id: 'it_lt1', x: 18, y: 2, item: 'sternsiegel', n: 3 }],
    npcs: [
      { id: 'lt_fleck1', beast: 'flimmer', x: 7, y: 26, name: 'Lichtfleck', glow: () => true },
      { id: 'lt_fleck2', beast: 'flimmer', x: 12, y: 17, name: 'Lichtfleck', glow: () => true },
      { id: 'lt_fleck3', beast: 'flimmer', x: 8, y: 9, name: 'Lichtfleck', glow: () => true },
      { id: 'lt_t1', look: 'so_frau', x: 13, y: 26, dir: 'left', name: 'Pilgerin Huda', sight: 2, trainer: { team: [['spiegelechse', 97], ['sonnenskarab', 97], ['abendbluete', 97]], reward: 6200, pre: 'Huda: Ich habe hinaufgesehen. Durch das Glas. Ich muss jetzt irgendetwas tun, sonst fange ich an zu weinen. Kämpf mit mir!', lose: 'Jetzt weine ich trotzdem.', after: 'Huda: Er sieht nicht aus wie ein Wächter. Er sieht aus wie jemand, der etwas sehr Schweres trägt und niemandem zur Last fallen will.' } },
      { id: 'lt_t2', look: 'so_mann', x: 14, y: 8, dir: 'left', name: 'Tempeldiener Faruk', sight: 2, trainer: { team: [['saeulenhueter', 98], ['daemmerlilie', 98], ['salzkoloss', 98]], reward: 6500, pre: 'Faruk: Der Tempelhof ist heiliger Boden. Wer ihn betritt, soll wissen, was er trägt. Zeig mir dein Team!', lose: 'Du trägst genug. Geh hinauf.', after: 'Faruk: Das Siegel am Tempel ist hundert Jahre alt. Von innen gesetzt. Er wollte nicht, dass jemand sieht, wie schwer es ist.' } },
    ],
    exits: [{ x: 10, y: 33, w: 2, to: 'hochrast', tx: 11, ty: 1 }, { x: 10, y: 0, w: 2, to: 'tempelhof', tx: 10, ty: 16 }] });
  const h = mk(22, 18); border(h, 'X'); R(h, 10, 9, 2, 9, '='); R(h, 3, 9, 16, 2, '='); R(h, 5, 8, 1, 1, '='); R(h, 14, 8, 1, 1, '='); for (const [x, y] of [[3, 12], [18, 12], [8, 13], [13, 13], [3, 15], [18, 15]]) h[y][x] = 'T'; R(h, 4, 12, 3, 2, ':'); R(h, 15, 12, 3, 2, ':');
  MAPS.tempelhof = so({ name: 'Tempelhof', sub: 'Solmere – vor dem Sonnentempel', rows: done(h), seed: 655, music: 'town',
    houses: [{ x: 3, y: 4, w: 5, h: 4, door: 2, roof: '#c890d0', wall: '#e8f0d8', to: A24.id, tx: 6, ty: 13, gate: s => blicke(s) >= 3, gateDeny: s => `Gärtnerin am Tor: In den Abendgarten kommt nur, wer ihn angesehen hat. Dreimal, an den Lichtflecken der Lichttreppe. Du hast ${blicke(s)} von 3.` }, { x: 11, y: 3, w: 7, h: 5, door: 3, roof: '#f0c040', wall: '#fff4d0', to: 'so_tempeltor', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 12, y: 15, text: 'TEMPELHOF\nHöher geht kein Weg. Über dir: er.' }, { t: 'sign', x: 8, y: 8, text: 'ABENDGARTEN\nArena am Tempel. Bitte nichts pflücken. Es ist alles, was wir haben.' }, { t: 'sundial', x: 8, y: 11, text: 'Die Sonnenuhr des Tempels. Ihr Schatten ist ein Punkt. Er liegt genau unter dem Zeiger, seit hundert Jahren.' }],
    npcs: [{ id: 'th_gaertner', look: 'so_frau', x: 6, y: 9, dir: 'down', name: 'Gärtnerin am Tor' }, { id: 'th_diener', look: 'so_mann', x: 16, y: 10, dir: 'left', name: 'Alter Tempeldiener' }],
    exits: [{ x: 10, y: 17, w: 2, to: 'lichttreppe', tx: 10, ty: 1 }] });
  MAPS.so_tempeltor = { name: 'Vorhalle des Sonnentempels', indoor: true, welt: 3, seed: 656, rows: room(9, 8), back: { to: 'tempelhof', x: 14, y: 8 }, tint: [255, 240, 190], things: [{ t: 'shrine', x: 4, y: 0, text: 'Das innere Tor. Acht Vertiefungen im Stein, jede in der Form eines Stundenglases. Dahinter führt eine Treppe ins Licht. Das Siegel ist von innen gesetzt. (Die Geschichte von Solmere endet hier bald.)' }, { t: 'lamp', x: 1, y: 1 }, { t: 'lamp', x: 7, y: 1 }], npcs: [{ id: 'tt_waechter', look: 'so_waechter', x: 6, y: 3, dir: 'left', name: 'Siegelwächter' }] };
  const H24 = ['WWWWWWWWWWWWW', 'xxxxxxxxxxxxx', 'XXXXXXxXXXXXX', 'xxxxxxxxxxxxx', 'x::xxxxxxx::x', 'x::xxxxxxx::x', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'x::xxxxxxx::x', 'x::xxxxxxx::x', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxmxxxxxx'];
  hall(A24, 'tempelhof', [5, 8], H24, { seed: 657, tint: [220, 200, 240], things: [{ t: 'sign', x: 8, y: 13, text: A24.riddle }, { t: 'plant', x: 0, y: 1 }, { t: 'plant', x: 12, y: 1 }],
    npcs: [{ id: A24.id + '_boss', look: A24.boss.look, x: 6, y: 1, dir: 'down', name: A24.boss.name },
      ...[[3, 9], [9, 9], [3, 5], [9, 5]].map(([x, y], i) => ({ id: A24.id + '_g' + i, look: 'so_frau', x, y, dir: 'down', name: 'Gärtnerin' })), pupil(A24, 0, 1, 12, 'right'), pupil(A24, 1, 11, 7, 'left')] });
}
const LADEN = [['glanzsiegel', 160], ['schwersiegel', 220], ['sternsiegel', 1200], ['kraeutertee', 110], ['heilkraut', 35], ['aethertrank', 90], ['glutstein', 900], ['florastein', 900]];
async function laden(G, N) {
  const s = G.state; await say('Sami: Alles hier ist vierhundert Stufen hochgetragen worden. Das merkt man am Preis nicht. Aber an meinem Rücken.', N);
  for (;;) { const c = await choose([...LADEN.map(([k, p]) => ({ label: G.item(k).n, right: p + ' Kr', desc: G.item(k).d + `  (Du hast ${s.bag[k] || 0}.)` })), { label: 'Nichts, danke' }], { title: `Kronen: ${s.money}`, cancel: true, w: 190 }); if (c === null || c === LADEN.length) return; const [k, p] = LADEN[c]; if (s.money < p) { sfx.bump(); toast('Zu wenig Kronen.'); continue; } s.money -= p; await G.give(k, 1, true); }
}
const BLICK = [
  ['Durch das Rußglas wird der Himmel braun, dann schwarz. Mittendrin: die Scheibe. Und darunter – eine Gestalt.', 'Sie ist klein von hier unten. Sie steht breitbeinig, die Arme über dem Kopf. Sie bewegt sich nicht.'],
  ['Von hier siehst du mehr. Die Arme zittern. Nicht viel. Ein Zittern, wie wenn man etwas zu lange hält und es niemand merken soll.', 'Etwas löst sich aus dem Gleißen und fällt die Stufen herab auf dich zu.'],
  ['Der letzte Lichtfleck. Er ist genau über dir. Du siehst sein Gesicht nicht – er sieht nach oben, zur Sonne, nicht herunter.', 'Aber als dein Glas das Licht fängt, neigt sich die Scheibe über ihm. Kaum merklich. Als hätte jemand den Kopf gewandt.', 'Er hat dich gesehen.'],
];
export function onMap(G, id) { const s = G.state, f = s.flags; if (id === 'sonnentreppe') f.so_treppe = true; if (id === 'hochrast') { f.so_hochrast = true; (s.visited ||= {}).hochrast = 1; } if (id === 'tempelhof') f.so_tempelhof = true; }
export function goal(s) {
  const f = s.flags; if (f.welt !== 3 || !f.orden_22) return null;
  if (!f.so_treppe) return { t: 'Die Sonnentreppe', d: 'Harun hat den Aufstieg freigegeben. Am Nordrand des Glockenfelsens (Glockensteig, ganz oben) beginnt die Sonnentreppe zum Tempel.' };
  if (!f.so_hochrast) return { t: 'Nach Hochrast', d: 'Vierhundert Stufen bis zur Pilgerstation Hochrast. Dort gibt es Wasser, ein Bett und die Zenithalle.' };
  if (!f.orden_23) return { t: 'Die Zenithalle', d: 'Hallenmeister Kamal in der Zenithalle von Hochrast (orangefarbenes Dach) hütet die siebte Stunde. Bring das Tragjoch ins Gleichgewicht: links und rechts gleich viele Zentner.' };
  if (blicke(s) < 3) return { t: 'Hinaufsehen', d: `Auf der Lichttreppe über Hochrast liegen drei Lichtflecke. Stell dich davor und sieh mit dem Rußglas hinauf (${blicke(s)}/3). Erst dann lassen dich die Gärtnerinnen in den Abendgarten.` };
  if (!f.orden_24) return { t: 'Der Abendgarten', d: 'Im Tempelhof am Ende der Lichttreppe liegt der Abendgarten. Hallenmeisterin Amira hütet die achte Stunde. Vier Gärtnerinnen stellen vier Fragen zur Geschichte von Solmere.' };
  return { t: 'Vor dem Sonnentempel (8/8)', d: 'Du kennst alle acht Stunden. „Sag ihm, dass er absetzen darf.“ Der Tempel ist von innen versiegelt – für das Siegel braucht es alle, die eine Stunde hüten. Sag es Zafira in Safrana. Die Geschichte von Solmere endet bald.' };
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  if (/^so_halle23_l\d$/.test(n.id || '')) { const i = +n.id.slice(-1);
    if (f.so_h23 === 'ok') { await say('Der Steinträger steht ganz ruhig. Das Joch hält.'); return true; }
    const m = joch(s) ^ (1 << i), r = rechts(m); f.so_h23 = m; sfx.blip?.();
    if (r === 11) { f.so_h23 = 'ok'; sfx.get(); await fadeTo(0.5, 0.2, A23.col); W.load(A23.id, W.p.x, W.p.y, W.p.dir); await fadeTo(0, 0.6, A23.col); await say(['Elf links. Elf rechts. Der Balken hebt sich, zittert – und steht waagerecht.', 'Kamal nickt. Die Steinträger atmen aus, alle sechs zugleich.']); return true; }
    W.load(A23.id, W.p.x, W.p.y, W.p.dir); toast(`Links ${22 - r} · Rechts ${r}`); return true; }
  if (/^so_halle24_g\d$/.test(n.id || '')) { const i = +n.id.slice(-1), [q, opt, ok, nach] = FRAGEN[i], m = typeof f.so_h24 === 'number' ? f.so_h24 : 0;
    if (f.so_h24 === 'ok' || m >> i & 1) { await say(`Gärtnerin: ${nach} Das Beet blüht.`, N); return true; }
    const c = await choose(opt, { title: q, cancel: true, w: 230 }); if (c === null) return true;
    if (c !== ok) { sfx.bump(); await say('Gärtnerin: Nein. Die Knospen bleiben zu. Denk an das, was dir die Hallen gesagt haben.', N); return true; }
    const m2 = m | 1 << i; f.so_h24 = m2; sfx.get(); await say(`Gärtnerin: ${nach}`, N);
    if (m2 === 15) { f.so_h24 = 'ok'; await fadeTo(0.5, 0.2, A24.col); await fadeTo(0, 0.6, A24.col); await say(['Vier Beete, und alle blühen – in einer Farbe, für die Solmere kein Wort mehr hat.', 'Amira steht auf.']); } else toast(`Das Beet blüht auf (${[0, 1, 2, 3].filter(k => m2 >> k & 1).length}/4)`);
    return true; }
  if (/^lt_fleck[123]$/.test(n.id || '')) { const k = +n.id.slice(-1);
    if (f['so_blick' + k]) { await say('Der Lichtfleck liegt still auf den Stufen. Du hast hier schon hinaufgesehen. Einmal reicht.'); return true; }
    await say(['Ein Fleck aus Licht auf den Stufen. Hier fällt die Sonne senkrecht herab.', 'Du hältst das Rußglas vors Auge und siehst hinauf.']); await fadeTo(0.8, 0.4, '#fff8d0'); await say(BLICK[k - 1]); await fadeTo(0, 0.6, '#fff8d0');
    f['so_blick' + k] = true; if (k === 2) await G.fight({ foes: [mkMon('sonnensplitter', 98)], wild: true, epic: true });
    toast(`Hinaufgesehen: ${blicke(s)}/3`); G.autosave(); return true; }
  if (n.id === 'zafira' && f.orden_22 && f.so_wort6) {
    if (!f.orden_23) await say(['Zafira: Harun hat den Aufstieg geöffnet. Die Sonnentreppe beginnt oben am Glockenfels.', 'Zafira: In Hochrast hütet Kamal die siebte Stunde. Ich bin zu alt für vierhundert Stufen. Noch.'], N);
    else if (!f.orden_24) await say(['Zafira: „Er hält.“ Ja. Das Wort habe ich gefürchtet.', 'Zafira: Eine fehlt. Amira im Abendgarten, ganz oben. Geh. Und sieh ihn an, wenn du kannst – ich habe es mich nie getraut.'], N);
    else if (!f.so_wort8) { f.so_wort8 = true; await say(['Zafira: „Sag ihm, dass er absetzen darf.“', 'Zafira sagt lange nichts. Dann steht sie auf, nimmt ihren Stock und ihr Tuch.', 'Zafira: Acht Stunden, acht Hüter, ein Siegel. Ich schreibe an alle. Rashid, Naila, Samira, Tarek, Yasmin, Harun, Kamal, Amira.', 'Zafira: Und dann steige ich vierhundert Stufen. Und noch ein paar. Wenn ich unterwegs umfalle, trägst du mich.', 'Zafira: Wir treffen uns am Tempel. Bring Wasser mit.'], N); await G.give('sternsiegel', 3, true); G.autosave(); }
    else await say(['Zafira: Die Briefe sind unterwegs. Es dauert, bis acht Leute, die sich hundert Jahre nicht einig waren, denselben Berg hinaufgehen.', 'Zafira: Ruh dich aus. Für das, was oben kommt, brauchst du dein ganzes Team.'], N);
    return true; }
  if (n.id === 'hr_laden') { await laden(G, N); return true; }
  if (n.id === 'hr_wirt') { await say('Maha: Stell ab, was du trägst. Alles. Das ist hier die einzige Regel.', N); await fadeTo(1, 0.3); s.team.forEach(restore); s.respawn = { map: 'hr_rasthaus', x: 4, y: 5 }; sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'hr_kind') { await say(['Dina: Ich trag schon einen halben Krug! Papa sagt, mit zwölf einen ganzen.', 'Dina: Der da oben trägt die Sonne. Ganz allein. Hat der keinen Papa, der ihm sagt, wann Schluss ist?'], N); return true; }
  if (n.id === 'hr_alt') { await say(['Lastträger: Fünfzig Jahre Treppe. Weißt du, was ich gelernt habe? Das Tragen ist nicht das Schlimme.', 'Lastträger: Das Schlimme ist, wenn du oben ankommst und keiner sagt: Stell ab. Dann stehst du da mit dem Krug und weißt nicht, ob du darfst.'], N); return true; }
  if (n.id === 'hr_frau') { await say(['Pilgerin: In Qasr ist es still geworden. Die Glocke hängt, und keiner zieht. Die Kinder können nicht schlafen – es ist ihnen zu leise.', 'Pilgerin: Ich bin hergekommen, um hinaufzusehen. Jetzt stehe ich seit zwei Tagen hier und traue mich nicht.'], N); return true; }
  if (n.id === 'hr_wache') { await say(f.orden_23 ? 'Treppenwächterin: Rußglas und Zenitorden – geh. Und sieh nie ohne das Glas hinauf. Nie.' : 'Treppenwächterin: Die Lichttreppe ist nur mit Rußglas zu gehen. Kamal in der Zenithalle gibt eines, wenn du seinen Orden trägst.', N); return true; }
  if (n.id === 'st_alt') { await say(['Pilgerin: Stufe zweihundertzwölf. Ich zähle mit. Wenn ich aufhöre zu zählen, setze ich mich hin und bleibe sitzen.', 'Pilgerin: Meine Mutter hat hier jedes Jahr eine Stufe gefegt. Immer dieselbe. Sie hat gesagt: Wenn er herunterkommt, soll wenigstens eine sauber sein.'], N); return true; }
  if (n.id === 'th_gaertner') { await say(blicke(s) >= 3 ? 'Gärtnerin: Du hast ihn angesehen. Man sieht es dir an. Geh hinein – und tritt nicht auf die Beete.' : `Gärtnerin: In den Abendgarten kommt nur, wer hinaufgesehen hat. Dreimal, an den Lichtflecken. Du hast ${blicke(s)} von 3.`, N); return true; }
  if (n.id === 'th_diener') { await say(['Tempeldiener: Ich fege diesen Hof seit sechzig Jahren. Es ist der sauberste Ort von Solmere, und niemand kommt.', 'Tempeldiener: Bis jetzt. Die Glöckner steigen herauf, einer nach dem anderen, ohne Glocken. Sie stehen da und sehen hoch. Ich habe ihnen Wasser gebracht.'], N); return true; }
  if (n.id === 'tt_waechter') { await say(f.orden_24 ? ['Siegelwächter: Acht Vertiefungen. Acht Stundengläser. Du hast alle acht Stunden gehört – aber die Gläser tragen die Hüter selbst.', 'Siegelwächter: Wenn sie alle hier stehen, öffnet sich das Tor. Ich habe nie geglaubt, dass ich das erlebe.'] : ['Siegelwächter: Das Tor ist von innen versiegelt. Seit hundert Jahren.', 'Siegelwächter: Acht Vertiefungen im Stein. Frag mich nicht, wofür. Mein Großvater wusste es auch nicht mehr.'], N); return true; }
  return false;
}
