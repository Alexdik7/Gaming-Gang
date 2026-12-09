// Neues Gebiet: Nebelmoor und Kristallschlucht (ab Windreise erreichbar) mit eigenen Mythen, Gegnern und dem uralten Moorahn.
import { say, ask, toast, choose } from '../ui/ui.js';
import { aushang } from '../story/extras.js';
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

{ const g = mk(30, 32); border(g, 'T', 'P'); R(g, 14, 2, 2, 30, '='); R(g, 10, 3, 10, 3, '.'); R(g, 14, 3, 2, 3, '='); R(g, 4, 6, 8, 6, ':'); R(g, 18, 8, 8, 5, ':'); R(g, 5, 20, 7, 6, ':'); R(g, 19, 22, 7, 5, ':'); R(g, 19, 15, 7, 4, '~'); R(g, 4, 13, 6, 4, '~'); R(g, 16, 16, 3, 1, '='); R(g, 10, 14, 4, 1, '='); R(g, 16, 6, 14, 2, '='); for (const [x, y] of [[12, 9], [17, 6], [9, 18], [17, 20], [12, 27], [18, 28]]) g[y][x] = ',';
  MAPS.nebelmoor = { name: 'Nebelmoor', sub: 'Wo die Wege sich verlaufen', rows: done(g), seed: 401, music: 'moor', wild: 'nebelmoor', wildWater: 'moorsee',
    things: [{ t: 'sign', x: 16, y: 3, text: 'NEBELMOOR\nSüden: Kristallschlucht. Bleib auf dem Weg – oder finde heraus, was abseits davon wartet.' }, { t: 'lamp', x: 13, y: 8 }, { t: 'lamp', x: 16, y: 14 }, { t: 'lamp', x: 13, y: 22 }, { t: 'stump', x: 22, y: 4 }, { t: 'sign', x: 26, y: 5, text: 'Osten: TORFSTEDT\nLaden, Gasthof, Nebelhalle.' }, { t: 'shrine', x: 8, y: 28, text: 'Ein Schrein ohne Kristall. An seiner Stelle wächst Moos in der Form eines Auges.' }],
    npcs: [
      { id: 'alruna', look: 'mum', x: 12, y: 4, dir: 'down', name: 'Moorhüterin Alruna' },
      { id: 'moor_t1', look: 'ranger', x: 12, y: 11, dir: 'right', name: 'Torfstecher Hauke', sight: 3, trainer: { team: [['torfkroete', 26], ['sumpfling', 26], ['nebelkranich', 27]], reward: 620, pre: 'Hauke: Wer im Moor rennt, versinkt. Wer kämpft, bleibt wenigstens stehen.', lose: 'Fester Stand. Den hast du.', after: 'Hauke: Früher lag hier jeden Morgen Nebel. Jetzt kommt er, wann er will. Das Moor nimmt es gelassen. Ich nicht.' } },
      { id: 'moor_t2', look: 'girl', x: 17, y: 19, dir: 'left', name: 'Irrlichtjägerin Frida', sight: 3, trainer: { team: [['wispel', 25], ['zischwicht', 25], ['moorschrat', 26], ['schleierluchs', 27]], reward: 760, pre: 'Frida: Pst! Du hast es verscheucht! Das war mein vierzehntes Irrlicht heute!', lose: 'Na toll. Jetzt sind alle weg.', after: 'Frida: Nachts, über dem Wasser, gibt es eins, das nicht wegläuft. Es kommt näher. Ich gehe da nicht mehr hin.' } },
    ],
    exits: [{ x: 14, y: 31, w: 2, to: 'schlucht', tx: 12, ty: 2 }, { x: 29, y: 6, h: 2, to: 'torfstedt', tx: 2, ty: 11 }] }; }
{ const g = mk(26, 28); border(g, 'X'); R(g, 12, 0, 2, 24, '='); R(g, 3, 4, 7, 6, ':'); R(g, 16, 6, 7, 7, ':'); R(g, 4, 15, 6, 6, ':'); R(g, 16, 17, 6, 5, ':'); R(g, 10, 10, 2, 2, 'X'); R(g, 14, 14, 2, 2, 'X'); R(g, 7, 12, 2, 1, 'X'); R(g, 19, 14, 3, 1, 'X'); R(g, 9, 23, 8, 3, '.');
  MAPS.schlucht = { name: 'Kristallschlucht', sub: 'Unter dem Moor', rows: done(g), seed: 402, music: 'moor', wild: 'schlucht',
    things: [{ t: 'sign', x: 14, y: 3, text: 'KRISTALLSCHLUCHT\nDie Kristalle hier sind älter als die Schreine. Nichts abbrechen. Es merkt das.' }, { t: 'lamp', x: 11, y: 8 }, { t: 'lamp', x: 14, y: 18 }, { t: 'shrine', x: 10, y: 24, text: 'Ein Kranz aus Kristallen, jeder so groß wie ein Mensch. In der Mitte ist der Boden eingedrückt, als hätte dort lange etwas gelegen.' }],
    npcs: [
      { id: 'schl_t1', look: 'elder', x: 15, y: 11, dir: 'left', name: 'Kristallsammler Ottfried', sight: 3, trainer: { team: [['prismakaefer', 29], ['gipfelbock', 29], ['strahlenhueter', 30], ['torfkoloss', 31]], reward: 980, pre: 'Ottfried: Vierzig Jahre sammle ich hier. Du bist der Erste, der nicht nach dem Preis fragt. Verdächtig.', lose: 'Unbezahlbar. Der Kampf, meine ich.', after: 'Ottfried: Ganz hinten liegt etwas im Kristallkranz. Ich habe es einmal atmen gehört. Seitdem sammle ich weiter vorn.' } },
      { id: 'moorahn', beast: 'moorahn', x: 13, y: 24, name: 'Moorahn', show: s => !s.caught.moorahn },
      { id: 'raeuber1', look: 'helix', x: 11, y: 20, dir: 'up', name: 'Kristallräuber', show: s => !s.flags.raeuber }, { id: 'raeuber2', look: 'helix', x: 14, y: 20, dir: 'up', name: 'Kristallräuberin', show: s => !s.flags.raeuber },
    ],
    exits: [{ x: 12, y: 0, w: 2, to: 'nebelmoor', tx: 14, ty: 29 }] }; }

// Torfstedt: Dorf am Moorrand
{ const g = mk(24, 22); border(g, 'T', 'P'); R(g, 0, 11, 22, 2, '='); R(g, 6, 9, 1, 2, '='); R(g, 13, 9, 1, 2, '='); R(g, 19, 8, 1, 3, '='); R(g, 7, 13, 1, 1, '='); R(g, 14, 15, 6, 4, '~'); for (const [x, y] of [[3, 9], [10, 9], [16, 9], [3, 15], [11, 16], [21, 14]]) g[y][x] = ',';
  const room = (w, h) => { const r = mk(w, h, 'o'); r[0].fill('W'); r[h - 1][w >> 1] = 'm'; return done(r); };
  MAPS.torfstedt = { name: 'Torfstedt', sub: 'Dorf am Rand des Moors', rows: done(g), seed: 403, music: 'town',
    houses: [{ x: 4, y: 5, w: 5, h: 4, door: 2, roof: '#5a7a4a', to: 'moorladen', tx: 4, ty: 6 }, { x: 11, y: 5, w: 5, h: 4, door: 2, roof: '#8a5a3a', to: 'moorgasthof', tx: 4, ty: 6 }, { x: 5, y: 14, w: 5, h: 4, door: 2, roof: '#4a4458', to: 'wilrunhaus', tx: 4, ty: 6 }],
    things: [{ t: 'sign', x: 2, y: 10, text: 'TORFSTEDT\n„Wir haben das Moor nicht trockengelegt. Wir haben uns mit ihm geeinigt.“' }, { t: 'lamp', x: 9, y: 10 }, { t: 'lamp', x: 16, y: 13 }, { t: 'lamp', x: 3, y: 13 }, { t: 'crate', x: 9, y: 8 }, { t: 'stump', x: 21, y: 9 }],
    npcs: [{ id: 'torf_kind', look: 'kid', x: 10, y: 13, dir: 'down', name: 'Jorik', wander: 2 }, { id: 'torf_alte', look: 'elder', x: 17, y: 13, dir: 'left', name: 'Alte Hilke' }, { id: 'tovin_moor', look: 'tovin', x: 12, y: 10, dir: 'down', name: 'Tovin' }],
    exits: [{ x: 0, y: 11, h: 2, to: 'nebelmoor', tx: 27, ty: 6 }] };
  MAPS.moorladen = { name: 'Torfladen', indoor: true, seed: 404, rows: room(9, 8), back: { to: 'torfstedt', x: 6, y: 9 }, things: [{ t: 'counter', x: 3, y: 2 }, { t: 'counter', x: 4, y: 2 }, { t: 'counter', x: 5, y: 2 }, { t: 'shelf', x: 1, y: 0, text: 'Getrocknete Kräuter, Siegel in Moos gewickelt, ein Glas mit etwas, das leuchtet und sich bewegt.' }, { t: 'crate', x: 8, y: 6 }], npcs: [{ id: 'torf_laden', look: 'smith', x: 4, y: 1, dir: 'down', name: 'Krämer Enno' }] };
  MAPS.moorgasthof = { name: 'Gasthof Zum Irrlicht', indoor: true, seed: 405, rows: room(9, 8), back: { to: 'torfstedt', x: 13, y: 9 }, things: [{ t: 'counter', x: 1, y: 2 }, { t: 'counter', x: 2, y: 2 }, { t: 'bed', x: 8, y: 1 }, { t: 'table', x: 5, y: 4 }, { t: 'stove', x: 4, y: 0 }], npcs: [{ id: 'torf_wirtin', look: 'mum', x: 1, y: 1, dir: 'down', name: 'Wirtin Gesa' }] };
  MAPS.wilrunhaus = { name: 'Wilruns Haus', indoor: true, seed: 406, rows: room(9, 8), back: { to: 'torfstedt', x: 7, y: 18 }, things: [{ t: 'shelf', x: 1, y: 0, text: 'Zeichnungen eines Wesens mit Geweih, immer wieder dasselbe, über Jahrzehnte. Auf keiner sieht es älter aus.' }, { t: 'table', x: 5, y: 4 }, { t: 'bed', x: 8, y: 1 }, { t: 'plant', x: 0, y: 6 }], npcs: [{ id: 'wilrun', look: 'elder', x: 4, y: 2, dir: 'down', name: 'Moorkundige Wilrun' }] };
  }
TRAVEL.push(['torfstedt', 8, 11, 'Torfstedt']);
const LADEN = [['siegelstein', 60], ['glanzsiegel', 160], ['nachtsiegel', 180], ['schlummersiegel', 200], ['echosiegel', 200], ['heiltrank', 40], ['kraeutertee', 110], ['heilkraut', 35], ['aethertrank', 90], ['lockbeere', 50]];
async function laden(G, N) {
  const s = G.state; await say('Enno: Was das Moor hergibt und was man im Moor braucht. Such dir was aus.', N);
  const what = await choose(['Einkaufen', 'Aushang ansehen (Aufträge)'], { cancel: true, w: 190 }); if (what === null) return; if (what === 1) return aushang(G);
  for (;;) { const c = await choose([...LADEN.map(([k, p]) => ({ label: G.item(k).n, right: p + ' Kr', desc: G.item(k).d + `  (Du hast ${s.bag[k] || 0}.)` })), { label: 'Nichts, danke' }], { title: `Kronen: ${s.money}`, cancel: true, w: 190 }); if (c === null || c === LADEN.length) return; const [k, p] = LADEN[c]; if (s.money < p) { await say('Enno: Dafür reicht es nicht.', N); continue; } s.money -= p; s.bag[k] = (s.bag[k] || 0) + 1; sfx.get(); toast(`${G.item(k).n} gekauft`); }
}
export function onMap(G, id) { const s = G.state; if (s.flags.reise && !(s.visited ||= {}).nebelmoor) { s.visited.nebelmoor = 1; toast('Neuer Ort für die Windreise: Nebelmoor'); } if (id === 'torfstedt') s.visited.torfstedt = 1; }
export async function talk(G, n) {
  const s = G.state, N = { name: n.name };
  if (n.id === 'alruna') { await say(['Alruna: Das Moor nimmt alles – Stiefel, Wege, Sorgen. Setz dich. Ich kümmere mich um deine Mythen.', 'Alruna: Im Süden liegt die Kristallschlucht. Dort schläft der Moorahn. Er war schon alt, als die Wächter jung waren.'], N); await fadeTo(1, 0.3); s.team.forEach(restore); sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'torf_laden') { await laden(G, N); return true; }
  if (n.id === 'torf_wirtin') { await say('Gesa: Nasse Stiefel an den Ofen, Mythen auf die Decke. Ich mach das schon.', N); await fadeTo(1, 0.3); s.team.forEach(restore); s.respawn = { map: 'moorgasthof', x: 4, y: 5 }; sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); return true; }
  if (n.id === 'torf_kind') { await say(['Jorik: Ich hab den Moorahn gesehen! Na ja. Sein Geweih. Na ja. Einen Ast. Aber er hat sich bewegt!'], N); return true; }
  if (n.id === 'torf_alte') { await say(['Hilke: Als ich klein war, stand die Nebelhalle noch draußen im Moor. Dann ist das Moor gewandert. Jetzt steht sie hier.', 'Hilke: Wir haben nie gefragt, ob die Halle zu uns kam oder wir zu ihr.'], N); return true; }
  if (n.id === 'wilrun') { const f = s.flags;
    if (f.wilrun === 'fertig') { await say(s.caught.moorahn ? 'Wilrun: Er geht mit dir. Sechzig Jahre habe ich ihn gezeichnet, und er sieht dich an wie einen alten Bekannten. Pass gut auf ihn auf.' : 'Wilrun: Nimm die Lockbeeren nicht mit in den Kranz. Er mag es nicht, wenn man ihn für hungrig hält.', N); return true; }
    if (!f.wilrun) { f.wilrun = 'offen'; await say(['Wilrun: Du willst zum Moorahn. Alle wollen zum Moorahn. Die meisten kommen mit nassen Füßen zurück und reden von einem Ast.', 'Wilrun: Ich zeichne ihn seit sechzig Jahren. Er kommt nur, wenn das Moor ruhig ist. Dafür brauche ich Lockbeeren – drei Stück, für die Irrlichter, damit sie die Wege freigeben.', 'Wilrun: Bring sie mir, dann sage ich dir, was ich weiß.'], N); return true; }
    if ((s.bag.lockbeere || 0) < 3) { await say(`Wilrun: Drei Lockbeeren. Du hast ${s.bag.lockbeere || 0}. Enno im Laden führt welche.`, N); return true; }
    s.bag.lockbeere -= 3;
    f.wilrun = 'fertig';
    sfx.get();
    await say(['Wilrun streut die Beeren aus dem Fenster. Draußen über dem Teich tanzen drei kleine Lichter – und verschwinden Richtung Süden.', 'Wilrun: Er liegt im Kristallkranz am Ende der Schlucht. Er kämpft nicht aus Zorn. Er prüft, ob du bleibst.', 'Wilrun: Schwäche ihn, bis er langsamer atmet, und lass ihn einschlafen, wenn du kannst. Im Schlaf vertraut er. Und nimm das – es ist für Wesen wie ihn gemacht.'], N);
    await G.give('sternsiegel', 2, true);
    await G.give('schlummersiegel', 3, true);
    return true;
    }
  if (n.id === 'tovin_moor') { const f = s.flags;
    if (!f.raeuber) { if (!f.tovinMoor) { f.tovinMoor = true; await say(['Tovin: Da bist du ja! Ich bin seit drei Tagen hier. Rate, wer noch hier ist.', 'Tovin: Zwei von Helix. Keine Wachen – Abtrünnige. Sie brechen in der Schlucht Kristalle aus dem Kranz und verkaufen sie nach Glutheim.', 'Tovin: Allein komm ich nicht an beiden vorbei. Zu zweit schon. Geh zur Schlucht, ganz nach hinten. Wenn du sie ansprichst, bin ich da.'], N); } else await say('Tovin: Die Schlucht, ganz hinten, kurz vor dem Kristallkranz. Sprich sie an – ich komme von der Seite.', N); return true; }
    if (!await ask('Tovin: Das war gut. Richtig gut. Lust auf eine Runde Doppeltraining? Du und ich gegen zwei aus dem Dorf.', N)) return true;
    const L = Math.max(20, Math.min(70, Math.round(s.team.reduce((a, m) => a + m.lvl, 0) / s.team.length))), pool = ['sumpfling', 'nebelkranich', 'torfkroete', 'kristallkaefer', 'zwickling', 'hoppling', 'dornschrecke', 'zischwicht'], pick = () => pool[Math.floor(Math.random() * pool.length)];
    const win = await G.duel({ name: 'Die Torfstedter', look: 'ranger', double: true, team: [[pick(), L - 1], [pick(), L - 1], [pick(), L], [pick(), L]], partner: { name: 'Tovin', team: [['stromotter', L], ['sturmfalke', L]] }, reward: 200 + L * 10, lose: 'Ihr zwei seid ja eingespielt!' });
    await say(win ? 'Tovin: Siehst du? Wie früher auf dem Dorfplatz. Nur dass wir jetzt gewinnen.' : 'Tovin: Hm. Nochmal. Aber erst nach dem Essen.', N);
    return true;
    }
  if (n.id === 'raeuber1' || n.id === 'raeuber2') { const f = s.flags;
    if (!f.tovinMoor) { await say('Zwei Gestalten in abgerissenen Helix-Mänteln hebeln an einem Kristall. Sie beachten dich nicht – noch nicht. Allein gegen beide? Vielleicht weiß in Torfstedt jemand Rat.'); return true; }
    await say(['Räuber: He! Verzieh dich, das hier ist Privatgelände. Seit heute.', 'Hinter dir knirscht Geröll. Tovin steht da, außer Atem, grinsend.', 'Tovin: Privatgelände? Der Kranz gehört dem Moorahn. Und der schläft schlecht, wenn man an seinem Bett sägt.'], N);
    if (!await G.duel({ name: 'Die Kristallräuber', look: 'helix', double: true, team: [['blitzmarder', 30], ['schlackenbock', 30], ['russfalter', 31], ['aschmolch', 32]], partner: { name: 'Tovin', team: [['stromotter', 31], ['sturmfalke', 31]] }, reward: 1800, lose: 'Schon gut, schon gut! Wir gehen ja!' })) return true;
    f.raeuber = true;
    G.world.npcs = G.world.npcs.filter(x => !x.id.startsWith('raeuber'));
    sfx.get();
    await say(['Die beiden lassen ihr Werkzeug fallen und verschwinden Richtung Moor.', 'Tovin hebt einen losgebrochenen Kristall auf und legt ihn vorsichtig zurück in den Kranz.', 'Tovin: Weißt du, was komisch ist? Früher hätte ich die Dinger eingesteckt. Hier, das haben sie verloren. Ich warte in Torfstedt – falls du mal trainieren willst.'], { name: 'Tovin' });
    await G.give('glanzsiegel', 3, true);
    await G.give('felsstein', 1, true);
    G.autosave();
    return true;
    }
  if (n.id === 'moorahn') { await say(['Im Kristallkranz liegt etwas Großes. Moos, Geweih, zwei Augen wie Laternen im Nebel.', 'Der Moorahn hebt den Kopf. Er sieht nicht überrascht aus. Er sieht aus, als hätte er gewartet.']); if (!await ask('Trittst du in den Kranz?')) return true; const m = mkMon('moorahn', 50); const r = await G.fight({ foes: [m], wild: true, epic: true }); if (r === 'catch') { await say('Der Moorahn senkt das Geweih, bis es deine Stirn berührt. Dann folgt er dir, als wäre es nie anders gewesen.'); G.world.npcs = G.world.npcs.filter(x => x.id !== 'moorahn'); } else if (r === 'win') await say('Der Moorahn legt sich wieder hin. Er wird da sein, wenn du zurückkommst. Er hat Zeit.'); return true; }
  return false;
}
