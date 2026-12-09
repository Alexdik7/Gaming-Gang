// Kapitel 2, Teil 1: Küstenweg, Salzwacht, das erloschene Leuchtfeuer, Wellenritt, Gezeiteninsel.
// Was in Kapitel 1 entschieden wurde (pumpe, falke, ringAn, Ruf), bestimmt Empfang, Preise, Gegner und Angebote.
import { say, ask, choose, toast } from '../ui/ui.js';
import { E, sfx, wait, fadeTo } from '../engine.js';
import { mkMon, restore } from '../data/mon.js';
import { rep, shop2 } from './kap1b.js';
import * as K4 from './kap2b.js';

export function goal(s) {
  const f = s.flags;
  if (!f.salzwacht && !f.orden_6 && s.map === 'kuestenweg') return { t: 'Die Funkenhalle', d: 'Salzwacht lässt Hüter nur mit dem Funkenorden ein. Die Funkenhalle (gelbes Dach) steht im Nordosten des Küstenwegs. Thema: Funke – Gegner um Level 12 bis 14.' };
  if (!f.salzwacht) return { t: 'Die Küstenstraße', d: 'Verlasse Erlenfurt über die Oststraße (hinter der Markthalle) und folge der Küste bis Salzwacht.' };
  if (!f.k2start) return { t: 'Maelis’ Ruf', d: 'Maelis wartet im Hafenamt von Salzwacht (grünes Dach).' };
  if (!f.schwimmen) return { t: 'Das erloschene Leuchtfeuer', d: f.lichtItem ? 'Bring das Licht zu Leuchtturmwärter Oll (rot-weißer Turm).' : 'Drei Pläne: Brigga (Hafenamt), Kron (Helix-Kontor) oder Kapitänin Nessa (Südsteg). Wärter Oll wartet im Turm.' };
  if (!f.insel) return { t: 'Die Gezeiteninsel', d: 'Stell dich am Hafen ans Wasser und drück A für den Wellenritt. Der Schrein liegt auf der Insel im Südosten.' };
  if (!f.see && !f.orden_2) return { t: 'Die Gezeitenhalle', d: 'Auf die offene See darf nur, wer den Gezeitenorden trägt. Hallenmeister Korv prüft dich in der Gezeitenhalle von Salzwacht. Thema: Flut – Gegner um Level 15 bis 17.' };
  return K4.goal(s);
}
export function onMap(G, id) { if (id === 'salzwacht') G.state.flags.salzwacht = true; K4.onMap(G, id); }

export async function step(G, W) {
  const s = G.state, f = s.flags, p = W.p;
  if (W.id === 'salzwacht' && !f.swAnkunft && p.x >= 2 && p.x <= 4 && p.y >= 12 && p.y <= 13) { f.swAnkunft = true; W.busy = true; await ankunft(G, W); W.busy = false; return; }
  if (W.id === 'salzwacht' && f.schwimmen && !f.tovin3 && p.y === 25 && (p.x === 19 || p.x === 20)) { W.busy = true; await tovin3(G, W); W.busy = false; return; }
  await K4.step(G, W); if (W.busy) return;
  if (W.id === 'salzwacht' && !f.insel && p.y === 30 && p.x >= 31 && p.x <= 34 && !p.swim) { W.busy = true; await insel(G, W); W.busy = false; }
}
// Empfang in Salzwacht: abhängig davon, was mit Pumpe 3 geschah
async function ankunft(G, W) {
  const s = G.state, f = s.flags, N = { name: 'Helix-Posten' };
  if (f.pumpe === 'drossel') { await say(['Eine Frau in Helix-Violett kommt dir entgegen und verbeugt sich knapp.', 'Mette: Direktorin Vey hat Sie angekündigt. Das Konsortium weiß Vernunft zu schätzen. Mit Empfehlung des Hauses.'], { name: 'Schreiberin Mette' }); await G.give('aethertrank', 2, true); return rep(G, 'helix', 1); }
  if (f.pumpe === 'aus') { await say(['Posten: Halt. Du bist doch … Abgeschaltet hast du sie. Pumpe 3. Mit Brief und Siegel der Gilde.', 'Posten: Hier in Salzwacht hat die Gilde nichts zu melden. Dreh um, oder ich helfe nach!'], N); sfx.enc(); const won = await G.duel({ name: 'Helix-Posten', look: 'helix', team: [['funkmaus', 12], ['gratbock', 12]], reward: 280, lose: 'Der Vizedirektor erfährt davon.' }); if (won) f['t:sw_wache'] = true; return say(won ? 'Posten: … Geh. Aber glaub nicht, dass das Kontor dich übersieht.' : 'Posten: Lass dich hier nicht mehr blicken!', N); }
  await say(['An der Stadtmauer hängt ein Zettel. Dein Gesicht – erstaunlich gut getroffen. „GESUCHT wegen Zerstörung von Konsortiumseigentum. 2000 Kronen.“', 'Posten: Na so was. Das Bild hängt keine Stunde, und schon läufst du mir vor die Füße.'], N);
  sfx.enc();
  const won = await G.duel({ name: 'Helix-Posten', look: 'helix', team: [['funkmaus', 12], ['nachtkauz', 13], ['gratbock', 12]], reward: 350, lose: 'Verstärkung! Ich brauche –' }); if (won) f['t:sw_wache'] = true;
  await say(['Ein Pfiff aus der Gasse. Ein Schiffsjunge winkt hektisch.', 'Pit: Hier lang! Die Kapitänin sagt, wer Helix eine Pumpe versenkt, trinkt bei uns umsonst. Sie liegt am Südsteg!'], { name: 'Schiffsjunge Pit' });
  return rep(G, 'freie', 1);
}
async function tovin3(G, W) {
  const s = G.state, f = s.flags, N = { name: 'Tovin' }, pick = f.tovinPick || 'wellox';
  await say([`Tovin: ${s.name}. Warte.`, 'Tovin trägt eine violette Jacke. Auf der Brust: das Zeichen des Konsortiums.', f.pumpe === 'kaputt' ? 'Tovin: Die haben mir eine Stelle gegeben. Kurier, mit Aussicht auf mehr. Und DU jagst ihre Anlage in die Luft und hängst als Steckbrief an der Mauer!' : f.pumpe === 'drossel' ? 'Tovin: Helix hat mich genommen. Als Kurier. Und weißt du, was sie über dich sagen? „Der kann man trauen.“ Ich war richtig stolz.' : 'Tovin: Helix hat mich genommen, als Kurier. Die bauen was, verstehst du? Die Gilde schaltet nur ab.', 'Tovin: Kron sagt, niemand betritt die Gezeiteninsel. Ich soll dich aufhalten. Also … tu mir den Gefallen und verlier.']);
  const won = await G.duel({ name: 'Tovin', look: 'tovin', team: [['sturmfalke', 14], ['gratbock', 14], [pick, 15]], reward: 500, lose: 'Ich wollte doch nur einmal … egal.' });
  f.tovin3 = true; W.npcs = W.npcs.filter(x => x.id !== 'tovin3');
  return say(won ? ['Tovin: Geh schon. Ich sag Kron, du warst schneller.', 'Tovin: Und … wenn du da draußen was findest, das ich wissen sollte: Sag’s mir. Mir sagen die hier nämlich gar nichts.'] : ['Tovin: Ich … hab gewonnen? Dann – nein. Geh trotzdem. Ich hab dich nicht gesehen.', 'Tovin: Wenn du da draußen was findest, das ich wissen sollte: Sag’s mir.'], N);
}
// Schrein der Gezeiteninsel: Ende von Teil 1
async function insel(G, W) {
  const s = G.state, f = s.flags;
  await say(['Du trittst vor den Schrein. Der Kristall ist größer als die in der Lindenmark – und von Rissen durchzogen wie Eis im Frühling.', 'Als dein Schatten auf ihn fällt, beginnt er zu pochen. Erst leise. Dann im Takt der Brandung.']);
  E.shake = 0.8; sfx.cry(120); await fadeTo(1, 0.15, '#bfe6ff'); await fadeTo(0, 0.8, '#bfe6ff');
  await say(['Das Meer zieht sich zurück – drei, vier Schritte weit – und kommt nicht wieder. Weit draußen hebt sich etwas Dunkles aus dem Wasser und sinkt zurück.', { gilde: 'Vom Leuchtturm antwortet die Wächterflamme: ein warmes, ruhiges Blinken. Der Kristall pocht langsamer.', helix: 'Der Scheinwerfer am Turm flackert, jedes Mal wenn der Kristall pocht. Als würden beide am selben Faden ziehen.', aus: 'Der Turm bleibt dunkel. Nur der Kristall leuchtet – und am Südsteg ein einzelnes Signalfeuer der „Sturmschwalbe“.' }[f.licht] || '', 'Ein Splitter löst sich aus dem Kristall und fällt dir in die Hand. Er ist warm.']);
  await G.give('gezeitensplitter', 1, true); f.insel = true;
  await say(['Am Horizont, wo eben noch nichts war, blinken jetzt rote Lichter: eine Plattform auf Stelzen. Die Großpumpe.', 'Der Gezeitenwächter schläft nicht mehr tief. Und jemand zieht an ihm.', 'Der Weg führt hinaus aufs Meer: Schwimme vom Hafen nach Süden.']);
  G.autosave();
}

export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  switch (n.id) {
    case 'maelis2': return maelis(G, N);
    case 'brigga': if (await K4.pre(G, 'gilde', N, W)) return; return brigga(G, N);
    case 'kron': if (await K4.pre(G, 'helix', N, W)) return; return kron(G, N);
    case 'nessa': if (await K4.pre(G, 'freie', N, W)) return; return nessa(G, N);
    case 'oll': return oll(G, N, W);
    case 'tovin3': return tovin3(G, W);
    case 'wirtin2': await say(['Antje: Moin! Setz dich, du riechst nach Küstenstraße.', 'Antje: Deine Mythen kriegen Fischsuppe. Die hilft gegen alles.'], N);
    s.respawn = { map: 'sw_gasthof', x: 5, y: 5 };
    await fadeTo(1, 0.3);
    s.team.forEach(restore);
    sfx.heal();
    await wait(0.5);
    await fadeTo(0, 0.3);
    return toast('Dein Team ist ausgeruht.');
    case 'haendler2': return shop2(G, N);
    case 'sw_wache': return say(f.pumpe === 'kaputt' ? ['Posten: Ich seh dich nicht. Ich seh dich einfach nicht. Geh weiter.'] : ['Posten: Ich hab meine Anweisungen. Und einen blauen Fleck.'], N);
    case 'matrose': return say(f.licht === 'aus' ? ['Pit: Seit der Turm dunkel bleibt, zünde ICH nachts die Signalfeuer an. Die Kapitänin sagt, ich bin jetzt Leuchtturm.'] : ['Pit: Die „Sturmschwalbe“ ist das schnellste Schiff an der Küste. Sagt die Kapitänin. Und wer widerspricht, schrubbt das Deck.'], N);
    case 'sw_fischer': return say(['Tjark: Früher bin ich bei Nacht raus, immer dem Feuer nach heim. Jetzt bleib ich am Steg und zähl Wellen.', f.licht ? { gilde: 'Tjark: Aber seit gestern brennt es wieder. Richtiges Feuer! Ich hab geheult wie ein Schlosshund.', helix: 'Tjark: Dieses neue Licht ist hell, ja. Aber kalt. Und es summt.', aus: 'Tjark: Nessas Leute lotsen uns jetzt rein. Gegen Gebühr. Auch eine Art Leuchtfeuer.' }[f.licht] : 'Tjark: Der Kutter „Möwe“ ist seit zwölf Tagen überfällig. Frag Heike im blauen Haus – aber frag behutsam.'], N);
    case 'sw_kind': return say(['Fenja: Nachts leuchtet das Wasser manchmal rosa. Das sind Glimmquallen! Oma sagt, früher waren es so viele, dass man keinen Turm gebraucht hat.'], N);
    case 'sw_alte': return say(f.ringAn === 'freie' ? ['Gesa: Hast du die Zettel gesehen? „Helix züchtet Sturmfalken – Ring HX-14.“ Hängt an jeder Tür.', 'Gesa: Im Kontor haben sie seitdem die Läden zu. Gut so.'] : ['Gesa: Drei Netze diese Woche, und in keinem ein Fisch. Nur einmal ein Helix-Handschuh.', 'Gesa: Die Plattform da draußen saugt das Meer leer, sag ich. Aber auf eine alte Netzflickerin hört ja keiner.'], N);
    case 'sw_bote': return say(['Lasse: Zum Leuchtturm? Den Weg hinterm Kontor nach Norden, dann rechts. Der alte Oll redet mit dem Feuer. Auch jetzt noch, wo keins da ist.'], N);
    case 'sw_gast': return say(['Ubbo: Ich war auf der „Möwe“ angeheuert. Hab an dem Morgen verschlafen. Zwölf Tage ist das her.', 'Ubbo: Sie wollten nah an die Plattform ran, Netze auswerfen, wo das Wasser warm ist. Mehr weiß ich nicht. Mehr will ich nicht wissen.'], N);
    case 'sw_mutter': f.moewe = true;
    return say(['Heike: Mein Junge ist Schiffer auf der „Möwe“. Zwölf Tage.', 'Heike: Das Hafenamt sagt, ohne Feuer sucht niemand bei Nacht. Das Kontor sagt, bei der Plattform sei „nichts vorgefallen“.', 'Heike: Wenn du je da hinauskommst … Er heißt Jorin. Er trägt ein rotes Halstuch.'], N);
    case 'schreiber': return say(f.falke === 'helix' ? ['Mette: Objekt 14 stand in meinen Listen. Jetzt steht da „entflogen“. Der Vizedirektor hat das Wort dreimal unterstrichen.'] : ['Mette: Pumpe 7 liefert Licht für die halbe Küste. Dass ausgerechnet der Leuchtturm dunkel ist, nennt der Vizedirektor „Ironie“. Er lacht dabei nicht.'], N);
  }
  return K4.talk(G, n, W);
}
async function maelis(G, N) {
  const s = G.state, f = s.flags;
  if (f.kap2) return say(['Maelis: Zwei Wächter. Und jedes Mal hast du entschieden, nicht ich. Das ist richtig so.', 'Maelis: Die Glutberge liegen im Süden. Pack warm – nein. Pack leicht.'], N);
  if (f.insel) return say(['Maelis: Ein Splitter vom Gezeitenschrein … Er hat dich also gehört.', 'Maelis: Die Plattform zieht am Wächter wie Pumpe 3 am Sturmgroll – nur ist das hier kein Tier, das sich wehren kann. Es ist das Meer.', 'Maelis: Schwimm vom Hafen nach Süden. Und halt die Augen offen – der Kutter „Möwe“ ist irgendwo da draußen verschwunden.'], N);
  if (!f.k2start) {
    f.k2start = true;
    await say([`Maelis: ${s.name}. Du hast dir Zeit gelassen – oder der Weg war länger, als ich dachte.`, { aus: 'Maelis: Abgeschaltet. Sauber, mit Zeugen. Sela schreibt, Erlenfurt sitzt abends im Halbdunkel und der Fluss wird klar. Ich hätte es genauso gemacht.', drossel: 'Maelis: Gedrosselt. Ein Kompromiss mit Vey. Ich verstehe, warum. Ich hoffe nur, du hast gesehen, wem er mehr nützt.', kaputt: 'Maelis: Zerstört. Ich habe den Steckbrief gesehen. Ich schimpfe nicht – aber jede Tür, die Helix dir jetzt zuschlägt, hast du selbst geöffnet.' }[f.pumpe], 'Maelis: Hör zu. Das Leuchtfeuer von Salzwacht war nie ein gewöhnliches Feuer. Der Gezeitenwächter hat es genährt. Seit Helix’ Großpumpe auf See läuft, ist es aus.', 'Maelis: Ohne Feuer läuft kein Schiff aus, und niemand kommt zur Gezeiteninsel. Dort steht der Schrein. Ich muss wissen, wie es um den Wächter steht.', 'Maelis: Brigga hier, Kron im Kontor, eine gewisse Kapitänin am Südsteg – jeder will das Problem anders lösen. Du kennst das Spiel inzwischen.']);
    if (s.team.some(m => m.sp === 'sturmfalke') && f.falke === 'frei') await say('Maelis: Und der Falke ist bei dir geblieben. Aus freien Stücken. Das, Kind, ist ein Bund.', N);
    return;
  }
  return say(f.schwimmen ? ['Maelis: Du hast einen Weg übers Wasser. Dann geh zur Gezeiteninsel, im Südosten vor dem Hafen.'] : ['Maelis: Das Leuchtfeuer zuerst. Sprich mit Oll im Turm – und mit denen, die ihm etwas anzubieten haben.'], N);
}
async function brigga(G, N) {
  const s = G.state, f = s.flags;
  if (!f.k2start) return say('Brigga: Hafenmeisterin Brigga. Wenn du zu Maelis willst – sie steht neben mir und sieht ungeduldig aus.', N);
  if (f.licht) return say({ gilde: ['Brigga: Es brennt. Richtiges Feuer, genährt von einer Wächterflamme. Heute Nacht laufen die Suchboote aus.', 'Brigga: Die Gilde von Salzwacht schuldet dir etwas.'], helix: ['Brigga: Ein Scheinwerfer. Am Kabel von Pumpe 7. Je heller mein Turm, desto mehr saugen die da draußen.', 'Brigga: Die Schiffe kommen heim, das ja. Ich sag trotzdem nicht danke.'], aus: ['Brigga: Der Turm bleibt dunkel, und Nessas Schmuggler verkaufen „Lotsendienste“. In MEINEM Hafen.', 'Brigga: Ich weiß, wer ihr dabei geholfen hat.'] }[f.licht], N);
  if (s.bag.waechterflamme) return say('Brigga: Trag die Flamme zu Oll in den Turm. Und lass sie nicht ausgehen.', N);
  if (!f.brigga1) { f.brigga1 = true; await say(['Brigga: Das Feuer lässt sich neu entzünden – mit einer Wächterflamme. Die Gilde hütet drei davon. Eine steht hier, hinter Schloss und Riegel.', 'Brigga: Ich gebe sie nicht jedem. Einmal entzündet, brennt der Turm ohne Helix, ohne Kabel, ohne Rechnung. Dafür brauche ich jemanden, der sie auch verteidigen kann.']); }
  if ((s.rep.gilde || 0) >= 5) { await say('Brigga: Sela hat geschrieben, Maelis bürgt, und dein Ruf ist dir vorausgeeilt. Nimm sie.', N); f.lichtItem = true; return G.give('waechterflamme', 1, true); }
  if (!await ask('Brigga: Die Hafenprobe: drei Mythen, keine Pause. Bestehst du, gehört die Flamme dir. Bereit?', N)) return;
  if (!await G.duel({ name: 'Hafenmeisterin Brigga', look: 'brigga', team: [['gischtmoewe', 13], ['quellmolch', 13], ['gratbock', 14]], reward: 600, lose: 'Klar zum Auslaufen. Du hast bestanden.' })) return;
  rep(G, 'gilde', 1); f.lichtItem = true; await G.give('waechterflamme', 1, true); return say('Brigga: Bring sie zu Oll. Er wartet seit Wochen auf diesen Tag.', N);
}
async function kron(G, N) {
  const s = G.state, f = s.flags;
  if (f.licht) return say({ gilde: ['Kron: Eine Flamme aus dem Mittelalter. Reizend. Und wenn sie ausgeht, kommt die Gilde mit einem Streichholz?', 'Kron: Mein Angebot war das bessere. Sie werden sich erinnern.'], helix: ['Kron: Der Turm leuchtet, die Schiffe fahren, die Abrechnung geht ans Hafenamt. So sieht Fortschritt aus.', 'Kron: Sie dürfen sich im Kontor jederzeit melden. Wir haben Verwendung für Leute mit Augenmaß.'], aus: ['Kron: Ein dunkler Hafen und eine Schmugglerin als Lotsin. Sie haben einen bemerkenswerten Geschmack.'] }[f.licht], N);
  if (s.bag.scheinwerfer) return say('Kron: Der Scheinwerfer gehört in den Turm, nicht in Ihren Beutel.', N);
  if (!f.kron1) { f.kron1 = true; await say(['Kron: Vizedirektor Kron. Sie sind also das Kind aus Erlenfurt.', { aus: 'Kron: Sie haben Pumpe 3 abgeschaltet. Vey nennt das „sachlich“. Ich nenne es Sabotage mit Stempel.', drossel: 'Kron: Vey lobt Sie. „Vernünftig“, schreibt sie. Vernunft ist bei uns eine harte Währung.', kaputt: 'Kron: Sie haben Pumpe 3 zerstört. Ich sollte die Wachen rufen. Aber ich bin Kaufmann, und Sie stehen vor meinem Schreibtisch – also verkaufe ich Ihnen etwas.' }[f.pumpe], 'Kron: Das Leuchtfeuer ist ein technisches Problem. Ich habe die technische Lösung: einen Äther-Scheinwerfer, gespeist direkt von Pumpe 7.']); }
  const base = f.pumpe === 'kaputt' ? 1500 : f.ringAn === 'freie' ? 1200 : 600;
  if ((s.rep.helix || 0) >= 3 && f.pumpe !== 'kaputt') { await say('Kron: Für verlässliche Partner des Konsortiums: auf Kosten des Hauses.', N); f.lichtItem = true; return G.give('scheinwerfer', 1, true); }
  if (!await ask(`Kron: ${f.ringAn === 'freie' ? 'Seit gewisse Zettel an den Türen hängen, sind meine Preise gestiegen. ' : ''}${base} Kronen, und der Turm leuchtet noch heute Nacht. (Du hast ${s.money}.)`, N)) return;
  if (s.money < base) return say('Kron: Kommen Sie wieder, wenn Sie es sich leisten können.', N);
  s.money -= base; sfx.get(); f.lichtItem = true; await G.give('scheinwerfer', 1, true); return say('Kron: Eine Freude, mit Ihnen Geschäfte zu machen. Oll soll ihn einfach einstecken.', N);
}
async function nessa(G, N) {
  const s = G.state, f = s.flags;
  if (f.licht === 'aus') return say(['Nessa: Dunkler Hafen, volle Kasse. Und kein Helix-Boot traut sich nachts raus – also sieht auch keiner, was WIR nachts tun.', f.insel ? 'Nessa: Du warst auf der Insel. Dann weißt du jetzt, warum ich da raus will. Bald.' : 'Nessa: Die Gezeiteninsel liegt im Südosten. Dein Flossenband bringt dich hin.'], N);
  if (f.licht) return say(['Nessa: Der Turm brennt wieder. Schön für die Fischer. Schlecht fürs Geschäft.', 'Nessa: Wenn du mal dahin willst, wo kein Licht hinreicht: Die „Sturmschwalbe“ liegt hier.'], N);
  if (!f.k2start) return say('Nessa: Kapitänin Nessa, „Sturmschwalbe“. Wenn du nicht weißt, was du von mir willst, frag erst im Hafenamt, was los ist.', N);
  if (!f.nessa1) { f.nessa1 = true; await say([f.pumpe === 'kaputt' ? 'Nessa: Du bist das! Soot hat geschrieben – „drei Bolzen“, schreibt sie. Ich hab den Brief gerahmt.' : f.sootMet ? 'Nessa: Soot hat dich erwähnt. „Unentschlossen, aber brauchbar.“ Von ihr ist das ein Kompliment.' : 'Nessa: Ein neues Gesicht am Südsteg. Die Freien haben Augen in jeder Stadt – wir wissen, wer du bist.', 'Nessa: Alle wollen dieses Feuer wieder anzünden. Ich nicht. Ein dunkler Hafen gehört denen, die ihn auswendig kennen. Uns.', 'Nessa: Lass den Turm, wie er ist. Dafür kriegst du von mir, was du wirklich brauchst: ein Flossenband. Damit trägt dich deine Mythe übers Wasser – zur Insel, und überallhin, wo Helix keine Stege hat.']); }
  if (f.pumpe !== 'kaputt' && (s.rep.freie || 0) < 3 && !f['t:nessa']) { if (!await ask('Nessa: Aber ich kenn dich nicht gut genug. Erst will ich sehen, ob du Seegang verträgst. Kampf?', N)) return; if (!await G.duel({ name: 'Kapitänin Nessa', look: 'nessa', team: [['russling', 13], ['gischtmoewe', 13], ['wogenross', 14]], reward: 500, lose: 'Ha! Die verträgt Seegang.' })) return; f['t:nessa'] = true; rep(G, 'freie', 1); }
  if (!await ask('Nessa: Also: Der Turm bleibt dunkel, und du bekommst das Flossenband. Abgemacht?', N)) return;
  f.licht = 'aus'; f.schwimmen = true; delete s.bag.waechterflamme; delete s.bag.scheinwerfer; await G.give('flossenband', 1, true); rep(G, 'freie', 2); rep(G, 'gilde', -2);
  return say(['Nessa: Abgemacht. Stell dich ans Wasser und drück A – deine Mythe weiß, was zu tun ist.', 'Nessa: Die Gezeiteninsel liegt im Südosten. Grüß den alten Stein von mir.'], N);
}
async function oll(G, N, W) {
  const s = G.state, f = s.flags;
  if (f.licht) return say({ gilde: ['Oll: Hörst du’s knistern? Dreißig Jahre hab ich diesem Feuer gute Nacht gesagt. Jetzt antwortet es wieder.'], helix: ['Oll: Hell ist es. Das muss ich zugeben. Aber es antwortet nicht, wenn ich mit ihm rede. Es summt nur.'], aus: ['Oll: Dunkel. Ich putz die Schale trotzdem jeden Abend. Man weiß ja nie.'] }[f.licht], N);
  if (!f.k2start) return say('Oll: Besuch! Lange her. Das Feuer ist aus, falls du deswegen kommst. Frag im Hafenamt, die erklären das besser als ich.', N);
  const opts = [];
  if (s.bag.waechterflamme) opts.push({ label: 'Wächterflamme entzünden', k: 'gilde', desc: 'Lebendiges Feuer der Gilde. Brennt ohne Helix – und macht den Turm zu Gildenboden.' });
  if (s.bag.scheinwerfer) opts.push({ label: 'Äther-Scheinwerfer einstecken', k: 'helix', desc: 'Sofort taghell. Der Strom kommt von der Großpumpe: Je heller der Turm, desto mehr zieht sie.' });
  if (!opts.length) return say(['Oll: Die Schale ist kalt. Das Feuer hat früher von selbst gebrannt – der Wächter draußen hat es genährt.', 'Oll: Brigga hat eine Flamme, die es wecken könnte. Der Herr im Kontor hat eine Lampe mit Kabel. Und die Kapitänin am Steg sagt, ich soll’s lassen.', 'Oll: Bring mir, was du für richtig hältst. Ich bin nur der, der den Docht putzt.'], N);
  opts.push({ label: 'Noch nicht' }); const c = await choose(opts, { title: 'Das Leuchtfeuer', w: 190 }), k = opts[c ?? opts.length - 1].k; if (!k) return;
  f.licht = k; f.schwimmen = true; delete s.bag.waechterflamme; delete s.bag.scheinwerfer; await fadeTo(1, 0.3);
  if (k === 'gilde') { sfx.heal(); await fadeTo(0, 0.6, '#ffd890'); await say(['Die Flamme springt aus der Laterne in die Schale, als hätte sie darauf gewartet. Warmes Licht füllt den Turm.', 'Oll: Da bist du ja wieder, mein Mädchen …'], N); rep(G, 'gilde', 2); rep(G, 'freie', -1); }
  else { sfx.strong(); await fadeTo(0, 0.6, '#e8f4ff'); await say(['Ein Klick, ein Summen – dann schneidet ein weißer Strahl durch die Dämmerung. Irgendwo draußen auf See antwortet ein tiefes Brummen.', 'Oll: Hui. Hell. Sehr … hell.'], N); rep(G, 'helix', 2); rep(G, 'gilde', -1); }
  await say(['Oll: Wer das Feuer zurückbringt, bekommt, was jedem Wärter zusteht: ein Flossenband. Damit trägt dich deine Mythe übers Wasser.', 'Oll: Stell dich ans Ufer und drück A. Die Gezeiteninsel liegt im Südosten – der Schrein dort ist älter als dieser Turm.'], N);
  return G.give('flossenband', 1, true);
}
