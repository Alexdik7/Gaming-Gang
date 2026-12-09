// Neues Gebiet: Nebelmoor und Kristallschlucht (ab Windreise erreichbar) mit eigenen Mythen, Gegnern und dem uralten Moorahn.
import { say, ask, toast } from '../ui/ui.js';
import { sfx, fadeTo, wait } from '../engine.js';
import { MAPS } from './maps.js';
import '../data/moor_data.js';
import { mkMon, restore } from '../data/mon.js';
import { TRAVEL } from '../story/kap3.js';

const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const border = (g, c, alt) => { const h = g.length, w = g[0].length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) g[y][x] = alt && (x * 7 + y * 13) % 5 === 0 ? alt : c; };
const done = g => g.map(r => r.join(''));

TRAVEL.push(['nebelmoor', 15, 4, 'Nebelmoor']);

{ const g = mk(30, 32); border(g, 'T', 'P'); R(g, 14, 2, 2, 30, '='); R(g, 10, 3, 10, 3, '.'); R(g, 14, 3, 2, 3, '='); R(g, 4, 6, 8, 6, ':'); R(g, 18, 8, 8, 5, ':'); R(g, 5, 20, 7, 6, ':'); R(g, 19, 22, 7, 5, ':'); R(g, 19, 15, 7, 4, '~'); R(g, 4, 13, 6, 4, '~'); R(g, 16, 16, 3, 1, '='); R(g, 10, 14, 4, 1, '='); for (const [x, y] of [[12, 9], [17, 6], [9, 18], [17, 20], [12, 27], [18, 28]]) g[y][x] = ',';
  MAPS.nebelmoor = { name: 'Nebelmoor', sub: 'Wo die Wege sich verlaufen', rows: done(g), seed: 401, music: 'route', wild: 'nebelmoor', wildWater: 'moorsee',
    things: [{ t: 'sign', x: 16, y: 3, text: 'NEBELMOOR\nSüden: Kristallschlucht. Bleib auf dem Weg – oder finde heraus, was abseits davon wartet.' }, { t: 'lamp', x: 13, y: 8 }, { t: 'lamp', x: 16, y: 14 }, { t: 'lamp', x: 13, y: 22 }, { t: 'stump', x: 20, y: 6 }, { t: 'shrine', x: 8, y: 28, text: 'Ein Schrein ohne Kristall. An seiner Stelle wächst Moos in der Form eines Auges.' }],
    npcs: [
      { id: 'alruna', look: 'mum', x: 12, y: 4, dir: 'down', name: 'Moorhüterin Alruna' },
      { id: 'moor_t1', look: 'ranger', x: 12, y: 11, dir: 'right', name: 'Torfstecher Hauke', sight: 3, trainer: { team: [['torfkroete', 28], ['sumpfling', 28], ['nebelkranich', 29]], reward: 620, pre: 'Hauke: Wer im Moor rennt, versinkt. Wer kämpft, bleibt wenigstens stehen.', lose: 'Fester Stand. Den hast du.', after: 'Hauke: Früher lag hier jeden Morgen Nebel. Jetzt kommt er, wann er will. Das Moor nimmt es gelassen. Ich nicht.' } },
      { id: 'moor_t2', look: 'girl', x: 17, y: 19, dir: 'left', name: 'Irrlichtjägerin Frida', sight: 3, trainer: { team: [['wispel', 27], ['zischwicht', 27], ['moorschrat', 28], ['schleierluchs', 29]], reward: 760, pre: 'Frida: Pst! Du hast es verscheucht! Das war mein vierzehntes Irrlicht heute!', lose: 'Na toll. Jetzt sind alle weg.', after: 'Frida: Nachts, über dem Wasser, gibt es eins, das nicht wegläuft. Es kommt näher. Ich gehe da nicht mehr hin.' } },
    ],
    exits: [{ x: 14, y: 31, w: 2, to: 'schlucht', tx: 12, ty: 2 }] }; }
{ const g = mk(26, 28); border(g, 'X'); R(g, 12, 0, 2, 24, '='); R(g, 3, 4, 7, 6, ':'); R(g, 16, 6, 7, 7, ':'); R(g, 4, 15, 6, 6, ':'); R(g, 16, 17, 6, 5, ':'); R(g, 10, 10, 2, 2, 'X'); R(g, 14, 14, 2, 2, 'X'); R(g, 7, 12, 2, 1, 'X'); R(g, 19, 14, 3, 1, 'X'); R(g, 9, 23, 8, 3, '.');
  MAPS.schlucht = { name: 'Kristallschlucht', sub: 'Unter dem Moor', rows: done(g), seed: 402, music: 'route', wild: 'schlucht',
    things: [{ t: 'sign', x: 14, y: 3, text: 'KRISTALLSCHLUCHT\nDie Kristalle hier sind älter als die Schreine. Nichts abbrechen. Es merkt das.' }, { t: 'lamp', x: 11, y: 8 }, { t: 'lamp', x: 14, y: 18 }, { t: 'shrine', x: 10, y: 24, text: 'Ein Kranz aus Kristallen, jeder so groß wie ein Mensch. In der Mitte ist der Boden eingedrückt, als hätte dort lange etwas gelegen.' }],
    npcs: [
      { id: 'schl_t1', look: 'elder', x: 15, y: 11, dir: 'left', name: 'Kristallsammler Ottfried', sight: 3, trainer: { team: [['prismakaefer', 32], ['gipfelbock', 32], ['strahlenhueter', 33], ['torfkoloss', 34]], reward: 980, pre: 'Ottfried: Vierzig Jahre sammle ich hier. Du bist der Erste, der nicht nach dem Preis fragt. Verdächtig.', lose: 'Unbezahlbar. Der Kampf, meine ich.', after: 'Ottfried: Ganz hinten liegt etwas im Kristallkranz. Ich habe es einmal atmen gehört. Seitdem sammle ich weiter vorn.' } },
      { id: 'moorahn', beast: 'moorahn', x: 13, y: 24, name: 'Moorahn', show: s => !s.caught.moorahn },
    ],
    exits: [{ x: 12, y: 0, w: 2, to: 'nebelmoor', tx: 14, ty: 29 }] }; }

export function onMap(G) { const s = G.state; if (s.flags.reise && !(s.visited ||= {}).nebelmoor) { s.visited.nebelmoor = 1; toast('Neuer Ort für die Windreise: Nebelmoor'); } }
export async function talk(G, n) {
  const s = G.state, N = { name: n.name };
  if (n.id === 'alruna') { await say(['Alruna: Das Moor nimmt alles – Stiefel, Wege, Sorgen. Setz dich. Ich kümmere mich um deine Mythen.', 'Alruna: Im Süden liegt die Kristallschlucht. Dort schläft der Moorahn. Er war schon alt, als die Wächter jung waren.'], N); await fadeTo(1, 0.3); s.team.forEach(restore); sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'moorahn') { await say(['Im Kristallkranz liegt etwas Großes. Moos, Geweih, zwei Augen wie Laternen im Nebel.', 'Der Moorahn hebt den Kopf. Er sieht nicht überrascht aus. Er sieht aus, als hätte er gewartet.']); if (!await ask('Trittst du in den Kranz?')) return true; const m = mkMon('moorahn', 50); const r = await G.fight({ foes: [m], wild: true, epic: true }); if (r === 'catch') { await say('Der Moorahn senkt das Geweih, bis es deine Stirn berührt. Dann folgt er dir, als wäre es nie anders gewesen.'); G.world.npcs = G.world.npcs.filter(x => x.id !== 'moorahn'); } else if (r === 'win') await say('Der Moorahn legt sich wieder hin. Er wird da sein, wenn du zurückkommst. Er hat Zeit.'); return true; }
  return false;
}
