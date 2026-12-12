// Durchgänge wie im Genre üblich: Zwischen zwei Orten liegt ein Wald oder eine Höhle mit eigenem Namen (keine Routen-Nummer).
// Alte Zisterne: Sonnenstraße ↔ Mirabad (Solmere, Höhle). Erlenforst: Erlenpass ↔ Erlenfurt (Freiluft, dämmrig über M.wald). Wurzelgrotte: Lindenhain ↔ Alter Hohlweg (Höhle, Begegnungen auf jedem Schritt).
// Hängt sich beim Import zwischen die bestehenden Ausgänge – Ankunftspunkte in den Nachbarkarten bleiben gleich.
import { MAPS } from './maps.js';
import { WILD } from '../data/data.js';
import './solmere6.js';

const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const done = g => g.map(r => r.join(''));
const um = (id, alt, neu, tx, ty) => { const e = (MAPS[id].exits || []).find(e => e.to === alt && (e.w || 1) > 1); if (e) Object.assign(e, { to: neu, tx, ty }); return !!e; };

WILD.erlenforst = [['pelzling', 22, 6, 8], ['flatterik', 18, 6, 8], ['schilfnatter', 16, 6, 9], ['mooskiesel', 14, 6, 9], ['wirbelin', 12, 6, 8], ['nachtkauz', 18, 7, 9, 'night'], ['funkmaus', 12, 6, 8, 'day']];
WILD.wurzelgrotte = [['mooskiesel', 24, 14, 17], ['russling', 22, 14, 17], ['aschmolch', 18, 15, 17], ['schlackennatter', 14, 15, 17], ['nachtkauz', 10, 14, 16], ['gratbock', 12, 14, 16]];

// ---------------------------------------------------------------- Erlenforst: gewundener Waldweg, Lichtungen in Sackgassen
{ const g = mk(26, 34, 'T'); for (let y = 0; y < 34; y++) for (let x = 0; x < 26; x++) if ((x * 7 + y * 13) % 5 === 0) g[y][x] = 'P';
  R(g, 12, 27, 2, 7, '='); R(g, 4, 27, 10, 2, '='); R(g, 4, 19, 2, 10, '='); R(g, 4, 19, 18, 2, '='); R(g, 20, 11, 2, 10, '='); R(g, 8, 11, 14, 2, '='); R(g, 8, 4, 2, 9, '='); R(g, 8, 4, 6, 2, '='); R(g, 12, 0, 2, 6, '=');
  R(g, 16, 21, 4, 2, '.'); R(g, 15, 23, 7, 4, ':'); R(g, 7, 21, 5, 5, ':'); R(g, 10, 13, 8, 5, ':'); R(g, 13, 6, 8, 4, '.'); R(g, 15, 7, 4, 2, '~'); g[10][16] = 'b';
  R(g, 3, 8, 5, 2, ':'); R(g, 14, 30, 1, 2, '.'); g[2][14] = '.'; g[24][17] = ','; g[8][13] = ','; g[9][20] = ',';
  MAPS.erlenforst = { name: 'Erlenforst', sub: 'Wo der Pass im Wald versinkt', rows: done(g), seed: 61, music: 'route', wild: 'erlenforst', wald: true, houses: [],
    things: [{ t: 'sign', x: 14, y: 31, text: 'ERLENFORST\nNorden: Erlenfurt. Der Weg windet sich – wer ihn verlässt, findet Lichtungen. Und was darin wohnt.' }, { t: 'sign', x: 14, y: 2, text: 'ERLENFORST\nSüden: Erlenpass und Lindenpfad.' },
      { t: 'stump', x: 18, y: 22, text: 'Ein Baumstumpf mit Kerben. Jemand hat hier Tage gezählt – dreiundzwanzig.' }, { t: 'log', x: 13, y: 9, text: 'Ein umgestürzter Stamm am Teich. Auf der Rinde wächst Moos, das im Dunkeln schwach schimmert.' }, { t: 'stump', x: 5, y: 9 }],
    npcs: [
      { id: 'ef_t1', look: 'girl', x: 4, y: 24, dir: 'right', name: 'Pilzsammlerin Ilka', sight: 1, trainer: { team: [['pelzling', 7], ['schilfnatter', 8]], reward: 130, pre: 'Ilka: Pst! Du trittst auf meine Pilze. Dafür kämpfst du jetzt.', lose: 'Na gut. Die Pilze waren eh noch klein.', after: 'Ilka: Am Teich weiter oben wächst ein Dornbusch. Wer ihn schneiden kann, spart sich den halben Weg.' } },
      { id: 'ef_t2', look: 'ranger', x: 21, y: 15, dir: 'left', name: 'Waldläufer Henk', sight: 1, trainer: { team: [['flatterik', 8], ['mooskiesel', 8], ['wirbelin', 9]], reward: 170, pre: 'Henk: Der Forst gehört niemandem. Aber wer durch will, zeigt mir erst, was er kann.', lose: 'Sauber gekämpft. Geh durch.', after: 'Henk: Früher war das hier ein einziger Weg, schnurgerade. Dann ist der Wald darübergewachsen – in einem Sommer.' } },
      { id: 'ef_alte', look: 'elder', x: 15, y: 6, dir: 'down', name: 'Kräuterfrau Wiebke' },
    ],
    items: [{ id: 'it_ef1', x: 21, y: 25, item: 'heiltrank', n: 2 }, { id: 'it_ef2', x: 3, y: 8, item: 'siegelstein', n: 3 }, { id: 'it_ef3', x: 20, y: 7, item: 'kraeutertee', n: 1 }],
    exits: [{ x: 12, y: 33, w: 2, to: 'erlenpass', tx: 10, ty: 1 }, { x: 12, y: 0, w: 2, to: 'erlenfurt', tx: 16, ty: 28 }] };
  um('erlenpass', 'erlenfurt', 'erlenforst', 12, 32); um('erlenfurt', 'erlenpass', 'erlenforst', 12, 1);
  const sg = MAPS.erlenpass.things.find(o => o.t === 'sign' && o.text.startsWith('ERLENPASS')); if (sg) sg.text = 'ERLENPASS\nNorden: durch den Erlenforst nach Erlenfurt. Achtung, Steinschlag!';
}
// ---------------------------------------------------------------- Wurzelgrotte: Höhle unter den Linden, drei Kammern
{ const g = mk(24, 30, 'X');
  R(g, 11, 0, 2, 5, 'x'); R(g, 6, 4, 12, 5, 'x'); R(g, 6, 8, 2, 8, 'x'); R(g, 4, 14, 10, 5, 'x'); R(g, 12, 16, 8, 2, 'x'); R(g, 18, 16, 2, 9, 'x'); R(g, 9, 22, 11, 4, 'x'); R(g, 11, 25, 2, 5, 'x');
  R(g, 17, 6, 5, 1, 'x'); R(g, 19, 5, 3, 4, 'x'); R(g, 4, 17, 3, 2, '~'); R(g, 2, 23, 8, 2, 'x'); R(g, 2, 21, 2, 3, 'x'); g[27][13] = 'x'; g[2][13] = 'x';
  MAPS.wurzelgrotte = { name: 'Wurzelgrotte', sub: 'Unter den alten Linden', indoor: true, tint: [138, 142, 176], music: 'moor', seed: 62, rows: done(g), wild: 'wurzelgrotte', wildAll: 0.05,
    things: [{ t: 'lamp', x: 13, y: 2 }, { t: 'lamp', x: 8, y: 5 }, { t: 'lamp', x: 16, y: 7 }, { t: 'lamp', x: 8, y: 12 }, { t: 'lamp', x: 12, y: 15 }, { t: 'lamp', x: 17, y: 20 }, { t: 'lamp', x: 10, y: 23 },
      { t: 'sign', x: 13, y: 27, text: 'WURZELGROTTE\nNorden: Lindenhain. Süden: Alter Hohlweg. In den Gängen leben Mythen – sie zeigen sich bei jedem Schritt.' },
      { t: 'stump', x: 10, y: 6, text: 'Eine Lindenwurzel, dick wie ein Fass, ist durch die Decke gebrochen. Sie ist warm.' }, { t: 'crate', x: 21, y: 5, text: 'Eine alte Kiste der Aschenwacht. Leer – bis auf einen Zettel: „Proviant für den Rückweg. Finger weg, Krull.“' }],
    npcs: [
      { id: 'wg_t1', look: 'smith', x: 18, y: 20, dir: 'right', name: 'Stollengänger Arne', sight: 1, trainer: { team: [['aschmolch', 16], ['russling', 16], ['mooskiesel', 17]], reward: 420, pre: 'Arne: Glutheim schickt mich, den Gang zu sichern. Du siehst nicht gesichert aus.', lose: 'Gut. Dann bist du eben sicher genug.', after: 'Arne: Die Wurzeln da oben gehören zu den Linden von Lindenhain. Die reichen tiefer, als das Dorf alt ist.' } },
      { id: 'wg_forscher', look: 'elder', x: 9, y: 16, dir: 'left', name: 'Wurzelkundiger Tammo' },
    ],
    items: [{ id: 'it_wg1', x: 20, y: 7, item: 'aethertrank', n: 1 }, { id: 'it_wg2', x: 2, y: 21, item: 'heiltrank', n: 3 }],
    exits: [{ x: 11, y: 0, w: 2, to: 'lindenhain', tx: 13, ty: 24 }, { x: 11, y: 29, w: 2, to: 'hohlweg', tx: 12, ty: 1 }] };
  um('lindenhain', 'hohlweg', 'wurzelgrotte', 11, 1); um('hohlweg', 'lindenhain', 'wurzelgrotte', 11, 28);
}
// ---------------------------------------------------------------- Alte Zisterne (Solmere): kühler Gang unter der Sonnenstraße, vier Becken
{ const A = (MAPS.sonnenstrasse.exits || []).find(e => e.to === 'mirabad'), B = (MAPS.mirabad.exits || []).find(e => e.to === 'sonnenstrasse');
  if (A && B) { const g = mk(24, 28, 'X');
    R(g, 11, 23, 2, 5, 'x'); R(g, 5, 19, 14, 5, 'x'); R(g, 8, 20, 3, 2, '~'); R(g, 14, 20, 3, 2, '~'); R(g, 17, 12, 2, 8, 'x'); R(g, 5, 10, 14, 4, 'x'); R(g, 8, 11, 8, 2, '~'); R(g, 5, 4, 2, 7, 'x'); R(g, 5, 3, 8, 2, 'x'); R(g, 11, 0, 2, 4, 'x');
    R(g, 19, 21, 3, 2, 'x'); R(g, 2, 12, 3, 2, 'x'); g[25][13] = 'x'; g[2][13] = 'x';
    WILD.zisterne = [['glasgecko', 24, 81, 84], ['ruinenwicht', 24, 81, 84], ['glockenkaefer', 18, 81, 83], ['duenenotter', 16, 82, 84], ['staubteufel', 10, 81, 84], ['saeulenhueter', 6, 84, 86]];
    MAPS.zisterne = { name: 'Alte Zisterne', sub: 'Solmere – wo es noch kühl ist', indoor: true, welt: 3, tint: [142, 168, 190], music: 'moor', seed: 631, rows: done(g), wild: 'zisterne', wildAll: 0.05,
      things: [{ t: 'lamp', x: 6, y: 19 }, { t: 'lamp', x: 18, y: 19 }, { t: 'lamp', x: 18, y: 14 }, { t: 'lamp', x: 6, y: 10 }, { t: 'lamp', x: 6, y: 6 }, { t: 'lamp', x: 13, y: 2 },
        { t: 'sign', x: 13, y: 25, text: 'ALTE ZISTERNE\nNorden: Mirabad. Süden: Alte Sonnenstraße. In den Gängen leben Mythen – sie zeigen sich bei jedem Schritt.' }, { t: 'urn', x: 21, y: 21, text: 'Ein Schöpfkrug, älter als die stehende Sonne. Am Rand sind acht Kerben – eine für jede Stunde.' }, { t: 'urn', x: 2, y: 12 }],
      npcs: [
        { id: 'zi_t1', look: 'so_waechter', x: 17, y: 16, dir: 'right', name: 'Zisternenwächter Idris', sight: 1, trainer: { team: [['ruinenwicht', 83], ['glasgecko', 83], ['saeulenhueter', 84]], reward: 7600, pre: 'Idris: Hier unten ist das letzte kühle Wasser zwischen Qasr und Mirabad. Zeig mir, dass du es wert bist.', lose: 'Trink. Du hast es dir verdient.', after: 'Idris: Als die Sonne stehen blieb, sind die Becken oben verdunstet. Diese vier hier nicht. Niemand weiß, warum.' } },
        { id: 'zi_alte', look: 'so_frau', x: 12, y: 13, dir: 'up', name: 'Wasserträgerin Hind' },
      ],
      items: [{ id: 'it_zi1', x: 20, y: 22, item: 'aethertrank', n: 2 }, { id: 'it_zi2', x: 3, y: 13, item: 'glanzsiegel', n: 2 }],
      exits: [{ x: 11, y: 27, w: 2, to: 'sonnenstrasse', tx: B.tx, ty: B.ty }, { x: 11, y: 0, w: 2, to: 'mirabad', tx: A.tx, ty: A.ty }] };
    Object.assign(A, { to: 'zisterne', tx: 11, ty: 26 }); Object.assign(B, { to: 'zisterne', tx: 11, ty: 1 }); } }
export async function talk(G, n, W) {
  const { say } = await import('../ui/ui.js'), N = { name: n.name };
  if (n.id === 'ef_alte') { await say(['Wiebke: Setz dich einen Moment. Der Forst mag keine Eile.', 'Wiebke: Der Teich hier hat keinen Zufluss. Er ist einfach da – wie der Wald. Die Gilde sagt, ein Wächter habe hier geschlafen.'], N); return true; }
  if (n.id === 'wg_forscher') { await say(['Tammo: Leg mal die Hand an die Wurzel. Spürst du das? Die zieht Wasser bis vom Glutberg herüber.', 'Tammo: Wenn die Linden einmal aufhören zu trinken, wird es in Lindenhain sehr still.'], N); return true; }
  if (n.id === 'zi_alte') { await say(['Hind: Ich trage seit vierzig Jahren Wasser von hier nach Mirabad. Zwei Krüge am Tag.', 'Hind: Manche sagen, Solvane habe diese Becken selbst gefüllt, bevor er stehen blieb. Damit wir durchhalten, bis jemand ihn ablöst.'], N); return true; }
  return false;
}
