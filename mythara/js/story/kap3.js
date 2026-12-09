// Kapitel 3, Teil 1: Windreise, Felsbrecher, Hohlweg, Glutheim und der Rat.
// Das Ende von Kapitel 2 (pumpe7) bringt je einen anderen Ratsherrn schon auf deine Seite; Logbuch und Tovin verändern die Bedingungen der übrigen.
import { say, ask, choose, toast } from '../ui/ui.js';
import { E, sfx, wait, fadeTo } from '../engine.js';
import { mkMon, restore } from '../data/mon.js';
import { ITEMS } from '../data/data.js';
import { rep, shop2 } from './kap1b.js';
import * as K6 from './kap3b.js';

export function goal(s) {
  const f = s.flags; if (!f.kap2) return null;
  if (!f.reise) return { t: 'Der dritte Wächter', d: 'Maelis im Hafenamt von Salzwacht hat etwas für die weite Reise.' };
  if (!f.brecher) return { t: 'Zurück nach Hause', d: 'Reise nach Lindenhain (SELECT → Windreise) und sprich mit Dorfälteste Runa.' };
  if (!f.glutheim && !f.orden_7 && s.map === 'hohlweg') return { t: 'Die Felsenhalle', d: 'Die Torwache von Glutheim will den Felsenorden sehen. Die Felsenhalle steht auf halbem Weg im Hohlweg, östlich der Straße. Thema: Fels – Gegner um Level 19 bis 21.' };
  if (!f.glutheim) return { t: 'Der alte Hohlweg', d: 'Zerschlage die Felsen am Südausgang von Lindenhain (davor A drücken) und folge dem Hohlweg nach Süden.' };
  if (!f.rat) { const n = (f.hedda ? 1 : 0) + (f.krull ? 1 : 0) + (f.voss ? 1 : 0); return { t: `Der Rat von Glutheim (${n}/3)`, d: n >= 2 ? 'Du hast genug Stimmen. Sprich mit Ratsvorsteherin Alma im Ratshaus (goldenes Dach).' : 'Überzeuge mindestens zwei: Schmiedin Hedda (Schmiede), Bergmann Krull (Haus im Osten), Händler Voss (Ratshaus).' }; }
  const offenTor = s => [[3, 'Schlackenorden (Ebba, Glutheim)'], [4, 'Nebelorden (Runhild, Torfstedt – Windreise ins Nebelmoor, dann nach Osten)'], [8, f.raeuber ? 'Kristallorden (Lioba, Kristallschlucht – südlich des Nebelmoors)' : 'Kristallorden (Lioba, Kristallschlucht – vorher mit Tovin aus Torfstedt die Kristallräuber vertreiben)']].filter(([n]) => !f['orden_' + n]).map(x => x[1]);
  if (!f.zAnkunft && !f.kap3 && offenTor(s).length) return { t: `Die drei Schlösser (${3 - offenTor(s).length}/3)`, d: `Das Tor der Helix-Zentrale öffnet sich nur mit den Orden der drei Hallen des Südens. Es ${offenTor(s).length === 1 ? 'fehlt' : 'fehlen'}: ${offenTor(s).join(' · ')}.` };
  return K6.goal(s);
}
export function onMap(G, id) { if (id === 'glutheim') G.state.flags.glutheim = true; }
// Schnellreise-Ziele (SELECT → Windreise)
export const TRAVEL = [['lindenhain', 13, 12, 'Lindenhain'], ['erlenfurt', 16, 22, 'Erlenfurt'], ['salzwacht', 18, 14, 'Salzwacht'], ['glutheim', 16, 22, 'Glutheim']];

export async function step(G, W) {
  const s = G.state, f = s.flags, p = W.p;
  await K6.step(G, W); if (W.busy) return;
  if (W.id === 'glutheim' && !f.ghAnkunft && p.y <= 3) { f.ghAnkunft = true; W.busy = true; await ankunft(G, W); W.busy = false; }
}
async function ankunft(G, W) {
  const s = G.state, f = s.flags;
  await say(['Glutheim. Die Luft schmeckt nach Eisen und Schwefel. Über der Stadt ragt der Glutberg auf – und an seiner Flanke, wie ein Geschwür aus Glas und Stahl, die Zentrale des Konsortiums.', 'Auf dem Marktplatz streiten drei Leute so laut, dass niemand dich bemerkt.']);
  if (f.pumpe7 === 'kaputt') { await say(['Dann bemerkt dich doch jemand: ein breiter Mann mit Grubenlampe.', 'Krull: DU bist das! Die, die Pumpe 7 versenkt hat! Die Kumpel reden von nichts anderem. Meine Stimme im Rat hast du, bevor du den Mund aufmachst.'], { name: 'Bergmann Krull' }); f.krull = true; rep(G, 'freie', 1); await say('Aus einer Seitengasse lösen sich zwei Gestalten in Violett. Kopfgeld vergisst Helix nicht.'); sfx.enc(); await G.duel({ name: 'Helix-Jäger', look: 'helix', team: [['blitzmarder', 19], ['schlackenbock', 19], ['nachtkauz', 19]], reward: 600, lose: 'Die Zentrale kriegt dich. Früher oder später.' }); }
  else if (f.pumpe7 === 'umbau') { await say(['Ein Mann im guten Mantel dreht sich um und mustert dich.', 'Voss: Moment. Das Gezeitenwerk von Salzwacht – das waren Sie? Halber Ertrag, null Ärger, die Aktie steigt. Meine Stimme haben Sie. Ich liebe Leute, die rechnen können.'], { name: 'Händler Voss' }); f.voss = true; rep(G, 'helix', 1); }
  else { await say(['Eine Frau mit Lederschürze lässt den Hammer sinken.', 'Hedda: Du bist das Kind, das Pumpe 7 abgeschaltet hat. Sauber, ohne Knall, ohne Handel. Wer das Meer hören kann, hört auch den Berg. Meine Stimme hast du.'], { name: 'Schmiedin Hedda' }); f.hedda = true; rep(G, 'gilde', 1); }
  if (f.tovinAlly) await say(['Tovin: Hier bin ich Kurier gewesen. Drei Wochen. Ich kenn jeden, der im Rat sitzt – und was er hören will.'], { name: 'Tovin' });
}
// Vorab-Haken: Maelis (Windreise) und Runa (Felsbrecher)
export async function pre(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name }; if (!f.kap2) return false;
  if (n.id === 'maelis2' && !f.reise) { f.reise = true; await say(['Maelis: Die Glutberge liegen weit im Süden – hinter Lindenhain, hinter dem alten Hohlweg. Zu Fuß bist du Tage unterwegs.', 'Maelis: Nimm das. Eine Sturmpfeife. Die Falken der Gilde kennen ihren Ton und tragen dich zu jedem Ort, an dem du schon warst.', 'Maelis: Flieg heim. Runa hat etwas für dich, das deiner Großmutter gehört hat. Ohne das kommst du durch den Hohlweg nicht hindurch.'], N); await G.give('sturmpfeife', 1, true); toast('SELECT → Windreise'); return true; }
  if (n.id === 'elder' && f.reise && !f.brecher) { f.brecher = true; await say([`Runa: ${s.name}. Du bist gewachsen. Nicht in der Länge – in den Augen.`, 'Runa: Deine Großmutter ist den Hohlweg oft gegangen. Als die Felsen kamen, hat sie nur gelacht und das hier vom Haken genommen.', 'Runa: Ein Brechhorn. Halt es deiner Mythe hin, und sie weiß, was zu tun ist. Kein Stein im Weg bleibt, wo er ist.'], N); await G.give('brechhorn', 1, true); return say('Runa: Der Hohlweg beginnt am Südende des Dorfs. Grüß mir den Berg.', N); }
  return false;
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  switch (n.id) {
    case 'objekt14': return falke(G, n, W);
    case 'hedda': return hedda(G, N);
    case 'krull': return krull(G, N);
    case 'voss': return voss(G, N);
    case 'alma': return alma(G, N);
    case 'okan2': if (await schmiede(G, N)) return;
      return say(['Okan: Sieh an. Der Dornbusch-Schneider. Du bist weit gekommen für jemanden, der mit einer Rankenklinge angefangen hat.', 'Okan: Hedda ist meine Schwester. Sie schmiedet für Menschen, ich für Mythen. Wir reden seit zwanzig Jahren darüber, wer von uns den nützlicheren Beruf hat.', f.rat ? 'Okan: Der Rat hat gesprochen. Jetzt kommt der Teil, in dem das jemand der Zentrale beibringen muss.' : 'Okan: Im Berg bohren sie. Tag und Nacht. Der Glutwächter schläft darunter – noch.'], N);
    case 'falk': await say(['Falk: Brandmeister Falk, Aschenwacht. Wir sind die Gilde hier oben – sechs Leute und ein Löschwagen.', f.rat ? 'Falk: Ruh dich aus, solange du kannst.' : 'Falk: Ohne Ratsbeschluss darf niemand durchs Zentraltor. Auch wir nicht. Also sammle Stimmen.'], N);
    await fadeTo(1, 0.3);
    s.team.forEach(restore);
    sfx.heal();
    await wait(0.5);
    await fadeTo(0, 0.3);
    return toast('Dein Team ist ausgeruht.');
    case 'wirt3': await say(['Burga: Willkommen im Kessel! Heißes Quellwasser, heiße Suppe, kalte Betten. Zwei von drei ist nicht schlecht.'], N);
    s.respawn = { map: 'gh_gasthof', x: 5, y: 5 };
    await fadeTo(1, 0.3);
    s.team.forEach(restore);
    sfx.heal();
    await wait(0.5);
    await fadeTo(0, 0.3);
    return toast('Dein Team ist ausgeruht.');
    case 'haendler3': return shop2(G, N);
    case 'tovin_gh': return say(f.rat ? ['Tovin: Morgen gehen wir rein. Durchs Haupttor oder durch den Keller, mir egal. Hauptsache zusammen.'] : ['Tovin: Voss hört nur auf Zahlen. Hedda nur auf das, was sie mit eigenen Augen sieht. Und Krull respektiert genau eine Sache: dass man stehen bleibt, wenn er schubst.'], N);
    case 'gh_kind': return say(['Mila: Nachts glüht der Berg jetzt auch ohne Ausbruch. Mama sagt, das ist die Bohrung. Ich sag, er hat Fieber.'], N);
    case 'gh_alter': return say(['Ruprecht: Die Zentrale zahlt die Schule, den Brunnen, die Straße. Und der halbe Ort arbeitet dort.', 'Ruprecht: Wenn der Rat gegen Helix stimmt, wovon leben wir dann? Wenn er dafür stimmt – wo leben wir dann?'], N);
    case 'gh_wache': return say(f.rat ? ['Torwache: Ratsbeschluss liegt vor. Das Tor ist offen. Viel Glück da drin – das meine ich ernst.'] : ['Torwache: Zentralgelände. Ohne Beschluss des Rats von Glutheim kommt hier niemand durch – so steht es im Pachtvertrag, und daran hält sich sogar die Generaldirektorin.'], N);
  }
  return K6.talk(G, n, W);
}
// Folge aus Kapitel 1: der verkaufte Falke
async function falke(G, n, W) {
  const s = G.state, f = s.flags;
  await say(['Auf einem Felsvorsprung sitzt ein Sturmfalke. Ausgewachsen jetzt. Am Bein glänzt noch der Ring: HX-14.', 'Er erkennt dich. Er fliegt nicht weg. Er wartet, was du tust.']);
  const c = await choose([{ label: 'Den Ring abnehmen', desc: 'Langsam die Hand ausstrecken. Wenn er es zulässt, ist er frei – wirklich frei.' }, { label: 'Ihn rufen', desc: 'Ihn bitten mitzukommen. Nach allem, was war.' }, { label: 'Weitergehen' }], { title: 'Objekt 14', w: 180 });
  if (c === 2 || c === null) return;
  f.falkeWild = false; f.falkeEnde = c === 0 ? 'frei' : 'bund';
  if (c === 0) { await say(['Er hält still. Der Ring fällt zwischen die Steine. Der Falke sieht ihm nach, dann dir ins Gesicht – und stößt sich ab.', 'Er kreist einmal über dir. Kein Dank. Aber auch kein Schrei mehr.']); s.bag.falkenring = 1; rep(G, 'freie', 1); }
  else { await say(['Du rufst. Er legt den Kopf schief. Lange.', 'Dann landet er vor dir auf dem Weg – nicht auf deiner Schulter. So weit ist er noch nicht. Aber er kommt mit.']); const m = mkMon('sturmfalke', 20); (s.team.length < 6 ? s.team : s.box).push(m); s.caught.sturmfalke = s.seen.sturmfalke = 1; sfx.get(); toast('Sturmfalke begleitet dich.'); }
  await fadeTo(1, 0.2); W.npcs = W.npcs.filter(x => x !== n); await fadeTo(0, 0.2);
}
async function hedda(G, N) {
  const s = G.state, f = s.flags;
  if (f.rat) return say(['Hedda: Beschlossen ist beschlossen. Jetzt muss es nur noch jemand durchsetzen. Rate, wen ich meine.'], N);
  if (f.hedda) return say(['Hedda: Meine Stimme hast du. Sag Alma, sie soll aufhören zu zählen und anfangen abzustimmen.'], N);
  if (f.logbuch === 'helix' && !f.suehne) { await say(['Hedda: Ich weiß, was in Salzwacht mit dem Logbuch der „Möwe“ passiert ist. So was spricht sich herum, auch bergauf.', 'Hedda: 1500 Kronen Schweigegeld. Mit jemandem, der das genommen hat, rede ich nicht über den Berg.'], N); if (!await ask('Hedda: Gib 500 davon den Familien der „Möwe“. Ich sorge dafür, dass es ankommt. Dann reden wir. (Du hast ' + s.money + '.)', N)) return; if (s.money < 500) return say('Hedda: Nicht mal das hast du noch übrig.', N); s.money -= 500; f.suehne = true; rep(G, 'gilde', 1); return say('Hedda: Gut. Das macht es nicht ungeschehen. Aber es ist ein Anfang.', N); }
  if (!f.hedda1) { f.hedda1 = true; await say(['Hedda: Schmiedin Hedda. Ich sitze im Rat, seit mein Vater nicht mehr sitzen kann.', 'Hedda: Alle erzählen mir, der Berg leidet. Oder er leidet nicht. Ich glaub nur, was ich sehe. Im Hohlweg leben Glutlinge – kleine Dinger, die von der Wärme des Bergs zehren.', 'Hedda: Bring mir einen. Nicht tot, nicht im Käfig – einen, der mit dir geht. Dann seh ich selbst, wie es ihm geht.']); }
  if (!s.team.some(m => m.sp === 'glutling')) return say('Hedda: Ein Glutling in deinem Team. Sie leben im hohen Gras des Hohlwegs. Dann reden wir.', N);
  f.hedda = true; sfx.cry(700);
  return say(['Hedda nimmt den Glutling auf die schwielige Hand. Er flackert. Zu schnell. Viel zu schnell.', 'Hedda: Der friert. Ein Feuerwesen, das friert. Die Bohrung zieht ihm die Wärme unter den Füßen weg.', 'Hedda: Meine Stimme hast du. Und sag Voss, er soll sich seine Zahlen sonst wohin stecken.'], N);
}
async function krull(G, N) {
  const s = G.state, f = s.flags;
  if (f.rat) return say(['Krull: Der Rat hat gesprochen. Die Kumpel stehen bereit – wofür auch immer.'], N);
  if (f.krull) return say(['Krull: Meine Stimme steht. Krull kippt nicht um.'], N);
  await say(['Krull: Bergmann Krull. Ich spreche im Rat für die, die unter Tage sind. Dreihundert Mann.', 'Krull: Jeder kommt her und will meine Stimme. Die Gilde mit Paragrafen, Helix mit Lohnzetteln. Ich hab eine einfachere Probe.']);
  if (!await ask('Krull: Du und ich, drei gegen drei. Wer stehen bleibt, hat recht. Einverstanden?', N)) return;
  if (!await G.duel({ name: 'Bergmann Krull', look: 'smith', team: [['schlackenbock', 19], ['moosfels', 19], ['aschmolch', 20]], reward: 700, lose: 'Hrmpf. Du bleibst stehen. Gut.' })) return;
  f.krull = true;
  rep(G, 'freie', 1);
  return say(['Krull: Wer so kämpft, redet keinen Unsinn. Meine Stimme hast du.', 'Krull: Und falls der Rat nichts taugt: Die alten Stollen führen bis unter die Zentrale. Sag nur ein Wort.'], N);
}
async function voss(G, N) {
  const s = G.state, f = s.flags;
  if (f.rat) return say(['Voss: Ein Beschluss ist auch nur ein Vertrag. Mal sehen, wer ihn bricht.'], N);
  if (f.voss) return say(['Voss: Meine Stimme ist notiert. Ich erwarte Dividende.'], N);
  if (!f.voss1) { f.voss1 = true; await say(['Voss: Händler Voss. Ich vertrete im Rat das Einzige, was in Glutheim nie lügt: die Bilanz.', 'Voss: Helix zahlt Pacht. Wer will, dass ich gegen meinen besten Kunden stimme, muss mir zeigen, dass es sich rechnet.']); }
  if (f.tovinAlly) { await say(['Tovin legt einen Stapel Lieferscheine auf den Tisch.', 'Tovin: Die hab ich selbst ausgetragen. Schlackeentsorgung, dreifacher Satz, Empfänger „unbekannt“. Rechnen Sie mal nach, wer das am Ende bezahlt, wenn der Berg hustet.', 'Voss wird blass. Dann greift er zur Feder.'], N); f.voss = true; return say('Voss: Meine Stimme. Und kein Wort darüber, woher ich die Zahlen habe.', N); }
  if ((s.rep.helix || 0) >= 3) { await say('Voss: Das Konsortium selbst führt Sie als verlässlich. Wenn sogar Helix Ihnen traut, kann ich es mir leisten.', N); f.voss = true; return; }
  if (!await ask(`Voss: 800 Kronen in die Stadtkasse – als Sicherheit, falls Helix die Pacht kürzt. Dann stimme ich mit Ihnen. (Du hast ${s.money}.)`, N)) return;
  if (s.money < 800) return say('Voss: Zahlen lügen nicht. Ihre sind zu klein.', N);
  s.money -= 800; f.voss = true; sfx.get(); return say('Voss: Verbucht. Meine Stimme gehört Ihnen – bis zur nächsten Bilanz.', N);
}
async function alma(G, N) {
  const s = G.state, f = s.flags, n = (f.hedda ? 1 : 0) + (f.krull ? 1 : 0) + (f.voss ? 1 : 0);
  if (f.rat) return say({ gilde: ['Alma: Durchsuchung, mit Siegel und Protokoll. Brandmeister Falk führt, du gehst mit. Das Tor ist offen.'], helix: ['Alma: Schlichtung. Die Generaldirektorin hat zugesagt, dich zu empfangen. Du gehst als Gast durchs Haupttor.'], freie: ['Alma: Streik. Die Stollen stehen still, die Kumpel stehen vor dem Tor. Und du gehst durch die alten Gänge, sagt Krull.'] }[f.rat], N);
  if (n < 2) return say(['Alma: Ratsvorsteherin Alma. Ich zähle Stimmen, ich mache sie nicht.', `Alma: Für einen Beschluss brauchst du zwei der drei Ratsleute hinter dir. Im Moment sind es ${n}. Hedda findest du in der Schmiede, Krull im Haus am Osthang, Voss sitzt gleich dort drüben.`], N);
  await say([`Alma: ${n} von drei. Das reicht. Dann stell deinen Antrag – und überleg ihn dir gut. Glutheim lebt mit dem Ergebnis, lange nachdem du weitergezogen bist.`], N);
  const opts = [{ label: 'Durchsuchung der Zentrale', k: 'gilde', desc: 'Die Aschenwacht geht mit Ratssiegel durchs Tor. Rechtlich sauber. Helix hat Zeit, Dinge verschwinden zu lassen.' }, { label: 'Schlichtung mit Helix', k: 'helix', desc: 'Du trittst als Gesandter des Rats vor die Generaldirektorin. Kein Kampf am Tor – aber du spielst nach ihren Regeln.' }, { label: 'Streik der Bergleute', k: 'freie', desc: 'Dreihundert Kumpel legen die Arbeit nieder, du gehst durch die alten Stollen. Schnell und hart. Die Stadt verliert sofort ihren Lohn.' }, { label: 'Noch nicht' }];
  const c = await choose(opts, { title: 'Dein Antrag an den Rat', w: 190 }), k = opts[c ?? 3].k; if (!k) return;
  f.rat = k; sfx.get(); E.shake = 0.3;
  await say([{ gilde: 'Alma schlägt mit dem Hammer auf den Tisch. „Der Rat von Glutheim ordnet die Durchsuchung der Zentrale an.“', helix: 'Alma schlägt mit dem Hammer auf den Tisch. „Der Rat von Glutheim entsendet eine Schlichterin zur Generaldirektion.“', freie: 'Alma schlägt mit dem Hammer auf den Tisch. „Der Rat von Glutheim stellt fest: Ab morgen ruht die Arbeit im Berg.“' }[k], f.hedda && f.krull && f.voss ? 'Einstimmig. Selbst Alma sieht überrascht aus.' : 'Zwei Hände gehen hoch. Die dritte bleibt unten – und ihr Besitzer verlässt wortlos den Saal.']);
  rep(G, k === 'gilde' ? 'gilde' : k === 'helix' ? 'helix' : 'freie', 2); if (k === 'freie') rep(G, 'helix', -2); if (k === 'helix') rep(G, 'freie', -1);
  await say(['Durch das Fenster siehst du die Zentrale. In einem der oberen Stockwerke geht ein Licht an. Jemand hat den Beschluss schon gehört.', 'Unter deinen Füßen zittert der Boden. Ganz leicht. Als würde sich etwas im Schlaf umdrehen.', 'Das Tor der Zentrale – das violette Gebäude im Süden von Glutheim – steht jetzt offen.']);
  G.autosave();
}

// Siegelschmiede: Okan schleift Siegelsteine zu besonderen Siegeln um
const SCHMIEDE = [['schlummersiegel', 2, 100], ['kettensiegel', 3, 150], ['schwersiegel', 3, 180], ['sternsiegel', 5, 400]];
async function schmiede(G, N) {
  const s = G.state; if (!await ask('Okan: Ich schleife auch Siegel um. Bring Siegelsteine und etwas Geld mit – den Rest macht die Esse. Soll ich?', N)) return false;
  for (;;) { const c = await choose(SCHMIEDE.map(([k, n, g]) => ({ label: ITEMS[k].n, right: `${n} Steine + ${g}` })), { title: `Siegelschmiede · ${s.bag.siegelstein || 0} Steine · ${s.money} Geld`, cancel: true, w: 200 }); if (c === null) return true;
    const [k, n, g] = SCHMIEDE[c]; if ((s.bag.siegelstein || 0) < n || s.money < g) { sfx.bump(); toast('Dafür fehlen dir Siegelsteine oder Geld.'); continue; }
    s.bag.siegelstein -= n; s.money -= g; await G.give(k, 1, true); }
}
