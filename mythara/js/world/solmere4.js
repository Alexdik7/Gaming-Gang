// Welt 3 – Solmere, Etappe W3.4 (docs/WELTEN.md): Salzpfanne hinter der Schattenschlucht (Durst wie auf der Karawanenstraße, aber nur zwei Brunnen –
// geht nur mit Schattentuch), Salzsiederstadt Tamrit mit der Salzhalle (vier Salztafeln in die Reihenfolge der Stunden bringen: Stand im Speicher, Flag so_h21),
// Weckglocke als neue Funktion (weckt schlafende Mythen: flags.weckglocke, so_schlaf1–3), Glockensteig mit der Glockenhalle der Glöckner
// (stille Platten: morgens 7, mittags 2, abends 5 – Flag so_h22).
import { say, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from './maps.js';
import { so } from './solmere.js';
import { SO_HALLEN, pupil, hall, durstMax } from './solmere2.js';
import './solmere3.js';
import { restore, mkMon } from '../data/mon.js';
import { TRAVEL } from '../story/kap3.js';

const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const border = (g, c, alt) => { const h = g.length, w = g[0].length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) g[y][x] = alt && (x * 7 + y * 13) % 5 === 0 ? alt : c; };
const done = g => g.map(r => r.join(''));
const room = (w, h) => { const r = mk(w, h, 'o'); r[0].fill('W'); r[h - 1][w >> 1] = 'm'; return done(r); };
const set = (id, y, x, c) => { const r = MAPS[id].rows; r[y] = r[y].slice(0, x) + c + r[y].slice(x + c.length); };
const HAUS = { roof: '#e8ecf4', wall: '#f0dcb0' };

const TAFELN = ['„… trug er sie hinauf, und keiner sah ihm nach.“', '„… bat ihn ein Kind: Geh langsamer.“', '„… bat ihn die Stadt: Bleib stehen.“', '„Er blieb. Wer trägt, darf nicht absetzen.“']; let tafel = 0; // Salzhalle: Tafeln in Stunden-Reihenfolge
const STILL = { 10: 8, 7: 3, 4: 6 }; // Glockenhalle: stille Platte je Glockenreihe (Platte n liegt bei x = n + 1)
const BRUNNEN = [[4, 25], [22, 16]];

SO_HALLEN.push(
  { n: 21, id: 'so_halle21', name: 'Salzhalle', orden: 'Salzorden', stein: 'felsstein', col: '#e0f0ff',
    stunde: 'Fünfte Stunde: „Am Nachmittag vergaßen sie, dass sie gebeten hatten.“',
    riddle: 'Salz bewahrt, was man hineinlegt: eine Halle des Typs Fels.\nVier Schreiber halten vier Salztafeln. Auf jeder steht eine Stunde – ohne Zahl.\nSprich sie in der Reihenfolge an, in der der Tag verging. Du kennst die Stunden.',
    pupils: [['Salzsiederin Farah', 'so_frau', [['salzling', 90], ['pfannenkrabbe', 90], ['ruinenwicht', 90]], 5000, 'Farah: Salz vergisst nichts. Ich auch nicht – ich weiß noch jeden, der mich besiegt hat. Die Liste ist kurz!', 'Die Liste wird länger.'], ['Tafelschreiber Bashir', 'so_mann', [['salzscherer', 91], ['salzkoloss', 91]], 5100, 'Bashir: Ich ritze jeden Tag das Datum in eine Tafel. Es ist jeden Tag dasselbe. KÄMPF, bevor ich darüber nachdenke!', 'Ich ritze es ein. Heute: verloren.']],
    boss: { name: 'Hallenmeisterin Yasmin', look: 'so_zafira', team: [['duenenfuerst', 90], ['zisternenwaran', 90], ['saeulenhueter', 91], ['wuestenlaeufer', 91], ['salzkoloss', 93]], reward: 9600, epic: true, pre: 'Yasmin: Du hast die Stunden behalten. Das ist mehr, als diese Stadt geschafft hat.', lose: 'Gut. An dich wird man sich erinnern.' },
    sperre: s => (s.flags.so_h21 === 'ok' ? null : 'Yasmin: Erst die Tafeln. Morgen, Vormittag, Mittag – und was danach kam. In dieser Reihenfolge.'),
    reden: () => ['Yasmin: Im Archiv von Tamrit liegt jede Ernte, jede Geburt, jeder Brunnen seit dreihundert Jahren. In Salz geritzt, das hält ewig.', 'Yasmin: Nur aus einem einzigen Jahr fehlen die Tafeln. Rate, aus welchem.'],
    async nach(G, N) { const f = G.state.flags; f.weckglocke = true; sfx.get();
      await say(['Yasmin gibt dir eine kleine WECKGLOCKE aus Bronze.', 'Yasmin: Die Glöckner verschenken sie an jeden, der durch Tamrit kommt. Solvane weckt sie nicht. Aber die Karawane, die seit Wochen den Glockensteig versperrt, die schon.', 'Yasmin: Schlafende Mythen wachen davon auf. Manche sind dankbar. Manche nicht.'], N);
      await say(['Yasmin: Meine Halle hütet die fünfte Stunde:', this.stunde, 'Yasmin: Vergessen klingt, als wäre es einfach passiert. Ist es nicht. Jemand hat die Tafeln jenes Jahres aus dem Archiv genommen.', 'Yasmin: Als die Brunnen trocken fielen, wollte keiner mehr der sein, der gebeten hatte. Also hat man aufgehört, es zu erzählen. Dann hat man die Tafeln zerstoßen. Und die Kinder haben gelernt: Er ist eingeschlafen.', 'Yasmin: Geh zum Glockenfels. Großglöckner Harun hütet die sechste Stunde – ausgerechnet er.'], N); } },
  { n: 22, id: 'so_halle22', name: 'Glockenhalle', orden: 'Glockenorden', stein: 'sturmstein', col: '#f0c040',
    stunde: 'Sechste Stunde: „Am Abend wollten sie ihn wecken – doch er schlief nicht.“',
    riddle: 'Hier läutet alles, was man berührt: eine Halle des Typs Sturm.\nDrei Reihen Bodenplatten hängen an den Glocken. In jeder Reihe schweigt nur EINE.\n„Sieben Schläge am Morgen, zwei am Mittag, fünf am Abend.“ Zähl von links. Der Morgen liegt der Tür am nächsten.',
    pupils: [['Glöcknerin Soraya', 'so_frau', [['echofalter', 92], ['gongskarab', 93], ['samumschwinge', 93]], 5400, 'Soraya: Du trittst auf eine falsche Platte, und dreißig Glocken sagen dir Bescheid. Tritt du erst mal gegen mich an!', 'Leise. Das war leise von dir.'], ['Seilzieher Omar', 'so_mann', [['hallschwinge', 93], ['samumgeist', 93]], 5500, 'Omar: Ich ziehe seit vierzig Jahren am selben Seil. Meine Arme sind unterschiedlich lang. KÄMPF!', 'Jetzt tun beide weh.']],
    boss: { name: 'Großglöckner Harun', look: 'so_waechter', team: [['samumschwinge', 93], ['gongskarab', 93], ['samumgeist', 94], ['dunkelschwinge', 94], ['hallschwinge', 96]], reward: 10200, epic: true, pre: 'Harun: Du bist durch meine Halle gegangen, ohne dass eine Glocke angeschlagen hat. Das hat in sechzig Jahren keiner gewollt.', lose: 'Still. Es ist … still hier. Ich hatte vergessen, wie das ist.' },
    sperre: s => (s.flags.so_h22 === 'ok' ? null : 'Harun: WAS? Ich höre dich nicht! Komm durch die Halle, dann reden wir!'),
    reden: () => ['Harun: Zweihundert Leute läuten auf diesem Felsen. Ihre Eltern haben geläutet. Was soll ich ihnen sagen – dass es nie etwas zu wecken gab?', 'Harun: Ich sage es ihnen. Bald. Ich suche noch nach einem Satz, nach dem sie mich nicht hassen.'],
    async nach(G, N) { await say(['Harun: Meine Halle hütet die sechste Stunde. Ich lese sie jeden Morgen. Jeden Morgen hoffe ich, dass dort etwas anderes steht:', this.stunde, 'Harun: „Doch er schlief nicht.“ Ich weiß es seit dreißig Jahren. Und ich habe weiterläuten lassen.', 'Harun: Weißt du, was er sechzig Jahre lang gehört hat, mit der Sonne auf den Schultern? Uns. Wie wir ihn anbrüllen, er solle endlich aufwachen.', 'Harun geht zum großen Seil. Er zieht nicht daran. Er bindet es fest.', 'Harun: Eine Stunde Stille. Zum ersten Mal. Geh zu Zafira – und sag ihr, der Großglöckner bittet um Rat. Das hat sie noch nie gehört.']); G.state.flags.so_stille = true; } },
);
const [A21, A22] = SO_HALLEN.slice(-2);

// ---------------------------------------------------------------- Schattenschlucht: der Pfad nach Norden ist frei
{ set('schattenschlucht', 0, 12, '=='); set('schattenschlucht', 1, 12, '=='); const T = MAPS.schattenschlucht;
  T.exits.push({ x: 12, y: 0, w: 2, to: 'salzpfanne', tx: 12, ty: 44, gate: s => !!s.flags.orden_20, gateDeny: 'Ein Helfer der Schattenhalle: Der Pfad ist frei, aber dahinter liegt die Salzpfanne – ein Tagesmarsch mit zwei Brunnen. Ohne Tareks Schattentuch kommst du nicht einmal bis zum ersten.' });
  const sg = T.things.find(o => o.t === 'sign' && o.text.startsWith('ZUR SALZPFANNE')); if (sg) sg.text = 'ZUR SALZPFANNE\nNach Norden: Tamrit, die Stadt der Salzsieder. Nur zwei Brunnen – nur mit Schattentuch.'; }
// ---------------------------------------------------------------- Salzpfanne: Durst mit doppelter Reichweite
{ const g = mk(26, 46); border(g, 'X'); R(g, 2, 36, 18, 1, 'X'); R(g, 6, 27, 18, 1, 'X'); R(g, 2, 18, 18, 1, 'X'); R(g, 6, 9, 18, 1, 'X');
  R(g, 12, 37, 2, 9, '='); R(g, 12, 37, 10, 1, '='); R(g, 21, 28, 1, 10, '='); R(g, 3, 28, 19, 1, '='); R(g, 3, 19, 1, 10, '='); R(g, 3, 19, 19, 1, '='); R(g, 21, 10, 1, 10, '='); R(g, 3, 10, 19, 1, '='); R(g, 3, 4, 1, 7, '='); R(g, 3, 4, 10, 1, '='); R(g, 12, 0, 2, 5, '=');
  R(g, 5, 40, 5, 3, ':'); R(g, 9, 31, 8, 3, ':'); R(g, 10, 22, 7, 3, ':'); R(g, 8, 13, 8, 3, ':'); R(g, 16, 5, 6, 2, ':');
  for (const [x, y] of [[16, 41], [23, 39], [5, 33], [19, 30], [8, 24], [23, 22], [5, 14], [18, 12], [22, 6], [8, 6], [17, 21], [10, 39]]) g[y][x] = 'r';
  MAPS.salzpfanne = so({ name: 'Salzpfanne', sub: 'Solmere – ein Tagesmarsch, zwei Brunnen', rows: done(g), seed: 640, music: 'route', wild: 'salzpfanne', houses: [],
    vorrat: s => ({ k: Math.max(0, 1 - (s.durst || 0) / durstMax(s)), col: '#a0d8f0' }),
    async schritt(G, W) { const s = G.state, p = W.p, b = BRUNNEN.find(([x, y]) => Math.abs(x - p.x) <= 2 && Math.abs(y - p.y) <= 2), max = durstMax(s);
      if (b) { if (s.durst > 0) { sfx.heal?.(); toast('Wasserschlauch gefüllt'); } s.durst = 0; s.brunnen = b; return; }
      s.durst = (s.durst || 0) + 1; if (s.durst === max - 12) toast('Der Schlauch wird leicht …'); if (s.durst < max) return;
      const [bx, by] = s.brunnen || [12, 42]; sfx.bump(); await say(['Der Wasserschlauch ist leer. Das Salz blendet. Du setzt dich nur kurz hin.', s.brunnen ? 'Als du aufwachst, liegst du am letzten Brunnen. Jemand hat dir das Schattentuch übers Gesicht gelegt.' : 'Als du aufwachst, liegst du am Eingang der Schlucht, im Schatten. Jemand hat dich getragen.']);
      await fadeTo(1, 0.3); s.durst = 0; W.load('salzpfanne', bx, by + 1, 'down'); await fadeTo(0, 0.3); },
    things: [...BRUNNEN.map(([x, y]) => ({ t: 'well', x, y, text: 'Ein Brunnen der Salzsieder. Das Wasser schmeckt nach nichts – das ist hier das höchste Lob. Dein Wasserschlauch füllt sich.' })),
      { t: 'sign', x: 14, y: 43, text: 'SALZPFANNE\nZwei Brunnen auf dem ganzen Weg. Unter dem Schattentuch reicht dein Wasser für 72 Schritte. Geh nicht ohne.' }, { t: 'sign', x: 14, y: 3, text: 'Norden: TAMRIT\n„Salz vergisst nichts.“' }, { t: 'well', x: 22, y: 34, dry: true, text: 'Ein Brunnen. Trocken, bis zum Rand mit Salz zugewachsen.' }, { t: 'well', x: 4, y: 7, dry: true, text: 'Trocken. Am Rand lehnt ein Schild: „Seit meinem Großvater.“' }, { t: 'crate', x: 20, y: 20, text: 'Salzblöcke, zum Abholen gestapelt. Die Karawane ist nie gekommen.' }],
    items: [{ id: 'it_sp1', x: 23, y: 44, item: 'aethertrank', n: 2 }, { id: 'it_sp2', x: 16, y: 6, item: 'glanzsiegel', n: 3 }],
    npcs: [
      { id: 'sp_t1', look: 'so_mann', x: 20, y: 31, dir: 'down', name: 'Salzträger Rafiq', sight: 3, trainer: { team: [['salzling', 88], ['pfannenkrabbe', 89], ['hoeckerling', 89]], reward: 4900, pre: 'Rafiq: Ich trage zwei Zentner Salz, und du trägst ein Tuch. Lass uns kämpfen, damit ich absetzen darf!', lose: 'Ah. Absetzen. Herrlich.', after: 'Rafiq: Weißt du, was das Schwerste am Tragen ist? Nicht das Gewicht. Dass keiner fragt, ob man mal absetzen will.' } },
      { id: 'sp_t2', look: 'so_frau', x: 9, y: 20, dir: 'up', name: 'Brunnensucherin Lina', sight: 3, trainer: { team: [['pfannenkrabbe', 89], ['salzscherer', 90], ['glasgecko', 90]], reward: 5100, pre: 'Lina: Meine Krabben finden Wasser. Deine Mythen finden höchstens Ärger. Zeig her!', lose: 'Ärger gefunden. Mein eigener.', after: 'Lina: Unter der Kruste ist noch Sole. Aber jedes Jahr tiefer. Ohne Tau, ohne Nacht – irgendwann ist Schluss.' } },
    ],
    exits: [{ x: 12, y: 45, w: 2, to: 'schattenschlucht', tx: 12, ty: 2 }, { x: 12, y: 0, w: 2, to: 'tamrit', tx: 12, ty: 22 }] }); }
// ---------------------------------------------------------------- Tamrit: Stadt der Salzsieder
{ const g = mk(26, 24); border(g, 'X', 'r'); R(g, 12, 0, 2, 24, '='); R(g, 2, 10, 22, 2, '='); R(g, 6, 8, 1, 2, '='); R(g, 18, 8, 1, 2, '='); R(g, 6, 18, 1, 3, '='); R(g, 18, 18, 1, 3, '='); R(g, 6, 20, 13, 1, '='); R(g, 9, 14, 2, 3, '~'); R(g, 15, 2, 2, 2, '~');
  for (const [x, y] of [[3, 3], [22, 3], [10, 5], [3, 21], [22, 21], [22, 14]]) g[y][x] = 'T';
  MAPS.tamrit = so({ name: 'Tamrit', sub: 'Solmere – Stadt der Salzsieder', rows: done(g), seed: 641, music: 'town',
    houses: [{ x: 16, y: 4, w: 5, h: 4, door: 2, roof: '#e0f0ff', wall: '#f8f4f0', to: A21.id, tx: 6, ty: 13 }, { x: 4, y: 4, w: 5, h: 4, door: 2, roof: '#a83a2a', wall: '#f0dcb0', to: 'ta_karawanserei', tx: 4, ty: 6 }, { x: 16, y: 14, w: 5, h: 4, door: 2, ...HAUS, to: 'ta_laden', tx: 4, ty: 6 }, { x: 4, y: 14, w: 5, h: 4, door: 2, roof: '#90a8c8', wall: '#f0e8d8', to: 'ta_archiv', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 14, y: 21, text: 'TAMRIT\n„Salz vergisst nichts.“' }, { t: 'sign', x: 21, y: 8, text: 'SALZHALLE\nArena von Tamrit. Wer die Stunden in der richtigen Reihenfolge kennt, darf um den Orden kämpfen.' }, { t: 'sign', x: 14, y: 2, text: 'ZUM GLOCKENSTEIG\nDer Weg hinauf zum Glockenfels. Seit Wochen von einer schlafenden Karawane versperrt.' }, { t: 'sign', x: 9, y: 18, text: 'SALZARCHIV\nJede Tafel seit dreihundert Jahren. Fast jede.' },
      { t: 'crate', x: 11, y: 13, text: 'Die Siedepfanne. Sole rein, Sonne drauf, Salz raus. Das Einzige in Solmere, wofür der ewige Mittag gut ist.' }, { t: 'well', x: 15, y: 12, text: 'Der Brunnen von Tamrit. Salzig. Man gewöhnt sich daran, sagen sie. Sie lügen.' }],
    npcs: [
      { id: 'ta_kind', look: 'so_kind', x: 10, y: 9, dir: 'down', name: 'Samir', wander: 2 },
      { id: 'ta_alt', look: 'so_mann', x: 20, y: 12, dir: 'left', name: 'Alter Salzsieder' },
      { id: 'ta_frau', look: 'so_frau', x: 5, y: 12, dir: 'right', name: 'Glöcknerin auf Heimaturlaub' },
      { id: 'ta_wache', look: 'so_waechter', x: 11, y: 3, dir: 'right', name: 'Steigwächter' },
    ],
    exits: [{ x: 12, y: 23, w: 2, to: 'salzpfanne', tx: 12, ty: 1 }, { x: 12, y: 0, w: 2, to: 'glockensteig', tx: 10, ty: 31, gate: s => !!s.flags.orden_21, gateDeny: 'Steigwächter: Auf dem Steig liegt eine ganze Karawane und schläft. Mitten im Weg, seit Wochen. Ohne Weckglocke kommst du nicht vorbei – Yasmin in der Salzhalle hat welche.' }] });
  MAPS.ta_karawanserei = { name: 'Karawanserei Zur Letzten Sole', indoor: true, welt: 3, seed: 642, rows: room(9, 8), back: { to: 'tamrit', x: 6, y: 8 }, things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'bed', x: 8, y: 1 }, { t: 'table', x: 5, y: 4 }, { t: 'plant', x: 4, y: 0 }], npcs: [{ id: 'ta_wirt', look: 'so_frau', x: 1, y: 1, dir: 'down', name: 'Wirtin Dunja' }] };
  MAPS.ta_laden = { name: 'Salzkontor', indoor: true, welt: 3, seed: 643, rows: room(9, 8), back: { to: 'tamrit', x: 18, y: 18 }, things: [{ t: 'counter', x: 3, y: 2 }, { t: 'counter', x: 4, y: 2 }, { t: 'counter', x: 5, y: 2 }, { t: 'shelf', x: 1, y: 0, text: 'Salz in Säcken, Salz in Blöcken, Salz in Form kleiner Kamele. Die Kamele sind für Touristen. Es gibt keine Touristen.' }], npcs: [{ id: 'ta_laden', look: 'so_mann', x: 4, y: 1, dir: 'down', name: 'Kontorist Walid' }] };
  MAPS.ta_archiv = { name: 'Salzarchiv', indoor: true, welt: 3, seed: 644, rows: room(9, 8), back: { to: 'tamrit', x: 6, y: 18 }, things: [{ t: 'shelf', x: 1, y: 0, text: 'Tafeln aus Salz, Jahr für Jahr. „Ernte gut.“ „Brunnen drei gegraben.“ „Zwillinge bei den Webern.“' }, { t: 'shelf', x: 3, y: 0, text: 'Ein leeres Fach. Im Staub die Abdrücke von zwölf Tafeln. Darüber, sehr klein eingeritzt: „Verzeih uns.“' }, { t: 'shelf', x: 6, y: 0, text: 'Die Tafeln der Jahre danach. „Brunnen eins trocken.“ „Brunnen vier trocken.“ „Er schläft noch.“ „Er schläft noch.“ „Er schläft noch.“' }, { t: 'table', x: 5, y: 4 }], npcs: [{ id: 'ta_archivar', look: 'so_mann', x: 3, y: 3, dir: 'down', name: 'Archivar Nasir' }] };
  const H21 = ['WWWWWWWWWWWWW', 'xxxxxxxxxxxxx', 'XXXXXXxXXXXXX', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxmxxxxxx'];
  hall(A21, 'tamrit', [18, 8], H21, { seed: 645, tint: [230, 240, 255], things: [{ t: 'sign', x: 8, y: 13, text: A21.riddle }, { t: 'lamp', x: 0, y: 1 }, { t: 'lamp', x: 12, y: 1 }],
    npcs: [{ id: A21.id + '_boss', look: A21.boss.look, x: 6, y: 1, dir: 'down', name: A21.boss.name },
      ...[[2, [9, 5]], [0, [3, 8]], [3, [3, 5]], [1, [9, 8]]].map(([i, [x, y]]) => ({ id: A21.id + '_t' + i, look: i % 2 ? 'so_frau' : 'so_mann', x, y, dir: 'down', name: 'Tafelschreiber' })), pupil(A21, 0, 1, 12, 'right'), pupil(A21, 1, 11, 10, 'left')] });
  TRAVEL.push(['tamrit', 13, 13, 'Tamrit (Solmere)']);
}
// ---------------------------------------------------------------- Glockensteig + Glockenhalle
{ const g = mk(22, 34, 'X'); R(g, 9, 26, 4, 8, '.'); R(g, 9, 22, 10, 4, '.'); R(g, 16, 12, 3, 10, '.'); R(g, 4, 9, 15, 3, '.'); R(g, 4, 2, 14, 7, '.'); R(g, 3, 23, 6, 1, '.'); R(g, 19, 14, 2, 3, '.');
  g[17][16] = g[17][18] = 'X'; R(g, 9, 32, 4, 2, 'X'); R(g, 10, 32, 2, 2, '='); R(g, 13, 23, 5, 2, ':'); R(g, 16, 19, 3, 2, ':'); R(g, 6, 9, 6, 2, ':'); for (const [x, y] of [[9, 27], [12, 30], [18, 13], [4, 11], [17, 8]]) g[y][x] = 'r';
  MAPS.glockensteig = so({ name: 'Glockensteig', sub: 'Solmere – der Fels, der nie schweigt', rows: done(g), seed: 646, music: 'route', wild: 'glockensteig',
    houses: [{ x: 5, y: 2, w: 5, h: 4, door: 2, roof: '#f0c040', wall: '#d8c8a0', to: A22.id, tx: 6, ty: 13 }, { x: 12, y: 2, w: 5, h: 4, door: 2, roof: '#8a5a2a', wall: '#f0dcb0', to: 'gs_zelle', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 12, y: 31, text: 'GLOCKENSTEIG\nHinauf zum Glockenfels. Bitte laut sein. Er soll uns hören.' }, { t: 'sign', x: 10, y: 6, text: 'GLOCKENHALLE\nArena der Glöckner. Wer hindurchkommt, ohne dass es läutet, darf um den Orden kämpfen.' }, { t: 'machine', x: 4, y: 7, text: 'Die Große Glocke vom Glockenfels. Mannshoch. Der Klöppel ist in sechzig Jahren dreimal ersetzt worden.' }, { t: 'sign', x: 17, y: 3, text: 'ZUM SONNENTEMPEL\nDer Aufstieg ist den Glöcknern vorbehalten. (Die Geschichte von Solmere geht hier bald weiter.)' }],
    items: [{ id: 'it_gs1', x: 3, y: 23, item: 'sternsiegel', n: 2 }],
    npcs: [
      { id: 'gs_schlaf1', beast: 'karawan', x: 17, y: 17, name: 'Schlafender Karawan', show: s => !s.flags.so_schlaf1 },
      { id: 'gs_schlaf2', beast: 'karawan', x: 19, y: 15, name: 'Schlafender Karawan', show: s => !s.flags.so_schlaf2 },
      { id: 'gs_schlaf3', beast: 'hoeckerling', x: 8, y: 23, name: 'Schlafender Höckerling', show: s => !s.flags.so_schlaf3 },
      { id: 'gs_t1', look: 'so_waechter', x: 9, y: 24, dir: 'right', name: 'Glöckner Jamal', sight: 3, trainer: { team: [['echofalter', 91], ['gongskarab', 92], ['duenenfalke', 92]], reward: 5300, pre: 'Jamal: Du bist an der Karawane vorbei? Mit EINER kleinen Glocke? Wir läuten seit sechzig Jahren mit dreißig großen! Das ist nicht gerecht!', lose: 'Es ist wirklich nicht gerecht.', after: 'Jamal: Eine Karawane wacht von einem Glöckchen auf. Und er nicht von dreißig Glocken. Ich denke da lieber nicht weiter.' } },
      { id: 'gs_t2', look: 'so_frau', x: 8, y: 11, dir: 'right', name: 'Glöcknerin Aziza', sight: 3, trainer: { team: [['hallschwinge', 92], ['samumgeist', 92], ['saeulenhueter', 93]], reward: 5600, pre: 'Aziza: Wer zum Großglöckner will, muss an mir vorbei. Und ich bin heiser, schlecht gelaunt und halb taub!', lose: 'WAS? … Ach so. Verloren.', after: 'Aziza: Harun läutet selbst nicht mehr. Schon lange. Er sagt, seine Schulter. Ich glaube ihm kein Wort.' } },
      { id: 'gs_novize', look: 'so_kind', x: 11, y: 7, dir: 'down', name: 'Novize Tariq' },
    ],
    exits: [{ x: 10, y: 33, w: 2, to: 'tamrit', tx: 12, ty: 1 }] });
  MAPS.gs_zelle = { name: 'Pilgerzelle am Glockenfels', indoor: true, welt: 3, seed: 647, rows: room(9, 8), back: { to: 'glockensteig', x: 14, y: 6 }, things: [{ t: 'bed', x: 8, y: 1 }, { t: 'bed', x: 6, y: 1 }, { t: 'table', x: 3, y: 4 }, { t: 'shelf', x: 1, y: 0, text: 'Ohrstöpsel aus Wachs. Ein ganzes Regal voll. Auf dem Brett steht: „Für die Nacht“ – jemand hat „Nacht“ durchgestrichen und „Pause“ darübergeschrieben.' }], npcs: [{ id: 'gs_wirt', look: 'so_mann', x: 2, y: 2, dir: 'down', name: 'Zellenwart Musa' }] };
  const H22 = ['WWWWWWWWWWWWW', 'xxxxxxxxxxxxx', 'XXXXXXxXXXXXX', 'xxxxxxxxxxxxx', 'XXxxxxxxxxxXX', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'XXxxxxxxxxxXX', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'XXxxxxxxxxxXX', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxmxxxxxx'];
  hall(A22, 'glockensteig', [7, 6], H22, { seed: 648, tint: [255, 230, 170],
    async schritt(G, W) { const p = W.p, f = G.state.flags; if (f.so_h22 === 'ok') return;
      if (p.y === 3) { f.so_h22 = 'ok'; sfx.get(); toast('Kein Laut. Harun dreht sich um.'); return; }
      if (!(p.y in STILL) || STILL[p.y] === p.x) { if (p.y in STILL) sfx.blip?.(); return; }
      sfx.bump(); E.shake = 0.35; await say(['DONG. Dong-dong-DONG. Dreißig Glocken auf einmal.', 'Soraya: FALSCHE PLATTE! Zurück an die Tür, und zähl diesmal!']); await fadeTo(1, 0.2); W.load(A22.id, 6, 13, 'up'); await fadeTo(0, 0.2); },
    things: [{ t: 'sign', x: 8, y: 13, text: A22.riddle }, { t: 'lamp', x: 0, y: 1 }, { t: 'lamp', x: 12, y: 1 }],
    npcs: [{ id: A22.id + '_boss', look: A22.boss.look, x: 6, y: 1, dir: 'up', name: A22.boss.name }, pupil(A22, 0, 1, 12, 'right'), { ...pupil(A22, 1, 12, 8, 'left'), sight: 5 }] });
}
const LADEN = [['glanzsiegel', 160], ['schwersiegel', 220], ['kraeutertee', 110], ['heilkraut', 35], ['aethertrank', 90], ['felsstein', 900], ['sturmstein', 900], ['funkestein', 900]];
async function laden(G, N) {
  const s = G.state; await say('Walid: Salz haben wir. Alles andere kostet.', N);
  for (;;) { const c = await choose([...LADEN.map(([k, p]) => ({ label: G.item(k).n, right: p + ' Kr', desc: G.item(k).d + `  (Du hast ${s.bag[k] || 0}.)` })), { label: 'Nichts, danke' }], { title: `Kronen: ${s.money}`, cancel: true, w: 190 }); if (c === null || c === LADEN.length) return; const [k, p] = LADEN[c]; if (s.money < p) { sfx.bump(); toast('Zu wenig Kronen.'); continue; } s.money -= p; await G.give(k, 1, true); }
}
const rasten = async (G, id, x, y) => { const s = G.state; await fadeTo(1, 0.3); s.team.forEach(restore); s.respawn = { map: id, x, y }; sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); };
export function onMap(G, id) { const s = G.state, f = s.flags; if (id === 'salzpfanne') { s.durst = 0; s.brunnen = null; } if (id === 'tamrit') { f.so_tamrit = true; (s.visited ||= {}).tamrit = 1; } if (id === 'glockensteig') f.so_steig = true; if (id !== 'so_halle21') tafel = 0; }
export function goal(s) {
  const f = s.flags; if (f.welt !== 3 || !f.orden_20) return null;
  if (!f.so_tamrit) return { t: 'Über die Salzpfanne', d: 'Der Pfad am Nordende der Schattenschlucht ist frei. Dahinter liegt die Salzpfanne: ein Tagesmarsch mit nur zwei Brunnen. Unter dem Schattentuch reicht dein Wasser doppelt so weit.' };
  if (!f.orden_21) return { t: 'Die Salzhalle', d: 'Hallenmeisterin Yasmin in der Salzhalle von Tamrit (helles Dach im Nordosten) hütet die fünfte Stunde. Bring die vier Salztafeln in die Reihenfolge des Tages.' };
  if (!f.so_steig) return { t: 'Der Glockensteig', d: 'Mit der Weckglocke durch das Nordtor von Tamrit auf den Glockensteig. Eine schlafende Karawane versperrt den Weg – sprich sie an.' };
  if (!f.orden_22) return { t: 'Die Glockenhalle', d: 'Oben auf dem Glockenfels steht die Glockenhalle. Großglöckner Harun hütet die sechste Stunde. Tritt nur auf die stillen Platten: morgens 7, mittags 2, abends 5.' };
  return { t: 'Die Stunde, die nicht vergeht (6/8)', d: 'Sechs Stunden kennst du. Solvane schläft nicht – und der Großglöckner weiß es. Er bittet Zafira in Safrana um Rat. Der Aufstieg zum Sonnentempel ist noch versperrt; die Geschichte von Solmere geht bald weiter.' };
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  if (/^so_halle21_t\d$/.test(n.id || '')) { const i = +n.id.slice(-1);
    if (f.so_h21 === 'ok') { await say(['Der Schreiber hält seine Tafel hoch:', TAFELN[i]]); return true; }
    await say(['Auf der Salztafel steht:', TAFELN[i]]);
    if (i !== tafel) { if (tafel) { sfx.bump(); toast('Falsche Reihenfolge – von vorn'); } else if (i) toast('Damit begann der Tag nicht.'); tafel = 0; return true; }
    tafel++; sfx.blip?.(); if (tafel < 4) { toast(`Die Tafel leuchtet auf (${tafel}/4)`); return true; }
    f.so_h21 = 'ok'; tafel = 0; sfx.get(); await fadeTo(0.5, 0.2, A21.col); await fadeTo(0, 0.6, A21.col); await say(['Vier Tafeln, vier Stunden, in der Reihenfolge eines Tages, den es seit hundert Jahren nicht mehr gibt.', 'Yasmin nickt dir zu. Die fünfte Tafel hält sie selbst.']); return true; }
  if (/^gs_schlaf[123]$/.test(n.id || '')) { const k = n.id.slice(-1);
    await say([k === '3' ? 'Ein Höckerling, zusammengerollt, schnarcht. Hinter ihm glitzert etwas.' : 'Ein Karawan, quer über dem Weg, tief im Schlaf. Sein Atem hebt eine kleine Staubwolke. Und senkt sie wieder.', 'Du läutest die Weckglocke. Kling.']); sfx.get(); E.shake = 0.15;
    if (k === '2') { await say('Der Karawan reißt die Augen auf. Er ist NICHT dankbar.'); await G.fight({ foes: [mkMon('karawan', 92)], wild: true, epic: true }); }
    else await say(k === '1' ? ['Der Karawan öffnet ein Auge. Dann das andere. Er steht auf, schüttelt sich und trottet zur Seite, als wäre nichts gewesen.', 'Ein Glöckchen. Mehr war nicht nötig.'] : 'Der Höckerling gähnt, streckt sich und kullert davon. Er lag auf etwas.');
    f['so_schlaf' + k] = true; W.load('glockensteig', W.p.x, W.p.y, W.p.dir); return true; }
  if (n.id === 'zafira' && f.orden_20 && f.so_wort4) {
    if (!f.orden_21) await say(['Zafira: Hinter der Schattenschlucht liegt die Salzpfanne, und dahinter Tamrit. Yasmin in der Salzhalle hütet die fünfte Stunde.', 'Zafira: Tamrit hat das älteste Archiv von Solmere. Wenn irgendwo steht, warum wir es vergessen haben, dann dort.'], N);
    else if (!f.so_wort5) { f.so_wort5 = true; await say(['Zafira: „Vergaßen sie, dass sie gebeten hatten.“', 'Zafira: Zerstoßen. Sie haben die Tafeln zerstoßen. Darum finde ich nichts. Ich habe dreißig Jahre in Büchern gesucht, die jemand mit Absicht leer gelassen hat.', 'Zafira: Ich bin nicht einmal wütend. Wer bittet, will nicht schuld sein, wenn es schiefgeht. So sind wir.', 'Zafira: Zwei Stunden noch. Geh zum Glockenfels.'], N); await G.give('sternsiegel', 2, true); G.autosave(); }
    else if (!f.orden_22) await say(['Zafira: Der Glockenfels liegt nördlich von Tamrit. Großglöckner Harun hütet die sechste Stunde.', 'Zafira: Er und ich haben seit zwanzig Jahren kein Wort gewechselt. Grüß ihn nicht von mir.'], N);
    else if (!f.so_wort6) { f.so_wort6 = true; await say(['Zafira: Harun bittet MICH um Rat? Harun?', 'Zafira lacht – kurz, überrascht. Dann wird sie still.', 'Zafira: „Doch er schlief nicht.“ Er hat alles gehört. Das Jubeln am ersten Tag. Das Schweigen danach. Sechzig Jahre Glocken.', 'Zafira: Und in all der Zeit ist niemand hinaufgestiegen und hat das Einzige gesagt, was er hören muss.', 'Zafira: Ich schreibe Harun. Wir brauchen den Aufstieg zum Sonnentempel – der gehört den Glöcknern. Und wir brauchen die letzten beiden Stunden.'], N); await G.give('aethertrank', 3, true); G.autosave(); }
    else await say(['Zafira: Harun hat geantwortet. Drei Zeilen. Die Glöckner öffnen den Aufstieg, sobald er es ihnen gesagt hat.', 'Zafira: Er sucht noch nach dem Satz. Ich kenne das. Ruh dich aus.'], N);
    return true; }
  if (n.id === 'ta_laden') { await laden(G, N); return true; }
  if (n.id === 'ta_wirt') { await say('Dunja: Das Wasser ist salzig, das Brot ist salzig, das Bett ist weich. Zwei von drei.', N); await rasten(G, 'ta_karawanserei', 4, 5); return true; }
  if (n.id === 'gs_wirt') { await say('Musa: Leg dich hin. Ohrstöpsel liegen im Regal. Du wirst sie brauchen.', N); await rasten(G, 'gs_zelle', 4, 5); return true; }
  if (n.id === 'ta_archivar') { await say(f.orden_21 ? ['Nasir: Yasmin hat es dir gesagt. Ja – zwölf Tafeln fehlen. Das Jahr, in dem er stehen blieb.', 'Nasir: Mein Urgroßvater war Archivar, als sie geholt wurden. Er hat das „Verzeih uns“ ins Regal geritzt. Mehr hat er sich nicht getraut.', 'Nasir: Ich habe angefangen, sie neu zu schreiben. Aus dem, was die Hallen hüten. Bring mir die Stunden, wenn du alle hast.'] : ['Nasir: Sieh dich um. Aber fass nichts an – Salz nimmt Fingerabdrücke übel.', 'Nasir: Das leere Fach? Darüber reden wir nicht. Frag Yasmin.'], N); return true; }
  if (n.id === 'ta_kind') { await say(['Samir: Ich hab die Karawane gesehen! Die liegen alle da und pennen! Mitten auf dem Steig!', 'Samir: Die Glöckner läuten wie verrückt, und die Kamele schlafen einfach weiter. Die sind schlau.'], N); return true; }
  if (n.id === 'ta_alt') { await say(['Salzsieder: Die Sonne steht, das Salz trocknet schnell. Gut fürs Geschäft, sagen die Jungen.', 'Salzsieder: Ich sage: Ein Geschäft, das davon lebt, dass etwas nicht aufhört, ist kein Geschäft. Das ist eine Krankheit.'], N); return true; }
  if (n.id === 'ta_frau') { await say(f.so_stille ? ['Glöcknerin: Hast du das gehört? … Eben. Nichts. Vom Felsen kommt nichts.', 'Glöcknerin: Ich sollte Angst haben. Ich habe seit Jahren nicht so gut geschlafen.'] : ['Glöcknerin: Drei Tage frei. Ich höre es trotzdem. Hier oben – immer. Wie ein Zahn, der pocht.', 'Glöcknerin: Aber wenn wir aufhören, und er wäre genau dann aufgewacht? Das hält keiner aus.'], N); return true; }
  if (n.id === 'ta_wache') { await say(f.orden_21 ? 'Steigwächter: Mit der Weckglocke – nur zu. Und läute nicht zu fest. Die treten.' : 'Steigwächter: Auf dem Steig schläft eine Karawane. Ohne Weckglocke kommst du nicht durch. Yasmin in der Salzhalle hat welche.', N); return true; }
  if (n.id === 'gs_novize') { await say(f.so_stille ? ['Tariq: Der Großglöckner hat das Seil festgebunden! Darf der das?', 'Tariq: Es ist so leise. Ich höre meinen eigenen Bauch.'] : ['Tariq: Ich bin Novize! Ich darf noch nicht läuten, nur Seile einfetten.', 'Tariq: Darf ich dich was fragen? Wenn man jemanden sechzig Jahre lang weckt und er wacht nicht auf – ist man dann schlecht im Wecken, oder schläft der gar nicht?'], N); return true; }
  return false;
}
