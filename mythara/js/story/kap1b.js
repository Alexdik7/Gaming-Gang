// Kapitel 1, zweite Hälfte: Pass, Erlenfurt, Außenposten. Frühere Entscheidungen (Falke, Pass, Ruf) verändern Gespräche, Kämpfe und das Ende.
import { say, ask, choose, toast } from '../ui/ui.js';
import { E, sfx, wait, fadeTo, tween } from '../engine.js';
import { T } from '../art/tiles.js';
import { SPECIES, HOLD_SHOP } from '../data/data.js';
import { mkMon, maxHp, restore } from '../data/mon.js';
import { aushang } from './extras.js';
import { beistand } from './hallen.js';

export const REP = { gilde: 'Hüter-Gilde', helix: 'Konsortium Helix', freie: 'Die Freien' };
export const rep = (G, k, n) => { G.state.rep[k] = (G.state.rep[k] || 0) + n; toast(`Ruf bei ${REP[k]} ${n > 0 ? '+' : ''}${n}`); };
const heal = async G => { await fadeTo(1, 0.3); G.state.team.forEach(restore); sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); };
const reload = W => W.load(W.id, W.p.x, W.p.y, W.p.dir);

export function goal(s) {
  const f = s.flags;
  if (!f.orden_5 && !f.erlenfurt) return { t: 'Die Rankenhalle', d: 'Ohne Orden lässt Hüter Jost niemanden an den Pass. Die Rankenhalle (grünes Dach) steht im Norden des Lindenpfads neben der Station. Thema: Flora.' };
  if (!f.pass) return { t: 'Der gesperrte Pass', d: f.jost ? 'Drei Angebote: Seile von Idun (Station), ein Sprengsatz von Brakk (Lindenhain) oder Okans geheimer Pfad.' : 'Hüter Jost bewacht den Weg nach Erlenfurt im Norden des Lindenpfads.' };
  if (!f.erlenfurt) return { t: 'Über den Grat', d: 'Folge dem Erlenpass nach Norden bis Erlenfurt.' };
  if (!f.zugang) return { t: 'Drei Stimmen', d: 'Sela (Gildenhalle), Vey (Helix-Station) und Soot (Keller hinter dem Dornbusch) – wer öffnet dir den Weg zum Außenposten?' };
  if (!f.kap1 && !f.orden_1) return { t: 'Die Windhalle', d: 'Die Wache lässt nur Träger des Windordens zum Außenposten. Die Windhalle von Hallenmeisterin Ylva steht in Erlenfurt. Thema: Sturm – Gegner um Level 10 bis 12.' };
  if (!f.kap1) return { t: 'Die Ätherpumpe', d: 'Der Außenposten liegt nördlich von Erlenfurt. Etwas Großes ist vom Berg gekommen.' };
  return null;
}
// Karte betreten
export function onMap(G, id) { const f = G.state.flags; if (id === 'erlenpass' && !f.pass) f.pass = 'frei'; if (id === 'erlenfurt') f.erlenfurt = true; }

// Trainer: Sichtlinie beim Schritt, sonst beim Ansprechen
async function fight(G, n, W) {
  const s = G.state, t = n.trainer, key = 't:' + n.id;
  if (s.flags[key] || t.skip?.(s)) return say(t.after, { name: n.name });
  sfx.enc(); await say(t.pre, { name: n.name });
  if (await G.duel({ ...t, name: n.name, look: n.look })) { s.flags[key] = true; await say(t.after, { name: n.name }); }
}
const DV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export async function step(G, W) {
  const s = G.state, f = s.flags, p = W.p;
  for (const n of W.npcs) { if (!n.trainer || !n.sight || f['t:' + n.id] || n.trainer.skip?.(s)) continue; const [dx, dy] = DV[n.dir]; for (let i = 1; i <= n.sight; i++) if (n.x + dx * i === p.x && n.y + dy * i === p.y) { W.busy = true; n.alert = 1; sfx.bump(); p.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[n.dir]; await wait(0.55); n.alert = 0;
      // Der Gegner läuft auf dich zu, bis er direkt vor dir steht
      for (let st = 1; st < i; st++) { const x0 = n.x, y0 = n.y; n.tx = x0 + dx; n.ty = y0 + dy; n.k = 0; n.moving = true; await tween(0.26, k => { n.px = (x0 + dx * k) * T; n.py = (y0 + dy * k) * T; n.ph = Math.floor(k * 2 + st) % 4; }); n.x = n.tx; n.y = n.ty; n.px = n.x * T; n.py = n.y * T; n.moving = false; n.ph = 0; }
      await wait(0.12); await fight(G, n, W); W.busy = false; return; } }
  if (W.id === 'erlenpass' && f.pass === 'helix' && !f.bock && p.y <= 24 && p.y >= 20 && p.x <= 6) {
    f.bock = true; W.busy = true; E.shake = 0.8; sfx.strong(); await say(['Der Boden zittert noch von der Sprengung. Steine kollern den Hang herab –', 'Ein aufgeschreckter Gratbock stürmt auf dich zu!']);
    await G.fight({ foes: [mkMon('gratbock', 9)], wild: true }); W.busy = false; return;
  }
  if (W.id === 'erlenfurt' && !f.tovin2 && p.y === 17 && (p.x === 16 || p.x === 17)) { W.busy = true; await tovin2(G, W); W.busy = false; }
}

export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  if (n.trainer) return fight(G, n, W);
  switch (n.id) {
    case 'ranger1': return jost(G, N, W);
    case 'soot_pass': f.sootMet = true;
    await say(['???: Sieh an. Okans Pfad hat wieder jemanden ausgespuckt.', 'Soot: Nenn mich Soot. Wir Freien halten nichts von Wegen, an denen einer steht und die Hand aufhält – egal ob Gilde oder Helix.', 'Soot: In Erlenfurt gibt es ein Haus mit dunklem Dach. Davor wächst ein Dornbusch, den niemand schneidet. Du schon.'], N);
    await fadeTo(1, 0.25);
    W.npcs = W.npcs.filter(x => x !== n);
    await fadeTo(0, 0.25);
    return rep(G, 'freie', 1);
    case 'falke_frei': f.falkeGruss = true;
    sfx.cry(760);
    await say(['Der junge Sturmfalke! Sein Flügel trägt ihn wieder. Er kreist einmal um dich und lässt etwas vor deine Füße fallen.', 'Ein Beutel mit Siegelsteinen – mit Helix-Stempel. Er hat sie irgendwo gestohlen. Für dich.']);
    await G.give('siegelstein', 5, true);
    await fadeTo(1, 0.2);
    W.npcs = W.npcs.filter(x => x !== n);
    await fadeTo(0, 0.2);
    return;
    case 'tovin2': return tovin2(G, W);
    case 'wache_n': return say(f.zugang ? ['Wache: Du darfst durch. Frag mich nicht, ob ich das gut finde.'] : ['Wache: Hinter mir liegt Helix-Gelände. Sturmsiegel, Passierschein – irgendwas musst du mir zeigen.'], N);
    case 'fischerin': return say(['Jule: Früher hab ich hier Quellmolche gesehen, sobald ich die Angel ausgeworfen hab.', 'Jule: Seit die Pumpe läuft, beißt nur noch Schlamm. Aber die Brücke ist schön, das muss man Helix lassen.'], N);
    case 'bote': return say(f.pass === 'helix' ? ['Enno: Hast du den Knall am Pass gehört? Die halbe Stadt ist aus den Betten gefallen!', 'Enno: Die Gilde sagt, der Berg ist jetzt „verstimmt“. Geht das? Kann ein Berg sauer sein?'] : ['Enno: Ich trag Briefe für alle drei: Gilde, Helix und die im Keller. Die im Keller zahlen in Keksen.'], N);
    case 'buerger': return say(['Henrik: Als ich jung war, hat der Sturmwächter im Herbst die Wolken über den Grat geschoben. Pünktlich wie der Postwagen.', 'Henrik: Jetzt kommt das Wetter, wann es will. Und nachts brüllt etwas am Fluss.'], N);
    case 'marktfrau': return say(['Tilda: Sela will die Pumpe abschalten, Vey will sie größer bauen, und Soot will sie in die Luft jagen.', 'Tilda: Und wir? Wir wollen Wasser, das man trinken kann, und Licht, das abends brennt. Sag mir, wer uns beides gibt.'], N);
    case 'wirt': await say(['Bodo: Willkommen in der Furt! Du siehst aus, als hättest du den Pass zu Fuß genommen.', 'Bodo: Setz dich. Deine Mythen kriegen was Warmes.'], N);
    s.respawn = { map: 'gasthof', x: 5, y: 5 };
    return heal(G);
    case 'gast': return say(['Arne: Ich flöße seit dreißig Jahren. Der Fluss hat einen Puls, weißt du? Tack … tack …', 'Arne: Seit dem Frühjahr stolpert er. Immer wenn die Rohre da oben saugen.'], N);
    case 'haendlerin': return shop2(G, N);
    case 'fischer': return say(['Malte: Die zwei Gläser im Regal? Flusswasser. Eins von vor zwei Jahren, eins von gestern.', 'Malte: Ich hab sie Vey gezeigt. Sie hat genickt, etwas aufgeschrieben und mir einen Filter geschenkt. Einen Filter!'], N);
    case 'lehrling': return fight(G, n, W);
    case 'sela': return sela(G, N);
    case 'vey': return vey(G, N);
    case 'forscher': return say(f.falke === 'helix' ? ['Albin: Objekt 14 frisst nicht. Es starrt nur nach Norden und schreit, wenn die Pumpe anläuft.', 'Albin: Ich hab das gemeldet. Die Antwort war: „Lautstärke ist kein Messwert.“'] : ['Albin: Wir speichern Äther, wie andere Leute Wasser speichern. Für schlechte Zeiten.', 'Albin: Dass die schlechten Zeiten erst angefangen haben, seit wir speichern … ist statistisch noch nicht gesichert.'], N);
    case 'objekt14': if (W.id !== 'helixlab') return null;
    sfx.cry(760);
    return say(['Der junge Sturmfalke sitzt in einem Käfig aus Glas und Draht. Am Bein der Ring: HX-14.', 'Er erkennt dich. Er schreit nicht. Er sieht nur weg.']);
    case 'soot': return soot(G, N);
    case 'freier': return say(['Kjell: Soot war mal Hüterin, wusstest du das? Und davor Technikerin bei Helix.', 'Kjell: Sie sagt, sie hat beide Seiten von innen gesehen. Deshalb traut sie keiner.'], N);
    case 'sturmgroll': return finale(G, n, W);
  }
  return null;
}

async function jost(G, N, W) {
  const s = G.state, f = s.flags;
  if (f.pass) return say({ gilde: ['Jost: Saubere Arbeit mit den Seilen. Der Hang hält, der Pass ist frei.', 'Jost: Grüß Sela in Erlenfurt von mir.'], helix: ['Jost: Der Pass ist offen, ja. Und der halbe Hang liegt im Tal.', 'Jost: Die Gratböcke sind seitdem völlig außer sich. Pass da oben auf.'], frei: ['Jost: Du warst schon drüben? Wie – nein. Sag’s mir nicht. Ich will es nicht wissen.'] }[f.pass], N);
  if (s.bag.seile || s.bag.sprengsatz) {
    const opts = [];
    if (s.bag.seile) opts.push({ label: 'Mit Gildenseilen räumen', k: 'gilde', desc: 'Langsam und sicher. Der Hang bleibt, wie er ist.' });
    if (s.bag.sprengsatz) opts.push({ label: 'Helix-Sprengsatz zünden', k: 'helix', desc: 'Schnell. Jost wird das nicht gefallen – und dem Berg auch nicht.' });
    opts.push({ label: 'Noch nicht' });
    const c = await choose(opts, { title: 'Wie räumst du den Pass?', w: 190 }); const k = opts[c ?? opts.length - 1].k; if (!k) return;
    if (k === 'gilde') { await say('Jost: Gildenseile! Pack mit an – auf drei!', N); await fadeTo(1, 0.4); sfx.bump(); await wait(0.4); sfx.bump(); await wait(0.5); delete s.bag.seile; f.pass = 'gilde'; reload(W); await fadeTo(0, 0.4); await say(['Stein für Stein rollt ihr das Geröll zur Seite. Als ihr fertig seid, steht die Sonne ein gutes Stück tiefer.', 'Jost: So macht man das. Der Pass ist frei.'], N); s.time = (s.time + 2) % 24; return rep(G, 'gilde', 1); }
    await say('Jost: Was ist das? Das ist doch – NEIN, nicht hier am Hang!', N);
    f.pass = 'helix';
    delete s.bag.sprengsatz;
    E.shake = 1.4;
    sfx.strong();
    await fadeTo(1, 0.1, '#fff');
    reload(W);
    await fadeTo(0, 0.6, '#fff');
    await say(['Ein Donnerschlag. Das Geröll ist weg – und ein Stück vom Berg gleich mit.', 'Jost: … Der Pass ist offen. Glückwunsch. Hörst du das? Das sind die Tiere da oben.'], N);
    rep(G, 'helix', 1);
    return rep(G, 'gilde', -1);
  }
  f.jost = true;
  return say(['Jost: Halt. Der Pass nach Erlenfurt ist verschüttet – Erdrutsch nach dem letzten Gewitter.', 'Jost: Mit Seilen von der Station könnte ich ihn räumen. Frag Idun. Helix bietet Sprengmeister an – Brakk läuft damit durchs Dorf.', 'Jost: Und angeblich kennt der Wanderschmied einen Pfad durchs Dickicht. Aber wer den nimmt, hat meistens etwas zu verbergen.'], N);
}
async function tovin2(G, W) {
  const s = G.state, f = s.flags, N = { name: 'Tovin' }, pick = f.tovinPick || 'wellox';
  await say([`Tovin: ${s.name}! Zweiter! Ich steh schon seit gestern auf dieser Brücke.`, f.pass === 'helix' ? 'Tovin: Warst DU das mit dem Knall? Die ganze Stadt redet davon. Mann …' : f.pass === 'frei' ? 'Tovin: Jost hat geschworen, du wärst nie an ihm vorbeigekommen. Du wirst mir unheimlich.' : 'Tovin: Jost hat erzählt, du hast den Pass mit ihm freigeräumt. Typisch. Immer anständig.', 'Tovin: Ich hab mich bei Helix umgesehen. Die zahlen Kopfgeld für seltene Mythen – richtig viel. Ich überleg noch. Erst mal: Revanche!'], N);
  const won = await G.duel({ name: 'Tovin', look: 'tovin', team: [['flatterik', 7], [pick, 9]], reward: 240, lose: 'Schon wieder?! Was fütterst du denen?' });
  f.tovin2 = true; W.npcs = W.npcs.filter(x => x.id !== 'tovin2');
  return say(won ? ['Tovin: Okay. Okay! Du bist gut.', 'Tovin: Hör zu – nachts brüllt etwas am Außenposten. Die Gilde, Helix, die im Keller: Jeder erzählt was anderes. Ich geh fragen. Du auch, wetten?'] : ['Tovin: HA! Eins zu eins!', 'Tovin: Nachts brüllt etwas am Außenposten. Ich find raus, was. Vor dir.'], N);
}
async function open(G, k, item, text) { const f = G.state.flags; if (f.zugang) return; f.zugang = k; await G.give(item, 1, true); if (text) await say(text); }
async function sela(G, N) {
  const s = G.state, f = s.flags;
  if (f.kap1) return say({ aus: ['Sela: Die Pumpe steht. Der Fluss wird klar – langsam, aber er wird.', 'Sela: Helix wird sich das nicht gefallen lassen. Maelis hat geschrieben: An der Küste, in Salzwacht, steht die nächste.'], drossel: ['Sela: Halbe Kraft. Ein halber Schaden ist immer noch ein Schaden.', 'Sela: Aber ich habe gesehen, wie du mit dem Sturmgroll umgegangen bist. Ich urteile noch nicht.'], kaputt: ['Sela: Schrott und Rauch. Die Freien jubeln, und Helix baut in drei Monaten eine neue – mit Wachen.', 'Sela: Du hast das Richtige gewollt. Ob es das Richtige war, wird die Küste zeigen.'] }[f.pumpe], N);
  if (f.zugang === 'gilde') return say(['Sela: Das Sturmsiegel öffnet dir das Tor im Norden. Geh. Und bring den Sturmgroll nicht um – er ist das Opfer, nicht der Täter.'], N);
  if (!f.sela1) { f.sela1 = true; await say(['Sela: Maelis’ Schützling. Sie hat geschrieben, dass du kommst.', f.falke === 'gilde' ? 'Sela: Und Idun hat mir den Ring geschickt. HX-14. Helix fängt Sturmfalken – jetzt können wir es beweisen. Das war dein Verdienst.' : f.falke === 'helix' ? 'Sela: Man erzählt, ein junger Sturmfalke sei für 800 Kronen an Helix gegangen. Ich frage nicht, von wem. Ich merke es mir nur.' : 'Sela: Jost meldet einen beringten Falken, der wieder fliegt. Jemand hat ihm geholfen und nichts dafür verlangt. Selten geworden.', 'Sela: Am Außenposten saugt Helix Äther aus dem Fluss. Seitdem kommt jede Nacht ein Sturmgroll vom Berg und wütet an den Rohren. Ich will, dass die Pumpe abgeschaltet wird.']); if (f.falke === 'gilde') await G.give('kraeutertee', 2, true); }
  if ((s.rep.gilde || 0) >= 3 && f.falke !== 'helix') { await say('Sela: Die Gilde kennt deinen Namen bereits. Ich prüfe niemanden, der sich schon bewiesen hat.', N); return open(G, 'gilde', 'sturmsiegel', 'Sela: Mit dem Sturmsiegel kommst du durchs Nordtor.'); }
  if (!await ask(f.falke === 'helix' ? 'Sela: Wer Mythen verkauft, bekommt von mir nichts geschenkt. Besteh meine Sturmprobe – die schwere. Bereit?' : 'Sela: Das Sturmsiegel bekommt nur, wer die Sturmprobe besteht. Bereit?', N)) return;
  const team = [['wirbelin', 9], ['flatterik', 9], ['sturmfalke', 11]]; if (f.falke === 'helix') team.splice(2, 0, ['nachtkauz', 10]);
  if (!await G.duel({ name: 'Windmeisterin Sela', look: 'sela', team, reward: 400, lose: 'Der Wind hat sich gedreht. Gut.' })) return;
  rep(G, 'gilde', 1); if (f.zugang) return say('Sela: Bestanden. Du hast deinen Weg schon – aber jetzt weiß ich, mit wem ich es zu tun habe.', N);
  return open(G, 'gilde', 'sturmsiegel', 'Sela: Bestanden. Trag das Sturmsiegel offen. Es öffnet dir das Nordtor – und ein paar Türen mehr.');
}
async function vey(G, N) {
  const s = G.state, f = s.flags;
  if (f.kap1) return say({ aus: ['Vey: Abgeschaltet. Wissen Sie, wie viele Laternen in dieser Stadt an Pumpe 3 hingen? Gehen Sie heute Abend spazieren und zählen Sie.', 'Vey: Die Zentrale in Salzwacht wird davon erfahren. Von mir, sachlich. Was sie daraus macht, liegt nicht bei mir.'], drossel: ['Vey: Halbe Leistung, halber Ertrag, ein lebender Sturmgroll. Ich kann mit dieser Rechnung arbeiten.', 'Vey: Die Zentrale in Salzwacht plant Größeres. Wenn Sie dort jemand fragt: Ich habe Sie empfohlen.'], kaputt: ['Vey: Zerstört. Zwei Jahre Arbeit. Ich hoffe, die Kekse im Keller waren es wert.', 'Vey: Das Konsortium vergisst nicht. In Salzwacht wird man Ihr Gesicht kennen.'] }[f.pumpe], N);
  if (f.zugang === 'helix') return say(['Vey: Sie haben den Passierschein. Sehen Sie sich die Anlage an und urteilen Sie selbst – das ist alles, worum ich bitte.'], N);
  if (!f.vey1) { f.vey1 = true; await say(['Vey: Ah. Brakk hat Sie angekündigt. Direktorin Vey, Station Erlenfurt.', f.falke === 'helix' ? 'Vey: Objekt 14 stammt von Ihnen, richtig? Ein Ausreißer aus unserer eigenen Zucht. Dass Sie ihn zurückgebracht haben, spricht für Sie.' : f.falke === 'gilde' ? 'Vey: Ein gewisser Ring ist bei der Gilde gelandet. Lästig. Aber ich bin Wissenschaftlerin, kein Racheengel.' : 'Vey: Uns fehlt ein beringter Jungvogel. Sie wissen nicht zufällig … Nein. Natürlich nicht.', 'Vey: Die Pumpe speichert Äther für Licht, Wärme, Heilstationen. Der Sturmgroll greift sie an, weil er es nicht besser weiß. Ich will ihn nicht töten – ich will, dass die Pumpe läuft.']); }
  if ((s.rep.helix || 0) >= 2) { await say('Vey: Das Konsortium führt Sie bereits als verlässlich. Ich brauche keinen weiteren Beweis.', N); return open(G, 'helix', 'helixpass', 'Vey: Mit dem Passierschein lassen die Wachen Sie in Ruhe.'); }
  if (!await ask('Vey: Ich gebe keine Passierscheine an Unbekannte. Ein Eignungstest gegen unsere Messkreaturen – einverstanden?', N)) return;
  if (!await G.duel({ name: 'Direktorin Vey', look: 'vey', team: [['funkmaus', 9], ['mooskiesel', 9], ['nachtkauz', 10]], reward: 450, lose: 'Bemerkenswert. Ich notiere: Eignung gegeben.' })) return;
  rep(G, 'helix', 1); if (f.zugang) return say('Vey: Eignung gegeben. Den Schein brauchen Sie offenbar nicht mehr – schade.', N);
  return open(G, 'helix', 'helixpass', 'Vey: Ihr Passierschein. Die Wachen am Außenposten werden Sie durchlassen.');
}
async function soot(G, N) {
  const s = G.state, f = s.flags;
  if (f.kap1) return say({ aus: ['Soot: Abgeschaltet, mit Brief und Siegel. Ordentlich. Zu ordentlich – in einem Jahr schalten sie sie wieder an.', 'Soot: In Salzwacht bauen sie eine, gegen die war das hier ein Wasserhahn. Wir sehen uns dort.'], drossel: ['Soot: Gedrosselt. Du hast dem Wolf die halbe Herde gelassen und nennst es Frieden.', 'Soot: Na ja. In Salzwacht kannst du’s besser machen.'], kaputt: ['Soot: Hast du das Gesicht von Vey gesehen? Ich rahm mir das ein.', 'Soot: Jetzt jagen sie uns. Gut. In Salzwacht wartet die große Schwester von dem Ding. Komm nach.'] }[f.pumpe], N);
  if (f.zugang === 'frei') return say(['Soot: Der Tunnel endet hinter der Wache am Nordtor. Geh einfach an ihr vorbei, als gehörtest du dazu.'], N);
  if (!f.soot1) { f.soot1 = true; f.sootMet = true; await say(['Soot: Du hast den Busch geschnitten. Dann bist du entweder Gärtner oder neugierig.', 'Soot: Gilde und Helix streiten, wem der Äther gehört. Wir sagen: niemandem. Der Sturmgroll da oben sieht das genauso.', 'Soot: Die Pumpe muss weg. Nicht aus, nicht leiser – weg.']); }
  if (s.bag.falkenring) { if (await ask('Soot: Moment. Der Ring an deinem Gürtel – HX-14? Gib ihn mir, und ganz Vaelis erfährt, dass Helix Sturmfalken züchtet.', N)) { delete s.bag.falkenring; f.ringAn = 'freie'; await say('Soot: Das hängt morgen an jeder Tür von hier bis Salzwacht.', N); rep(G, 'freie', 2); rep(G, 'helix', -1); } }
  if ((s.rep.freie || 0) >= 3) { await say('Soot: Okan bürgt für dich, und du hast gezeigt, auf wessen Seite du stehst.', N); return open(G, 'frei', 'tunnelkarte', 'Soot: Der Tunnel führt unter der Wache durch. Viel Spaß.'); }
  if (!await ask('Soot: Bei uns zählt kein Siegel und kein Schein. Nur, ob du kämpfen kannst. Zeig’s mir?', N)) return;
  if (!await G.duel({ name: 'Soot', look: 'soot', team: [['russling', 10], ['nachtkauz', 10]], reward: 300, lose: 'Ha! Du beißt ja.' })) return;
  rep(G, 'freie', 1); if (f.zugang) return say('Soot: Du hast deinen Weg schon. Aber jetzt weiß ich, dass du ihn auch gehen kannst.', N);
  return open(G, 'frei', 'tunnelkarte', 'Soot: Die Karte zeigt einen Tunnel unter dem Nordtor. Die Wache sieht dich nicht mal.');
}
export async function shop2(G, N) {
  const s = G.state, id = G.world.id, list = [['siegelstein', 60], ['lockbeere', 50], ['heiltrank', 40], ['heilkraut', 35], ['kraeutertee', 110], ['aethertrank', 90], ['glanzsiegel', 160], ...(id === 'sw_markt' ? [['schlummersiegel', 200], ['windsiegel', 180], ['flutsiegel', 180], ['nachtsiegel', 180], ['echosiegel', 200]] : id === 'gh_markt' ? [['glutsiegel', 180], ['schwersiegel', 220], ['blitzsiegel', 200], ['hegesiegel', 220], ['nachtsiegel', 180], ['splittersiegel', 240]] : [['hegesiegel', 220], ['blitzsiegel', 200]])], cheap = (s.rep.helix || 0) >= 2;
  await say(cheap ? 'Rike: Helix-Kundschaft bekommt bei mir zehn Prozent. Anweisung von oben.' : 'Rike: Frisch vom Fluss und vom Berg. Was brauchst du?', N);
  const what = await choose(['Vorräte und Siegel', 'Trageitems für Mythen', 'Aushang ansehen (Aufträge)'], { cancel: true, w: 190 });
  if (what === null) return;
  if (what === 2) return aushang(G);
  if (what === 1) list.splice(0, list.length, ...HOLD_SHOP);
  for (;;) { const c = await choose([...list.map(([k, p]) => ({ label: G.item(k).n, right: Math.round(p * (cheap ? 0.9 : 1)) + ' Kr', desc: G.item(k).d + `  (Du hast ${s.bag[k] || 0}.)` })), { label: 'Nichts, danke' }], { title: `Kronen: ${s.money}`, cancel: true, w: 170 });
    if (c === null || c === list.length) return;
    const [k, p0] = list[c], p = Math.round(p0 * (cheap ? 0.9 : 1));
    if (s.money < p) { await say('Rike: Dafür reicht es nicht.', N); continue; } s.money -= p;
    s.bag[k] = (s.bag[k] || 0) + 1;
    sfx.get();
    toast(`${G.item(k).n} gekauft`);
    }
}
// Finale: Sturmgroll an der Pumpe. Der Falke und der Ruf bestimmen, wie schwer es wird – die letzte Entscheidung, wie es weitergeht.
async function finale(G, n, W) {
  const s = G.state, f = s.flags;
  await say(['Vor der Pumpe steht ein Sturmgroll. Sein Fell knistert, die Rohre unter seinen Hufen sind verbogen.', 'Er sieht nicht wütend aus. Er sieht aus wie ein Tier, das seit Wochen nicht geschlafen hat.']);
  if (!await ask('Dich ihm stellen?')) return;
  const boss = mkMon('sturmgroll', f.falke === 'helix' ? 15 : 13);
  if (f.falke === 'helix') await say('Aus der Stadt gellt der Schrei eines gefangenen Falken herüber. Der Sturmgroll bäumt sich auf – er ist außer sich!');
  if (f.falke === 'frei') { sfx.cry(760); boss.hp = Math.floor(maxHp(boss) * 0.65); await say(['Ein Schatten stößt vom Himmel: der junge Sturmfalke! Er umkreist den Sturmgroll und ruft, hell und ruhig.', 'Der Sturmgroll senkt das Geweih ein Stück. Er ist immer noch gereizt – aber er hört zu.']); }
  if (f.falke === 'gilde') { await say('Hinter dir pfeift es: Idun! Sie wirft dir einen Beutel zu. „Von der Station – du wirst es brauchen!“'); await G.give('kraeutertee', 2, true); }
  await beistand(G, 1);
  const r = await G.fight({ foes: [boss], boss: 'Sturmgroll', wx: 'sturm' }); if (r !== 'win') return;
  await say(['Der Sturmgroll sinkt auf die Vorderläufe. Das Knistern in seinem Fell verebbt.', 'Hinter dir Schritte – drei Paar. Sela. Vey. Und, an den Zaun gelehnt, Soot.', 'Sela: Schalt sie ab. Der Hebel links. Dann kann er zurück auf den Berg.', 'Vey: Drosseln Sie auf halbe Kraft! Die Stadt behält ihr Licht, das Tier seine Ruhe. Alle gewinnen.', 'Soot: Hinter dem Schrank liegt ein Schraubenschlüssel. Drei Bolzen, und das Ding saugt nie wieder.']);
  let c = null;
  while (c === null) c = await choose([{ label: 'Abschalten', desc: 'Selas Weg. Die Pumpe steht still, bleibt aber ganz. Erlenfurt verliert einen Teil seines Lichts.' }, { label: 'Auf halbe Kraft drosseln', desc: 'Veys Weg. Ein Kompromiss – solange er hält. Der Fluss erholt sich nur langsam.' }, { label: 'Zerstören', desc: 'Soots Weg. Endgültig. Helix wird das nicht vergessen, und die Gilde nennt es Selbstjustiz.' }], { title: 'Die Ätherpumpe', w: 190 });
  f.pumpe = ['aus', 'drossel', 'kaputt'][c]; f.kap1 = true;
  if (c === 0) { sfx.back(); await say('Du legst den Hebel um. Das Summen erstirbt. Zum ersten Mal hörst du den Fluss.'); rep(G, 'gilde', 2); rep(G, 'helix', -2); }
  if (c === 1) { sfx.ok(); await say('Du drehst den Regler zurück. Das Summen wird ein Brummen. Der Sturmgroll legt die Ohren an – und bleibt ruhig.'); rep(G, 'helix', 2); rep(G, 'freie', -1); }
  if (c === 2) { E.shake = 1.2; sfx.strong(); await say('Drei Bolzen. Beim dritten kippt die Pumpe mit einem Kreischen in den Fluss. Funken, Dampf, dann Stille.'); rep(G, 'freie', 2); rep(G, 'helix', -3); rep(G, 'gilde', -1); }
  await fadeTo(1, 0.4); reload(W); await fadeTo(0, 0.4); sfx.cry(150);
  await say(['Der Sturmgroll steht auf, schüttelt sich und trabt den Hang hinauf. Auf halber Höhe bleibt er stehen und sieht zurück.', 'Über dem Grat reißt die Wolkendecke auf.']);
  if (f.falke === 'frei') { await say('Der junge Sturmfalke landet auf deiner Schulter. Niemand hat ihn gerufen. Er bleibt einfach.'); const m = mkMon('sturmfalke', 12); (s.team.length < 6 ? s.team : s.box).push(m); s.caught.sturmfalke = s.seen.sturmfalke = 1; sfx.get(); toast('Sturmfalke begleitet dich!'); }
  else if (f.falke === 'gilde') { await say(['Idun: Der Kleine von der Station fliegt wieder. Er bleibt bei mir, bis er ausgewachsen ist – aber er kennt deinen Geruch.', 'Idun: Hier. Von der Gilde, für das, was du heute getan hast.']); s.money += 500; await G.give('siegelstein', 5, true); }
  else if (f.falke === 'helix') { await say(['Aus der Stadt kommt Albin gerannt: „Objekt 14 – der Käfig ist leer! Er hat das Glas zerschlagen, als die Pumpe verstummte!“', 'Hoch über euch kreist ein kleiner Schatten nach Norden. Er sieht nicht zurück.']); f.falkeWild = true; }
  await say(['Am Abend bringt Botenjunge Enno einen Brief mit grünem Siegel.', '„Ich habe alles gehört. Was du entschieden hast, war erst der Anfang: An der Küste, in Salzwacht, steht die nächste Anlage – zehnmal so groß. Komm, sobald du kannst. – Maelis“', 'ENDE VON KAPITEL 1\nKapitel 2 beginnt: Verlasse Erlenfurt über die Oststraße zur Küste.']);
  G.autosave();
}
