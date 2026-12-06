// Nachspiel (nach dem Abspann): Hüterprüfung – Rückkämpfe gegen den Rat von Glutheim und Maelis – und der Ruf der drei Wächter (fangbar).
import { say, ask, toast } from '../ui/ui.js';
import { sfx, fadeTo, wait } from '../engine.js';
import { mkMon, restore } from '../data/mon.js';

const MEISTER = {
  krull: { name: 'Bergmann Krull', look: 'smith', team: [['schlackenbock', 44], ['moosfels', 44], ['magmalurch', 45], ['gipfelbock', 46]], reward: 2400, lose: 'Hrmpf! Der Berg hat schon schlechter verloren.', pre: 'Krull: Die Hüterprüfung? Dann zeig, ob du seit dem Rat härter geworden bist. Ich bin es.' },
  hedda: { name: 'Schmiedin Hedda', look: 'smith', team: [['glutgeist', 45], ['aschenschwinge', 45], ['schmelzhirsch', 46], ['sonnenfuchs', 47]], reward: 2600, lose: 'Sauber geschmiedet, dein Team. Kein Riss, keine Naht.', pre: 'Hedda: Maelis schickt dich? Gut. Feuer prüft ehrlich. Meine Esse ist heiß.' },
  voss: { name: 'Händler Voss', look: 'kron', team: [['schattenmarder', 46], ['gewitterrochen', 46], ['leuchtmeduse', 47], ['tiefenotter', 47], ['mondkauz', 48]], reward: 4000, lose: 'Ein Verlust. Ich verbuche ihn als Lehrgeld – meines.', pre: 'Voss: Eine Prüfung ohne Einsatz ist ein Spaziergang. Ich setze viertausend. Sie setzen Ihren Ruf.' },
};
const WAECHTER = { aussenposten: ['sturmgroll', 'Über dem Außenposten ballt sich eine einzelne Wolke. Sturmgroll, der Bote des Sturmwächters, steht auf dem Grat und sieht dich an.'], plattform: ['maregon', 'Das Meer um die Plattform wird spiegelglatt. Maregon, der Bote des Flutwächters, taucht lautlos auf.'], hohlweg: ['ignarok', 'Der Fels im Hohlweg ist warm. Ignarok, der Bote des Glutwächters, wartet dort, wo der Weg sich teilt.'] };
const done = f => ['krull', 'hedda', 'voss'].filter(k => f['liga_' + k]).length;

export function goal(s) {
  const f = s.flags; if (!f.kap3) return null;
  if (!f.liga) return { t: 'Nach der Geschichte', d: 'Hüterin Maelis im Hüterhaus von Lindenhain hat noch etwas mit dir vor.' };
  if (!f.erz) return done(f) < 3 ? { t: `Die Hüterprüfung (${done(f)}/3)`, d: 'Fordere in Glutheim Krull, Hedda und Voss zum Rückkampf. Ihre Teams sind jetzt um Level 45.' } : { t: 'Die letzte Prüfung', d: 'Kehre zu Hüterin Maelis nach Lindenhain zurück. Sie prüft dich selbst.' };
  const n = Object.values(WAECHTER).filter(w => s.caught[w[0]]).length;
  if (n < 3) return { t: `Der Ruf der Wächter (${n}/3)`, d: 'Die Boten der drei Wächter erwarten dich: am Außenposten über Erlenfurt, an der Plattform auf See und im Hohlweg vor Glutheim.' };
  return { t: 'Erzhüter von Vaelis', d: 'Alle Prüfungen sind bestanden, die Boten haben einen Bund mit dir geschlossen. Vervollständige das Sammelbuch.' };
}
export async function talk(G, n) {
  const s = G.state, f = s.flags, N = { name: n.name }; if (!f.kap3) return false;
  if (n.id === 'maelis') {
    if (!f.liga) { f.liga = true; await say(['Maelis: Da bist du ja. Setz dich nicht – ich habe Arbeit für dich.', 'Maelis: Früher gab es in Vaelis den Rang des Erzhüters. Wer ihn trug, durfte den Boten der Wächter gegenübertreten, ohne dass der Himmel einstürzt.', 'Maelis: Die Prüfung ist alt und einfach: Besiege die drei Stimmen des Rats von Glutheim. Sie haben seit dem Sommer trainiert. Danach mich.', 'Maelis: Nimm das mit. Du wirst es brauchen.'], N); await G.give('heilkraut', 3, true); await G.give('aethertrank', 2, true); return true; }
    if (f.erz) return false;
    if (done(f) < 3) { await say(`Maelis: ${done(f)} von drei. Glutheim liegt nur einen Pfiff auf der Sturmpfeife entfernt.`, N); return true; }
    if (!await ask('Maelis: Drei von drei. Dann bleibt nur noch eine alte Frau mit ihren Mythen. Bereit?', N)) return true;
    if (!await G.duel({ name: 'Hüterin Maelis', look: 'maelis', team: [['urwaldhirsch', 50], ['sturmfalke', 50], ['flutross', 51], ['rankenwyrm', 51], ['mondbarsch', 52], ['sonnenfuchs', 53]], reward: 6000, lose: 'So. Jetzt darf ich endlich in Ruhe Tee trinken.' })) return true;
    f.erz = true; sfx.get(); await fadeTo(1, 0.2, '#fff8d0'); await fadeTo(0, 0.9, '#fff8d0');
    await say(['Maelis nimmt eine Spange aus einer Schublade, die seit Jahrzehnten niemand geöffnet hat.', `Maelis: ${s.name}, Erzhüter von Vaelis. Deine Großmutter war die Letzte, die das hören durfte.`, 'Maelis: Die Boten wissen es bereits. Sturmgroll am Außenposten, Maregon an der Plattform, Ignarok im Hohlweg. Sie werden dich prüfen – und wenn du willst, mit dir gehen.'], N);
    await G.give('waechtersiegel', 1, true); await G.give('glanzsiegel', 10, true); await G.give('echosiegel', 5, true); G.autosave(); return true;
  }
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
