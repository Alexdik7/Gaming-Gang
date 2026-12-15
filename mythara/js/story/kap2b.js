// Kapitel 2, Teil 2: offene See, Kutter „Möwe“, Großpumpe 7, Gezeitenbote Maregon.
// Die Nebengeschichte um die „Möwe“ (Logbuch → flags.logbuch) entscheidet, wer auf der Plattform kämpft, wie stark der Bote ist und ob Tovin die Seite wechselt.
import { say, ask, choose, toast } from '../ui/ui.js';
import { E, sfx, wait, fadeTo } from '../engine.js';
import { mkMon, maxHp, restore } from '../data/mon.js';
import { rep } from './kap1b.js';
import { beistand } from './hallen.js';

const reload = W => W.load(W.id, W.p.x, W.p.y, W.p.dir);
export function goal(s) {
  const f = s.flags;
  if (f.kap2) return { t: 'Kapitel 2 abgeschlossen', d: 'Zwei Wächter sind gehört worden. Der dritte schläft unter den Glutbergen. (Kapitel 3 folgt.)' };
  if (!f.see) return { t: 'Hinaus aufs Meer', d: 'Schwimme vom Hafen von Salzwacht nach Süden auf die offene See. Die Plattform liegt ganz im Süden.' };
  if (s.bag.logbuch) return { t: 'Das Logbuch der „Möwe“', d: 'Wem gibst du den Beweis? Brigga (Hafenamt), Kron (Kontor) oder Nessa (Südsteg). Oder du behältst ihn und schwimmst zur Plattform.' };
  return { t: 'Die Großpumpe', d: f.jorin ? 'Die Plattform liegt im Süden der offenen See. Der Steg führt hinauf.' : 'Die Plattform liegt im Süden der offenen See. Auf einem Riff im Osten liegt ein Wrack.' };
}
export function onMap(G, id) { if (id === 'see') G.state.flags.see = true; }

export async function step(G, W) {
  const s = G.state, f = s.flags, p = W.p;
  if (W.id === 'plattform' && !f.tovin4 && p.y <= 9 && p.y >= 7) { W.busy = true; await tovin4(G, W); W.busy = false; }
}
// Vorab-Haken für Brigga, Kron und Nessa (aus kap2.js): Logbuch abgeben, Überfahrt
export async function pre(G, who, N, W) {
  const s = G.state, f = s.flags;
  if (s.bag.logbuch) {
    const q = { gilde: 'Brigga: Was hast du da? Das Logbuch der „Möwe“? … „Helix verklappt Ätherschlacke bei Nacht.“ Gib es mir – damit lege ich das Kontor still. Offiziell, mit Gericht und Siegel.', helix: 'Kron: Ein Logbuch. Wie … unglücklich. 1500 Kronen, und dieses Buch hat nie existiert. Die Familie des Jungen bekommt eine großzügige Rente. Alle sind zufrieden.', freie: 'Nessa: Das Logbuch der „Möwe“! Gib her. Morgen kennt es die ganze Küste – und heute Nacht besuchen meine Leute die Plattform. Mit Werkzeug.' }[who];
    if (await ask(q + '\n(Das Logbuch übergeben?)', N)) {
      delete s.bag.logbuch; f.logbuch = who; sfx.get();
      if (who === 'gilde') { await say(['Brigga: Hafenwache! Boote klar! Wir beschlagnahmen alles, was an Pumpe 7 nicht niet- und nagelfest ist.', 'Brigga: Die Hälfte der Wachen da draußen sind Leute von hier. Wenn die mein Siegel sehen, legen sie die Waffen nieder.'], N); rep(G, 'gilde', 2); rep(G, 'helix', -2); }
      if (who === 'helix') { s.money += 1500; await say(['Kron legt das Buch in eine Schublade und schließt ab. Dann schiebt er dir einen Umschlag hin.', 'Kron: Sie haben Zutritt zur Plattform, als mein Gast. Sehen Sie sich an, was wir bauen – und dann sagen Sie mir, ob ein paar Fische das nicht wert sind.'], N); rep(G, 'helix', 2); rep(G, 'gilde', -2); rep(G, 'freie', -1); }
      if (who === 'freie') { await say(['Nessa pfeift durch die Zähne. Vom Schiff antworten drei Pfiffe.', 'Nessa: Meine Leute kappen heute Nacht die Speiseleitungen. Die Wachen werden beschäftigt sein, und was immer die Pumpe da unten festhält, kriegt Luft.'], N); rep(G, 'freie', 2); rep(G, 'helix', -2); }
      return true;
    }
    return true;
  }
  if (who === 'freie' && f.insel && !f.kap2 && (f.licht === 'aus' || f.logbuch === 'freie')) { if (await ask('Nessa: Die „Sturmschwalbe“ läuft gleich aus. Soll ich dich an der Plattform absetzen? Spart dir das Schwimmen.', N)) { await W.warp('see', 14, 31, 'down'); toast('Die „Sturmschwalbe“ setzt dich vor der Plattform ab.'); return true; } }
  return false;
}
const EVO = { spross: 'hainhirsch', glimmko: 'lohfuchs', wellox: 'stromotter' };
async function tovin4(G, W) {
  const s = G.state, f = s.flags, N = { name: 'Tovin' }; f.tovin4 = true;
  await say(['Vor dem Kernschacht steht Tovin. Die violette Jacke ist ihm zu groß.', 'Tovin: Weiter kommst du nicht. Kron sagt, wenn der Schacht heute stillsteht, steht morgen die halbe Küste im Dunkeln.']);
  if (f.jorin) {
    await say([`${s.name} erzählt ihm von der „Möwe“. Vom Wrack auf dem Riff. Von Jorin mit dem roten Halstuch, der zwölf Tage Regenwasser getrunken hat.`, 'Tovin: … Mir haben sie gesagt, bei der Plattform sei nichts vorgefallen. Ich hab die Meldung selbst zum Hafenamt getragen.', 'Tovin zieht die Jacke aus und lässt sie fallen.', 'Tovin: Gib her, deine Mythen sehen fertig aus. Ich hab Tränke für drei Schichten dabei. Und dann machen wir das zusammen.'], N);
    f.tovinAlly = true; await fadeTo(1, 0.3); s.team.forEach(restore); sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Tovin hat dein Team versorgt.'); await G.give('kraeutertee', 2, true);
  } else {
    await say('Tovin: Ich hab endlich was, das mir gehört. Eine Aufgabe. Nimm mir die nicht weg!', N);
    const won = await G.duel({ name: 'Tovin', look: 'tovin', team: [['sturmfalke', 16], ['gratbock', 16], [EVO[f.tovinPick] || 'stromotter', 17]], reward: 700, lose: 'Dann geh. Geh einfach.' });
    await say(won ? ['Tovin tritt zur Seite, ohne dich anzusehen.', 'Tovin: Wenn du dich irrst, hab ich umsonst verloren.'] : ['Tovin: Ich hab gewonnen. Und trotzdem … Da unten schreit was. Geh. Sieh nach. Ich hab dich nicht aufgehalten.'], N);
  }
  W.npcs = W.npcs.filter(x => x.id !== 'tovin4');
}

export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  switch (n.id) {
    case 'jorin': return jorin(G, n, W);
    case 'tovin4': return tovin4(G, W);
    case 'kron2': return say(f.kap2 ? { aus: ['Kron: Stillgelegt. Sie haben keine Vorstellung, was das kostet. Aber die Zentrale schon – und die sitzt in den Glutbergen.'], umbau: ['Kron: Ein Gezeitenkraftwerk. Halber Ertrag, kein Ärger mit dem Meer. Ich hasse es, wenn Kinder recht haben.'], kaputt: ['Kron: Acht Stelzen, drei Jahre, ein Nachmittag. Ich schicke die Rechnung an jede Adresse, die Sie je haben werden.'] }[f.pumpe7] : f.logbuch === 'helix' ? ['Kron: Mein Gast! Sehen Sie sich um. Volle Leistung heute – wir haben ja nichts mehr zu verbergen.', 'Kron: Das Grollen von unten? Druckausgleich. Völlig normal.'] : f.logbuch === 'gilde' ? ['Kron: Briggas Boote umstellen meine Plattform. Wegen eines Fischkutters! Ich hoffe, Sie sind stolz.'] : ['Kron: Sie haben hier nichts verloren. Aber bitte – gehen Sie zum Schacht. Sehen Sie selbst, dass da unten nur Wasser ist.'], N);
    case 'maregon': return finale(G, n, W);
    case 'sw_mutter2': return say(['Heike hält Jorins Hand und lässt nicht los.', 'Heike: Zwölf Tage. Ich hab jeden Abend den Tisch für zwei gedeckt. Danke. Mehr Worte hab ich nicht.'], N);
  }
  return null;
}
// Nebengeschichte: der Schiffer der „Möwe“
async function jorin(G, n, W) {
  const s = G.state, f = s.flags, N = { name: 'Jorin' };
  await say(['Auf dem Riff liegt ein zerschlagener Kutter. Am Bug steht noch der Name: „Möwe“. Daneben hockt ein junger Mann mit rotem Halstuch.', 'Jorin: Ein Mensch! Ich dachte schon, ich bilde mir die Möwen ein.', 'Jorin: Wir wollten nachts an die Plattform ran. Da kam ein Helix-Kahn und hat etwas ins Meer gekippt – schwarz, zäh, es hat geleuchtet. Dann hat sich das Wasser aufgebäumt, als würde etwas darunter um sich schlagen.', 'Jorin: Die anderen hat ein Fischer aus dem Süden aufgelesen. Ich bin beim Schiff geblieben. Wegen dem hier: das Logbuch. Da steht alles drin. Uhrzeit, Kurs, der Name des Kahns.']);
  f.jorin = true; await G.give('logbuch', 1, true);
  await say(['Jorin: Nimm es. Gib es jemandem, der etwas damit anfängt.', `${G.lead().name} lässt Jorin aufsitzen. Gemeinsam bringt ihr ihn zurück zum Hafen.`], N);
  await W.warp('salzwacht', 24, 11, 'up'); sfx.heal();
  await say(['Vor dem blauen Fischerhaus geht die Tür auf, bevor Jorin klopfen kann.', 'Heike sagt lange nichts. Dann drückt sie dir einen Beutel in die Hand – das Ersparte von zwölf Tagen Warten.']);
  s.money += 600;
  await G.give('kraeutertee', 3, true);
  rep(G, 'gilde', 1);
  rep(G, 'freie', 1);
}
// Finale von Kapitel 2
async function finale(G, n, W) {
  const s = G.state, f = s.flags;
  await say(['Aus dem Kernschacht steigt Dampf. Dann Wasser. Dann ein Kopf, groß wie ein Fischerboot: ein Wesen aus Brandung und Licht, um dessen Hals sich die Speiseleitungen der Pumpe spannen.', 'Der Gezeitensplitter in deiner Tasche wird heiß. Das ist nicht der Wächter – das ist sein Bote. Und er kann nicht zurück.']);
  if (!await ask('Dich dem Gezeitenboten stellen?')) return;
  const boss = mkMon('maregon', 18 + (f.licht === 'helix' ? 1 : 0) + (f.logbuch === 'helix' ? 2 : 0)); let k = 1;
  if (f.logbuch === 'helix') await say('Die Pumpe läuft auf voller Kraft. Mit jedem Hub zieht sich die Leitung enger – der Bote tobt!');
  if (f.licht === 'helix') await say('Vom Festland schneidet der Scheinwerfer herüber. Der Bote zuckt bei jedem Lichtstoß zusammen.');
  if (f.logbuch === 'freie') { k *= 0.7; sfx.strong(); E.shake = 0.8; await say('Unter der Plattform kracht es: Nessas Leute haben zwei Speiseleitungen gekappt. Der Bote holt zum ersten Mal Luft.'); }
  if (f.licht === 'gilde') { k *= 0.85; await say('Am Horizont blinkt die Wächterflamme, ruhig und warm. Der Bote dreht den Kopf danach.'); }
  if (f.logbuch === 'gilde') await say('Hinter dir Rufe: Briggas Hafenwache entert die Plattform. Niemand fällt dir in den Rücken.');
  boss.hp = Math.floor(maxHp(boss) * k);
  await beistand(G, 2);
  const r = await G.fight({ foes: [boss], boss: 'Gezeitenbote Maregon', wx: 'regen' }); if (r !== 'win') return;
  await say(['Maregon sinkt auf das Deck. Die Leitungen um seinen Hals hängen schlaff.', f.tovinAlly ? 'Tovin steht schon am Schaltpult: „Sag mir, welcher Hebel!“' : 'Am Schaltpult steht niemand mehr. Die Hebel gehören dir.', 'Kron: Fassen Sie nichts an! Lassen Sie mich wenigstens rechnen!']);
  const opts = [{ label: 'Notabschaltung', k: 'aus', desc: 'Pumpe 7 steht still. Die Küste verliert viel Licht – aber der Wächter kann schlafen.' }, { label: 'Umbau zum Gezeitenwerk', k: 'umbau', off: !(f.tovinAlly || (s.rep.helix || 0) >= 3), desc: f.tovinAlly || (s.rep.helix || 0) >= 3 ? 'Die Pumpe saugt nicht mehr, sie lässt Ebbe und Flut durch sich hindurch. Halber Ertrag, im Takt des Wächters. Braucht jemanden bei Helix, der mitzieht.' : 'Dafür bräuchtest du jemanden bei Helix, der mitzieht – Tovin oder einen guten Ruf beim Konsortium.' }, { label: 'Versenken', k: 'kaputt', desc: 'Acht Stelzen, acht Sprengbolzen. Endgültig. Helix wird dich an der ganzen Küste jagen.' }];
  let c = null; while (c === null) c = await choose(opts, { title: 'Großpumpe 7', w: 190 });
  f.pumpe7 = opts[c].k; f.kap2 = true;
  if (f.pumpe7 === 'aus') { sfx.back(); await say('Du legst die Notabschaltung um. Das Dröhnen erstirbt, Lampe für Lampe erlischt die Plattform. Über dem Wasser wird es still.'); rep(G, 'gilde', 2); rep(G, 'helix', -2); }
  if (f.pumpe7 === 'umbau') { sfx.ok(); await say([f.tovinAlly ? 'Tovin liest die Ventilnummern vor, du drehst. Kron rechnet laut mit und hört irgendwann auf zu protestieren.' : 'Kron diktiert widerwillig die Ventilnummern. Du drehst.', 'Die Pumpe hört auf zu saugen. Stattdessen strömt die Flut durch die Schaufeln, hin und zurück, hin und zurück. Die Lampen flackern – und brennen weiter.']); rep(G, 'helix', 2); rep(G, 'gilde', 1); rep(G, 'freie', -2); }
  if (f.pumpe7 === 'kaputt') { E.shake = 1.5; sfx.strong(); await fadeTo(1, 0.1, '#fff'); await fadeTo(0, 0.7, '#fff'); await say('Acht Bolzen. Die Plattform neigt sich, ächzt – und beginnt ganz langsam zu sinken. Alle rennen zu den Booten.'); rep(G, 'freie', 3); rep(G, 'helix', -4); rep(G, 'gilde', -1); }
  await fadeTo(1, 0.4); reload(W); await fadeTo(0, 0.4); sfx.cry(120);
  await say(['Maregon gleitet zurück ins Wasser. Für einen Moment liegt das Meer glatt wie Glas – dann rollt eine einzige, lange Welle zum Horizont und wieder zurück.', 'Der Gezeitensplitter kühlt ab. In seinem Inneren kreist jetzt ein Tropfen Licht.']);
  if (f.tovinAlly) await say(['Tovin: Ich hab gekündigt. Glaub ich. Kann man kündigen, indem man die Jacke ins Meer wirft?', 'Tovin: Ich komm mit. Wohin auch immer. Aber diesmal bin ich Erster.'], { name: 'Tovin' });
  else await say('Tovin steht am Geländer und sieht der Welle nach. Als du ihn ansprichst, schüttelt er nur den Kopf. Noch nicht.');
  if (f.logbuch === 'helix') await say('Im Hafen von Salzwacht erfährt niemand, was mit der „Möwe“ geschah. Jorin schweigt. Er hat unterschrieben.');
  if (!f.jorin) await say('Auf dem Rückweg siehst du im Osten ein Riff. Etwas liegt darauf – ein Wrack? Vielleicht hättest du früher nachsehen sollen.');
  await say(['Am Abend im Hafenamt breitet Maelis eine Karte aus.', '„Sturm und Gezeiten haben dich gehört. Der dritte Wächter schläft unter den Glutbergen im Süden – und dort steht nicht irgendeine Pumpe. Dort steht die Zentrale.“', 'ENDE VON KAPITEL 2\nDeine Entscheidungen sind gespeichert und wirken in Kapitel 3 weiter.']);
  G.autosave();
}
