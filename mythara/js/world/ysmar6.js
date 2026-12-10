// Welt 2 – Ysmar, Etappe W2.6 (docs/WELTEN.md): Finale. Rat am Kratersee, Entscheidung über die Feuer (flags.ys_wahl → ys_ende = 'schlaf'/'wach'),
// Kampf mit dem Eiswächter Hjarnir unter dem Eis, Abspann von Ysmar, das Thing von Ysmar (Liga 2, flags.ys_thing/ys_liga), Hjarnir danach fangbar.
import { say, ask, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from './maps.js';
import { YS_HALLEN } from './ysmar2.js';
import './ysmar5.js'; // Reihenfolge: Kratersee und Halle 16 müssen schon stehen
import { mkMon, maxHp, restore } from '../data/mon.js';

const H16 = YS_HALLEN.find(a => a.n === 16), SIG = H16.id + '_boss';
// Die vier Stimmen von Ysmar: Prüfung im Langhaus nach dem Finale
const THING = [
  { name: 'Feuermeister Hakon', look: 'ys_seemann', team: [['lohwolf', 67], ['erzsalamander', 67], ['laternengeist', 68], ['schachtschwinge', 68], ['lohwolf', 69]], reward: 6000, pre: 'Hakon: Ich habe ein Horn gebaut, das einen Berg wach hält. Mal sehen, ob ich auch etwas kann, das niemandem schadet.', lose: 'Gut. Das hat niemandem geschadet. Außer mir.' },
  { name: 'Abt Vetle', look: 'ys_abt', team: [['auroris', 68], ['polarfalter', 68], ['prismar', 69], ['polarqualle', 69], ['sonnenwaechter', 70]], reward: 6400, pre: 'Vetle: Ich habe zwölf Winter lang geschwiegen. Im Kampf lügt man wenigstens nicht. Fang an.', lose: 'Ehrlich verloren. Das ist neu für mich. Es ist nicht das Schlechteste.' },
  { name: 'Wachmeisterin Sigrun', look: 'ys_frau', team: [['lohwolf', 69], ['ewigwacht', 69], ['blitzhermelin', 70], ['aschenkaiser', 70], ['mittagswaran', 71]], reward: 6800, pre: 'Sigrun: Ich habe nichts mehr zu bewachen. Also bewache ich, wie gut du wirklich bist.', lose: 'Gut genug. Mehr als das.' },
  { name: 'Sprecherin Ragna', look: 'ys_ragna', epic: true, team: [['firnkoloss', 71], ['nordschwinge', 71], ['stalagmor', 72], ['firnrobbe', 72], ['sturmren', 72], ['firndrache', 74]], reward: 9000, pre: 'Ragna: Ich habe dich in dieses Land geholt, weil ich nicht weiterwusste. Jetzt will ich wissen, wem ich es verdanke.', lose: 'Ysmar hat eine neue Stimme. Sie ist lauter als meine. Gut so.' }];

// ---------------------------------------------------------------- Kratersee: der Rat versammelt sich, die Feuer gehen aus (oder nicht)
{ const T = MAPS.kratersee; for (const t of T.things) if (t.t === 'stove') t.show = s => s.flags.ys_ende !== 'schlaf';
  for (const [x, y] of [[4, 20], [12, 15], [17, 20], [23, 18]]) T.things.push({ t: 'crate', x, y, text: 'Eine kalte Feuerstelle. Jemand hat einen Kranz aus Tannenzweigen um die Asche gelegt.', show: s => s.flags.ys_ende === 'schlaf' });
  T.npcs.push({ id: 'ks_ragna', look: 'ys_ragna', x: 17, y: 12, dir: 'down', name: 'Sprecherin Ragna', show: s => !!s.flags.ys_rat && !s.flags.ys_ende, alert: true },
    { id: 'ks_vetle', look: 'ys_abt', x: 18, y: 12, dir: 'down', name: 'Abt Vetle', show: s => !!s.flags.ys_rat && !s.flags.ys_ende },
    { id: 'ks_solmere', look: 'ys_seemann', x: 9, y: 19, dir: 'right', name: 'Fremder Seefahrer', show: s => !!s.flags.ys_liga });
  const alt = H16.reden; H16.reden = s => (s.flags.ys_ende === 'schlaf' ? ['Sigrun: Die Halle bleibt. Das Feuer hier drin auch – eins. Zum Wärmen, nicht zum Wachen.', 'Sigrun: Ich habe letzte Nacht durchgeschlafen. Ich habe von meinem Bruder geträumt. Er hat gelacht. Ich wusste nicht mehr, wie das klang.'] : s.flags.ys_ende === 'wach' ? ['Sigrun: Die Feuer brennen. Er wacht. Wir wachen. Es ist, wie es war.', 'Sigrun: Aber seit du unten warst, sehe ich das Auge, wenn ich Holz nachlege. Früher habe ich nur das Wasser gesehen.'] : alt(s));
  MAPS.ys_langhaus.npcs.push({ id: 'ys_bote', look: 'ys_seemann', x: 8, y: 6, dir: 'left', name: 'Fremder Seefahrer', show: s => !!s.flags.ys_liga }); }

export function onMap() {}
export function goal(s) {
  const f = s.flags; if (f.welt !== 2 || !f.ys_auge) return null;
  if (!f.ys_rat) return { t: 'Die achte Zeile', d: 'Du hast dem Eiswächter ins Auge gesehen. Geh zurück zu Sigrun in die Wachfeuerhalle am Kratersee und sag ihr die achte Zeile.' };
  if (!f.ys_wahl) return { t: 'Der Rat am Kratersee', d: 'Ragna und Abt Vetle sind heraufgekommen. Ganz Ysmar steht am Ufer des Kratersees. Sprich mit Ragna (Nordufer des Lagers).' };
  if (!f.ys_ende) return { t: 'Der Eiswächter', d: 'Unter dem Eis regt sich Hjarnir. Tauch an einem Eisloch des Kratersees hinunter und tritt vor die Eiswand. Ruh dich vorher aus.' };
  if (!f.ys_liga) return { t: 'Das Thing von Ysmar', d: `Ragna erwartet dich im Langhaus von Fjordholm zum Thing: vier Stimmen, vier Kämpfe (Level 67–74). Bestanden: ${f.ys_thing || 0}/4.` };
  if (!f.ys_solmere) return { t: 'Ein Schiff aus dem Süden', d: 'Im Langhaus von Fjordholm wartet ein fremder Seefahrer. Er kommt von weit her – aus Solmere.' };
  return { t: 'Stimme von Ysmar', d: 'Ysmar ist zur Ruhe gekommen. Unter dem Kratersee wartet Hjarnir auf Hüter, die das Thing bestanden haben. Die Reise nach Solmere beginnt bald; die Geschichte geht weiter.' };
}
async function finale(G, W) {
  const s = G.state, f = s.flags, schlaf = f.ys_wahl === 'schlaf'; let lvl = 68, k = 1; const why = [];
  await say(schlaf ? ['Die Eiswand ist dünn geworden. Über dir ist es dunkel – die Feuer sind aus.', 'Das Auge sinkt zu. Zum ersten Mal. Und dann, im Halbschlaf, schlägt er um sich: Zwölf Winter ohne Traum brechen auf einmal über ihn herein.', 'Er träumt das Tauwetter. Jetzt. Hier. Wenn ihn niemand beruhigt, bricht der See auf einen Schlag.'] : ['Die Eiswand ist rissig. Über dir brennen die Feuer heller als je zuvor.', 'Das Auge ist rot. Das Lid zuckt. Dann wirft er sich gegen das Eis – nicht aus Wut. Aus Erschöpfung, die keinen anderen Ausweg mehr findet.', 'Wenn er hier ausbricht, hält ihn kein Feuer und kein Horn mehr.']);
  if (schlaf && f.ys_horn === 'still') { k *= 0.85; why.push('Im Berg ist es still. Kein Horn, kein Feuer. Sein Atem wird langsamer, noch während er tobt.'); }
  if (!schlaf && f.ys_horn === 'laut') { lvl++; why.push('Tief im Berg dröhnt Hakons Horn. Der Ton fährt ihm durch jede Schuppe.'); }
  if (schlaf && f.ys_horn === 'laut') why.push('Tief im Berg dröhnt noch das Horn. Er will schlafen – und etwas reißt ihn immer wieder hoch.');
  if (!schlaf && f.ys_horn === 'still') why.push('Im Berg ist es still. Aber über ihm brennen dreißig Feuer, und das genügt.');
  for (const t of why) await say(t);
  const boss = mkMon('hjarnir', lvl); boss.hp = Math.floor(maxHp(boss) * k);
  const r = await G.fight({ foes: [boss], boss: 'Eiswächter Hjarnir' }); if (r !== 'win') return;
  f.ys_ende = f.ys_wahl; f[schlaf ? 'ys_tau' : 'ys_starr'] = true; sfx.get(); E.shake = 0.6; await fadeTo(1, 0.8, schlaf ? '#d8f4ff' : '#ffb060');
  if (schlaf) await say(['Hjarnir sinkt auf den Grund. Der Schweif rollt sich ein. Das Auge schließt sich – ganz.', 'Ein Atemzug, so lang, dass der ganze See sich hebt und senkt. Dann noch einer. Langsamer.', 'Über dir knackt das Eis. Nicht wie etwas, das bricht. Wie etwas, das sich nach langer Zeit streckt.', '„Wer schläft, der hält.“']);
  else await say(['Hjarnir sinkt gegen die Eiswand. Er kämpft nicht mehr. Er schläft auch nicht.', 'Das Auge bleibt offen. Es sieht dich an, lange. Dann sieht es nach oben, zu den Feuern.', 'Das Eis schließt die Risse. Fest, klar, kalt. Es wird halten. Noch einen Winter. Und noch einen.', '„Wer wacht, der friert.“']);
  await W.warp('kratersee', 13, 12, 'down'); await fadeTo(0, 1.2, schlaf ? '#d8f4ff' : '#ffb060'); s.team.forEach(restore);
  if (schlaf) await say(['Als du auftauchst, ist es Morgen. Am Ufer steht ganz Ysmar und sagt kein Wort.', 'Am Rand des Kratersees, eine Handbreit, glänzt offenes Wasser. Ein Kind kniet davor und hält die Finger hinein.', 'Sigrun: Es ist kalt. … Es ist einfach nur kalt. Wie Wasser eben.', f.ys_horn === 'still' ? 'Hakon legt die Axt weg. Er setzt sich neben die kalte Asche seines Feuers und schaut auf den See, bis die Sonne über dem Grat steht.' : 'Hakon steht auf. „Ich gehe hinunter in den Stollen“, sagt er. „Ich ziehe den Keil selbst.“', 'Ragna: Im Frühjahr wird der Fjord steigen. Wir bauen das Unterdorf diesmal höher. Wir haben zwölf Winter Zeit verloren – fangen wir an.']);
  else await say(['Als du auftauchst, brennen die Feuer. Alle dreißig. Jemand hat Holz nachgelegt, während du unten warst.', 'Sigrun: Er hält. … Er hält. Sag mir, dass es richtig war.', 'Du sagst nichts. Sie nickt, als hättest du geantwortet.', f.ys_horn === 'still' ? 'Hakon: Ich baue das Horn nicht wieder auf. Die Feuer reichen. Mehr tue ich ihm nicht an.' : 'Hakon: Das Horn bleibt. Die Feuer bleiben. Und ich bleibe auch. Jemand muss ihm wenigstens in die Augen sehen dabei.', 'Ragna: Dann wachen wir weiter. Aber von heute an weiß jeder in Ysmar, was das kostet – und wen. Das Lied wird wieder ganz gesungen. Alle acht Zeilen.']);
  await say(['– ENDE DER GESCHICHTE VON YSMAR –', schlaf ? 'Du hast die Feuer gelöscht. Ysmar bekommt seine Jahreszeiten zurück – und mit ihnen das Tauwetter.' : 'Du hast die Feuer brennen lassen. Ysmar bleibt sicher unter dem Eis – und einer bezahlt dafür.', 'Neue Mythen zeigen sich am Firnweg und am Kratersee. Ragna lädt dich zum Thing ins Langhaus von Fjordholm.']);
  await G.give('sternsiegel', 3, true); s.money += 8000; toast('+8000 Kronen'); G.autosave();
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  if (n.id === SIG && f.ys_auge && !f.ys_rat) {
    await say(['Sigrun: Du warst unten. Ich sehe es. Alle sehen danach so aus.', 'Du sagst die achte Zeile. Laut. In der Halle der Wachenden.', '„Lösch das Feuer. Lass sie ruhn.“', 'Sigrun schweigt lange. Die Zunderwelpen in den Schalen heben die Köpfe.', 'Sigrun: Ich kann das nicht allein entscheiden. Und du auch nicht. Ragna ist seit gestern auf dem Steig – Vetle hat sie geholt. Der alte Mann ist zu Fuß heraufgekommen.', 'Sigrun: Wir treffen uns am Ufer. Alle. Wachende, Fischer, Mönche. Und dann sagst du, was du gesehen hast.'], N);
    f.ys_rat = true; sfx.get(); G.autosave(); return true; }
  if (n.id === 'ks_vetle') { await say(f.ys_wahl ? ['Vetle: Es ist entschieden. Jetzt geh hinunter. Er spürt es schon.'] : ['Vetle: Ich habe ihnen vorhin die Urschrift vorgelesen. Alle acht Zeilen. Mit dem richtigen Wort.', 'Vetle: Niemand hat mich angeschrien. Das war schlimmer, als ich dachte.'], N); return true; }
  if (n.id === 'ks_ragna') {
    if (f.ys_wahl) { await say('Ragna: Der See arbeitet. Tauch hinunter – an irgendeinem Loch. Und komm wieder herauf.', N); return true; }
    await say(['Am Ufer stehen Hunderte. Fackeln, Fellmützen, Kinder auf Schultern. Niemand redet.', 'Ragna: Ysmar! Ihr kennt das Lied. Ihr kennt es jetzt ganz. Acht Zeilen, und keine davon sagt: Haltet sie wach.', 'Sigrun: Und keine davon hat meinen Bruder aus dem Wasser gezogen! Wenn er schläft, taut es. Wenn es taut, steigt der Fjord. Das Lied sagt nicht, wer dann ertrinkt.', 'Vetle: Nein. Das sagt es nicht. Deshalb habe ich es geändert. Und seitdem ertrinkt hier niemand mehr – und nichts wächst mehr.', 'Ragna: Die Stimmen sind geteilt. Halb und halb, ich habe gezählt. Bleibt eine. Die von jemandem, der unten war und kein Haus in Ysmar hat.', 'Ragna dreht sich zu dir. Alle drehen sich zu dir.', 'Löschen: Hjarnir schläft, die Jahreszeiten kehren zurück – und das Tauwetter. Brennen lassen: Das Eis hält, niemand ertrinkt – und einer bezahlt.']);
    const c = await choose(['Die Feuer löschen – er darf schlafen', 'Die Feuer brennen lassen – er wacht', 'Noch nicht entscheiden'], { title: 'Das Lied unter dem Eis', cancel: true, w: 230 }); if (c === null || c === 2) return true;
    f.ys_wahl = c === 0 ? 'schlaf' : 'wach'; sfx.get(); E.shake = 0.7; await fadeTo(0.7, 0.4, c === 0 ? '#101828' : '#ffb060'); await fadeTo(0, 0.9, c === 0 ? '#101828' : '#ffb060');
    if (c === 0) await say(['Du sagst es. Eine Weile geschieht nichts.', 'Dann geht Sigrun zu ihrem Feuer. Sie kniet sich hin. Sie legt beide Hände Schnee darauf.', 'Eins nach dem anderen gehen die Feuer aus. Dreißig. Es wird dunkel am Kratersee – und über euch, zum ersten Mal ruhig, steht das Nordlicht.', 'Dann bebt das Eis.']);
    else await say(['Du sagst es. Sigrun schließt die Augen.', 'Ragna: Dann bleibt es dabei. Aber wir legen nicht mehr blind nach. Jeder, der Holz trägt, geht einmal hinunter und sieht ihn an.', 'Jemand wirft ein Scheit ins nächste Feuer. Funken steigen auf. Das Nordlicht über dem Krater zuckt.', 'Dann bebt das Eis.']);
    await say('Ragna: Er hat es gehört. So oder so – er regt sich. Jemand muss hinunter. Du kennst den Weg.', N); W.npcs.forEach(x => (x.alert = false)); G.autosave(); return true; }
  if (n.id === 'uk_auge' && f.ys_wahl && !f.ys_ende) { if (!await ask('Hinter dem Eis wälzt sich Hjarnir. Trittst du vor die Wand? (Bosskampf, Level 68)')) return true; await finale(G, W); return true; }
  if (n.id === 'uk_auge' && f.ys_ende) {
    if (f.ys_hjarnir) { await say(f.ys_ende === 'schlaf' ? 'Die Schlafstätte ist leer. Im Schlick liegt der Abdruck von etwas sehr Großem. Er ist freiwillig mitgekommen.' : 'Die Eiswand steht offen. Er ist mit dir gegangen. Oben brennen die Feuer weiter – aus Gewohnheit.'); return true; }
    if (!f.ys_liga) { await say(f.ys_ende === 'schlaf' ? ['Hjarnir schläft. Die Schuppen heben und senken sich wie eine sehr langsame Brandung.', 'Du störst ihn nicht. Noch nicht – vielleicht, wenn ganz Ysmar dir vertraut.'] : ['Das Auge folgt dir. Offen. Es sieht nicht mehr bittend aus. Nur noch geduldig.', 'Er lässt dich nicht näher. Noch nicht – vielleicht, wenn ganz Ysmar dir vertraut.']); return true; }
    await say(f.ys_ende === 'schlaf' ? ['Hjarnir öffnet ein Auge. Nur eines, nur halb. Er erkennt dich.', 'Er hebt den Kopf, als wollte er sagen: Ich habe geschlafen. Jetzt zeig mir, wofür ich aufwachen soll.'] : ['Hjarnir drückt die Stirn gegen die Eiswand. Sie springt – genau so weit, dass du hindurchpasst.', 'Wenn er schon wachen muss, dann will er wenigstens nicht mehr allein wachen.']);
    if (!await ask('Stellst du dich dem Eiswächter? (Er lässt sich mit einem Siegel binden. Level 72)')) return true;
    const m = mkMon('hjarnir', 72), r = await G.fight({ foes: [m], wild: true, epic: true });
    if (r === 'catch') { f.ys_hjarnir = true; await say('Hjarnir neigt den Kopf. Der Bund ist geschlossen. Das Eis über euch singt einen einzigen, hellen Ton.'); W.npcs = W.npcs.filter(x => x !== n); G.autosave(); }
    else if (r === 'win') await say('Hjarnir sinkt zurück. Er wartet. Er hat Zeit.');
    return true; }
  if (n.id === 'ragna' && f.ys_ende) {
    if (f.ys_liga) { await say([f.ys_ende === 'schlaf' ? 'Ragna: Der Fjord ist um eine Elle gestiegen. Wir haben den Steg höher gesetzt. Es ist Arbeit. Es ist gute Arbeit.' : 'Ragna: Die Feuer brennen. Aber die Schichten sind kürzer, und jeder schläft jede zweite Nacht. Das war meine Bedingung.', 'Ragna: Unter dem Kratersee wartet Hjarnir auf dich. Er lässt nur an sich heran, wem ganz Ysmar vertraut. Das bist jetzt du.'], N); return true; }
    const i = f.ys_thing || 0;
    if (!i && !f.ys_thingStart) { f.ys_thingStart = true; await say(['Ragna: Da bist du. Setz dich nicht – das Thing ist einberufen.', 'Ragna: Wer in Ysmar mitreden will, muss sich den vier Stimmen stellen: dem, der baute. Dem, der schrieb. Der, die wachte. Und der, die fragte.', 'Ragna: Vier Kämpfe. Zwischen den Kämpfen versorgen wir dein Team. Du kannst jederzeit unterbrechen und später weitermachen.'], N); }
    const T = THING[i]; if (!await ask(`Ragna: Stimme ${i + 1} von 4 – ${T.name}, Level ${T.team[0][1]}–${T.team[T.team.length - 1][1]}. Bereit?`, N)) return true;
    if (!await G.duel(T)) return true;
    f.ys_thing = i + 1; await fadeTo(1, 0.3); s.team.forEach(restore); sfx.heal(); await wait(0.4); await fadeTo(0, 0.3);
    if (f.ys_thing < 4) { toast(`Thing von Ysmar ${f.ys_thing}/4 – Team versorgt`); G.autosave(); return true; }
    f.ys_liga = true; sfx.get(); await fadeTo(0.6, 0.3, '#fff8d0'); await fadeTo(0, 0.8, '#fff8d0');
    await say(['Ragna legt ihren Sprecherstab quer über den Tisch.', `Ragna: Das Thing hat gehört. ${s.name} ist von heute an STIMME VON YSMAR. Wer hier oben etwas entscheidet, fragt dich vorher.`, 'Ragna: Und noch etwas. Unter dem Kratersee liegt jemand, der dich kennt. Geh ihn besuchen. Mit einem Siegel in der Tasche.', 'Ragna: Ach ja – heute Morgen hat ein Schiff angelegt. Fremde Segel, rot wie Ziegel. Der Seefahrer sitzt hinten am Feuer und fragt nach dir.'], N);
    await G.give('sternsiegel', 5, true); s.money += 15000; toast('+15000 Kronen'); W.load(W.id, W.p.x, W.p.y, W.p.dir); G.autosave(); return true; }
  if (n.id === 'ys_bote' || n.id === 'ks_solmere') { f.ys_solmere = true; await say(['Seefahrer: Du bist das? Die Stimme von Ysmar? Ich hatte jemand Größeres erwartet. Nichts für ungut.', 'Seefahrer: Ich komme aus Solmere. Weit im Süden, wo die Sonne nicht untergeht, wenn sie nicht will. Bei uns schläft der Wächter nicht zu wenig. Er schläft seit hundert Jahren – und wacht nicht mehr auf.', 'Seefahrer: Man sagt, du kennst dich mit so etwas aus. Mein Schiff liegt im Fjord. Ich warte, bis das Eis im Hafen trägt oder taut. Eins von beidem wird es ja wohl tun.', '(Die Reise nach Solmere – Welt 3 – beginnt bald.)'], N); G.autosave(); return true; }
  return false;
}
