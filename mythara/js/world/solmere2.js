// Welt 3 – Solmere, Etappe W3.2 (docs/WELTEN.md): Morgenhalle (Sanduhr-Lauf) in Safrana, Wasserschlauch als neue Funktion,
// Karawanenstraße (Durst: MAPS[id].vorrat + schritt, Brunnen füllen auf), die Glöckner, Stadt Qasr, Brunnenhalle (Krug-Rätsel).
// Orden von Solmere zählen ab 17 (flags.orden_17 …). Jede Halle hütet eine Stunde (A.stunde) – zusammen der Spruch von den acht Stunden.
// Spätere Etappen hängen Hallen per SO_HALLEN.push ein; jede Halle bringt sperre(s)/nach(G, N)/reden(s) mit, Kampf und Orden laufen hier.
import { say, ask, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from './maps.js';
import { so } from './solmere.js';
import { restore } from '../data/mon.js';
import { TRAVEL } from '../story/kap3.js';

const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const border = (g, c, alt) => { const h = g.length, w = g[0].length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) g[y][x] = alt && (x * 7 + y * 13) % 5 === 0 ? alt : c; };
const done = g => g.map(r => r.join(''));
const room = (w, h) => { const r = mk(w, h, 'o'); r[0].fill('W'); r[h - 1][w >> 1] = 'm'; return done(r); };
const set = (id, y, x, c) => { const r = MAPS[id].rows; r[y] = r[y].slice(0, x) + c + r[y].slice(x + c.length); };
const HAUS = { roof: '#d89048', wall: '#f0dcb0' };

let lauf = 0, laufMax = 1; // Sanduhr-Lauf der Morgenhalle (nur im Speicher)
export const durstMax = s => (s.flags.schattentuch ? 72 : 36); // Schattentuch (Halle 20) verdoppelt die Reichweite
const DURST = 36; // Schritte, die ein voller Wasserschlauch reicht
const KRUG = [8, 5, 3], krug = s => (typeof s.flags.so_h18 === 'string' && s.flags.so_h18 !== 'ok' ? s.flags.so_h18.split('.').map(Number) : [8, 0, 0]);

export const SO_HALLEN = [
  { n: 17, id: 'so_halle17', name: 'Morgenhalle', orden: 'Morgenorden', stein: 'sandstein', col: '#e0b860',
    stunde: 'Erste Stunde: „Am Morgen trug er sie hinauf, und keiner sah ihm nach.“',
    riddle: 'Sand rinnt, und niemand hält ihn auf: eine Halle des Typs Sand.\nLass Sami das große Glas wenden – dann lauf.\nWer bei Rashid steht, bevor das letzte Korn fällt, darf kämpfen. Es gibt nur einen kurzen Weg.',
    pupils: [['Sandsieberin Dunya', 'so_frau', [['koernling', 76], ['glutohr', 77]], 3600, 'Dunya: Rashid sagt, wer hetzt, verliert Zeit. Ich hetze trotzdem. Los!', 'Zeit verloren. Wie angekündigt.'], ['Glasbläser Faris', 'so_mann', [['staubspatz', 77], ['duenenwicht', 77]], 3700, 'Faris: Ich habe das große Glas geblasen. Vierzig Tage. Welche vierzig, weiß ich nicht mehr. KÄMPF!', 'Sprung im Glas. In meinem, nicht im großen.']],
    boss: { name: 'Hallenmeister Rashid', look: 'so_waechter', team: [['duenenwicht', 78], ['schattenstachel', 78], ['sonnenfenn', 79], ['duenenfalke', 79], ['duenenfuerst', 81]], reward: 7200, epic: true, pre: 'Rashid: Du bist angekommen, bevor das Glas leer war. In dieser Stadt ist das die einzige Pünktlichkeit, die es noch gibt.', lose: 'Der Sand ist durch. Und du stehst noch. Gut.' },
    sperre: s => (s.flags.so_h17 === 'ok' ? null : 'Rashid: Ich sehe dich. Aber du bist geschlendert. Geh zurück zu Sami, lass das Glas wenden – und dann lauf, als gäbe es einen Abend, den du erreichen musst.'),
    reden: () => ['Rashid: Meine Halle hütet die Morgenstunde. Den Morgen gibt es nicht mehr, also hüte ich Sand.', 'Rashid: Weißt du, was mich an der ersten Zeile stört? „Keiner sah ihm nach.“ Hundert Jahre lang hat er die Sonne getragen, und es war selbstverständlich.'],
    async nach(G, N) { const f = G.state.flags; f.wasserschlauch = true; sfx.get();
      await say(['Rashid: Und noch etwas. Hinter dem Dünenweg beginnt die Karawanenstraße. Dort gibt es keinen Schatten und zwischen den Brunnen keinen Tropfen.', 'Rashid gibt dir einen WASSERSCHLAUCH aus Ziegenleder, prall gefüllt.', 'Rashid: Er reicht für sechsunddreißig Schritte in der vollen Sonne. An jedem Brunnen füllt er sich von selbst – geh einfach nah heran. Der Balken über deinem Kopf zeigt, was noch drin ist.', 'Rashid: Wer leer läuft, wird von den Brunnenwächtern zum letzten Brunnen zurückgetragen. Das ist keine Schande. Es ist nur sehr peinlich.'], N);
      await say(['Rashid: Zafira sammelt die acht Stunden. Meine Halle hütet die erste:', this.stunde, 'Rashid: Getragen hat er sie. Jeden Tag. Merk dir das Wort – man trägt nichts im Schlaf.'], N); } },
  { n: 18, id: 'so_halle18', name: 'Brunnenhalle', orden: 'Brunnenorden', stein: 'flutstein', col: '#3a9cf0',
    stunde: 'Zweite Stunde: „Am Vormittag bat ihn ein Kind: Geh langsamer.“',
    riddle: 'Wasser wird hier nicht verschwendet, sondern gemessen: eine Halle des Typs Flut.\nDrei Krüge: acht Maß, fünf Maß, drei Maß. Nur der große ist voll.\nMiss genau VIER Maß ab – dann lässt Naila dich vor.',
    pupils: [['Schöpferin Hala', 'so_frau', [['oasenbarbe', 80], ['krugmolch', 80]], 3900, 'Hala: Verschütte hier einen Tropfen, und Naila zählt ihn dir vor. Verschütte einen Kampf, und ich zähle mit!', 'Nichts verschüttet. Alles verloren.'], ['Zisternenwart Bilal', 'so_mann', [['krugmolch', 80], ['zisternenwaran', 81]], 4000, 'Bilal: Unter dieser Halle liegt die letzte volle Zisterne von Qasr. Ich bewache sie. Du kommst mir verdächtig durstig vor.', 'Trink. Du hast es dir verdient.']],
    boss: { name: 'Hallenmeisterin Naila', look: 'so_zafira', wx: 'regen', team: [['lotoskarpfen', 81], ['zisternenwaran', 81], ['monsununke', 82], ['tangtitan', 82], ['lotoskarpfen', 84]], reward: 7800, epic: true, pre: 'Naila: Vier Maß. Nicht drei, nicht fünf. Wer in Qasr leben will, muss teilen können, ohne zu schätzen.', lose: 'Genau bemessen. Kein Zug zu viel.' },
    sperre: s => (s.flags.so_h18 === 'ok' ? null : `Naila: Erst das Wasser. Vier Maß in einem Krug – genau vier. Im Augenblick stehen ${krug(s).join(', ')} in den Krügen.`),
    reden: () => ['Naila: Es regnet in dieser Halle. Das Wasser dafür pumpen zwölf Leute von Hand aus der Zisterne. Ich weiß, dass das Verschwendung ist.', 'Naila: Aber die Kinder von Qasr sollen wissen, wie Regen klingt. Sonst vermissen sie ihn nicht einmal.'],
    async nach(G, N) { await say(['Naila: Draußen läuten sie wieder. Hörst du? Die Glöckner. Seit sechzig Jahren versuchen sie, Solvane wachzuläuten.', 'Naila: Meine Halle hütet die zweite Stunde. Hör genau hin, was darin steht:', this.stunde, 'Naila: Ein Kind hat ihn gebeten. Und er hat zugehört. Sag mir: Klingt das nach jemandem, der einfach eingeschlafen ist?', 'Naila: Erzähl das Zafira. Und sag den Glöcknern nichts davon. Wer sechzig Jahre geläutet hat, will nicht hören, dass niemand schläft.']); } },
];
export const soOrden = s => SO_HALLEN.filter(a => s.flags['orden_' + a.n]).length;
export const pupil = (A, i, x, y, dir) => { const [name, look, team, reward, pre, lose] = A.pupils[i]; return { id: A.id + '_p' + i, look, x, y, dir, name, sight: 4, trainer: { team, reward, pre, lose, after: `${name.split(' ')[1]}: Geh nur. ${A.boss.name.split(' ')[1]} wartet.` } }; };
export const hall = (A, town, back, rows, extra) => { MAPS[A.id] = { name: A.name, indoor: true, welt: 3, raetsel: true, tint: [255, 236, 196], music: 'arena', rows, back: { to: town, x: back[0], y: back[1] }, ...extra }; };

// ---------------------------------------------------------------- Safrana: Morgenhalle (Sanduhr-Lauf)
const H17 = ['WWWWWWWWWWWWW', 'xxxxxxxxxxxxx', 'XXXXXXXxXXXXX', 'XxxxXxxxxxxxX', 'XxXxXxXXXXXxX', 'XxXxxxXxxxXxX', 'XxXXXXXxXxXxX', 'XxxxxxxxXxxxX', 'XXXxXXXXXXXxX', 'XxxxXxxxxxXxX', 'XxXXXxXXXxXxX', 'XxxxxxXxxxxxX', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxmxxxxxx'];
const weg = (rows, sx, sy, tx, ty) => { const d = new Map([[sx + ',' + sy, 0]]), q = [[sx, sy]]; while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) return d.get(x + ',' + y); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if ('xm'.includes(rows[y + b]?.[x + a] || '#') && !d.has(k)) { d.set(k, d.get(x + ',' + y) + 1); q.push([x + a, y + b]); } } } return 99; };
{ const A = SO_HALLEN[0], T = MAPS.safrana; set('safrana', 4, 24, '.'); set('safrana', 9, 23, '.');
  T.houses.push({ x: 21, y: 2, w: 5, h: 4, door: 2, roof: '#e0b860', wall: '#f8ecd0', to: A.id, tx: 6, ty: 13 });
  T.things.push({ t: 'sign', x: 24, y: 6, text: 'MORGENHALLE\nArena von Safrana. Wer vor dem letzten Korn bei Rashid steht, darf um den Orden kämpfen.' });
  hall(A, 'safrana', [23, 6], H17, { seed: 620, vorrat: s => (lauf > 0 ? { k: lauf / laufMax, col: '#f0c040' } : null),
    async schritt(G, W) { if (lauf <= 0) return; if (W.p.y <= 2) { lauf = 0; G.state.flags.so_h17 = 'ok'; sfx.get(); E.shake = 0.2; toast('Rechtzeitig! Rashid nickt.'); return; }
      if (--lauf > 0) { if (lauf === 5) toast('Die letzten Körner fallen!'); return; }
      sfx.bump(); await say(['Das letzte Korn fällt. Ein Gong.', 'Sami: Zu spät! Macht nichts – ich drehe es noch mal. Komm zurück zu mir.']); await fadeTo(1, 0.25); W.load(A.id, 6, 13, 'up'); await fadeTo(0, 0.25); },
    things: [{ t: 'sign', x: 8, y: 13, text: A.riddle }, { t: 'lamp', x: 0, y: 1 }, { t: 'lamp', x: 12, y: 1 }],
    npcs: [{ id: A.id + '_boss', look: A.boss.look, x: 6, y: 1, dir: 'down', name: A.boss.name }, { id: A.id + '_glas', look: 'so_kind', x: 4, y: 13, dir: 'down', name: 'Glaswender Sami' }, pupil(A, 0, 1, 12, 'right'), pupil(A, 1, 11, 13, 'left')] });
}
// ---------------------------------------------------------------- Dünenweg: der Sandsturm hat sich gelegt – Durchlass nur mit Wasserschlauch
{ for (let y = 0; y < 4; y++) set('duenenweg', y, 12, '=='); const T = MAPS.duenenweg;
  T.exits.push({ x: 12, y: 0, w: 2, to: 'karawanenstrasse', tx: 12, ty: 44, gate: s => !!s.flags.orden_17, gateDeny: 'Brunnenwächterin: Halt! Der Sturm hat sich gelegt, aber dahinter liegen sechs Stunden Sonne ohne Schatten. Ohne Wasserschlauch lasse ich niemanden durch – und den gibt Rashid nur, wer den Morgenorden trägt. Die Morgenhalle steht in Safrana.' });
  const sg = T.things.find(o => o.t === 'sign' && o.text.startsWith('KARAWANENSTRASSE')); if (sg) sg.text = 'KARAWANENSTRASSE\nNach Norden: Qasr, die Stadt der Zisternen. Achtung: kein Schatten – nur mit Wasserschlauch.';
}
// ---------------------------------------------------------------- Karawanenstraße: Durst, Brunnen, Glöckner
const BRUNNEN = [[11, 42], [22, 34], [4, 25], [22, 16], [4, 7]];
{ const g = mk(26, 46); border(g, 'X'); R(g, 2, 36, 18, 1, 'X'); R(g, 6, 27, 18, 1, 'X'); R(g, 2, 18, 18, 1, 'X'); R(g, 6, 9, 18, 1, 'X');
  R(g, 12, 37, 2, 9, '='); R(g, 12, 37, 10, 1, '='); R(g, 21, 28, 1, 10, '='); R(g, 3, 28, 19, 1, '='); R(g, 3, 19, 1, 10, '='); R(g, 3, 19, 19, 1, '='); R(g, 21, 10, 1, 10, '='); R(g, 3, 10, 19, 1, '='); R(g, 3, 4, 1, 7, '='); R(g, 3, 4, 10, 1, '='); R(g, 12, 0, 2, 5, '=');
  R(g, 4, 39, 6, 4, ':'); R(g, 15, 40, 7, 3, ':'); R(g, 7, 30, 9, 4, ':'); R(g, 8, 21, 9, 4, ':'); R(g, 7, 12, 9, 4, ':'); R(g, 16, 4, 6, 3, ':');
  for (const [x, y] of [[23, 40], [3, 32], [18, 31], [22, 23], [6, 22], [3, 14], [18, 13], [22, 5], [8, 6]]) g[y][x] = 'P'; for (const [x, y] of [[10, 38], [17, 29], [10, 20], [17, 11], [15, 3], [20, 26]]) g[y][x] = 'r';
  MAPS.karawanenstrasse = so({ name: 'Karawanenstraße', sub: 'Solmere – sechs Stunden ohne Schatten', rows: done(g), seed: 621, music: 'route', wild: 'karawanenstrasse',
    vorrat: s => ({ k: Math.max(0, 1 - (s.durst || 0) / durstMax(s)) }),
    async schritt(G, W) { const s = G.state, p = W.p, b = BRUNNEN.find(([x, y]) => Math.abs(x - p.x) <= 2 && Math.abs(y - p.y) <= 2);
      if (b) { if (s.durst > 0) { sfx.heal?.(); toast('Wasserschlauch gefüllt'); } s.durst = 0; s.brunnen = b; return; }
      s.durst = (s.durst || 0) + 1; if (s.durst === durstMax(s) - 10) toast('Der Schlauch wird leicht …'); if (s.durst < durstMax(s)) return;
      const [bx, by] = s.brunnen || BRUNNEN[0]; sfx.bump(); await say(['Der Wasserschlauch ist leer. Die Luft flirrt. Deine Knie geben nach.', 'Jemand hebt dich hoch. Als du die Augen aufmachst, sitzt du am letzten Brunnen. Ein Brunnenwächter schüttelt den Kopf – freundlich.']);
      await fadeTo(1, 0.3); s.durst = 0; W.load('karawanenstrasse', bx, by + 1, 'down'); await fadeTo(0, 0.3); },
    things: [...BRUNNEN.map(([x, y]) => ({ t: 'well', x, y, text: 'Ein Brunnen der Karawanenstraße. Das Wasser steht tief, aber es steht. Dein Wasserschlauch füllt sich.' })),
      { t: 'sign', x: 14, y: 43, text: 'KARAWANENSTRASSE\nDein Wasser reicht für 36 Schritte. Der Balken über dir zeigt den Rest. Jeder Brunnen füllt den Schlauch – und merkt sich dich, falls du umkippst.' }, { t: 'sign', x: 14, y: 3, text: 'Norden: QASR\n„Wer Wasser hat, hat Zeit.“' }, { t: 'crate', x: 20, y: 35, text: 'Zerbrochene Krüge. Eine Karawane hat hier aufgegeben und alles Schwere zurückgelassen.' }],
    npcs: [
      { id: 'ks3_t1', look: 'so_mann', x: 20, y: 38, dir: 'left', name: 'Karawanenwächter Idris', sight: 3, trainer: { team: [['hoeckerling', 77], ['glockenkaefer', 77], ['duenenwicht', 78]], reward: 3800, pre: 'Idris: Du läufst, als hättest du Wasser zu verschenken. Bleib stehen und kämpf – das kostet keinen Schritt!', lose: 'Stimmt. Hat keinen Schritt gekostet. Nur Stolz.', after: 'Idris: Kämpfe kosten kein Wasser, nur Laufen. Merk dir das, dann kommst du durch.' } },
      { id: 'ks3_t2', look: 'so_frau', x: 12, y: 30, dir: 'up', name: 'Dattelpflückerin Mona', sight: 2, trainer: { team: [['dattelkern', 78], ['staubteufel', 78], ['palmwedler', 79]], reward: 4000, pre: 'Mona: Früher standen hier Palmen bis zum Horizont. Jetzt stehe hier ich. Mit denen, die übrig sind.', lose: 'Die Palmen hätten länger durchgehalten.', after: 'Mona: Hörst du das Läuten von Norden? Das sind die Glöckner von Qasr. Die hören nie auf.' } },
      { id: 'ks3_gloeckner', look: 'so_waechter', x: 4, y: 11, dir: 'down', name: 'Glöckner Zaid', sight: 3, trainer: { team: [['gongskarab', 79], ['duenenfalke', 79], ['schattenstachel', 80]], reward: 5200, pre: 'Zaid: HALT! Siehst du nicht, dass ich läute? Sechzig Jahre läuten wir, damit Solvane aufwacht. Und du trampelst hier durch und bringst mich aus dem Takt!', lose: 'Die Glocke … hat einen Sprung.',
        after: 'Zaid: Wir sind die Glöckner. Wir läuten ihn wach, irgendwann. Weißt du, wie laut man sein muss, um einen Wächter zu wecken? Wir auch nicht. Also werden wir jedes Jahr lauter.' } },
    ],
    exits: [{ x: 12, y: 45, w: 2, to: 'duenenweg', tx: 12, ty: 1 }, { x: 12, y: 0, w: 2, to: 'qasr', tx: 12, ty: 24 }] }); }
// ---------------------------------------------------------------- Qasr: Stadt der Zisternen
{ const A = SO_HALLEN[1], g = mk(26, 26); border(g, 'T', 'P'); R(g, 12, 2, 2, 24, '='); R(g, 2, 12, 22, 2, '='); R(g, 6, 9, 1, 3, '='); R(g, 18, 9, 1, 3, '='); R(g, 6, 14, 1, 2, '='); R(g, 16, 16, 6, 4, '~');
  for (const [x, y] of [[3, 3], [22, 3], [10, 5], [15, 5], [3, 22], [22, 22], [15, 17], [22, 17]]) g[y][x] = 'T'; for (const [x, y] of [[9, 16], [10, 21]]) g[y][x] = 'r';
  MAPS.qasr = so({ name: 'Qasr', sub: 'Solmere – Stadt der Zisternen', rows: done(g), seed: 622, music: 'town', wildWater: 'qasr_zisterne',
    houses: [{ x: 4, y: 5, w: 5, h: 4, door: 2, roof: '#3a9cf0', wall: '#f0e8d8', to: A.id, tx: 6, ty: 13 }, { x: 16, y: 5, w: 5, h: 4, door: 2, roof: '#a83a2a', wall: '#f0dcb0', to: 'qs_karawanserei', tx: 4, ty: 6 }, { x: 4, y: 16, w: 5, h: 4, door: 2, ...HAUS, to: 'qs_laden', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 14, y: 22, text: 'QASR\n„Wer Wasser hat, hat Zeit.“' }, { t: 'sign', x: 9, y: 9, text: 'BRUNNENHALLE\nArena von Qasr. Wer vier Maß abmessen kann, darf um den Orden kämpfen.' }, { t: 'sign', x: 14, y: 3, text: 'ZUR ALTEN SONNENSTRASSE\nNach Norden: Mirabad, die Stadt der Spiegel. Durchlass nur mit dem Brunnenorden – Beschluss des Rats der Brunnen.' },
      { t: 'well', x: 11, y: 11, dry: true, text: 'Der Marktbrunnen von Qasr. Trocken. Jemand hat Blumen aus Papier hineingestellt.' }, { t: 'well', x: 14, y: 14, dry: true, text: 'Trocken. Auf dem Rand steht mit Kreide eine Jahreszahl. Sie ist vierzig Jahre alt.' }, { t: 'sign', x: 15, y: 20, text: 'DIE OFFENE ZISTERNE\nDas letzte Wasser von Qasr, das den Himmel sieht. Baden verboten. Angeln geduldet.' },
      { t: 'machine', x: 19, y: 11, text: 'Die große Glocke von Qasr auf einem Bronzegestell. Sie schwingt noch nach. Sie schwingt immer noch nach.' }],
    npcs: [
      { id: 'qs_glocke', look: 'so_waechter', x: 21, y: 12, dir: 'left', name: 'Glöcknerin Rima' },
      { id: 'qs_kind', look: 'so_kind', x: 9, y: 13, dir: 'down', name: 'Yara', wander: 2 },
      { id: 'qs_alt', look: 'so_mann', x: 15, y: 15, dir: 'down', name: 'Alter Brunnenbauer' },
      { id: 'qs_frau', look: 'so_frau', x: 5, y: 12, dir: 'right', name: 'Wasserträgerin Amal' },
    ],
    exits: [{ x: 12, y: 25, w: 2, to: 'karawanenstrasse', tx: 12, ty: 1 }] });
  MAPS.qs_karawanserei = { name: 'Karawanserei Zur Tiefen Zisterne', indoor: true, welt: 3, seed: 623, rows: room(9, 8), back: { to: 'qasr', x: 18, y: 9 }, things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'bed', x: 8, y: 1 }, { t: 'table', x: 5, y: 4 }, { t: 'plant', x: 4, y: 0 }], npcs: [{ id: 'qs_wirt', look: 'so_frau', x: 1, y: 1, dir: 'down', name: 'Wirtin Salma' }] };
  MAPS.qs_laden = { name: 'Kontor der Wasserzähler', indoor: true, welt: 3, seed: 624, rows: room(9, 8), back: { to: 'qasr', x: 6, y: 20 }, things: [{ t: 'counter', x: 3, y: 2 }, { t: 'counter', x: 4, y: 2 }, { t: 'counter', x: 5, y: 2 }, { t: 'shelf', x: 1, y: 0, text: 'Messbecher in allen Größen. Auf jedem ein Eichsiegel der Brunnenhalle.' }], npcs: [{ id: 'qs_laden', look: 'so_mann', x: 4, y: 1, dir: 'down', name: 'Wasserzähler Nabil' }] };
  const H18 = ['WWWWWWWWWWWWW', 'xxxxxxxxxxxxx', 'XXXXXXxXXXXXX', 'xxxxxxxxxxxxx', 'x~~xxxxxxx~~x', 'x~~xxxxxxx~~x', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'x~~xxxxxxx~~x', 'x~~xxxxxxx~~x', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxmxxxxxx'];
  hall(A, 'qasr', [6, 9], H18, { seed: 625, things: [{ t: 'sign', x: 8, y: 13, text: A.riddle }, { t: 'lamp', x: 0, y: 1 }, { t: 'lamp', x: 12, y: 1 }],
    npcs: [{ id: A.id + '_boss', look: A.boss.look, x: 6, y: 1, dir: 'down', name: A.boss.name }, ...KRUG.map((k, i) => ({ id: A.id + '_k' + i, look: 'so_kind', x: 4 + i * 2, y: 7, dir: 'down', name: `Krugträger (${k} Maß)` })), pupil(A, 0, 1, 12, 'right'), pupil(A, 1, 11, 11, 'left')] });
  TRAVEL.push(['qasr', 13, 15, 'Qasr (Solmere)']);
}
const LADEN = [['glanzsiegel', 160], ['flutsiegel', 220], ['schwersiegel', 220], ['kraeutertee', 110], ['heilkraut', 35], ['aethertrank', 90], ['flutstein', 900], ['felsstein', 900]];
async function laden(G, N) {
  const s = G.state; await say('Nabil: Guten Mittag. Hier wird alles abgemessen – auch der Preis.', N);
  for (;;) { const c = await choose([...LADEN.map(([k, p]) => ({ label: G.item(k).n, right: p + ' Kr', desc: G.item(k).d + `  (Du hast ${s.bag[k] || 0}.)` })), { label: 'Nichts, danke' }], { title: `Kronen: ${s.money}`, cancel: true, w: 190 }); if (c === null || c === LADEN.length) return; const [k, p] = LADEN[c]; if (s.money < p) { sfx.bump(); toast('Zu wenig Kronen.'); continue; } s.money -= p; await G.give(k, 1, true); }
}
export function onMap(G, id) { const s = G.state; if (id === 'karawanenstrasse') { s.durst = 0; s.brunnen = null; } if (id === 'qasr') { s.flags.so_qasr = true; (s.visited ||= {}).qasr = 1; } if (id !== 'so_halle17') lauf = 0; }
export function goal(s) {
  const f = s.flags; if (f.welt !== 3 || !f.so_zafira) return null;
  if (!f.orden_17) return { t: 'Die Morgenhalle', d: 'Der Sandsturm hat sich gelegt, aber die Karawanenstraße ist sechs Stunden Sonne ohne Schatten. Hallenmeister Rashid in der Morgenhalle von Safrana (goldenes Dach im Nordosten) vergibt Orden und Wasserschlauch.' };
  if (!f['t:ks3_gloeckner']) return { t: 'Über die Karawanenstraße', d: 'Mit dem Wasserschlauch von Brunnen zu Brunnen über die Karawanenstraße (nördlich des Dünenwegs). Von Norden hört man es läuten.' };
  if (!f.so_qasr) return { t: 'Nach Qasr', d: 'Die Glöckner wollen Solvane wachläuten. Am Ende der Karawanenstraße liegt Qasr, die Stadt der Zisternen.' };
  if (!f.orden_18) return { t: 'Die Brunnenhalle', d: 'Hallenmeisterin Naila in der Brunnenhalle von Qasr (blaues Dach) hütet die zweite Stunde.' };
  return { t: 'Die Stunde, die nicht vergeht (2/8)', d: 'Zwei Stunden kennst du. Ein Kind hat Solvane gebeten, langsamer zu gehen – erzähl es Zafira in Safrana. Die alte Sonnenstraße hinter Qasr ist noch gesperrt; die Geschichte von Solmere geht bald weiter.' };
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name }, A = SO_HALLEN.find(a => n.id?.startsWith(a.id + '_'));
  if (A && n.id.endsWith('_glas')) {
    if (f.so_h17 === 'ok') { await say('Sami: Du warst schnell genug! Rashid wartet oben. Ich dreh das Glas trotzdem weiter. Einer muss.', N); return true; }
    if (!await ask('Sami: Soll ich das große Glas wenden? Dann musst du sofort loslaufen – es gibt nur einen kurzen Weg nach oben!', N)) return true;
    laufMax = lauf = weg(H17, W.p.x, W.p.y, 7, 2) + 4; sfx.get(); E.shake = 0.15; toast(`Der Sand läuft – ${lauf} Schritte!`); return true; }
  if (A && /_k\d$/.test(n.id)) { const i = +n.id.slice(-1);
    if (f.so_h18 === 'ok') { await say('Der Krugträger hält seinen Krug ganz still. Vier Maß. Genau.'); return true; }
    const v = krug(s), opt = [0, 1, 2].filter(j => j !== i), c = await choose([...opt.map(j => `In den ${KRUG[j]}-Maß-Krug gießen (${v[j]}/${KRUG[j]})`), 'Alles zurück in den großen Krug', 'Nichts tun'], { title: `${KRUG[i]}-Maß-Krug: ${v[i]} Maß`, cancel: true, w: 230 }); if (c === null || c === 3) return true;
    if (c === 2) { f.so_h18 = '8.0.0'; sfx.blip?.(); toast('Alles wieder im großen Krug'); return true; }
    const j = opt[c], m = Math.min(v[i], KRUG[j] - v[j]); if (!m) { sfx.bump(); toast(v[i] ? 'Der Krug dort ist schon voll.' : 'Dieser Krug ist leer.'); return true; }
    v[i] -= m; v[j] += m; f.so_h18 = v.join('.'); sfx.blip?.(); toast(`${m} Maß umgegossen: ${v.join(' · ')}`);
    if (v.includes(4)) { f.so_h18 = 'ok'; sfx.get(); await fadeTo(0.5, 0.2, A.col); await fadeTo(0, 0.6, A.col); await say(['Vier Maß. Genau vier. Nicht ein Tropfen daneben.', 'Oben, hinter der Lücke in der Mauer, hebt Naila die Hand.']); }
    return true; }
  if (A && n.id.endsWith('_boss')) { const who = A.boss.name.split(' ')[1];
    if (f['orden_' + A.n]) { const c = await choose(['Reden', 'Die Stunde noch einmal hören', 'Rückkampf'], { title: A.boss.name, cancel: true, w: 200 }); if (c === null) return true;
      if (c === 0) await say(A.reden(s), N);
      else if (c === 1) await say([`${who} sagt sie leise:`, A.stunde, `Stunden von Solmere: ${soOrden(s)}/8`], N);
      else if (await ask(`${who}: Ein Rückkampf? Gern. (Kampf beginnen?)`, N)) { const won = await G.duel({ ...A.boss, team: A.boss.team.map(([sp, l]) => [sp, Math.min(100, l + 6)]), reward: 5000, lose: 'Wieder du. Gut so.' }); if (won) s.team.forEach(restore); }
      return true; }
    const sp = A.sperre?.(s); if (sp) { await say(sp, N); return true; }
    if (!await ask(A.boss.pre + ' (Kampf um den Orden beginnen?)', N)) return true;
    if (!await G.duel(A.boss)) return true;
    f['orden_' + A.n] = true; sfx.get(); await fadeTo(0.6, 0.2, '#fff8d0'); await fadeTo(0, 0.8, '#fff8d0');
    await say([`${s.name} erhält den ${A.orden}!`, `${who}: Und das hier. Gib es einer Mythe, die es verdient.`], N); await G.give(A.stein, 1, true); s.team.forEach(restore);
    await A.nach(G, N); toast(`Orden von Solmere: ${soOrden(s)}/8`); G.autosave(); return true; }
  if (n.id === 'zafira' && f.so_zafira) {
    if (!f.orden_17) await say(['Zafira: Der Sturm über der Karawanenstraße hat sich gelegt. Aber die Brunnenwächter lassen nur durch, wer Rashids Orden und einen Wasserschlauch trägt.', 'Zafira: Die Morgenhalle steht im Nordosten der Stadt, das goldene Dach. Rashid hütet die erste Stunde. Achte auf die Wörter.'], N);
    else if (!f.orden_18) await say(['Zafira: „Trug er sie hinauf.“ Ja. So steht es auch in meinen ältesten Büchern.', 'Zafira: Geh über die Karawanenstraße nach Qasr. Naila in der Brunnenhalle hütet die zweite Stunde. Und lass dich von den Glöcknern nicht taub machen.'], N);
    else if (!f.so_wort) { f.so_wort = true; await say(['Zafira: … Ein Kind hat ihn gebeten. „Geh langsamer.“', 'Zafira setzt sich. Zum ersten Mal, seit du sie kennst.', 'Zafira: Dann stimmt es. Er ist nicht eingeschlafen. Jemand hat ihn um etwas gebeten – und er hat es getan.', 'Zafira: Hundert Jahre lang haben wir versucht, ihn zu wecken. Geläutet, getrommelt, gebrüllt. Und wenn er die ganze Zeit wach war?', 'Zafira: Geh weiter. Ich muss wissen, was in den anderen Stunden steht. Vor allem in der dritten.'], N); await G.give('sternsiegel', 2, true); G.autosave(); }
    else await say(['Zafira: Die alte Sonnenstraße hinter Qasr ist noch verrammelt. Ich schreibe dem Rat der Brunnen.', 'Zafira: Wenn er wach ist … dann hat er jeden einzelnen Glockenschlag gehört. Sechzig Jahre lang. Ruh dich aus.'], N);
    return true; }
  if (n.id === 'qs_laden') { await laden(G, N); return true; }
  if (n.id === 'qs_wirt') { await say('Salma: Ein Krug Wasser, ein Bett, ein Vorhang. Mehr Luxus gibt es in Qasr nicht.', N); await fadeTo(1, 0.3); s.team.forEach(restore); s.respawn = { map: 'qs_karawanserei', x: 4, y: 5 }; sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'qs_glocke') { await say(f.orden_18 ? ['Rima: Naila hat dir ihre Stunde gesagt, ja? Sie erzählt jedem, er schlafe gar nicht.', 'Rima: Mein Großvater hat geläutet. Meine Mutter hat geläutet. Wenn er nicht schläft – wofür dann? Sag mir das.', 'Rima: … Ich läute weiter. Ich weiß nicht, was ich sonst mit meinen Händen tun soll.'] : ['Rima: Nicht anfassen. Die Glocke läutet seit sechzig Jahren, alle Viertelstunde. Ich löse meine Mutter ab, sie hat ihren Vater abgelöst.', 'Rima: Irgendwann wacht er auf. Er muss.'], N); return true; }
  if (n.id === 'qs_kind') { await say(['Yara: Ich kann durch das Läuten durchschlafen! Papa sagt, das ist eine Gabe.', 'Yara: Ich glaub, der Wächter kann das auch.'], N); return true; }
  if (n.id === 'qs_alt') { await say(['Brunnenbauer: Ich habe elf Brunnen gegraben. Neun sind trocken. Den zehnten sehe ich von hier.', 'Brunnenbauer: Kein Tau, kein Regen, kein Abend. Das Wasser kommt nicht zurück, solange die Sonne nicht weitergeht.'], N); return true; }
  if (n.id === 'qs_frau') { await say(['Amal: Vier Maß für eine Familie am Tag. Naila misst es selbst ab. Sie verschüttet nie.', 'Amal: Früher habe ich das für Geiz gehalten. Jetzt halte ich es für das Einzige, was uns am Leben hält.'], N); return true; }
  return false;
}
