// Arenen: je Stadt eine Halle mit Wächter-Rätsel, zwei Schülern und einer Hallenmeisterin. Lohn: Orden (flags.orden_<n>), Typstein, Kronen.
import { say, ask, toast, choose } from '../ui/ui.js';
import { HALLEN, vorKampf, nachSieg, stadtText, lied } from './hallen.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from '../world/maps.js';
import '../world/moor.js';
import { restore } from '../data/mon.js';

// Arena-Baukasten: Das Thema bestimmt Boden, Licht und Einrichtung – man sieht beim Eintreten, welcher Typ hier herrscht.
export const THEMA = {
  flora: { floor: '.', path: '=', tall: true, tint: [206, 240, 196], deko: ['flower', 'bush'], sagt: 'Gras unter den Füßen, Blüten an den Wänden: eine Halle des Typs Flora.' },
  sturm: { floor: 'x', tint: [214, 234, 248], deko: ['lamp', 'lamp'], sagt: 'Kalter Zug über blankem Stein: eine Halle des Typs Sturm.' },
  flut: { floor: 'x', side: '~', tint: [198, 226, 248], deko: ['plant', 'plant'], sagt: 'Wasser läuft in Rinnen an den Wänden entlang: eine Halle des Typs Flut.' },
  glut: { floor: 's', tint: [255, 212, 176], deko: ['stove', 'stove'], sagt: 'Warmer Sand und glühende Öfen: eine Halle des Typs Glut.' },
  schatten: { floor: 'c', tint: [186, 174, 228], deko: ['lamp', 'lamp'], sagt: 'Gedämpftes Licht auf dunklem Teppich: eine Halle des Typs Schatten.' },
};
const mk = (w, h, th = {}) => { const g = Array.from({ length: h }, () => Array(w).fill(th.floor || 'o')); g[0].fill('W');
  if (th.path) for (let y = 2; y < h; y++) g[y][w >> 1] = th.path;
  if (th.side) for (let y = 2; y < h - 2; y++) g[y][0] = g[y][w - 1] = th.side;
  if (th.tall) for (const [x, y] of [[1, 8], [2, 8], [3, 8], [2, 9], [3, 9], [7, 8], [8, 8], [9, 8], [7, 9], [8, 9]]) g[y][x] = ':';
  g[h - 1][w >> 1] = 'm'; return g.map(r => r.join('')); };
export const ARENEN = [
  { n: 5, id: 'arena5', town: 'lindenpfad', thema: 'flora', house: { x: 17, y: 2, w: 5, h: 4, door: 1, roof: '#5ab85a', wall: '#eef0d8' }, name: 'Rankenhalle', orden: 'Rankenorden', stein: 'florastein', col: '#7cd86a',
    riddle: 'Erst keimt der Spross.\nDann kriecht die Natter durchs Schilf.\nZuletzt wächst Moos über den Stein.\nSprich die Wächter in dieser Reihenfolge an.', order: ['spross', 'schilfnatter', 'mooskiesel'],
    pupils: [['Gärtner Ole', 'kid', [['dornschrecke', 5], ['spross', 5]], 90, 'Ole: Malve sagt, wer Unkraut jätet, lernt Geduld. Ich jäte seit drei Wochen. Jetzt will ich mal was anderes ausreißen!', 'Na gut. Zurück ans Beet.'], ['Gärtnerin Tilda', 'girl', [['schilfnatter', 5], ['tropfling', 6]], 100, 'Tilda: Pass auf, wo du hintrittst! Das da ist kein Gras, das ist ein Versuch. Drei Jahre Arbeit!', 'Du kämpfst vorsichtiger, als du läufst. Immerhin.']],
    boss: { name: 'Hallenmeisterin Malve', look: 'elder', team: [['spross', 6], ['schilfnatter', 7], ['mooskiesel', 8]], reward: 400, pre: 'Malve: Was wächst, braucht Zeit. Was kämpft, auch. Zeig mir, ob du beides hast.', lose: 'Gut gewachsen. Du und deine Mythen.' } },
  { n: 1, id: 'arena1', thema: 'sturm', town: 'erlenfurt', house: { x: 11, y: 23, w: 5, h: 4, door: 2, roof: '#8ad8e8', wall: '#e8f0f4' }, name: 'Windhalle', orden: 'Windorden', stein: 'sturmstein', col: '#8ad8e8',
    riddle: 'Der Wind trägt den Samen.\nDer Samen trinkt den Regen.\nSprich die Wächter in dieser Reihenfolge an.', order: ['flatterik', 'spross', 'wellox'],
    pupils: [['Schülerin Fenja', 'girl', [['flatterik', 11], ['wirbelin', 11]], 120, 'Fenja: Ylva sagt, ich rede zu viel und höre zu wenig. Kämpfen kann ich dafür leise!', 'Hast du das gehört? Ich auch nicht. Ich übe weiter.'], ['Schüler Lasse', 'kid', [['gischtmoewe', 12], ['schwalbling', 12]], 130, 'Lasse: Mein Bruder arbeitet bei Helix am Pass. Ich bleibe lieber beim Wind – der zahlt schlechter, lügt aber nie.', 'Der Wind war heute auf deiner Seite. Merk ich mir.']],
    boss: { wx: 'sturm', name: 'Hallenmeisterin Ylva', look: 'ranger', team: [['wirbelin', 13], ['schwalbling', 13], ['flatterik', 15]], reward: 600, pre: 'Ylva: Wer den Wind lesen kann, verliert sich nicht. Zeig mir, was du gelesen hast.', lose: 'Der Wind hat gedreht. Zu deinen Gunsten.' } },
  { n: 2, id: 'arena2', thema: 'flut', town: 'salzwacht', house: { x: 30, y: 18, w: 5, h: 4, door: 2, roof: '#3a9cf0', wall: '#e0ecf4' }, name: 'Gezeitenhalle', orden: 'Gezeitenorden', stein: 'flutstein', col: '#3a9cf0',
    riddle: 'Zuerst der, den das Wasser fürchtet.\nDann das Wasser selbst.\nZuletzt der, den es löscht.', order: ['funkmaus', 'quellmolch', 'glutling'],
    pupils: [['Matrose Ingmar', 'smith', [['quellmolch', 22], ['zwickling', 22]], 220, 'Ingmar: Der Alte lässt keinen durch, der nicht nass geworden ist. Ich helfe dir dabei!', 'Trocken geblieben. Respekt. Der Alte wird knurren – das heißt bei ihm, er freut sich.'], ['Taucherin Svea', 'girl', [['silberling', 23], ['blitzaal', 23]], 240, 'Svea: Ich tauche jeden Morgen zur Großpumpe hinaus. Da unten ist es stiller geworden. Zu still. Lenk mich ab!', 'Abgelenkt hast du mich. Danke. Sag Korv nicht, dass ich mir Sorgen mache.']],
    boss: { wx: 'regen', name: 'Hallenmeister Korv', look: 'elder', team: [['tangling', 21], ['wogenross', 22], ['korallin', 22], ['wellox', 24]], reward: 1200, pre: 'Korv: Die Flut fragt nicht, ob du bereit bist. Ich auch nicht.', lose: 'Ebbe. Für mich. Gut gemacht.' } },
  { n: 3, id: 'arena3', thema: 'glut', town: 'glutheim', house: { x: 11, y: 15, w: 5, h: 4, door: 2, roof: '#f07a3a', wall: '#d8c8b8' }, name: 'Schlackenhalle', orden: 'Schlackenorden', stein: 'glutstein', col: '#f07a3a',
    riddle: 'Die Glut weicht der Flut.\nDie Flut weicht dem Blatt.\nBeginne bei dem, der zuerst weicht.', order: ['aschmolch', 'silberling', 'tangling'],
    pupils: [['Kumpel Rasmus', 'smith', [['glutling', 30], ['aschmolch', 30]], 320, 'Rasmus: Zwölf Jahre Schacht, jetzt Schüler bei Ebba. Sie hat mich da rausgeholt. Für sie halte ich jede Tür zu!', 'Die Tür ist offen. Sag ihr, ich hab mich gewehrt.'], ['Schürerin Dagny', 'mum', [['russfalter', 30], ['schlackenbock', 30]], 340, 'Dagny: Mein Mann fährt noch ein. Jeden Abend zähle ich die Lampen, die aus dem Schacht kommen. Heute zähle ich deine Mythen!', 'Alle noch da, bei dir. Gut. So soll es sein.']],
    boss: { wx: 'hitze', name: 'Hallenmeisterin Ebba', look: 'smith', team: [['flimmerechse', 27], ['schlackennatter', 28], ['glutling', 28], ['russfalter', 29], ['glimmko', 31]], reward: 2000, pre: 'Ebba: In dieser Halle ist noch jeder ins Schwitzen gekommen. Du bist dran.', lose: 'Ausgebrannt. Ich, nicht du. Respekt.' } },
  { n: 4, id: 'arena4', thema: 'schatten', town: 'torfstedt', house: { x: 17, y: 4, w: 5, h: 4, door: 2, roof: '#8060b8', wall: '#d8d0e0' }, name: 'Nebelhalle', orden: 'Nebelorden', stein: 'schattenstein', col: '#8060b8',
    riddle: 'Zuerst, was im Dunkeln leuchtet.\nDann, was im Dunkeln wächst.\nZuletzt das Dunkel selbst.', order: ['laternchen', 'dornschrecke', 'wispel'],
    pupils: [['Moorgängerin Tjorven', 'girl', [['sumpfling', 34], ['wispel', 34]], 420, 'Tjorven: Runhild bringt mir das Lied bei. Ich kann schon zwei Strophen – und zwei Mythen, die dich aufhalten!', 'Dann eben nur die Strophen. Die nimmt mir keiner.'], ['Nebelrufer Malte', 'ranger', [['nebelkranich', 34], ['torfkroete', 34]], 440, 'Malte: Die Gilde hat mich geschickt, um Runhilds Lied aufzuschreiben. Sie lässt mich erst ans Papier, wenn ich einen Hüter aufhalte. Also!', 'Kein Papier heute. Ehrlich gesagt: Gesungen ist es sowieso schöner.']],
    boss: { wx: 'nebel', name: 'Hallenmeisterin Runhild', look: 'elder', team: [['sumpfling', 35], ['nebelkranich', 36], ['irrmoor', 36], ['nebelluchs', 37], ['wispel', 38]], reward: 3000, pre: 'Runhild: Im Nebel sieht man nur, was man mitgebracht hat. Zeig mir, was du mitgebracht hast.', lose: 'Der Nebel lichtet sich. Für dich.' } },
];
export const orden = s => ARENEN.filter(a => s.flags['orden_' + a.n]).length;
// Karten und Gebäude anlegen
for (const A of ARENEN) {
  const T = MAPS[A.town];
  if (!T) continue;
  T.houses.push({ ...A.house, to: A.id, tx: 5, ty: 9 });
  (T.things ||= []).push({ t: 'sign', x: A.house.x - 1, y: A.house.y + A.house.h, text: `${A.name.toUpperCase()}\nArena von ${T.name}. Wer das Rätsel der Wächter löst, darf die Hallenmeisterin fordern.` });
  const th = THEMA[A.thema] || {}; A.boss.epic = true; MAPS[A.id] = { name: A.name, indoor: true, tint: th.tint, music: 'arena', seed: 300 + A.n, rows: mk(11, 11, th), back: { to: A.town, x: A.house.x + A.house.door, y: A.house.y + A.house.h },
    things: [{ t: 'sign', x: th.path ? 4 : 5, y: 7, text: (th.sagt ? th.sagt + '\n' : '') + A.riddle }, { t: 'lamp', x: 1, y: 1 }, { t: 'lamp', x: 9, y: 1 }, { t: (th.deko || ['plant'])[0], x: 0, y: 9 }, { t: (th.deko || ['plant', 'plant'])[1], x: 10, y: 9 }, ...(A.thema === 'flora' ? [{ t: 'flower', x: 3, y: 1 }, { t: 'flower', x: 7, y: 1 }, { t: 'bush', x: 0, y: 4 }, { t: 'bush', x: 10, y: 4 }] : [])],
    npcs: [
      { id: A.id + '_boss', look: A.boss.look, x: 5, y: 1, dir: 'down', name: A.boss.name },
      { id: A.id + '_w0', beast: [...A.order].sort()[0], x: 2, y: 3, name: 'Wächter' }, { id: A.id + '_w1', beast: [...A.order].sort()[1], x: 5, y: 3, name: 'Wächter' }, { id: A.id + '_w2', beast: [...A.order].sort()[2], x: 8, y: 3, name: 'Wächter' },
      ...A.pupils.map(([name, look, team, reward, pre, lose], i) => ({ id: A.id + '_p' + i, look, x: i ? 9 : 1, y: i ? 5 : 6, dir: i ? 'left' : 'right', name, sight: 4, trainer: { team, reward, pre, lose, after: `${name.split(' ')[1]}: Geh nur. Die Wächter warten – und dahinter ${HALLEN[A.n].who}.` } })),
    ] };
}
// Pflicht-Tore der Hauptgeschichte (Fahrplan docs/WELTEN.md): Ausgänge, die erst mit dem Orden der Gegend frei werden.
// frei(s) lässt Spielstände durch, die an der Stelle schon vorbei sind.
export const TORE = [{ map: 'lindenpfad', to: 'erlenpass', n: 5, frei: s => s.flags.erlenfurt, deny: 'Hüter Jost ruft dir nach: „Kein Hüter ohne Orden auf den Pass! Die Rankenhalle steht gleich neben der Station.“' }];
for (const t of TORE) for (const e of MAPS[t.map]?.exits || []) if (e.to === t.to) { e.gate = s => !!(s.flags['orden_' + t.n] || t.frei(s)); e.gateDeny = t.deny; }
export async function talk(G, n) {
  const A = ARENEN.find(a => n.id?.startsWith(a.id + '_')); if (!A) return false;
  const s = G.state, f = s.flags, N = { name: n.name }, key = A.id + '_r';
  if (n.beast) {
    if (f[key] === 'ok') { await say(`Der Wächter ruht. Sein Kristall leuchtet ruhig.`); return true; }
    const p = f[key] || 0;
    if (n.beast === A.order[p]) { sfx.get(); f[key] = p + 1; if (p + 1 >= A.order.length) { f[key] = 'ok'; E.shake = 0.5; await fadeTo(0.4, 0.2, A.col); await fadeTo(0, 0.5, A.col); await say('Alle drei Wächter neigen den Kopf. Vor der Hallenmeisterin erlischt die Schranke aus Licht.'); } else toast(`Der Wächter leuchtet auf (${p + 1}/${A.order.length})`); }
    else { f[key] = 0; sfx.bump(); E.shake = 0.3; await say('Der Wächter schüttelt sich. Alle Lichter erlöschen – die Reihenfolge stimmt nicht. Lies die Tafel in der Mitte noch einmal.'); }
    return true;
  }
  if (!n.id.endsWith('_boss')) return false;
  if (f['orden_' + A.n] && !f['strophe_' + A.n]) { await say(`${HALLEN[A.n].who}: Du trägst meinen Orden schon – aber eines bin ich dir noch schuldig.`, N); await nachSieg(G, A.n); G.autosave(); return true; }
  if (f['orden_' + A.n]) { const who = HALLEN[A.n].who, opts = ['Reden', A.n > 4 ? 'Den Spruch noch einmal hören' : 'Die Strophe noch einmal hören', ...(f.ende ? ['Rückkampf'] : [])], c = await choose(opts, { title: A.boss.name, cancel: true, w: 200 }); if (c === null) return true;
    if (c === 0) await say(stadtText(G, A.n), N);
    else if (c === 1) await say(A.n > 4 ? [`${who} sagt es noch einmal:`, HALLEN[A.n].verse] : [`${who} singt leise:`, ...lied(s).filter((v, i) => i === A.n - 1), `Strophen des Lieds der Sturmwächter: ${lied(s).filter(v => !v.includes('fehlt')).length}/4`], N);
    else if (await ask(`${who}: Ein Rückkampf? Ich habe seit dem letzten Mal geübt – und meine Mythen auch. (Kampf beginnen?)`, N)) { const d = HALLEN[A.n].top - Math.max(...A.boss.team.map(x => x[1])), won = await G.duel({ ...A.boss, team: A.boss.team.map(([sp, l]) => [sp, l + d]), reward: 2500, lose: 'Wieder du. Langsam gewöhne ich mich daran.' }); if (won) { f['rueck_' + A.n] = (f['rueck_' + A.n] || 0) + 1; s.team.forEach(restore); await say(`${who}: Komm wieder, wann du willst. Meine Tür kennst du ja.`, N); G.autosave(); } }
    return true; }
  if (f[key] !== 'ok') { await say(`${A.boss.name.split(' ')[1]}: Noch nicht. Erst wollen die drei Wächter überzeugt werden – in der richtigen Reihenfolge. Die Tafel verrät sie.`, N); return true; }
  await vorKampf(G, A.n); if (!await ask(A.boss.pre + ' (Kampf um den Orden beginnen?)', N)) return true;
  if (!await G.duel(A.boss)) return true;
  f['orden_' + A.n] = true; sfx.get(); await fadeTo(0.6, 0.2, '#fff8d0'); await fadeTo(0, 0.8, '#fff8d0');
  await say([`${s.name} erhält den ${A.orden}!`, `${A.boss.name.split(' ')[1]}: Und das hier. Gib es einer Mythe, die es verdient.`], N); await G.give(A.stein, 1, true); s.team.forEach(restore); await nachSieg(G, A.n);
  toast(`Orden ${orden(s)}/${ARENEN.length}: alle Mythen erhalten jetzt ${orden(s) * 5} % mehr Erfahrung`);
  if (orden(s) === ARENEN.length) { await wait(0.3); await say('Du trägst jetzt alle Orden von Vaelis. Hüterin Maelis wird das wissen wollen.'); }
  G.autosave(); return true;
}
