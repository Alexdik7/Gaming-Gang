// Welt 3 – Solmere, Etappe W3.3 (docs/WELTEN.md): alte Sonnenstraße hinter Qasr, Spiegelstadt Mirabad mit der Mittagshalle
// (Spiegel drehen: Flag so_h19 = vier Ziffern/'ok'), Handspiegel als neue Funktion (löst Luftspiegelungen auf: flags.spiegel, so_trug1–3),
// Schattenschlucht mit der Schattenhalle (fünf gleiche Kammern – dorthin gehen, wo KEIN Licht brennt; Stand nur im Speicher, Flag so_h20 = 'ok').
// Schattentuch (flags.schattentuch) verdoppelt die Reichweite des Wasserschlauchs – gebraucht ab W3.4.
import { say, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from './maps.js';
import { so } from './solmere.js';
import { SO_HALLEN, pupil, hall } from './solmere2.js';
import { restore, mkMon } from '../data/mon.js';
import { TRAVEL } from '../story/kap3.js';

const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const border = (g, c, alt) => { const h = g.length, w = g[0].length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) g[y][x] = alt && (x * 7 + y * 13) % 5 === 0 ? alt : c; };
const done = g => g.map(r => r.join(''));
const room = (w, h) => { const r = mk(w, h, 'o'); r[0].fill('W'); r[h - 1][w >> 1] = 'm'; return done(r); };
const set = (id, y, x, c) => { const r = MAPS[id].rows; r[y] = r[y].slice(0, x) + c + r[y].slice(x + c.length); };
const HAUS = { roof: '#d89048', wall: '#f0dcb0' };

const SOLL = '3010', RICHT = ['Norden', 'Osten', 'Süden', 'Westen']; // Mittagshalle: Richtung je Spiegel (0 = Norden, im Uhrzeigersinn)
const spiegel = s => (/^[0-3]{4}$/.test(s.flags.so_h19 || '') ? s.flags.so_h19 : '2132');
const trifft = (s, i) => s.flags.so_h19 === 'ok' || [...spiegel(s)].slice(0, i).every((c, j) => c === SOLL[j]); // erreicht das Licht Spiegel i?
const FOLGE = ['N', 'W', 'N', 'E', 'W']; let stufe = 0; // Schattenhalle: die dunkle Tür je Kammer

SO_HALLEN.push(
  { n: 19, id: 'so_halle19', name: 'Mittagshalle', orden: 'Mittagsorden', stein: 'lichtstein', col: '#fff0a0',
    stunde: 'Dritte Stunde: „Am Mittag bat ihn die Stadt: Bleib stehen.“',
    riddle: 'In dieser Halle ist es dunkel – mitten im ewigen Mittag: eine Halle des Typs Licht.\nDurch die Tür fällt EIN Strahl. Vier Spiegelflimmer werfen ihn weiter, wenn sie richtig stehen.\nSprich einen an, und er dreht sich. Bring das Licht bis zu Samira.',
    pupils: [['Spiegelschleifer Anwar', 'so_mann', [['glasgecko', 84], ['flimmer', 84], ['sonnenfenn', 85]], 4300, 'Anwar: Vorsicht! Jeder Spiegel hier ist drei Jahre Arbeit. Wenn du einen zerbrichst, kämpfe ich doppelt so wütend!', 'Nichts zerbrochen. Außer mir.'], ['Lichtträgerin Dalia', 'so_frau', [['miragea', 85], ['spiegelechse', 85]], 4400, 'Dalia: Im Dunkeln sieht man, wer wirklich leuchtet. Zeig her!', 'Du leuchtest. Zugegeben.']],
    boss: { name: 'Hallenmeisterin Samira', look: 'so_zafira', team: [['prismar', 84], ['sonnenschlange', 84], ['mittagswaran', 85], ['miragea', 85], ['spiegelechse', 87]], reward: 8400, epic: true, pre: 'Samira: Da ist es. Licht, das einen Weg gegangen ist, statt einfach nur da zu sein. Das habe ich lange nicht gesehen.', lose: 'Der Strahl ist angekommen. Du auch.' },
    sperre: s => (s.flags.so_h19 === 'ok' ? null : 'Samira: Ich höre dich. Sehen kann ich dich nicht. Bring den Strahl von der Tür bis zu mir – über alle vier Spiegel.'),
    reden: () => ['Samira: Mirabad hat tausend Spiegel. Früher haben wir damit den Abend in die Gassen geholt, das letzte Licht, bis in den hintersten Hof.', 'Samira: Jetzt brauchen wir sie, um irgendwo ein Stück Dunkel zu bauen. So ändert sich ein Handwerk.'],
    async nach(G, N) { const f = G.state.flags; f.spiegel = true; sfx.get();
      await say(['Samira: Nimm das. Ein HANDSPIEGEL aus Mirabad, in meiner Werkstatt geschliffen.', 'Samira: In der Schattenschlucht nördlich der Stadt steht die Luft so still, dass sie Bilder wirft. Felswände, die keine sind. Mythen, die sich dahinter verstecken.', 'Samira: Halt einer Luftspiegelung den Spiegel hin, und sie sieht sich selbst. Das erträgt keine.'], N);
      await say(['Samira: Meine Halle hütet die dritte Stunde. Wir sagen sie hier nicht gern auf:', this.stunde, 'Samira: Die Stadt. Das waren wir. Das Kind hieß Leila, und ihre Mutter lag im Sterben. Der Heiler sagte: Den Abend erlebt sie nicht mehr.', 'Samira: Also lief Leila auf den Spiegelplatz und rief zur Sonne hinauf, er solle langsamer gehen. Und am Mittag stand ganz Mirabad neben ihr und rief mit.', 'Samira: Wenn es keinen Abend gibt, erlebt sie ihn auch nicht. So haben wir gedacht. Frag Leilas Urenkelin, wie es ausging – sie wohnt am Südosttor.'], N); } },
  { n: 20, id: 'so_halle20', name: 'Schattenhalle', orden: 'Schattenorden', stein: 'schattenstein', col: '#8a6ac8',
    stunde: 'Vierte Stunde: „Er blieb. Wer trägt, darf nicht absetzen.“',
    riddle: 'Der einzige Ort in Solmere, an dem es dunkel ist: eine Halle des Typs Schatten.\nFünf Kammern, eine wie die andere. Drei Türen: Norden, Westen, Osten. An zweien brennt Licht.\nSchatten ist, wo kein Licht ist. Wer sich irrt, beginnt von vorn.',
    pupils: [['Schattensucher Malik', 'so_mann', [['schluchtflatter', 87], ['ruinenwicht', 87], ['schattenstachel', 87]], 4700, 'Malik: Ich bin vor zwanzig Jahren hergekommen, um einmal im Dunkeln zu schlafen. Ich bin geblieben. Weck mich nicht – KÄMPF leise!', 'Leise verloren. Immerhin.'], ['Dämmerwächterin Noor', 'so_frau', [['dunkelschwinge', 88], ['saeulenhueter', 88]], 4800, 'Noor: Tarek sagt, Dämmerung sei kein Ort, sondern eine Entscheidung. Ich entscheide mich für einen Kampf.', 'Dann eben Mittag.']],
    boss: { name: 'Hallenmeister Tarek', look: 'so_waechter', team: [['schattenstachel', 87], ['dunkelschwinge', 87], ['saeulenhueter', 88], ['nebelfuerst', 88], ['klingenfuerstin', 90]], reward: 9000, epic: true, pre: 'Tarek: Fünfmal bist du dahin gegangen, wo kein Licht war. Das fällt den Leuten von Solmere schwerer, als du denkst.', lose: 'Gut. Jetzt setz dich. Hier darf man das.' },
    sperre: () => null,
    reden: () => ['Tarek: Die Leute pilgern hierher, um eine Stunde im Dunkeln zu sitzen. Manche weinen. Die meisten schlafen sofort ein.', 'Tarek: Weißt du, was hundert Jahre Mittag mit einem machen? Man vergisst, dass man müde sein darf.'],
    async nach(G, N) { const f = G.state.flags; f.schattentuch = true; sfx.get();
      await say(['Tarek gibt dir ein SCHATTENTUCH: dunkel gewebt, groß genug für Kopf und Schultern.', 'Tarek: Hinter der Schlucht liegt die Salzpfanne. Dort gibt es auf einen ganzen Tagesmarsch nur zwei Brunnen. Unter dem Tuch reicht dein Wasserschlauch doppelt so weit.'], N);
      await say(['Tarek: Meine Halle hütet die vierte Stunde. Sie ist kurz:', this.stunde, 'Tarek: Verstehst du? Er ist stehen geblieben, mit der Sonne auf den Schultern. Und absetzen kann er sie nicht – wohin denn? Auf Mirabad?', 'Tarek: Leilas Mutter hat übrigens noch sechzig Jahre gelebt. Sechzig Jahre Mittag. Sie soll am Ende gesagt haben, sie hätte gern noch einmal einen Abend gesehen.', 'Tarek: Erzähl das Zafira. Und sag ihr: Wir läuten nicht. Wir schulden ihm etwas anderes als Lärm.'], N); } },
);
const [A19, A20] = SO_HALLEN.slice(-2);

// ---------------------------------------------------------------- Qasr: das Nordtor geht auf
{ set('qasr', 0, 12, '=='); set('qasr', 1, 12, '==');
  MAPS.qasr.exits.push({ x: 12, y: 0, w: 2, to: 'sonnenstrasse', tx: 12, ty: 36, gate: s => !!s.flags.orden_18, gateDeny: 'Torwächter: Das Tor zur alten Sonnenstraße bleibt zu. Die Glöckner wollen es so. Der Rat der Brunnen sagt: Wer Nailas Brunnenorden trägt, darf durch – vorher niemand.' }); }
// ---------------------------------------------------------------- Alte Sonnenstraße
{ const g = mk(26, 38); border(g, 'X'); R(g, 2, 26, 14, 1, 'X'); R(g, 10, 15, 14, 1, 'X');
  R(g, 12, 30, 2, 8, '='); R(g, 5, 29, 9, 2, '='); R(g, 5, 19, 2, 12, '='); R(g, 5, 19, 15, 2, '='); R(g, 18, 8, 2, 13, '='); R(g, 12, 8, 8, 2, '='); R(g, 12, 0, 2, 10, '=');
  R(g, 16, 30, 6, 4, ':'); R(g, 8, 22, 6, 3, ':'); R(g, 3, 9, 6, 5, ':'); R(g, 20, 3, 4, 4, ':'); R(g, 21, 17, 3, 5, ':');
  for (const [x, y] of [[10, 33], [15, 28], [3, 23], [9, 17], [16, 23], [22, 11], [15, 6], [8, 4], [22, 27]]) g[y][x] = 'r'; for (const [x, y] of [[3, 33], [23, 34], [10, 12], [16, 12], [4, 4]]) g[y][x] = 'P';
  MAPS.sonnenstrasse = so({ name: 'Alte Sonnenstraße', sub: 'Solmere – der Weg, den er jeden Tag ging', rows: done(g), seed: 630, music: 'route', wild: 'sonnenstrasse', houses: [],
    things: [{ t: 'sign', x: 14, y: 35, text: 'ALTE SONNENSTRASSE\nHier entlang trug Solvane die Sonne von Ost nach West. Die Pflastersteine sind in der Mitte glatt gelaufen.' }, { t: 'shrine', x: 8, y: 28, text: 'Ein Wegschrein. Eingemeißelt: eine Gestalt mit einer Scheibe auf den Schultern. Jemand hat ihr einen winzigen Krug Wasser hingestellt. Er ist frisch gefüllt.' }, { t: 'shrine', x: 20, y: 18, text: 'Noch ein Wegschrein. Hier steht die Gestalt gebückt. Darunter, kaum lesbar: „Dank für jeden Tag.“ Das Wort „jeden“ ist ausgetreten.' },
      { t: 'rock', x: 10, y: 21, text: 'Eine umgestürzte Säule. Sie zeigte einmal die Stunde an – ihr Schatten fiel auf Markierungen im Pflaster. Jetzt fällt er immer auf dieselbe.' }, { t: 'rock', x: 16, y: 10, text: 'Ein halber Torbogen. Der Schlussstein trägt eine Sonne mit zwei Händen darunter.' }, { t: 'sign', x: 14, y: 3, text: 'Norden: MIRABAD\n„Tausend Spiegel, ein Licht.“' }, { t: 'well', x: 15, y: 21, text: 'Ein Brunnen am Wegrand. Das Wasser steht tief. Am Rand lehnt ein Wanderstab, den niemand abgeholt hat.' }],
    items: [{ id: 'it_ss1', x: 22, y: 4, item: 'aethertrank', n: 2 }, { id: 'it_ss2', x: 3, y: 11, item: 'glanzsiegel', n: 3 }],
    npcs: [
      { id: 'ss_t1', look: 'so_frau', x: 8, y: 31, dir: 'up', name: 'Pilgerin Samar', sight: 2, trainer: { team: [['glasgecko', 81], ['hoeckerling', 81], ['dattelkern', 82]], reward: 4200, pre: 'Samar: Ich gehe die Sonnenstraße jedes Jahr. Zu Fuß, so wie er. Wer mich überholt, muss mich erst besiegen!', lose: 'Geh vor. Ich gehe mein Tempo.', after: 'Samar: Er ist diesen Weg jeden Tag gegangen. Jeden. Ich schaffe ihn einmal im Jahr und brauche danach eine Woche Ruhe.' } },
      { id: 'ss_t2', look: 'so_mann', x: 12, y: 18, dir: 'down', name: 'Ruinengräber Hamid', sight: 2, trainer: { team: [['ruinenwicht', 82], ['ruinenwicht', 82], ['gongskarab', 83]], reward: 4400, pre: 'Hamid: Finger weg von den Säulen! Jeder Stein hier ist nummeriert. Von mir. Gestern.', lose: 'Na gut. Stein 412 gehört dir.', after: 'Hamid: Unter dem Pflaster liegt noch eine Straße. Und darunter noch eine. Er ist hier länger gegangen, als es Mirabad gibt.' } },
      { id: 'ss_t3', look: 'so_waechter', x: 16, y: 7, dir: 'down', name: 'Glöckner Fuad', sight: 2, trainer: { team: [['gongskarab', 83], ['duenenfalke', 83], ['samumgeist', 84]], reward: 5600, pre: 'Fuad: Du willst nach Mirabad? Zu den Spiegelleuten, die nicht läuten? Die sitzen im Dunkeln und flüstern! Erst kämpfst du mit jemandem, der noch LAUT ist!', lose: 'Mir … klingeln die Ohren.', after: 'Fuad: In Mirabad wissen sie etwas. Die schauen uns Glöckner an, als täten wir ihnen leid. Ich hasse das.' } },
      { id: 'ss_alt', look: 'so_mann', x: 16, y: 21, dir: 'left', name: 'Alter Pilger' },
    ],
    exits: [{ x: 12, y: 37, w: 2, to: 'qasr', tx: 12, ty: 1 }, { x: 12, y: 0, w: 2, to: 'mirabad', tx: 12, ty: 22 }] }); }
// ---------------------------------------------------------------- Mirabad: Stadt der Spiegel
{ const g = mk(26, 24); border(g, 'X', 'P'); R(g, 12, 0, 2, 24, '='); R(g, 2, 10, 22, 2, '='); R(g, 6, 8, 1, 2, '='); R(g, 18, 8, 1, 2, '='); R(g, 6, 18, 1, 3, '='); R(g, 18, 18, 1, 3, '='); R(g, 6, 20, 13, 1, '=');
  for (const [x, y] of [[3, 3], [22, 3], [10, 4], [15, 4], [3, 21], [22, 21], [10, 14], [15, 14]]) g[y][x] = 'T';
  MAPS.mirabad = so({ name: 'Mirabad', sub: 'Solmere – Stadt der tausend Spiegel', rows: done(g), seed: 631, music: 'town',
    houses: [{ x: 4, y: 4, w: 5, h: 4, door: 2, roof: '#fff0a0', wall: '#f8f4e8', to: A19.id, tx: 6, ty: 13 }, { x: 16, y: 4, w: 5, h: 4, door: 2, roof: '#a83a2a', wall: '#f0dcb0', to: 'mi_karawanserei', tx: 4, ty: 6 }, { x: 4, y: 14, w: 5, h: 4, door: 2, ...HAUS, to: 'mi_laden', tx: 4, ty: 6 }, { x: 16, y: 14, w: 5, h: 4, door: 2, roof: '#70a8c0', wall: '#f0e8d8', to: 'mi_haus', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 14, y: 21, text: 'MIRABAD\n„Tausend Spiegel, ein Licht.“' }, { t: 'sign', x: 9, y: 8, text: 'MITTAGSHALLE\nArena von Mirabad. Drinnen ist es dunkel. Das ist Absicht.' }, { t: 'sign', x: 14, y: 2, text: 'ZUR SCHATTENSCHLUCHT\nVorsicht, Luftspiegelungen. Durchlass nur mit dem Mittagsorden und einem Handspiegel.' },
      { t: 'shrine', x: 11, y: 9, text: 'Ein mannshoher Spiegel aus poliertem Silber. Er wirft das Mittagslicht in eine Gasse, in der Wäsche trocknet.' }, { t: 'shrine', x: 14, y: 12, text: 'Der Spiegel auf dem Spiegelplatz. In den Sockel sind Namen geritzt, hunderte. Ganz oben, in Kinderschrift: LEILA.' }, { t: 'shrine', x: 21, y: 9, text: 'Ein blinder Spiegel, mit einem Tuch verhängt. Auf dem Tuch steht gestickt: „Hier darf Schatten sein.“' }, { t: 'well', x: 9, y: 12, text: 'Der Brunnen von Mirabad. Über ihm hängt ein Spiegel, damit man das Wasser von oben sieht und nicht hineinfällt vor Freude.' }],
    npcs: [
      { id: 'mi_kind', look: 'so_kind', x: 15, y: 9, dir: 'down', name: 'Junis', wander: 2 },
      { id: 'mi_alt', look: 'so_mann', x: 10, y: 12, dir: 'right', name: 'Alter Spiegelputzer' },
      { id: 'mi_frau', look: 'so_frau', x: 20, y: 12, dir: 'left', name: 'Weberin Hind' },
      { id: 'mi_wache', look: 'so_waechter', x: 11, y: 3, dir: 'right', name: 'Schluchtwächter' },
    ],
    exits: [{ x: 12, y: 23, w: 2, to: 'sonnenstrasse', tx: 12, ty: 1 }, { x: 12, y: 0, w: 2, to: 'schattenschlucht', tx: 9, ty: 37, gate: s => !!s.flags.orden_19, gateDeny: 'Schluchtwächter: In der Schlucht zeigt dir die Luft Wände, wo keine sind, und Wege, wo Abgrund ist. Ohne Handspiegel lasse ich niemanden hinein – und den schleift Samira nur für den, der den Mittagsorden trägt.' }] });
  MAPS.mi_karawanserei = { name: 'Karawanserei Zum Verhängten Spiegel', indoor: true, welt: 3, seed: 632, rows: room(9, 8), back: { to: 'mirabad', x: 18, y: 8 }, things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'bed', x: 8, y: 1 }, { t: 'table', x: 5, y: 4 }, { t: 'plant', x: 4, y: 0 }], npcs: [{ id: 'mi_wirt', look: 'so_mann', x: 1, y: 1, dir: 'down', name: 'Wirt Karim' }] };
  MAPS.mi_laden = { name: 'Spiegelschleiferei', indoor: true, welt: 3, seed: 633, rows: room(9, 8), back: { to: 'mirabad', x: 6, y: 18 }, things: [{ t: 'counter', x: 3, y: 2 }, { t: 'counter', x: 4, y: 2 }, { t: 'counter', x: 5, y: 2 }, { t: 'shelf', x: 1, y: 0, text: 'Handspiegel, Taschenspiegel, ein Spiegel für Kamele. Unverkäuflich: alle. Die Schleiferin verkauft nur, was sie nicht selbst gemacht hat.' }], npcs: [{ id: 'mi_laden', look: 'so_frau', x: 4, y: 1, dir: 'down', name: 'Schleiferin Rana' }] };
  MAPS.mi_haus = { name: 'Haus am Südosttor', indoor: true, welt: 3, seed: 634, rows: room(9, 8), back: { to: 'mirabad', x: 18, y: 18 }, things: [{ t: 'bed', x: 8, y: 1, text: 'Ein schmales Bett. Darüber hängt ein Spiegel, zur Wand gedreht.' }, { t: 'table', x: 4, y: 3 }, { t: 'shelf', x: 1, y: 0, text: 'Ein Kinderschuh aus Leder, sehr alt. Daneben ein Zettel: „Leilas. Mit dem ist sie gerannt.“' }, { t: 'stove', x: 6, y: 0 }], npcs: [{ id: 'mi_urenkelin', look: 'so_frau', x: 3, y: 2, dir: 'down', name: 'Leilas Urenkelin' }] };
  const H19 = ['WWWWWWWWWWWWW', 'xxxxxxxxxxxxx', 'XXXXXXxXXXXXX', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxxxxxxxx', 'xxxxxxmxxxxxx'];
  hall(A19, 'mirabad', [6, 8], H19, { seed: 635, tint: [200, 200, 255], dunkel: s => s.flags.so_h19 === 'ok', things: [{ t: 'sign', x: 8, y: 13, text: A19.riddle }],
    npcs: [{ id: A19.id + '_boss', look: A19.boss.look, x: 6, y: 1, dir: 'down', name: A19.boss.name, glow: s => s.flags.so_h19 === 'ok' },
      ...[[6, 9], [2, 9], [2, 5], [6, 5]].map(([x, y], i) => ({ id: A19.id + '_s' + i, beast: 'flimmer', x, y, name: 'Spiegelflimmer', glow: s => trifft(s, i) })), pupil(A19, 0, 10, 12, 'left'), pupil(A19, 1, 11, 6, 'left')] });
  TRAVEL.push(['mirabad', 13, 13, 'Mirabad (Solmere)']);
}
// ---------------------------------------------------------------- Schattenschlucht + Schattenhalle
{ const g = mk(20, 40, 'X'); R(g, 8, 30, 4, 10, '.'); R(g, 3, 27, 9, 3, '.'); R(g, 3, 18, 3, 10, '.'); R(g, 3, 15, 14, 3, '.'); R(g, 14, 8, 3, 8, '.'); R(g, 3, 2, 14, 7, '.'); R(g, 12, 33, 5, 3, '.'); R(g, 9, 11, 5, 1, '.');
  g[22][3] = g[22][5] = 'X'; R(g, 8, 38, 4, 2, 'X'); R(g, 9, 38, 2, 2, '='); R(g, 6, 28, 4, 1, ':'); R(g, 7, 16, 6, 1, ':'); R(g, 14, 9, 3, 2, ':'); R(g, 3, 19, 3, 2, ':'); R(g, 10, 4, 5, 3, ':'); for (const [x, y] of [[8, 31], [11, 35], [16, 15], [3, 8], [16, 2]]) g[y][x] = 'r';
  MAPS.schattenschlucht = so({ name: 'Schattenschlucht', sub: 'Solmere – wo die Luft Bilder wirft', rows: done(g), seed: 636, music: 'route', wild: 'schattenschlucht',
    houses: [{ x: 4, y: 2, w: 5, h: 4, door: 2, roof: '#4a3a6a', wall: '#b8a890', to: A20.id, tx: 5, ty: 9 }],
    things: [{ t: 'sign', x: 11, y: 37, text: 'SCHATTENSCHLUCHT\nDie Wände stehen so eng, dass unten nie Sonne ist. Trau keiner Felswand, die flimmert.' }, { t: 'sign', x: 9, y: 6, text: 'SCHATTENHALLE\nArena der Schlucht. Bitte leise eintreten. Es schlafen Leute.' }, { t: 'sign', x: 15, y: 3, text: 'ZUR SALZPFANNE\nDer Pfad nach Norden ist verschüttet. Die Leute der Schattenhalle räumen ihn frei. (Die Geschichte von Solmere geht hier bald weiter.)' }, { t: 'crate', x: 4, y: 28, text: 'Schlafrollen, ordentlich gestapelt. Ein Schild: „Für Pilger. Eine Stunde Dunkel pro Person.“' }],
    items: [{ id: 'it_sk1', x: 9, y: 11, item: 'sternsiegel', n: 2 }],
    npcs: [
      { id: 'sk_trug1', beast: 'miragea', x: 4, y: 22, name: 'Flimmernde Felswand', show: s => !s.flags.so_trug1 },
      { id: 'sk_trug2', beast: 'miragea', x: 15, y: 34, name: 'Luftspiegelung', show: s => !s.flags.so_trug2 },
      { id: 'sk_trug3', beast: 'miragea', x: 13, y: 11, name: 'Flimmernde Felswand', show: s => !s.flags.so_trug3 },
      { id: 'sk_t1', look: 'so_mann', x: 3, y: 25, dir: 'right', name: 'Spiegeljäger Nadim', sight: 2, trainer: { team: [['flimmer', 85], ['miragea', 86], ['glasgecko', 86]], reward: 4600, pre: 'Nadim: Pst! Da vorn flimmert eine. Ich jage sie seit drei Tagen. Du verscheuchst sie mir – dafür kämpfst du!', lose: 'Jetzt ist sie weg. Und mein Stolz auch.', after: 'Nadim: Luftspiegelungen zeigen dir immer das, was du gerade am liebsten hättest. Mir zeigen sie Wasser. Dir offenbar einen Weg.' } },
      { id: 'sk_t2', look: 'so_frau', x: 16, y: 13, dir: 'left', name: 'Pilgerin Layla', sight: 2, trainer: { team: [['schluchtflatter', 86], ['schattenstachel', 86], ['dunkelschwinge', 87]], reward: 4800, pre: 'Layla: Ich war eine Stunde im Dunkeln. Eine ganze Stunde! Ich bin so ausgeruht, ich könnte jemanden besiegen. Dich zum Beispiel.', lose: 'Ich brauche noch eine Stunde.', after: 'Layla: Meine Großmutter hat Abende noch gekannt. Sie hat gesagt, das Schönste war nicht das Dunkel. Es war, dass etwas zu Ende gehen durfte.' } },
      { id: 'sk_pilger', look: 'so_mann', x: 11, y: 7, dir: 'left', name: 'Schlafender Pilger' },
    ],
    exits: [{ x: 9, y: 39, w: 2, to: 'mirabad', tx: 12, ty: 1 }] });
  const H20 = ['WWWWWWWWWWW', 'XXXXXxXXXXX', 'XxxxxxxxxxX', 'XxxxxxxxxxX', 'XxxxxxxxxxX', 'xxxxxxxxxxx', 'XxxxxxxxxxX', 'XxxxxxxxxxX', 'XxxxxxxxxxX', 'XxxxxxxxxxX', 'XXXXXmXXXXX'];
  const lit = d => s => s.flags.so_h20 === 'ok' || FOLGE[stufe] !== d, vorn = s => s.flags.so_h20 === 'ok' || stufe === 0;
  hall(A20, 'schattenschlucht', [6, 6], H20, { seed: 637, tint: [150, 130, 200],
    async schritt(G, W) { const p = W.p, f = G.state.flags, d = p.y === 1 ? 'N' : p.x === 0 ? 'W' : p.x === 10 ? 'E' : null; if (!d || f.so_h20 === 'ok') return;
      if (d === FOLGE[stufe]) { stufe++; if (stufe === FOLGE.length) { f.so_h20 = 'ok'; stufe = 0; sfx.get(); } else sfx.blip?.(); } else { stufe = 0; sfx.bump(); await say('Die Tür war hell. Dahinter liegt wieder die erste Kammer.'); }
      await fadeTo(1, 0.2); W.load(A20.id, 5, 8, 'up'); await fadeTo(0, 0.2);
      toast(f.so_h20 === 'ok' ? 'Die innerste Kammer. Tarek wartet.' : stufe ? `Tiefer in den Schatten (${stufe}/5)` : 'Wieder am Anfang'); },
    things: [{ t: 'sign', x: 7, y: 9, text: A20.riddle }, ...[['N', 4, 2], ['N', 6, 2], ['W', 1, 4], ['W', 1, 6], ['E', 9, 4], ['E', 9, 6]].map(([d, x, y]) => ({ t: 'lamp', x, y, show: lit(d) }))],
    npcs: [{ id: A20.id + '_boss', look: A20.boss.look, x: 5, y: 3, dir: 'down', name: A20.boss.name, show: s => s.flags.so_h20 === 'ok' }, { ...pupil(A20, 0, 2, 7, 'right'), sight: 3, show: vorn }, { ...pupil(A20, 1, 8, 4, 'left'), sight: 3, show: vorn }] });
}
const LADEN = [['glanzsiegel', 160], ['schwersiegel', 220], ['kraeutertee', 110], ['heilkraut', 35], ['aethertrank', 90], ['lichtstein', 900], ['schattenstein', 900], ['sandstein', 900]];
async function laden(G, N) {
  const s = G.state; await say('Rana: Spiegel verkaufe ich nicht, die behalte ich. Aber sonst habe ich alles.', N);
  for (;;) { const c = await choose([...LADEN.map(([k, p]) => ({ label: G.item(k).n, right: p + ' Kr', desc: G.item(k).d + `  (Du hast ${s.bag[k] || 0}.)` })), { label: 'Nichts, danke' }], { title: `Kronen: ${s.money}`, cancel: true, w: 190 }); if (c === null || c === LADEN.length) return; const [k, p] = LADEN[c]; if (s.money < p) { sfx.bump(); toast('Zu wenig Kronen.'); continue; } s.money -= p; await G.give(k, 1, true); }
}
export function onMap(G, id) { const s = G.state, f = s.flags; if (id === 'sonnenstrasse') f.so_sonnenstrasse = true; if (id === 'mirabad') { f.so_mirabad = true; (s.visited ||= {}).mirabad = 1; } if (id === 'schattenschlucht') f.so_schlucht = true; if (id !== 'so_halle20') stufe = 0; }
export function goal(s) {
  const f = s.flags; if (f.welt !== 3 || !f.orden_18) return null;
  if (!f.so_sonnenstrasse) return { t: 'Die alte Sonnenstraße', d: 'Der Rat der Brunnen hat das Nordtor von Qasr geöffnet. Dahinter beginnt die alte Sonnenstraße – der Weg, den Solvane jeden Tag ging.' };
  if (!f.so_mirabad) return { t: 'Nach Mirabad', d: 'Am Ende der alten Sonnenstraße liegt Mirabad, die Stadt der tausend Spiegel. Die Glöckner sagen, dort wisse man etwas.' };
  if (!f.orden_19) return { t: 'Die Mittagshalle', d: 'Hallenmeisterin Samira in der Mittagshalle von Mirabad (helles Dach im Nordwesten) hütet die dritte Stunde. Drinnen ist es dunkel: Bring den Lichtstrahl über vier Spiegel zu ihr.' };
  if (!f.so_schlucht) return { t: 'In die Schattenschlucht', d: 'Mit dem Handspiegel durch das Nordtor von Mirabad in die Schattenschlucht. Flimmernde Felswände sind Luftspiegelungen – sprich sie an.' };
  if (!f.orden_20) return { t: 'Die Schattenhalle', d: 'Am Nordende der Schattenschlucht steht die Schattenhalle. Hallenmeister Tarek hütet die vierte Stunde. Geh immer durch die Tür, an der KEIN Licht brennt.' };
  return { t: 'Die Stunde, die nicht vergeht (4/8)', d: 'Vier Stunden kennst du. Die Stadt hat Solvane gebeten, stehen zu bleiben – und er kann die Sonne nicht absetzen. Erzähl es Zafira in Safrana. Der Pfad zur Salzpfanne wird noch freigeräumt; die Geschichte von Solmere geht bald weiter.' };
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  if (/^so_halle19_s\d$/.test(n.id || '')) { const i = +n.id.slice(-1);
    if (f.so_h19 === 'ok') { await say('Der Spiegelflimmer hält ganz still. Der Strahl läuft über seinen Rücken weiter.'); return true; }
    const v = [...spiegel(s)]; v[i] = String((+v[i] + 1) % 4); f.so_h19 = v.join(''); sfx.blip?.();
    if (f.so_h19 === SOLL) { f.so_h19 = 'ok'; sfx.get(); await fadeTo(0.6, 0.2, A19.col); W.load(A19.id, W.p.x, W.p.y, W.p.dir); await fadeTo(0, 0.7, A19.col); await say(['Der Strahl springt von Spiegel zu Spiegel – und trifft die Rückwand. Die ganze Halle wird hell.', 'Oben blinzelt Samira. Dann lacht sie.']); return true; }
    W.load(A19.id, W.p.x, W.p.y, W.p.dir); toast(`Zeigt nach ${RICHT[+v[i]]}` + (trifft(s, i) ? '' : ' – kein Licht hier')); return true; }
  if (/^sk_trug[123]$/.test(n.id || '')) { const k = n.id.slice(-1);
    await say([k === '2' ? 'Eine Mythe, mitten im Weg. Sie flimmert an den Rändern. Dahinter flimmert noch etwas.' : 'Eine Felswand. Sie flimmert. Wenn du die Hand ausstreckst, weicht sie nicht – aber kalt ist sie auch nicht.', 'Du hältst ihr den Handspiegel hin.']); sfx.get(); await fadeTo(0.5, 0.15, '#ffffff'); await fadeTo(0, 0.5, '#ffffff');
    if (k === '2') { await say('Die Luftspiegelung sieht sich selbst, zerfließt – und dahinter steht eine echte Miragea, sehr ertappt.'); await G.fight({ foes: [mkMon('miragea', 87)], wild: true, epic: true }); }
    else await say(k === '1' ? 'Die Felswand sieht sich selbst. Sie wird durchsichtig, dann ist sie fort. Dahinter geht die Schlucht weiter.' : 'Die Wand zerfließt. Dahinter liegt eine Nische – jemand hat hier etwas versteckt.');
    f['so_trug' + k] = true; W.load('schattenschlucht', W.p.x, W.p.y, W.p.dir); return true; }
  if (n.id === 'zafira' && f.orden_18 && f.so_wort) {
    if (!f.orden_19) await say(['Zafira: Der Rat der Brunnen hat das Nordtor von Qasr geöffnet. Dahinter liegt die alte Sonnenstraße, und an ihrem Ende Mirabad.', 'Zafira: Samira in der Mittagshalle hütet die dritte Stunde. In Mirabad läutet niemand. Ich habe mich immer gefragt, warum.'], N);
    else if (!f.so_wort3) { f.so_wort3 = true; await say(['Zafira: „Am Mittag bat ihn die Stadt: Bleib stehen.“', 'Zafira schließt das Buch vor sich. Sehr langsam.', 'Zafira: Wir. Wir haben ihn gebeten. Nicht ein Fluch, nicht ein Unglück. Eine ganze Stadt auf einem Platz, die für eine sterbende Frau um einen Aufschub bittet.', 'Zafira: Und in keinem einzigen meiner Bücher steht es. Hundert Jahre – und wir haben es geschafft, das zu vergessen.', 'Zafira: Geh weiter, in die Schlucht. Ich will wissen, warum er danach nicht einfach weitergegangen ist.'], N); await G.give('sternsiegel', 2, true); G.autosave(); }
    else if (!f.orden_20) await say(['Zafira: Nördlich von Mirabad liegt die Schattenschlucht. Tarek in der Schattenhalle hütet die vierte Stunde.', 'Zafira: Nimm den Handspiegel mit. Und wenn du dort eine Stunde schlafen willst – ich würde es verstehen.'], N);
    else if (!f.so_wort4) { f.so_wort4 = true; await say(['Zafira: „Wer trägt, darf nicht absetzen.“', 'Zafira: Natürlich. Er trägt sie ja. Wenn er stehen bleibt, steht er – mit der ganzen Sonne auf den Schultern. Seit hundert Jahren.', 'Zafira: Er schläft nicht, er ruht nicht. Er hält. Und unten läuten sie, damit er endlich aufwacht.', 'Zafira sieht lange aus dem Fenster, in das Licht, das sich nicht bewegt.', 'Zafira: Vier Stunden fehlen noch. Ich fürchte mich ein wenig vor der fünften.'], N); await G.give('aethertrank', 3, true); G.autosave(); }
    else await say(['Zafira: Der Pfad hinter der Schattenschlucht führt zur Salzpfanne. Tareks Leute räumen ihn frei.', 'Zafira: Ruh dich aus. Du bist der einzige Mensch in dieser Stadt, der es darf, ohne sich zu schämen – du kommst von woanders.'], N);
    return true; }
  if (n.id === 'mi_laden') { await laden(G, N); return true; }
  if (n.id === 'mi_wirt') { await say('Karim: Unser Zimmer hat keinen Spiegel und kein Fenster. Dafür kommen die Leute von weit her.', N); await fadeTo(1, 0.3); s.team.forEach(restore); s.respawn = { map: 'mi_karawanserei', x: 4, y: 5 }; sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'mi_urenkelin') { await say(f.orden_19 ? ['Urenkelin: Samira schickt dich? Dann weißt du es schon. Ja, Leila war meine Urgroßmutter.', 'Urenkelin: Ihre Mutter ist nicht gestorben an dem Tag. Es wurde ja nicht Abend. Sie stand wieder auf, nach einer Woche. Die ganze Stadt hat gefeiert.', 'Urenkelin: Und dann hat niemand hinaufgerufen, dass es jetzt gut ist. Erst hat man sich nicht getraut. Dann hat man es aufgeschoben. Dann waren die tot, die es gewusst haben.', 'Urenkelin: Leila hat es bis zuletzt jedem erzählt. Man hat sie für wunderlich gehalten. Ich habe ihren Schuh aufgehoben. Mehr konnte ich nicht tun.'] : ['Urenkelin: Du bist nicht von hier. Dann frag mich nichts über meine Familie – noch nicht.', 'Urenkelin: Geh erst zu Samira in die Mittagshalle. Wenn sie dir die dritte Stunde sagt, komm wieder.'], N); return true; }
  if (n.id === 'mi_kind') { await say(['Junis: Ich hab einen Spiegel so gedreht, dass er dem Bäcker ins Gesicht scheint! Sag’s nicht.', 'Junis: In der Halle ist es ganz dunkel. Da darf ich nicht rein, ich schlaf da immer sofort ein.'], N); return true; }
  if (n.id === 'mi_alt') { await say(['Spiegelputzer: Tausend Spiegel, und alle zeigen dieselbe Sonne an derselben Stelle. Ich putze trotzdem jeden Tag.', 'Spiegelputzer: Mein Vater hat gesagt: Wenn er eines Tages weitergeht, sollen die Spiegel sauber sein. Dann sehen wir es zuerst.'], N); return true; }
  if (n.id === 'mi_frau') { await say(['Hind: Ich webe Schattentücher. Dunkel, dicht, schwer. Die Schattenhalle nimmt mir alle ab.', 'Hind: In Qasr läuten sie. Wir hier weben. Jede Stadt hat ihre Art, ein schlechtes Gewissen zu haben.'], N); return true; }
  if (n.id === 'mi_wache') { await say(f.orden_19 ? 'Schluchtwächter: Mit Spiegel und Orden – geh nur. Und trau keiner Wand, die flimmert.' : 'Schluchtwächter: Zur Schlucht geht es nur mit Handspiegel. Samira in der Mittagshalle gibt einen, wenn du ihren Orden trägst.', N); return true; }
  if (n.id === 'ss_alt') { await say(['Pilger: Setz dich einen Augenblick. Hier am Brunnen hat er auch immer gehalten, sagt man. Genau einen Atemzug lang.', 'Pilger: Meine Großmutter hat ihn noch gehen sehen. Sie hat gesagt, er habe nie hinuntergeschaut. Aber wenn Kinder gewinkt haben, sei die Sonne einen Hauch heller geworden.'], N); return true; }
  if (n.id === 'sk_pilger') { await say('Der Pilger schläft, das Gesicht im Schatten. Er lächelt. Du gehst auf Zehenspitzen.'); return true; }
  return false;
}
