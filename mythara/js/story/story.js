// Kapitel 1 – Lindenmark. Entscheidungen landen in state.flags / state.rep und wirken in späteren Kapiteln weiter.
import { say, ask, choose, toast } from '../ui/ui.js';
import { sfx, wait, fadeTo } from '../engine.js';
import { SPECIES } from '../data/data.js';
import { mkMon, maxHp, restore } from '../data/mon.js';
import * as K2 from './kap1b.js';
import * as K3 from './kap2.js';
import * as K5 from './kap3.js';
import * as NS from './nachspiel.js';
import * as EX from './extras.js';
import * as AR from './arena.js';
import * as MO from '../world/moor.js';
import * as YS from '../world/ysmar.js';
import * as YS2 from '../world/ysmar2.js';
import * as YS3 from '../world/ysmar3.js';
import * as YS4 from '../world/ysmar4.js';
import * as YS5 from '../world/ysmar5.js';
import * as YS6 from '../world/ysmar6.js';
import * as SO from '../world/solmere.js';
import * as SO2 from '../world/solmere2.js';
import * as SO3 from '../world/solmere3.js';
import * as SO4 from '../world/solmere4.js';
import * as SO5 from '../world/solmere5.js';
import * as SO6 from '../world/solmere6.js';
import * as DG from '../world/durchgang.js';
import * as GH from '../world/geheim.js';
import * as LB from '../world/leben.js';
import * as WM from '../world/marken.js';
import '../world/kanten.js';
import '../world/dienste.js';
import '../world/routen.js';
export { GH };
export const onMap = (G, id) => { YS.onMap(G, id); YS2.onMap(G, id); YS3.onMap(G, id); YS4.onMap(G, id); YS5.onMap(G, id); SO.onMap(G, id); SO2.onMap(G, id); SO3.onMap(G, id); SO4.onMap(G, id); SO5.onMap(G, id); MO.onMap(G, id); K2.onMap(G, id); K3.onMap(G, id); K5.onMap(G, id); };
export const step = async (G, W) => { await K2.step(G, W); if (!W.busy) await K3.step(G, W); if (!W.busy) await K5.step(G, W); if (!W.busy) await NS.step(G, W); };

export const REP = { gilde: 'Hüter-Gilde', helix: 'Konsortium Helix', freie: 'Die Freien' };
const rep = (G, k, n) => { G.state.rep[k] = (G.state.rep[k] || 0) + n; toast(`Ruf bei ${REP[k]} ${n > 0 ? '+' : ''}${n}`); };

// Aktuelles Ziel (Anzeige links oben)
export function goal(s) {
  const f = s.flags, ys = SO6.goal(s) || SO5.goal(s) || SO4.goal(s) || SO3.goal(s) || SO2.goal(s) || SO.goal(s) || YS6.goal(s) || YS5.goal(s) || YS4.goal(s) || YS3.goal(s) || YS2.goal(s) || YS.goal(s); if (ys) return ys; const ns = NS.goal(s); if (ns) return ns;
  if (!f.intro) return { t: 'Ein besonderer Tag', d: 'Sprich mit Mama.' };
  if (!f.starter) return { t: 'Der erste Bund', d: 'Hüterin Maelis erwartet dich im Hüterhaus (grünes Dach).' };
  if (!f.tovin1) return { t: 'Tovin wartet', d: 'Dein Freund Tovin steht auf dem Dorfplatz.' };
  if (!f.reiten) return { t: 'Der Bericht', d: 'Bring Maelis’ Bericht zur Hüterstation am Lindenpfad im Norden.' };
  if (f.falkeTrag) return { t: 'Der Jungvogel', d: f.falkeTrag === 'gilde' ? 'Bring den Jungvogel zu Stallmeisterin Idun.' : 'Bring den Jungvogel zu Händler Brakk in Lindenhain.' };
  return K2.goal(s) || K5.goal(s) || K3.goal(s);
}

export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  if (await DG.talk(G, n, W)) return;
  if (await LB.talk(G, n, W)) return;
  if (await WM.talk(G, n, W)) return;
  if (await AR.talk(G, n, W)) return;
  if (await MO.talk(G, n, W)) return;
  if (await SO6.talk(G, n, W)) return;
  if (await SO5.talk(G, n, W)) return;
  if (await SO4.talk(G, n, W)) return;
  if (await SO3.talk(G, n, W)) return;
  if (await SO2.talk(G, n, W)) return;
  if (await SO.talk(G, n, W)) return;
  if (await YS6.talk(G, n, W)) return;
  if (await YS5.talk(G, n, W)) return;
  if (await YS4.talk(G, n, W)) return;
  if (await YS3.talk(G, n, W)) return;
  if (await YS2.talk(G, n, W)) return;
  if (await YS.talk(G, n, W)) return;
  if (await NS.talk(G, n, W)) return;
  if (await EX.talk(G, n, W)) return;
  if (await K5.pre(G, n, W)) return;
  if (await GH.talk(G, n)) return;
  switch (n.id) {
    case 'mum':
      if (!f.intro) { f.intro = true; return say([`Guten Morgen, ${s.name}! Heute ist es so weit.`, 'Hüterin Maelis hat gesagt, sie vertraut dir eine eigene Mythe an. Deine Oma wäre stolz – sie war selbst Hüterin.', 'Seit der Sturmwächter im Norden verstummt ist, zieht das Wetter merkwürdig. Pass auf dich auf, ja?'], N); }
      await say(f.starter ? ['Du hast jetzt eine Verantwortung. Aber ich weiß, dass du das gut machst.', 'Ruh dich aus, wann immer du magst.'] : 'Maelis wartet im Hüterhaus – das große Haus mit dem grünen Dach.', N);
      if (s.team.length) { await fadeTo(1, 0.3); s.team.forEach(restore); sfx.heal(); await wait(0.5); await fadeTo(0, 0.3); toast('Dein Team ist ausgeruht.'); }
      return;
    case 'maelis': return maelis(G, N);
    case 'elder': return say(f.starter ? ['Runa: Drei Wächter hielten einst das Wetter von Vaelis im Gleichgewicht.', 'Runa: Der Sturmwächter schlief in den Bergen über Erlenfurt. Seit er schweigt, kommen die Stürme ohne Warnung.', 'Runa: Gilde, Helix, die Freien – alle behaupten, sie wüssten warum. Hör dir alle an, Kind. Und glaub keinem sofort.'] : ['Runa: Ah, der große Tag! Maelis hat dich schon dreimal aus dem Fenster gesucht.'], N);
    case 'kid': return say(['Mio: Ich hab heute einen Flatterik gesehen, der RÜCKWÄRTS geflogen ist! Gegen den Wind!', 'Mio: Papa sagt, das war der Wind. Ich sag, das war Absicht.'], N);
    case 'girl': return say(['Lin: Früher war der Teich klar bis auf den Grund. Jetzt ist er nach jedem Gewitter tagelang trüb.', 'Lin: Herr Brakk sagt, sein Konsortium könnte das mit einer Maschine richten. Maelis sagt, die Maschinen sind das Problem.'], N);
    case 'tovin_dorf': return tovin(G, N, W, n);
    case 'tovin_papa': return say(f.tovin1 ? ['Tovin ist schon los. Er will vor dir in Erlenfurt sein – sag ihm nicht, dass ich das verraten hab.'] : ['Tovin redet seit Wochen von nichts anderem als seiner ersten Mythe.'], N);
    case 'brakk_dorf': return brakk(G, N);
    case 'kraemerin': return shop(G, N);
    case 'wanderer': return okan(G, N);
    case 'falke': return falke(G, n, W);
    case 'stallmeisterin': return idun(G, N);
  }
  const r = await K2.talk(G, n, W); if (r !== null) return r;
  const r5 = await K5.talk(G, n, W); if (r5 !== null) return r5;
  const r3 = await K3.talk(G, n, W); if (r3 !== null) return r3;
  return say('…', N);
}

async function maelis(G, N) {
  const s = G.state, f = s.flags;
  if (!f.intro) return say('Maelis: Geh erst zu deiner Mutter, sie wollte dir noch etwas sagen.', N);
  if (!f.starter) {
    await say([`Maelis: Da bist du, ${s.name}. Setz dich nicht – wir haben wenig Zeit.`, 'Maelis: Seit der Sturmwächter schweigt, misst mein Gerät jeden Tag stärkere Äther-Schwankungen. Ich muss wissen, was in den Bergen passiert.', 'Maelis: Dafür brauche ich jemanden, dem die Mythen vertrauen. Drei Jungtiere sind diesen Frühling zu mir gekommen. Eines davon soll mit dir gehen.']);
    const ids = ['spross', 'glimmko', 'wellox'];
    for (;;) {
      const c = await choose(ids.map(id => ({ label: `${SPECIES[id].name}  ·  ${{ spross: 'Flora', glimmko: 'Glut', wellox: 'Flut' }[id]}`, desc: SPECIES[id].lore })), { title: 'Wer soll dich begleiten?', w: 170 });
      if (await ask(`${SPECIES[ids[c]].name} schaut dich erwartungsvoll an. Den Bund schließen?`)) { s.team.push(mkMon(ids[c], 5)); f.starter = ids[c]; s.seen[ids[c]] = s.caught[ids[c]] = 1; break; }
    }
    sfx.cry(SPECIES[f.starter].cry); sfx.get();
    await say([`${SPECIES[f.starter].name} springt dir in die Arme. Der Bund ist geschlossen!`, 'Maelis: Gut gewählt. Hier – Siegelsteine für neue Bünde, und mein Bericht.', 'Maelis: Bring ihn zur Hüterstation am Lindenpfad. Stallmeisterin Idun weiß, was zu tun ist.', 'Maelis: Und noch etwas: Händler Brakk ist im Dorf. Er ist freundlich. Sei es auch – aber unterschreib nichts.']);
    await G.give('siegelstein', 5, true); await G.give('heiltrank', 3, true); await G.give('bericht', 1, true); return;
  }
  return say(f.reiten ? ['Maelis: Idun hat den Bericht? Gut. Dann beginnt jetzt die eigentliche Arbeit.', 'Maelis: Was immer du unterwegs entscheidest – es wird Folgen haben. Für mehr Leute, als du denkst.'] : ['Maelis: Der Bericht muss zur Station. Folge dem Lindenpfad nach Norden.'], N);
}
async function tovin(G, N, W, n) {
  const s = G.state, f = s.flags, mine = SPECIES[f.starter], pick = { spross: 'glimmko', glimmko: 'wellox', wellox: 'spross' }[f.starter];
  await say([`Tovin: ${s.name}! Du hast ${mine.name} genommen? Dann nehm ich ${SPECIES[pick].name} – Maelis hat’s erlaubt!`, 'Tovin: Wir haben uns geschworen, zusammen bis zu den Sturminseln zu kommen. Aber erst zeig ich dir, wer von uns besser ist!']);
  const won = await G.duel({ name: 'Tovin', look: 'tovin', team: [[pick, 4]], reward: 120, lose: 'Ha … Okay. Das war nur zum Aufwärmen!' });
  f.tovin1 = true; f.tovinPick = pick;
  await say(won ? ['Tovin: Nicht schlecht. Wirklich nicht schlecht.', 'Tovin: Ich geh über den Hohlweg nach Süden – nein, warte, der ist verschüttet. Dann eben der Lindenpfad. Wer zuerst in Erlenfurt ist!'] : ['Tovin: Gewonnen! … Hey, mach nicht so ein Gesicht. Beim nächsten Mal bist du dran.', 'Tovin: Wer zuerst in Erlenfurt ist!'], N);
  if (W) W.npcs = W.npcs.filter(x => x !== n);
}
async function brakk(G, N) {
  const s = G.state, f = s.flags;
  if (f.falkeTrag === 'helix') { f.falkeTrag = null; f.falke = 'helix'; delete s.bag.jungvogel; s.money += 800; sfx.get(); await say(['Brakk: Ein Sturmfalke! Jung, aber unverkennbar. Das Konsortium zahlt gut für seltene Mythen.', 'Brakk: 800 Kronen, wie versprochen. Er kommt in gute Hände – in unsere Forschungsstation in Erlenfurt.', '(Der Jungvogel sieht dich an, als Brakk den Käfig schließt.)'], N); rep(G, 'helix', 2); rep(G, 'gilde', -1); return; }
  if (!f.brakk1) { f.brakk1 = true; return say(['Brakk: Ah, Maelis’ neuer Schützling! Brakk, Konsortium Helix. Sehr erfreut.', 'Brakk: Die Gilde erzählt dir, wir wären Ausbeuter. Wir bauen Dämme, Lampen, Heilstationen. Frag in Erlenfurt, wer dort die Brücke bezahlt hat.', 'Brakk: Falls du unterwegs etwas … Seltenes findest: Ich zahle fair. Denk drüber nach.'], N); }
  if (f.jost && !f.pass && !s.bag.sprengsatz) { await say(['Brakk: Der Pass? Ein Jammer. Die Gilde zupft da seit Tagen mit Seilen herum.', 'Brakk: Das Konsortium löst so etwas in drei Sekunden. Ein kleiner Sprengsatz – geschenkt, als Zeichen guten Willens.'], N); if (await ask('Den Sprengsatz annehmen?')) await G.give('sprengsatz', 1, true); return; }
  return say(f.falke === 'helix' ? ['Brakk: Dein Falke hat schon einen Namen bekommen. „Objekt 14“. Nicht sehr poetisch, ich weiß.'] : ['Brakk: Mein Angebot steht. Seltene Mythen, gute Kronen.'], N);
}
async function okan(G, N) {
  const f = G.state.flags;
  if (!f.starter) return say('Okan: Ohne Mythe im Wald? Mutig. Oder dumm. Geh lieber zurück.', N);
  if (!f.schneiden) { await say(['Okan: Ich bin Wanderschmied. Ich schmiede nicht für Menschen – ich schmiede für Mythen.', `Okan: Deine Kleine hat scharfe Sinne. Gib ihr das hier: eine Rankenklinge. Damit zerteilt sie jeden Dornbusch.`, 'Okan: Die Gilde verschenkt so was nicht. Die Freien schon. Merk dir, wer dir geholfen hat.']); f.schneiden = true; await G.give('rankenklinge', 1, true); rep(G, 'freie', 1); return say('Okan: Stell dich vor einen Busch und drück A. Den Rest macht ihr zu zweit.', N); }
  if (f.jost && !f.pass && !f.schmuggel) { f.schmuggel = true; await say(['Okan: Der Pass ist zu? Für Leute mit Karren, ja.', 'Okan: Ganz im Nordwesten des Lindenpfads, östlich vom alten Schrein, steht ein Dornbusch, der dort nicht hingehört. Dahinter beginnt ein Pfad der Freien.', 'Okan: Du hast ihn nicht von mir.'], N); return; }
  return say(['Okan: Hinter den Dornen liegen die besseren Wege. War schon immer so.'], N);
}
// Nebengeschichte mit Folgen: der verletzte Jungvogel
async function falke(G, n, W) {
  const s = G.state, f = s.flags;
  await say(['Im Gras liegt ein junger Sturmfalke. Sein Flügel hängt schief, und um das Bein trägt er einen Ring mit eingestanzter Nummer.', 'Sturmfalken sind selten geworden, seit der Wächter schweigt. Dieser hier ist irgendwo ausgebrochen – oder ausgesetzt worden.']);
  const c = await choose([
    { label: 'Zur Hüterstation bringen', desc: 'Stallmeisterin Idun pflegt verletzte Mythen. Die Gilde wird wissen wollen, woher der Ring stammt.' },
    { label: 'Händler Brakk anbieten', desc: 'Brakk zahlt gut für seltene Mythen. Das Konsortium hat die besten Heiler – und eigene Pläne.' },
    { label: 'Selbst versorgen und freilassen', desc: 'Du schienst den Flügel mit dem, was du hast. Niemand erfährt davon. Er wird sich an dich erinnern.' },
    { label: 'Noch nicht entscheiden' }], { title: 'Was tust du?', w: 190 });
  if (c === 3 || c === null) return;
  if (c === 2) { f.falke = 'frei'; s.bag.falkenring = 1; await fadeTo(1, 0.3); await wait(0.4); W.npcs = W.npcs.filter(x => x !== n); await fadeTo(0, 0.3); sfx.cry(760); await say(['Du schienst den Flügel mit Zweigen und deinem Schal. Nach einer Weile hüpft der Falke ins Unterholz.', 'Er dreht sich noch einmal um und stößt einen hellen Ruf aus. Den Ring hast du ihm abgenommen – er liegt kalt in deiner Hand.']); f.ring = true; return rep(G, 'freie', 2); }
  f.falkeTrag = c === 0 ? 'gilde' : 'helix'; f.falke = 'unterwegs'; W.npcs = W.npcs.filter(x => x !== n); await G.give('jungvogel', 1, true);
  return say(c === 0 ? 'Du wickelst den Vogel vorsichtig in deinen Schal. Auf zur Hüterstation!' : 'Du wickelst den Vogel vorsichtig in deinen Schal. Brakk steht in Lindenhain beim Krämerladen.');
}
async function idun(G, N) {
  const s = G.state, f = s.flags;
  if (f.falkeTrag === 'gilde') { f.falkeTrag = null; f.falke = 'gilde'; delete s.bag.jungvogel; await say(['Idun: Ein Sturmfalke! Und beringt … Das ist eine Helix-Nummer. Die halten also doch welche.', 'Idun: Den pflege ich gesund. Und der Ring geht an Maelis – das ist der Beweis, den wir seit Monaten suchen.', 'Idun: Das vergisst dir die Gilde nicht.'], N); rep(G, 'gilde', 2); rep(G, 'helix', -1); await G.give('kraeutertee', 2, true); }
  if (!f.reiten) {
    if (!s.bag.bericht) return say('Idun: Du siehst aus, als hättest du etwas vergessen.', N);
    delete s.bag.bericht; f.reiten = true;
    await say(['Idun: Maelis’ Bericht? Zeig her. … Hm. Schlimmer, als ich dachte.', 'Idun: Du wirst weit laufen müssen. Oder – du läufst nicht. Komm mit nach draußen in Gedanken: Das ist Böe, ein Windläufer. Sie mag dich.', 'Idun: Nimm die Windpfeife. Im Freien einmal B drücken, und sie kommt. Noch einmal B, und sie läuft zurück in den Wald.'], N);
    await G.give('pfeife', 1, true); rep(G, 'gilde', 1); return;
  }
  if (f.jost && !f.pass && !s.bag.seile) { await say(['Idun: Jost braucht Seile für den Pass? Nimm die hier, frisch geflochten.', 'Idun: Es dauert länger als Helix’ Krachmacher. Dafür steht der Berg danach noch.'], N); return G.give('seile', 1, true); }
  await say(['Idun: Böe frisst am liebsten Lindenblüten. Bestich sie ruhig.', 'Idun: Und deine Mythen sehen müde aus. Gib sie mir einen Moment.'], N);
  await fadeTo(1, 0.3);
  s.team.forEach(restore);
  sfx.heal();
  await wait(0.5);
  await fadeTo(0, 0.3);
  return toast('Dein Team ist ausgeruht.');
}
async function shop(G, N) {
  const s = G.state, list = [['siegelstein', 60], ['lockbeere', 50], ['heiltrank', 40], ['heilkraut', 35], ['kraeutertee', 110], ['aethertrank', 90], ...(s.bag.angel ? [] : [['angel', 400]])];
  await say('Edda: Willkommen! Was darf’s sein?', N);
  const what = await choose(['Einkaufen', 'Aushang ansehen (Aufträge)'], { cancel: true, w: 190 }); if (what === null) return; if (what === 1) return EX.aushang(G);
  for (;;) { const c = await choose([...list.map(([k, p]) => ({ label: G.item(k).n, right: p + ' Kr', desc: G.item(k).d + `  (Du hast ${s.bag[k] || 0}.)` })), { label: 'Nichts, danke' }], { title: `Kronen: ${s.money}`, cancel: true, w: 170 });
    if (c === null || c === list.length) return;
    const [k, p] = list[c];
    if (s.money < p) { await say('Edda: Dafür reicht es leider nicht.', N); continue; } s.money -= p;
    s.bag[k] = (s.bag[k] || 0) + 1;
    sfx.get();
    toast(`${G.item(k).n} gekauft`);
    }
}
