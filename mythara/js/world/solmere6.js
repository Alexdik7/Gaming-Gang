// Welt 3 – Solmere, Etappe W3.6 (docs/WELTEN.md): Finale. Alle acht Hüter und Zafira am Tempeltor (flags.so_siegel), Sonnengipfel mit Solvane,
// Entscheidung flags.so_wahl ('ruhe' = er setzt ab / 'weg' = er geht wieder, das Land trägt mit), Bosskampf → flags.so_ende + so_nacht (die Zeit läuft wieder),
// Rat der Stunden bei Zafira (Liga 3: flags.so_ratStart, so_rat 0–4, so_liga), Solvane danach fangbar (so_solvane), Abschluss der drei Welten (flags.welten3).
import { say, ask, toast, choose } from '../ui/ui.js';
import { sfx, fadeTo, wait, E } from '../engine.js';
import { MAPS } from './maps.js';
import { so } from './solmere.js';
import { SO_HALLEN } from './solmere2.js';
import './solmere5.js';
import { mkMon, restore } from '../data/mon.js';

const mk = (w, h, c = '.') => Array.from({ length: h }, () => Array(w).fill(c));
const R = (g, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j]?.[i] !== undefined) g[j][i] = c; };
const border = (g, c) => { const h = g.length, w = g[0].length; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) g[y][x] = c; };
const wartet = s => !!s.flags.so_wort8 && !s.flags.so_ende; // die Hüter stehen am Tempel
const RAT = [
  { name: 'Großglöckner Harun', look: 'so_waechter', team: [['samumschwinge', 98], ['gongskarab', 98], ['samumgeist', 99], ['dunkelschwinge', 99], ['hallschwinge', 100]], reward: 9000, pre: 'Harun: Ich habe sechzig Jahre das Falsche laut gesagt. Lass mich einmal das Richtige leise tun: gegen dich antreten.', lose: 'Gut. Das war ehrlich. Mehr wollte ich nicht mehr vom Leben.' },
  { name: 'Hallenmeister Tarek', look: 'so_waechter', team: [['schattenstachel', 98], ['dunkelschwinge', 98], ['saeulenhueter', 99], ['nebelfuerst', 99], ['klingenfuerstin', 100]], reward: 9400, pre: 'Tarek: Meine Halle ist nicht mehr der einzige Schatten von Solmere. Ich weiß noch nicht, was ich jetzt bin. Finden wir es heraus.', lose: 'Jemand, der verlieren kann. Das reicht für den Anfang.' },
  { name: 'Hallenmeisterin Amira', look: 'so_zafira', team: [['palmwedler', 98], ['lotoskarpfen', 98], ['tauranke', 99], ['urwaldwyrm', 99], ['daemmerlilie', 100]], reward: 9800, pre: 'Amira: Ich habe die Tücher abgenommen. Die Lilien sind aufgegangen, alle auf einmal. Ich bin noch ganz durcheinander. Kämpf mit mir, das hilft.', lose: 'Ja. Jetzt geht es wieder.' },
  { name: 'Stundenmeisterin Zafira', look: 'so_zafira', epic: true, team: [['sonnenwaechter', 99], ['miragea', 99], ['spiegelechse', 99], ['duenenfuerst', 100], ['sonnenskarab', 100], ['sonnensplitter', 100]], reward: 14000, pre: 'Zafira: Dreißig Jahre Bücher. Dann kommst du und liest mir in einem Sommer vor, was darin fehlt. Jetzt will ich sehen, was du sonst noch kannst.', lose: 'Schreib das auf. Nein – ich schreibe es auf. Diesmal in ein Buch, das niemand leer lässt.' }];
const WORT = { th_rashid: 'Rashid: Ich bin gerannt. Die ganze Treppe. Es gibt wieder etwas, wofür man pünktlich sein muss.', th_naila: 'Naila: Ich habe mein Glas den ganzen Weg getragen und keinen Tropfen verschüttet. Sag ihm das, wenn er fragt.', th_samira: 'Samira: Leilas Urenkelin steht unten am Tor. Sie traut sich nicht herauf. Sag ihm, dass sie da ist.', th_tarek: 'Tarek: Wir schulden ihm etwas anderes als Lärm. Geh. Du weißt, was.', th_yasmin: 'Yasmin: Nasir hat die zwölf Tafeln neu geschrieben. Die letzte ist noch leer. Die schreibst du heute.',
  tt_harun: 'Harun: Ich habe kein Seil mitgebracht. Nur das Glas. Ich weiß nicht, wohin mit meinen Händen.', tt_kamal: 'Kamal: Ich trage seit vierzig Jahren Krüge hier herauf. Das Glas ist das Leichteste, was ich je getragen habe. Und das Schwerste.', tt_amira: 'Amira: Wenn er absetzt, nehme ich die Tücher ab. Ich habe die Schere schon in der Tasche.' };

// ---------------------------------------------------------------- Tempelhof und Vorhalle: die Hüter versammeln sich
{ const Z = MAPS.so_stundenhaus.npcs.find(n => n.id === 'zafira'); Z.show = s => !wartet(s);
  MAPS.tempelhof.npcs.push(...[['th_rashid', 'so_waechter', 7, 11, 'Hallenmeister Rashid'], ['th_naila', 'so_zafira', 8, 12, 'Hallenmeisterin Naila'], ['th_samira', 'so_zafira', 13, 11, 'Hallenmeisterin Samira'], ['th_tarek', 'so_waechter', 14, 12, 'Hallenmeister Tarek'], ['th_yasmin', 'so_zafira', 12, 13, 'Hallenmeisterin Yasmin']].map(([id, look, x, y, name]) => ({ id, look, x, y, dir: 'up', name, show: wartet })));
  MAPS.so_tempeltor.npcs.push({ id: 'tt_zafira', look: 'so_zafira', x: 4, y: 2, dir: 'down', name: 'Stundenmeisterin Zafira', show: wartet, alert: true }, { id: 'tt_harun', look: 'so_waechter', x: 2, y: 3, dir: 'right', name: 'Großglöckner Harun', show: wartet }, { id: 'tt_kamal', look: 'so_waechter', x: 2, y: 5, dir: 'right', name: 'Hallenmeister Kamal', show: wartet }, { id: 'tt_amira', look: 'so_zafira', x: 6, y: 5, dir: 'left', name: 'Hallenmeisterin Amira', show: wartet });
  const g = mk(16, 16); border(g, 'X'); R(g, 7, 8, 2, 8, '='); R(g, 5, 5, 6, 3, '='); for (const [x, y] of [[3, 3], [12, 3], [3, 11], [12, 11]]) g[y][x] = 'r';
  MAPS.sonnengipfel = so({ name: 'Sonnengipfel', sub: 'Solmere – der höchste Punkt', rows: g.map(r => r.join('')), seed: 660, music: 'town', houses: [], tint: [255, 248, 215],
    things: [{ t: 'sign', x: 10, y: 12, text: 'Kein Schild. Nur ein Stein, in den jemand mit dem Fingernagel geritzt hat: „Ich komme wieder, wenn ich weiß, was ich sagen soll.“ Der Stein ist sehr alt.' }],
    npcs: [{ id: 'sg_solvane', beast: 'solvane', x: 8, y: 5, name: 'Solvane', glow: () => true, show: s => !s.flags.so_solvane }],
    exits: [{ x: 7, y: 15, w: 2, to: 'tempelhof', tx: 14, ty: 9 }] });
  const A24 = SO_HALLEN.find(a => a.n === 24), alt = A24.reden; A24.reden = s => (s.flags.so_ende ? ['Amira: Die Tücher sind ab. Die Lilien gehen jeden Abend auf und jeden Morgen zu, ganz von allein. Ich habe plötzlich sehr viel Zeit.', 'Amira: Gestern stand halb Hochrast im Garten und hat zugesehen, wie es dunkel wird. Ein Kind hat gefragt, ob das wieder weggeht. Ich habe gesagt: Ja. Und es kommt wieder.'] : alt(s)); }

export function goal(s) {
  const f = s.flags; if (f.welt !== 3 || !f.so_wort8) return null;
  if (!f.so_siegel) return { t: 'Acht Stundengläser', d: 'Zafira und die acht Hüter sind zum Sonnentempel aufgestiegen. Sie warten in der Vorhalle am Tempelhof (großes gelbes Dach). Sprich mit Zafira.' };
  if (!f.so_ende) return { t: 'Der Sonnengipfel', d: 'Das Siegel ist offen. Der Siegelwächter in der Vorhalle lässt dich hinauf – allein. Oben steht Solvane. Ruh dich vorher aus (Hochrast). Bosskampf, Level 100.' };
  if (!f.so_liga) return { t: 'Der Rat der Stunden', d: `In Solmere wird es wieder Abend. Zafira erwartet dich im Stundenhaus von Safrana zum Rat der Stunden: vier Kämpfe (Level 98–100). Bestanden: ${f.so_rat || 0}/4.` };
  if (!f.so_solvane) return { t: 'Solvane', d: 'Du bist Stimme der Stunden. Auf dem Sonnengipfel (über die Vorhalle des Tempels) wartet Solvane auf dich – mit einem Siegel in der Tasche.' };
  return { t: 'Hüter dreier Welten', d: 'Vaelis, Ysmar, Solmere: drei Wächter, drei Länder, und alle drei haben wieder, was ihnen gefehlt hat. Die Hauptgeschichte von Mythara ist erzählt. Die Welt gehört dir.' };
}
async function finale(G, W) {
  const s = G.state, f = s.flags, ruhe = f.so_wahl === 'ruhe';
  await say(['Er hat dich gehört. Du siehst es an den Schultern.', 'Aber die Arme kommen nicht herunter. Hundert Jahre haben sie gehalten – sie wissen nicht mehr, wie Loslassen geht.', 'Und die Sonne über ihm zieht. Sie will weiter. Wenn er jetzt einfach nachgibt, stürzt sie.', 'Er dreht sich zu dir um, langsam, die ganze Last über dem Kopf. Er will wissen, ob das, was nach ihm kommt, stark genug ist.']);
  const r = await G.fight({ foes: [mkMon('solvane', 100)], boss: 'Sonnenwächter Solvane' }); if (r !== 'win') return;
  f.so_ende = f.so_wahl; f.so_nacht = true; sfx.get(); E.shake = 0.6; await fadeTo(1, 0.8, '#ffb060');
  if (ruhe) await say(['Solvane geht in die Knie. Ganz langsam, wie jemand, der etwas Zerbrechliches abstellt.', 'Die Scheibe löst sich von seinen Händen. Sie fällt nicht. Sie rollt – nach Westen, auf dem Weg, den sie immer gehen wollte.', 'Er sieht ihr nach. Dann sieht er auf seine Hände. Dann setzt er sich hin.', 'Hundert Jahre. Und das Erste, was er tut, ist: sich hinsetzen.']);
  else await say(['Solvane richtet sich auf. Die Arme zittern nicht mehr.', 'Er macht einen Schritt. Nach Westen. Den ersten seit hundert Jahren. Der Fels unter ihm knirscht.', 'Hinter dir, auf der Treppe, Schritte. Kamal. Dann Rashid. Dann Lastträger, Glöckner, eine alte Frau mit Stock. Sie stellen sich neben ihn und heben die Hände.', 'Sie tragen nichts – die Sonne ist zu hoch. Aber er ist nicht mehr allein darunter. Und er geht.']);
  s.time = 18.6; await W.warp('tempelhof', 10, 12, 'down'); await fadeTo(0, 1.4, '#ffb060'); s.team.forEach(restore);
  await say(['Als du in den Tempelhof trittst, ist das Licht anders. Länger. Die Schatten liegen quer über den Hof.', 'Niemand spricht. Neun Leute stehen da und sehen zu, wie ein Schatten wandert.', 'Amira geht in den Garten. Man hört eine Schere. Die Tücher fallen.', 'Harun: Es wird … rot. Der Himmel wird rot. Ist das richtig so?', 'Zafira: Ja. Das ist richtig so. Das nennt man Abend.', ruhe ? 'Oben auf dem Gipfel sitzt eine Gestalt und sieht zu, wie die Sonne untergeht. Zum ersten Mal von außen.' : 'Über den Grat im Westen zieht eine kleine Gestalt, und hinter ihr eine Reihe noch kleinerer. Sie tragen den Tag nach Hause.', 'Unten in Qasr fängt ein Kind an zu weinen, weil es dunkel wird. Seine Großmutter lacht so sehr, dass sie sich setzen muss.']);
  await say(['– ENDE DER GESCHICHTE VON SOLMERE –', ruhe ? 'Du hast ihm gesagt, dass er absetzen darf. Die Sonne geht ihren Weg allein – und Solvane ruht.' : 'Du hast ihm gesagt, dass er nicht allein tragen muss. Solvane geht wieder – und das Land geht mit.', 'In Solmere gibt es wieder Abend, Nacht und Tau. Neue Mythen zeigen sich in der Dämmerung. Zafira lädt dich zum Rat der Stunden ins Stundenhaus von Safrana.']);
  await G.give('sternsiegel', 3, true); s.money += 12000; toast('+12000 Kronen'); G.autosave();
}
export async function talk(G, n, W) {
  const s = G.state, f = s.flags, N = { name: n.name };
  if (WORT[n.id]) { await say(f.so_siegel ? `${n.name.split(' ')[1]}: Das Tor ist offen. Wir warten hier. Hinauf gehst du.` : WORT[n.id], N); return true; }
  if (n.id === 'tt_zafira') {
    if (f.so_siegel) { await say(['Zafira: Geh hinauf. Der Siegelwächter öffnet dir.', 'Zafira: Und rede nicht zu viel. Er hat hundert Jahre lang zu viel gehört.'], N); return true; }
    await say(['Zafira steht vor dem inneren Tor, auf ihren Stock gestützt, außer Atem und sehr zufrieden.', 'Zafira: Vierhundert Stufen. Und noch ein paar. Ich habe mich zweimal tragen lassen. Sag es niemandem.', 'Zafira: Alle sind da. Zum ersten Mal seit hundert Jahren stehen die acht Stunden an einem Ort.'], N);
    await say(['Einer nach dem anderen treten die Hüter vor und setzen ihr Stundenglas in den Stein.', 'Morgen. Vormittag. Mittag. Die Stunde danach. Nachmittag. Abend. Die siebte. Die achte.', 'In allen acht Gläsern beginnt der Sand zu laufen. Gleichzeitig.']); sfx.get(); E.shake = 0.5; await fadeTo(0.7, 0.3, '#fff8d0'); f.so_siegel = true; W.load(W.id, W.p.x, W.p.y, W.p.dir); await fadeTo(0, 0.9, '#fff8d0');
    await say(['Das Tor geht auf. Dahinter: Stufen, und Licht.', 'Zafira: Wir haben geredet, wer hinaufgeht. Harun wollte. Ich wollte. Amira hat gesagt: keiner von uns.', 'Zafira: Wir haben gebeten, wir haben vergessen, wir haben geläutet. Wer jetzt hinaufgeht, sollte jemand sein, der ihm nichts schuldet – und es trotzdem sagt.', 'Zafira: Du. Der Siegelwächter öffnet dir, wenn du bereit bist.'], N); G.autosave(); return true; }
  if (n.id === 'tt_waechter' && f.so_siegel) {
    if (!await ask(f.so_ende ? 'Siegelwächter: Das Tor steht jetzt immer offen. Hinauf zum Gipfel?' : 'Siegelwächter: Das Tor ist offen. Hinter dir warten neun Leute. Vor dir wartet einer. Hinaufgehen?', N)) return true;
    await fadeTo(1, 0.4, '#fff8d0'); await W.warp('sonnengipfel', 8, 13, 'up'); await fadeTo(0, 0.6, '#fff8d0'); return true; }
  if (n.id === 'sg_solvane') {
    if (!f.so_ende) {
      if (!f.so_wahl) {
        await say(['Er ist größer, als du dachtest. Und dünner.', 'Er steht breitbeinig auf dem Fels, die Arme über dem Kopf, und über seinen Händen – so nah, dass du die Hitze schmeckst – die Sonne.', 'Die Füße sind eine Handbreit in den Stein gesunken. Er sieht nicht herunter. Aber er weiß, dass du da bist.', 'Du hast acht Stunden gehört. Die achte ist kein Bericht. Sie ist ein Auftrag.', 'Absetzen: Er lässt die Sonne los, sie geht ihren Weg allein, und er ruht. Mittragen: Er geht wieder, wie früher – aber das Land geht von nun an mit.']);
        const c = await choose(['„Du darfst absetzen.“', '„Du musst nicht allein tragen.“', 'Noch nichts sagen'], { title: 'Die achte Stunde', cancel: true, w: 230 }); if (c === null || c === 2) return true;
        f.so_wahl = c === 0 ? 'ruhe' : 'weg'; sfx.get(); await say(c === 0 ? ['Du sagst es. Laut, damit es über die Hitze trägt.', '„Du darfst absetzen. Es ist gut. Es war lange gut.“', 'Die Scheibe über ihm zittert.'] : ['Du sagst es. Laut, damit es über die Hitze trägt.', '„Du musst nicht allein tragen. Sie sind alle hier. Sie gehen mit.“', 'Die Scheibe über ihm zittert.']); G.autosave(); }
      if (!await ask('Solvane dreht sich zu dir um. Stellst du dich ihm? (Bosskampf, Level 100)')) return true; await finale(G, W); return true; }
    if (!f.so_liga) { await say(f.so_ende === 'ruhe' ? ['Solvane sitzt auf dem Fels und sieht nach Westen. Seine Hände liegen offen im Schoß.', 'Er nickt dir zu. Mehr nicht. Noch nicht – vielleicht, wenn ganz Solmere dir vertraut.'] : ['Solvane steht am Grat, die Sonne über sich, und wartet auf die Träger aus Hochrast. Er geht erst los, wenn sie da sind.', 'Er nickt dir zu. Mehr nicht. Noch nicht – vielleicht, wenn ganz Solmere dir vertraut.']); return true; }
    await say(f.so_ende === 'ruhe' ? ['Solvane steht auf, als du kommst. Es dauert eine Weile. Er hat es nicht eilig – zum ersten Mal.', 'Er hat hundert Jahre an einem Ort gestanden. Er würde gern etwas von der Welt sehen.'] : ['Solvane bleibt stehen, als du kommst. Die Träger gehen weiter – sie kennen den Weg jetzt.', 'Er sieht ihnen nach. Dann sieht er dich an. Sie brauchen ihn nicht mehr jeden Tag.']);
    if (!await ask('Stellst du dich dem Sonnenwächter? (Er lässt sich mit einem Siegel binden. Level 100)')) return true;
    const r = await G.fight({ foes: [mkMon('solvane', 100)], wild: true, epic: true });
    if (r === 'catch') { f.so_solvane = true; await say('Solvane neigt den Kopf. Der Bund ist geschlossen. Über euch geht die Sonne weiter, ruhig, ganz von allein.'); W.load(W.id, W.p.x, W.p.y, W.p.dir); G.autosave(); }
    else if (r === 'win') await say('Solvane setzt sich wieder. Er wartet. Warten kann er.');
    return true; }
  if (n.id === 'zafira' && f.so_ende) {
    if (f.so_liga) { if (!f.welten3 && f.so_solvane) { f.welten3 = true; await say(['Zafira: Er ist mit dir gegangen? Freiwillig? … Natürlich ist er das.', 'Zafira: Ragna aus Ysmar hat geschrieben. Und eine Maelis aus Vaelis. Sie nennen dich dort Hüter. Hier nennen wir dich Stimme der Stunden.', `Zafira: Drei Länder, drei Wächter. Einer durfte nicht ruhen, einer durfte nicht schlafen, einer durfte nicht absetzen. Und jedes Mal war es ${s.name}, der oder die gefragt hat, was eigentlich im Lied steht.`, '– HÜTER DREIER WELTEN –', 'Die Hauptgeschichte von Mythara ist erzählt. Danke, dass du sie bis hierher getragen hast. Du darfst absetzen. Oder weitergehen – die Welt bleibt offen.'], N); await G.give('sternsiegel', 5, true); G.autosave(); return true; }
      await say([f.so_ende === 'ruhe' ? 'Zafira: Heute Morgen lag Tau auf der Sonnenuhr. Ich habe ihn nicht abgewischt. Ich habe mich daneben gesetzt und zugesehen, wie er trocknet.' : 'Zafira: Die Träger aus Hochrast wechseln sich ab, jeden Tag sechs. Es gibt eine Warteliste. Halb Qasr steht darauf.', f.so_solvane ? 'Zafira: Pass gut auf ihn auf. Und lass ihn ab und zu einfach sitzen.' : 'Zafira: Auf dem Sonnengipfel wartet Solvane. Er lässt nur an sich heran, wem ganz Solmere vertraut. Das bist jetzt du.'], N); return true; }
    const i = f.so_rat || 0;
    if (!i && !f.so_ratStart) { f.so_ratStart = true; await say(['Zafira: Komm herein. Mach die Tür zu – es zieht. Abends zieht es jetzt. Ich habe vergessen, wie sehr ich das vermisst habe.', 'Zafira: Der Rat der Stunden ist einberufen. Wer in Solmere mitreden will, stellt sich vier Stimmen: dem, der läutete. Dem, der Schatten hütete. Der, die den Abend aufhob. Und der, die suchte.', 'Zafira: Vier Kämpfe. Dazwischen versorgen wir dein Team. Du kannst jederzeit unterbrechen und später weitermachen.'], N); }
    const T = RAT[i]; if (!await ask(`Zafira: Stimme ${i + 1} von 4 – ${T.name}, Level ${T.team[0][1]}–100. Bereit?`, N)) return true;
    if (!await G.duel(T)) return true;
    f.so_rat = i + 1; await fadeTo(1, 0.3); s.team.forEach(restore); sfx.heal(); await wait(0.4); await fadeTo(0, 0.3);
    if (f.so_rat < 4) { toast(`Rat der Stunden ${f.so_rat}/4 – Team versorgt`); G.autosave(); return true; }
    f.so_liga = true; sfx.get(); await fadeTo(0.6, 0.3, '#fff8d0'); await fadeTo(0, 0.8, '#fff8d0');
    await say(['Zafira dreht das große Stundenglas auf ihrem Tisch um. Der Sand läuft.', `Zafira: Der Rat hat gehört. ${s.name} ist von heute an STIMME DER STUNDEN. Wer in Solmere etwas erbittet, fragt dich vorher, ob er es auch zurücknehmen kann.`, 'Zafira: Und noch etwas. Oben auf dem Gipfel ist jemand, der dich kennt. Geh ihn besuchen. Mit einem Siegel in der Tasche.'], N);
    await G.give('sternsiegel', 5, true); s.money += 20000; toast('+20000 Kronen'); G.autosave(); return true; }
  return false;
}
