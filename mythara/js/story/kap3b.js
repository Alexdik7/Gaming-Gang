// Kapitel 3, Teil 2 – Finale: Helix-Zentrale, Generaldirektorin Varn, Glutwächter-Bote Ignarok, Abspann.
// Alles Bisherige fließt ein: rat (Zugang/Wachen), Akten (Beweise), pumpe/pumpe7/licht (Stärke des Boten), Falke, Tovin, Ruf → mögliche Enden.
import { say, ask, choose, toast } from '../ui/ui.js';
import { E, sfx, wait, fadeTo } from '../engine.js';
import { mkMon, maxHp, restore } from '../data/mon.js';
import { rep } from './kap1b.js';
import { beistand, zeugen } from './hallen.js';

const akten = s => s.bag.akte || 0;
export function goal(s) {
  const f = s.flags;
  if (f.kap3) return { t: 'Mythara – Das Erbe der Sturmwächter', d: 'Die Geschichte ist erzählt. Vaelis bleibt offen: Sammle alle Mythen und besuche die Orte, die du verändert hast.' };
  if (!f.varn) return { t: `Die Zentrale (Akten ${akten(s)}/3)`, d: 'Der Eingang ist das große violette Gebäude im Süden von Glutheim. Suche Beweise und stelle Generaldirektorin Varn am Ende der Halle.' };
  return { t: 'Unter dem Berg', d: 'Der Aufzug hat dich zur Kernbohrung gebracht. Etwas Uraltes ist erwacht.' };
}
export async function step(G, W) {
  const s = G.state, f = s.flags, p = W.p;
  if (W.id === 'zentrale' && !f.zAnkunft) { f.zAnkunft = true; W.busy = true; await ankunft(G, W); W.busy = false; }
}
async function ankunft(G, W) {
  const s = G.state, f = s.flags;
  await say([{ gilde: 'Brandmeister Falk hält das Ratssiegel hoch. Die Wachen am Eingang treten zur Seite – widerwillig. Irgendwo weiter hinten läuft ein Aktenvernichter heiß.', helix: 'Man erwartet dich. Ein Schreiber verbeugt sich, die Wachen salutieren. Niemand stellt sich dir in den Weg – und jeder sieht dir nach.', freie: 'Krulls Stollen endet hinter einem Lüftungsgitter. Du kletterst in die Halle. Eine Sirene heult auf: Der Streik hat die Zentrale in Alarm versetzt.' }[f.rat], 'Die Halle ist größer als ganz Lindenhain. In der Mitte führt ein Schacht in die Tiefe, aus dem warmes rotes Licht pulsiert.']);
  if (f.rat === 'freie') { await say('Aus dem Gitter reicht dir ein Kumpel einen Beutel nach. „Von Krull. Mach’s kurz da drin.“'); await G.give('kraeutertee', 3, true); }
  if (f.tovinAlly) await say(['Tovin: Die Akten liegen nie im Tresor. Die liegen da, wo Leute faul sind: auf Tischen, in Kisten, neben der Kaffeemaschine.'], { name: 'Tovin' });
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  switch (n.id) {
    case 'varn': return varn(G, N, W);
    case 'ignarok': return finale(G, n, W);
    case 'tovin_z': await say(f.varn ? ['Tovin: Ich halte hier oben die Stellung. Geh. Mach es richtig.'] : ['Tovin: Varn steht ganz hinten am Pult. Ich hab sie zweimal gesehen. Sie hat mir beide Male die Hand gegeben und meinen Namen gewusst.', 'Tovin: Gib her, ich flick deine Mythen zusammen.'], N);
    await fadeTo(1, 0.3);
    s.team.forEach(restore);
    sfx.heal();
    await wait(0.5);
    await fadeTo(0, 0.3);
    return toast('Tovin hat dein Team versorgt.');
    case 'z_forscher': return say(['Forscherin: Ich messe seit drei Jahren den Äther dieser Welt. Er nimmt ab. Überall. Nicht wegen uns – wir haben nur als Erste hingesehen.', 'Forscherin: Die Direktorin sagt, wir füllen Fässer für den Winter. Aber wenn man dafür den Brunnen leer pumpt … Ich weiß nicht mehr, was ich messen soll.'], N);
  }
  return null;
}
async function varn(G, N, W) {
  const s = G.state, f = s.flags;
  if (f.varn) { await say('Varn: Der Aufzug wartet. Sehen wir uns an, was wir geweckt haben.', N); return W.warp('kern', 6, 10, 'up'); }
  await say([`Varn: ${s.name} aus Lindenhain. Ich lese seit Monaten Berichte über dich. Erlenfurt. Salzwacht. Jetzt hier.`, { aus: 'Varn: Pumpe 3: abgeschaltet.', drossel: 'Varn: Pumpe 3: gedrosselt – die einzige vernünftige Entscheidung in dieser ganzen Akte.', kaputt: 'Varn: Pumpe 3: zerstört.' }[f.pumpe] + ' ' + { aus: 'Pumpe 7: stillgelegt.', umbau: 'Pumpe 7: umgebaut – ich habe die Pläne gesehen, sie sind gut.', kaputt: 'Pumpe 7: versenkt.' }[f.pumpe7] + ' Und nun stehst du in meinem Haus.', 'Varn: Du hältst mich für eine Diebin. Hör zu, bevor du urteilst.', 'Varn: Der Äther dieser Welt versiegt. Nicht durch uns – wir messen es nur genauer als die Gilde. In dreißig Jahren schläft kein Wächter mehr: Sie verlöschen. Und mit ihnen Wetter, Gezeiten, die Wärme im Boden.', 'Varn: Ich fülle Speicher für die Zeit danach. Ja, das tut den Wächtern weh. Ein Arzt, der amputiert, tut auch weh.']);
  if (akten(s) >= 2) await say([`${s.name} legt die Akten auf das Pult. Messreihen. Daneben, in Varns eigener Handschrift: „Entnahme beschleunigt Rückgang um Faktor 9. Nicht weitergeben.“`, 'Varn schweigt lange.', 'Varn: … Ja. Ich weiß. Ich habe gehofft, wir sind schneller fertig, als es schlimmer wird.'], N);
  else await say('Varn: Du hast keine Beweise für das Gegenteil. Niemand hat sie. Dafür habe ich gesorgt.', N);
  const canTalk = f.rat === 'helix' || (s.rep.helix || 0) >= 3;
  const opts = [{ label: 'Ihr Angebot anhören', k: 'pakt', off: !canTalk, desc: canTalk ? 'Sie will, dass du mit ihr hinabfährst – als Zeugin, nicht als Gegnerin. Kein Kampf.' : 'Dafür müsste Helix dir vertrauen (Schlichtung im Rat oder guter Ruf beim Konsortium).' }, { label: 'Sie aufhalten', k: 'kampf', desc: 'Sie wird ihr Lebenswerk nicht kampflos aufgeben. Fünf Mythen, die besten des Konsortiums.' }];
  let c = null; while (c === null || opts[c].off) c = await choose(opts, { title: 'Generaldirektorin Varn', w: 190 });
  if (opts[c].k === 'kampf') {
    await say('Varn: Dann zeig mir, dass du mehr kannst als Hebel umlegen.', N);
    if (!await G.duel({ name: 'Generaldirektorin Varn', look: 'vey', team: [['blitzmarder', 24], ['schlackenbock', 24], ['sturmrochen', 25], ['moosfels', 25], ['lohfuchs', 26]], reward: 2000, lose: 'So. Jetzt weiß ich, wem ich die Schlüssel gebe.' })) return;
    f.varn = 'besiegt';
    await say(['Varn setzt sich auf die Kante des Pults. Zum ersten Mal sieht sie müde aus.', 'Varn: Der Aufzug. Geh. Ich komme mit – nicht um dich aufzuhalten. Ich will sehen, was ich getan habe.'], N);
  } else { f.varn = 'pakt'; rep(G, 'helix', 1); await say(['Varn: Gut. Dann zeige ich dir, wofür das alles war. Und du sagst mir, ob ich mich geirrt habe.'], N); }
  E.shake = 0.6; sfx.strong(); await say('In diesem Moment bebt die Halle. Aus dem Schacht schlägt Hitze. Alle Zeiger auf dem Pult springen auf Rot.');
  return W.warp('kern', 6, 10, 'up');
}
// Abspann: fasst die Welt zusammen, wie deine Entscheidungen sie hinterlassen
function abspann(s) {
  const f = s.flags, L = [];
  L.push({ aus: 'ERLENFURT sitzt abends bei Kerzen. Der Fluss ist wieder klar, und die Quellmolche sind zurück.', drossel: 'ERLENFURT hat Licht und einen Fluss, der sich langsam erholt. Vey führt die Station weiter – unter Aufsicht.', kaputt: 'ERLENFURT hat die Trümmer der Pumpe aus dem Fluss gezogen. An der Brücke steht jetzt ein Stein: „Hier wurde nicht verhandelt.“' }[f.pumpe]);
  L.push({ gilde: 'SALZWACHT: Im Leuchtturm brennt die Wächterflamme. Oll sagt ihr jeden Abend gute Nacht.', helix: 'SALZWACHT: Der Scheinwerfer leuchtet – inzwischen gespeist vom Gezeitentakt statt von der Pumpe.', aus: 'SALZWACHT: Der Turm blieb dunkel. Nessas Leute lotsen die Schiffe. Manche nennen es Piraterie, andere Service.' }[f.licht] + ' ' + (f.jorin ? (f.logbuch === 'helix' ? 'Die Geschichte der „Möwe“ kennt offiziell niemand.' : 'Jorin fährt wieder zur See – auf einem neuen Kutter namens „Möwe II“.') : 'Auf einem Riff vor der Küste liegt noch immer ein Wrack, nach dem niemand gesucht hat.'));
  L.push({ gilde: 'GLUTHEIM: Die Durchsuchung füllt drei Ordner. Der Rat tagt jetzt öffentlich.', helix: 'GLUTHEIM: Die Schlichtung hält. Voss rechnet, Hedda schmiedet, Krull traut dem Frieden nicht – aber er hält ihn.', freie: 'GLUTHEIM: Der Streik endete nach elf Tagen. Die Stollen gehören jetzt denen, die darin arbeiten.' }[f.rat]);
  L.push(f.tovinAlly ? 'TOVIN ist mit dir heimgekehrt. Er behauptet, er sei als Erster durchs Dorftor gegangen. Niemand widerspricht.' : 'TOVIN kam eine Woche nach dir nach Lindenhain zurück. Er klopfte bei dir an und sagte nur: „Erzähl.“');
  if (f.falke === 'frei' || f.falkeEnde === 'bund') L.push('Der STURMFALKE sitzt auf dem Dach deines Hauses, wann immer du dort bist.');
  else if (f.falkeEnde === 'frei') L.push('Über dem Hohlweg kreist ein STURMFALKE ohne Ring. Manchmal ruft er.');
  else if (f.falke === 'gilde') L.push('Iduns STURMFALKE ist ausgewachsen. Er trägt jetzt die Post der Gilde.');
  const r = s.rep, best = Object.entries({ 'die Hüter-Gilde': r.gilde || 0, 'das Konsortium': r.helix || 0, 'die Freien': r.freie || 0 }).sort((a, b) => b[1] - a[1])[0];
  L.push(`Am meisten vertraut dir am Ende ${best[0]}.`);
  return L;
}
async function finale(G, n, W) {
  const s = G.state, f = s.flags;
  await say(['Die Kernbohrung endet in einer Höhle aus schwarzem Glas. In ihrer Mitte liegt der dritte Schrein – gespalten vom Bohrkopf.', 'Davor, halb aus Lava, halb aus Zorn: Ignarok, der Bote des Glutwächters. Er hat Sturmgroll gesehen. Er hat Maregon gesehen. Er weiß, wer du bist.']);
  if (!await ask('Dich dem Boten des Glutwächters stellen?')) return;
  let lvl = 27, k = 1; const why = [];
  if (f.pumpe === 'aus') { lvl--; why.push('Er erinnert sich an den Fluss von Erlenfurt, der wieder klar wurde.'); } if (f.pumpe === 'drossel') lvl++;
  if (f.pumpe7 === 'aus' || f.pumpe7 === 'umbau') { lvl--; why.push('Er erinnert sich an die Welle, die über das Meer und zurück lief.'); } if (f.pumpe7 === 'kaputt') { lvl++; why.push('Er erinnert sich an die Erschütterung, als die Plattform sank.'); }
  if (f.licht === 'helix') lvl++;
  if (f.rat === 'freie') { k *= 0.8; why.push('Über euch steht der Bohrer still: Die Kumpel haben die Arbeit niedergelegt.'); } if (f.rat === 'helix' || f.varn === 'pakt') { k *= 0.9; why.push('Varn fährt die Dämpfer hoch. Zum ersten Mal benutzt sie ihre Maschinen, um etwas zu beruhigen.'); }
  if (s.team.some(m => m.sp === 'sturmfalke') && (f.falke === 'frei' || f.falkeEnde === 'bund')) { k *= 0.9; sfx.cry(760); why.push('Dein Sturmfalke ruft – hell und ruhig. Der Bote hebt den Kopf.'); }
  for (const t of why) await say(t);
  if (f.rat === 'gilde') { await say('Falk und die Aschenwacht sind hinter dir abgestiegen. „Wir halten dir den Rücken frei. Und das hier ist für deine Mythen.“'); s.team.forEach(restore); sfx.heal(); toast('Dein Team ist ausgeruht.'); }
  const boss = mkMon('ignarok', lvl); boss.hp = Math.floor(maxHp(boss) * k);
  await beistand(G, 3);
  const r = await G.fight({ foes: [boss], boss: 'Glutbote Ignarok', wx: 'hitze' }); if (r !== 'win') return;
  await say(['Ignarok sinkt in die Knie. Die Lava auf seinem Rücken erstarrt zu Stein, Riss für Riss.', 'Der gespaltene Schrein beginnt zu singen. Ein Ton von den Bergen. Einer vom Meer. Einer aus der Tiefe. Drei Wächter – wach, alle drei, zum ersten Mal seit Menschengedenken.', 'Varn: Das ist es. Das ist alles, was noch da ist. Entscheide du. Ich habe meine Entscheidungen schon getroffen, und sieh, wohin sie geführt haben.']);
  const bund = akten(s) >= 2 && (f.pumpe7 !== 'kaputt' || f.tovinAlly) && Math.min(s.rep.gilde || 0, s.rep.helix || 0, s.rep.freie || 0) >= -5;
  const opts = [
    { label: 'Den Schacht versiegeln', k: 'siegel', desc: 'Die Bohrung wird verschlossen, die Wächter sinken zurück in den Schlaf. Die Welt wie früher – so lange sie eben hält.' },
    { label: 'Der Bund der Drei', k: 'bund', off: !bund, desc: bund ? 'Mit den Akten weiß jeder, was auf dem Spiel steht. Gilde, Helix und Freie hüten die Wächter gemeinsam: nehmen im Takt von Sturm, Flut und Glut – und geben zurück.' : 'Dafür bräuchtest du Beweise (mindestens 2 Akten) und dürftest dir keine Seite zum Todfeind gemacht haben.' },
    { label: 'Varns Speicher vollenden', k: 'speicher', off: (s.rep.helix || 0) < 2 && f.varn !== 'pakt', desc: (s.rep.helix || 0) >= 2 || f.varn === 'pakt' ? 'Die Wächter werden angezapft, kontrolliert und endgültig. Vaelis hat Vorrat für hundert Jahre – und drei Wächter, die nie wieder ganz erwachen.' : 'Dafür müsste Helix dir vertrauen.' },
    { label: 'Die Zentrale sprengen', k: 'feuer', desc: 'Kein Bohrer, kein Speicher, kein Konsortium. Der Berg holt sich alles zurück. Was mit dem versiegenden Äther geschieht, weiß dann niemand mehr.' }];
  let c = null; while (c === null || opts[c].off) c = await choose(opts, { title: 'Das Erbe der Sturmwächter', w: 196 });
  f.ende = opts[c].k; f.kap3 = true; await zeugen(G);
  if (f.ende === 'siegel') { sfx.back(); await say(['Du legst die Hand auf den Schrein. Die drei Töne werden leiser, tiefer – und verklingen. Der Riss im Kristall schließt sich nicht, aber er wächst auch nicht mehr.', 'Varn: Du kaufst uns Zeit. Dreißig Jahre, vielleicht mehr. Ich werde sie nutzen, um etwas Besseres zu finden als einen Bohrer.']); rep(G, 'gilde', 3); }
  if (f.ende === 'bund') { sfx.get(); await fadeTo(1, 0.2, '#fff8d0'); await fadeTo(0, 1, '#fff8d0'); await say(['Du legst den Gezeitensplitter in den Riss. Er passt. Natürlich passt er.', 'Die drei Töne finden zueinander. Über Vaelis dreht der Wind, hebt sich die Flut, wärmt sich der Boden – alles zugleich, alles im selben Takt.', 'Varn: Geben und nehmen. So einfach. Ich habe zwanzig Jahre lang nur eine Hälfte davon gerechnet.']); rep(G, 'gilde', 2); rep(G, 'helix', 2); rep(G, 'freie', 2); }
  if (f.ende === 'speicher') { sfx.ok(); await say(['Du drehst die Ventile, wie Varn sie nennt. Der Gesang der Wächter wird dünn, gleichmäßig, mechanisch.', 'Die Speicher füllen sich. Über euch gehen in ganz Glutheim die Lichter an – heller als je zuvor. Ignarok sieht dich an, bis seine Augen erkalten.']); rep(G, 'helix', 3); rep(G, 'gilde', -3); rep(G, 'freie', -3); }
  if (f.ende === 'feuer') { E.shake = 1.6; sfx.strong(); await fadeTo(1, 0.1, '#ffb060'); await fadeTo(0, 0.9, '#ffb060'); await say(['Die Sprengbolzen der Bohrung waren für den Notfall gedacht. Das hier ist einer.', 'Ihr rennt. Hinter euch faltet sich die Zentrale in den Berg wie Papier ins Feuer. Als der Staub sich legt, steht an ihrer Stelle nur noch Fels – und er ist warm.']); rep(G, 'freie', 3); rep(G, 'helix', -5); rep(G, 'gilde', -1); }
  await fadeTo(1, 0.6); W.load('lindenhain', 13, 12, 'down'); s.time = 18.4; await fadeTo(0, 1);
  await say(['Wochen später. Lindenhain, ein Abend im Spätsommer.', ...abspann(s), { siegel: 'Die Wächter schlafen. Du weißt, dass es geliehene Zeit ist – und was man mit geliehener Zeit anfängt, hast du unterwegs gelernt.', bund: 'Die Wächter sind wach, und zum ersten Mal hört ihnen jemand zu. Es ist anstrengend. Es ist jeden Tag neu. Es funktioniert.', speicher: 'Vaelis leuchtet. In klaren Nächten steigst du manchmal auf den Hügel und lauschst. Es antwortet nichts mehr.', feuer: 'Niemand bohrt mehr. Niemand speichert mehr. Was kommt, kommt – und Vaelis wird ihm mit leeren Händen und offenen Augen begegnen.' }[f.ende], `MYTHARA – DAS ERBE DER STURMWÄCHTER\n\nEnde: ${{ siegel: 'Geliehene Zeit', bund: 'Der Bund der Drei', speicher: 'Das stille Leuchten', feuer: 'Asche und Anfang' }[f.ende]}\n\nDanke fürs Spielen, ${s.name}.`, 'Die Welt bleibt offen. Reise mit der Sturmpfeife, vervollständige dein Sammelbuch – und sieh dir an, was aus deinen Entscheidungen geworden ist.']);
  G.autosave();
}
