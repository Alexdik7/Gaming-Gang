// Nachspiel (nach dem Abspann): Hüterprüfung – Rückkämpfe gegen den Rat von Glutheim und Maelis – und der Ruf der drei Wächter (fangbar).
import { say, ask, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait } from '../engine.js';
import { mkMon, restore } from '../data/mon.js';
import { SPECIES } from '../data/data.js';

const MEISTER = {
  krull: { name: 'Bergmann Krull', look: 'smith', team: [['schlackenbock', 38], ['moosfels', 38], ['magmalurch', 39], ['gipfelbock', 40]], reward: 2400, lose: 'Hrmpf! Der Berg hat schon schlechter verloren.', pre: 'Krull: Die Hüterprüfung? Dann zeig, ob du seit dem Rat härter geworden bist. Ich bin es.' },
  hedda: { name: 'Schmiedin Hedda', look: 'smith', team: [['glutgeist', 39], ['aschenschwinge', 39], ['schmelzhirsch', 40], ['sonnenfuchs', 41]], reward: 2600, lose: 'Sauber geschmiedet, dein Team. Kein Riss, keine Naht.', pre: 'Hedda: Maelis schickt dich? Gut. Feuer prüft ehrlich. Meine Esse ist heiß.' },
  voss: { name: 'Händler Voss', look: 'kron', team: [['schattenmarder', 40], ['gewitterrochen', 40], ['leuchtmeduse', 41], ['tiefenotter', 41], ['mondkauz', 42]], reward: 4000, lose: 'Ein Verlust. Ich verbuche ihn als Lehrgeld – meines.', pre: 'Voss: Eine Prüfung ohne Einsatz ist ein Spaziergang. Ich setze viertausend. Sie setzen Ihren Ruf.' },
};
const WAECHTER = { aussenposten: ['sturmgroll', 'Über dem Außenposten ballt sich eine einzelne Wolke. Sturmgroll, der Bote des Sturmwächters, steht auf dem Grat und sieht dich an.'], plattform: ['maregon', 'Das Meer um die Plattform wird spiegelglatt. Maregon, der Bote des Flutwächters, taucht lautlos auf.'], hohlweg: ['ignarok', 'Der Fels im Hohlweg ist warm. Ignarok, der Bote des Glutwächters, wartet dort, wo der Weg sich teilt.'] };
const done = f => ['krull', 'hedda', 'voss'].filter(k => f['liga_' + k]).length;

export function goal(s) {
  const f = s.flags; if (!f.kap3) return null;
  // Wer die Geschichte ohne Orden beendet hat, wird zuerst zu den Hallen geschickt – die Hüterprüfung (Level 45) wäre sonst ein zu großer Sprung
  const hallen = [[5, 'Rankenhalle von Malve', 'am Lindenpfad (neben der Station)', 8], [1, 'Windhalle von Ylva', 'in Erlenfurt', 12], [6, 'Funkenhalle von Tjark', 'am Küstenweg (gelbes Dach im Nordosten)', 14], [2, 'Gezeitenhalle von Korv', 'in Salzwacht', 17], [7, 'Felsenhalle von Gunda', 'im Hohlweg südlich von Lindenhain', 21], [3, 'Schlackenhalle von Ebba', 'in Glutheim', 25], [4, 'Nebelhalle von Runhild', 'in Torfstedt (vom Nebelmoor aus nach Osten)', 30], [8, 'Kristallhalle von Lioba', 'in der Kristallschlucht (südlich des Nebelmoors)', 32]], offen = hallen.filter(h => !f['orden_' + h[0]]).map(h => h.slice(1)), top = Math.max(0, ...s.team.map(m => m.lvl));
  if (!f.liga && offen.length) return { t: `Nach der Geschichte – Hallen (${8 - offen.length}/8)`, d: `Die Geschichte ist erzählt, Vaelis bleibt offen. Nächstes Ziel: die ${offen[0][0]} ${offen[0][1]}, Gegner um Level ${offen[0][2]}. Mit allen acht Orden nimmt Maelis in Lindenhain die Hüterprüfung ab (Level 40).` };
  if (!f.liga) return { t: 'Nach der Geschichte', d: 'Hüterin Maelis im Hüterhaus von Lindenhain hat noch etwas mit dir vor.' };
  if (!f.erz) return done(f) < 3 ? { t: `Die Hüterprüfung (${done(f)}/3)`, d: 'Fordere in Glutheim Krull, Hedda und Voss zum Rückkampf. Ihre Teams sind jetzt um Level 40.' } : { t: 'Die letzte Prüfung', d: 'Kehre zu Hüterin Maelis nach Lindenhain zurück. Sie prüft dich selbst.' };
  const n = Object.values(WAECHTER).filter(w => s.caught[w[0]]).length;
  if (n < 3) return { t: `Der Ruf der Wächter (${n}/3)`, d: 'Die Boten der drei Wächter erwarten dich: am Außenposten über Erlenfurt, an der Plattform auf See und im Hohlweg vor Glutheim.' };
  return { t: 'Erzhüter von Vaelis', d: 'Alle Prüfungen sind bestanden, die Boten haben einen Bund mit dir geschlossen. Vervollständige das Sammelbuch.' };
}
export async function talk(G, n) {
  const s = G.state, f = s.flags, N = { name: n.name }; if (!f.kap3) return false;
  if (n.id === 'maelis') {
    if (!f.liga && [1, 2, 3, 4, 5, 6, 7, 8].some(i => !f['orden_' + i])) { if (f.ligaHinweis) return false; f.ligaHinweis = 1; const n = [1, 2, 3, 4, 5, 6, 7, 8].filter(i => f['orden_' + i]).length; await say([`Maelis: Die Hüterprüfung ist für Hüter mit allen acht Orden von Vaelis. Du trägst ${n === 0 ? 'keinen' : n}.`, 'Maelis: Geh durch die Hallen. Jede bringt dir etwas bei, das ich dir nicht beibringen kann. Dann komm wieder.'], N); return true; }
    if (!f.liga) { f.liga = true; await say(['Maelis: Da bist du ja. Setz dich nicht – ich habe Arbeit für dich.', 'Maelis: Früher gab es in Vaelis den Rang des Erzhüters. Wer ihn trug, durfte den Boten der Wächter gegenübertreten, ohne dass der Himmel einstürzt.', 'Maelis: Die Prüfung ist alt und einfach: Besiege die drei Stimmen des Rats von Glutheim. Sie haben seit dem Sommer trainiert. Danach mich.', 'Maelis: Nimm das mit. Du wirst es brauchen.'], N); await G.give('heilkraut', 3, true); await G.give('aethertrank', 2, true); return true; }
    if (f.erz) return false;
    if (done(f) < 3) { await say(`Maelis: ${done(f)} von drei. Glutheim liegt nur einen Pfiff auf der Sturmpfeife entfernt.`, N); return true; }
    if (!await ask('Maelis: Drei von drei. Dann bleibt nur noch eine alte Frau mit ihren Mythen. Bereit?', N)) return true;
    if (!await G.duel({ name: 'Hüterin Maelis', look: 'maelis', team: [['urwaldhirsch', 44], ['sturmfalke', 44], ['flutross', 45], ['rankenwyrm', 45], ['mondbarsch', 46], ['sonnenfuchs', 47]], reward: 6000, lose: 'So. Jetzt darf ich endlich in Ruhe Tee trinken.' })) return true;
    f.erz = true; sfx.get(); await fadeTo(1, 0.2, '#fff8d0'); await fadeTo(0, 0.9, '#fff8d0');
    await say(['Maelis nimmt eine Spange aus einer Schublade, die seit Jahrzehnten niemand geöffnet hat.', `Maelis: ${s.name}, Erzhüter von Vaelis. Deine Großmutter war die Letzte, die das hören durfte.`, 'Maelis: Die Boten wissen es bereits. Sturmgroll am Außenposten, Maregon an der Plattform, Ignarok im Hohlweg. Sie werden dich prüfen – und wenn du willst, mit dir gehen.'], N);
    await G.give('waechtersiegel', 1, true); await G.give('glanzsiegel', 10, true); await G.give('echosiegel', 5, true); G.autosave(); return true;
  }
  if (n.id === 'alma') return turm(G, N);
  if (n.id === 'okan2' && f.erz && !f.geschwister) { if (!await ask('Okan: Erzhüter, hm? Hedda und ich haben eine Wette laufen, wer von uns dich eher ins Schwitzen bringt. Wir treten ZUSAMMEN an – zwei gegen zwei. Traust du dich?', N)) return false; if (await G.duel({ name: 'Okan und Hedda', look: 'smith', double: true, team: [['schmelzhirsch', 45], ['glutgeist', 45], ['brandungskrabbe', 46], ['sonnenwaran', 46], ['magmalurch', 47], ['aschenschwinge', 47]], reward: 5000, lose: 'Unentschieden zwischen uns beiden – du hast uns beide geschlagen.' })) { f.geschwister = true; await say('Okan drückt dir etwas Schweres in die Hand, noch warm von der Esse.', N); await G.give('kraftband', 1, true); await G.give('sternsiegel', 2, true); } return true; }
  const M = MEISTER[n.id]; if (!M || !f.liga || f['liga_' + n.id]) return false;
  if (!await ask(M.pre + ' (Rückkampf beginnen?)', N)) return true;
  if (!await G.duel(M)) return true;
  f['liga_' + n.id] = true; await fadeTo(1, 0.3); s.team.forEach(restore); sfx.heal(); await wait(0.4); await fadeTo(0, 0.3); toast(`Hüterprüfung ${done(f)}/3 – dein Team wurde versorgt`); G.autosave(); return true;
}
export async function step(G, W) {
  const s = G.state, f = s.flags, w = WAECHTER[W.id]; if (!w) { W.nsAsk = null; return; } if (!f.erz || s.caught[w[0]] || W.nsAsk === W.id) return;
  W.nsAsk = W.id; W.busy = true;
  await say([w[1]]);
  if (await ask('Stellst du dich dem Boten? (Er lässt sich mit einem Siegel binden.)')) { const m = mkMon(w[0], 55); const r = await G.fight({ foes: [m], wild: true, epic: true }); if (r === 'catch') await say(`${m.name} neigt den Kopf. Der Bund ist geschlossen.`); else if (r === 'win') await say(`${m.name} zieht sich zurück. Er wird wiederkommen, wenn du diesen Ort erneut betrittst.`); }
  W.busy = false;
}

// Halle der Stimmen (Kampfturm): Kämpfe in Serie ohne Heilung, Gegner werden jede Runde stärker. Rekord in state.turm.
const BOTEN = ['sturmgroll', 'maregon', 'ignarok'], NAMEN = ['Stollenwächter Brunn', 'Ratsdienerin Ilva', 'Schürfer Tamm', 'Hüterin Nele', 'Bote Arvid', 'Glutläuferin Sanne', 'Altknappe Wido', 'Kartenzeichnerin Jorun'];
async function turm(G, N) {
  const s = G.state;
  if (!await ask(`Alma: Die Halle der Stimmen steht dir offen. Kampf um Kampf, ohne Rast – bis du fällst oder genug hast. Dein Rekord: ${s.turm || 0} Siege. Antreten?`, N)) return false;
  const mode = await choose([{ label: 'Einzelkämpfe', right: `Rekord ${s.turm || 0}` }, { label: 'Doppelkämpfe', right: `Rekord ${s.turm2 || 0}`, desc: 'Zwei gegen zwei: Deine ersten beiden Mythen kämpfen gemeinsam.' }], { title: 'Halle der Stimmen', cancel: true, w: 190 });
  if (mode === null) return true;
  const dbl = mode === 1, key = dbl ? 'turm2' : 'turm';
  const pool = Object.keys(SPECIES).filter(k => !SPECIES[k].evo && !BOTEN.includes(k)); let r = 0;
  for (;;) {
    const size = (r >= 10 ? 5 : r >= 4 ? 4 : 3) + (dbl ? 1 : 0), lvl = Math.min(100, 42 + r * 2), team = [];
    while (team.length < size) { const k = pool[Math.floor(Math.random() * pool.length)]; if (!team.some(t => t[0] === k)) team.push([k, lvl + (team.length === size - 1 ? 1 : 0)]); }
    if (!await G.duel({ name: NAMEN[r % NAMEN.length], look: r % 2 ? 'smith' : 'kron', team, double: dbl, reward: 300 + r * 120, lose: 'Die Halle hat gesprochen.' })) break;
    r++; if (r > (s[key] || 0)) s[key] = r;
    if (r % 5 === 0) { await say(`Alma: ${r} Siege in Folge. Die Halle ehrt das.`, N); await G.give(r % 10 === 0 ? 'sternsiegel' : 'glanzsiegel', r % 10 === 0 ? 1 : 3, true); }
    if (!await ask(`Sieg ${r}! Rekord: ${s[key]}. Die nächsten Gegner sind um Level ${Math.min(100, 42 + r * 2)}. Weiterkämpfen (ohne Heilung)?`, N)) { await say('Alma: Klug, wer weiß, wann er geht. Komm wieder.', N); break; }
  }
  G.autosave(); return true;
}
