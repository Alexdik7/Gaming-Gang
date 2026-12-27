// Spieler-Level, Goldnüsse und die Akademie. Alles bleibt für immer und wird nur erspielt.
// Jede geschaffte Runde gibt Spieler-Erfahrung, jedes Level und jede Medaille eine Weisheit. Goldnüsse gibt es für Runden, Siege und Level.
import { tk } from '../config.js';
import { TECHNIK } from './towers.js';
import { MEISTER } from './meister.js';
export const MAXL = 100, LEVEL_NUSS = 50, RUNDE_NUSS = { leicht: 1, mittel: 2, schwer: 3 };   // Goldnüsse je Level und je geschaffter Runde
export const lvEp = l => 1500 * (l - 1) + 450 * (l - 1) * (l - 2);   // Erfahrung insgesamt für Level l
export const levelOf = sp => { let l = 1; while (l < MAXL && sp >= lvEp(l + 1)) l++; return l; };
// Goldnüsse für einen Sieg: beim ersten Mal voll, danach ein Viertel (mit „Zweiter Schatz“ die Hälfte). Schwerere Karten zahlen mehr, neue Medaillen mit „Medaillenglanz“ auch. W = Gelerntes
const LOHN = { leicht: 100, mittel: 200, schwer: 300 }, STUFE = { Anfänger: 1, Fortgeschritten: 1.5, Schwer: 2, Experte: 2.5 };
export const lohn = (M, diff, erst, W, regel) => Math.round((LOHN[diff] || 0) * (STUFE[M.stufe] || 1) * (erst ? regel && W?.has('v52') ? 1.5 : 1 : W?.has('v53') ? .5 : .25) / 5) * 5;
export const DSCHUNGEL = new Set(['nuss', 'trommel', 'boeller', 'eis', 'zwille', 'honig', 'lasso']);
export const AESTE = {
  dschungel: { name: 'Dschungel', info: 'Nüsse, Kiesel, Trommeln, Böller, Eis, Honig', col: '#58c93c' },
  technik: { name: 'Technik', info: 'Maschinen, Boote und Angler', col: '#2fb4ff' },
  magie: { name: 'Magie', info: 'Zauber, Blitze, Tränke, Ranken und Schatten', col: '#b05cff' },
  helfer: { name: 'Helfer', info: 'Obst, Dorf, Fallen und Geschütze', col: '#ff8a2a' },
  helden: { name: 'Helden', info: 'Gilt für jeden deiner Helden', col: '#ff5a4a' },
  vorrat: { name: 'Vorrat', info: 'Münzen, Leben und Erfahrung', col: '#ffb81e' },
};
// Kurse je Ast: ab = so viele Felder des vorigen Kurses müssen gelernt sein, c = Goldnüsse je Spalte, zuletzt die Krone. Jedes Feld kostet dazu eine Weisheit.
export const KURSE = [{ n: 'Grundkurs', ab: 0, c: [0, 0, 120, 250] }, { n: 'Aufbaukurs', ab: 4, c: [80, 120, 160, 240] }, { n: 'Meisterkurs', ab: 4, c: [150, 200, 250, 300, 500] }];
export const ALT_C = [20, 60];   // so viel kosteten die ersten beiden Felder je Kette bis v0.17
// Ein Kurs besteht aus gleich langen Ketten und einer Krone, die alle Enden braucht. r = Reihe, s = Spalte. Grund- und Aufbaukurs: 2 Ketten × 3 Felder, Meisterkurs: 3 × 4.
// Feld = Buchstabe des Astes, Kette (0/1 Grundkurs, 2/3 Aufbaukurs, 4/5/6 Meisterkurs), Spalte. Kronen: k, K und M.
// b = wessen Bild auf dem Feld steht ('held' = gewählter Held), z = Zeichen daneben, t = Name mit weicher Trennstelle
const kurs = (k, u, L, K) => {
  const C = KURSE[u].c, I = (r, s) => `${k}${u * 2 + r}${s}`, m = L[0].length, F = ([n, b, z, d], o) => ({ ...o, n: n.replace('|', ''), t: n.replace('|', '\u00ad'), b, z, d, c: C[o.s], kurs: u });
  return [...L.flatMap((A, r) => A.map((q, s) => [I(r, s), F(q, { r, s, nach: s ? [I(r, s - 1)] : [] })])), [k + 'kKM'[u], F(K, { r: (L.length - 1) / 2, s: m, nach: L.map((_, r) => I(r, m - 1)) })]];
};
const ast = (k, A, B, K) => kurs(k, 0, [A, B], K);
const BAUM = {
  dschungel: ast('d', [['Langer Arm', 'nuss', 'weit', 'Nusswerfer, Trommler und Zwillenschützen reichen etwas weiter.'], ['Harte Schale', 'nuss', 'hart', 'Nüsse treffen große Brocken eine Stufe härter.'], ['Taktgefühl', 'trommel', 'mehr', 'Jeder Trommelschlag trifft 3 Gelees mehr.']],
    [['Mehr Pulver', 'boeller', 'gross', 'Böller explodieren größer.'], ['Tiefkühler', 'eis', 'lang', 'Gelees bleiben etwas länger gefroren. Honig hält 0,5 Sekunden länger.'], ['Kurze Lunte', 'boeller', 'schnell', 'Böllerwerfer werfen 8 % schneller.']],
    ['Dschungelrabatt', '', 'billig', 'Dschungel-Affen und alle ihre Ausbauten kosten 5 % weniger.']),
  technik: ast('t', [['Geölte Rohre', 'blasrohr', 'schnell', 'Blasrohrschütze und Mörseraffe schießen 6 % schneller.'], ['Großes Kaliber', 'moerser', 'gross', 'Mörser-Treffer sind 10 % größer.'], ['Volle Gurte', 'doppel', 'mehr', 'Der Doppeldecker feuert 2 Nüsse mehr je Salve.']],
    [['Steife Brise', 'kapitaen', 'weit', 'Kapitän und Angler reichen etwas weiter.'], ['Hochdruck', 'wasser', 'mehr', 'Der Wasserstrahl trifft 2 Gelees mehr.'], ['Dicke Schnur', 'angler', 'mehr', 'Haken, Speer und Netz des Anglers erwischen ein Gelee mehr.']],
    ['Wartungsplan', '', 'uhr', 'Fähigkeiten der Technik-Affen laden 10 % schneller.']),
  magie: ast('m', [['Klare Nacht', 'stern', 'weit', 'Sternenmagier und Blitzschamanen reichen etwas weiter.'], ['Funkenflug', 'stern', 'mehr', 'Zauber, Blitze und Fläschchen treffen ein Gelee mehr.'], ['Himmelsruf', 'stern', 'billig', 'Die Verschmelzung zum Himmelsweber kostet 10 % weniger.']],
    [['Leise Sohlen', 'schatten', 'weit', 'Schattenaffen und Rankenflüsterer reichen etwas weiter.'], ['Scharfe Kanten', 'schatten', 'mehr', 'Wurfsterne treffen ein Gelee mehr.'], ['Flinke Finger', 'schatten', 'schnell', 'Schattenaffen werfen und Titanen schlagen 8 % schneller.']],
    ['Drittes Auge', 'stern', 'auge', 'Sternenmagier sehen getarnte Gelees von Anfang an.']),
  helfer: ast('f', [['Süße Früchte', 'obst', 'muenze', 'Die Ernte der Obstbauern ist 5 % mehr wert.'], ['Gute Zinsen', 'obst', 'mehr', 'Sparkassen geben 20 % statt 15 % Zinsen.'], ['Weiter Kreis', 'dorf', 'weit', 'Der Kreis des Dorfältesten ist etwas größer.']],
    [['Dichte Dornen', 'falle', 'mehr', 'Jeder Haufen des Fallenstellers hat 1 Dorn mehr.'], ['Großer Vorrat', 'falle', 'gross', 'Beim Fallensteller passen 6 Haufen mehr auf den Weg.'], ['Feste Schrauben', 'bastler', 'lang', 'Mini-Geschütze des Bastlers halten 4 Sekunden länger.']],
    ['Willkommen im Dorf', '', 'billig', 'Dein erster Helfer auf der Karte kostet 25 % weniger.']),
  helden: ast('h', [['Frühstart', 'held', 'stern', 'Dein Held beginnt auf Level 2.'], ['Schnelle Auffassung', 'held', 'stern', 'Dein Held bekommt 10 % mehr Erfahrung je Runde.'], ['Heldenmut', 'held', 'uhr', 'Fähigkeiten deines Helden laden 10 % schneller.']],
    [['Guter Ruf', 'held', 'billig', 'Helden kosten 10 % weniger.'], ['Weiter Blick', 'held', 'weit', 'Dein Held reicht etwas weiter.'], ['Vorbild', 'held', 'schnell', 'Affen im Kreis deines Helden sind 3 % schneller.']],
    ['Privatlehrer', 'held', 'billig', 'Level für deinen Helden kosten 10 % weniger Münzen.']),
  vorrat: ast('v', [['Sparschwein', '', 'muenze', 'Jede Partie beginnt mit 50 Münzen mehr.'], ['Faires Angebot', '', 'muenze', 'Verkaufen bringt 75 % statt 70 % zurück.'], ['Rundenlohn', '', 'muenze', 'Jede geschaffte Runde bringt 10 Münzen mehr.']],
    [['Dickes Fell', '', 'herz', 'Jede Partie beginnt mit 10 Leben mehr.'], ['Erste Hilfe', '', 'herz', 'Nach jeder fünften Runde bekommst du 2 Leben.'], ['Schutzblatt', '', 'schild', 'Die ersten 3 Leben, die du in einer Runde verlierst, zählen nicht.']],
    ['Alter Hase', '', 'buch', 'Alle Affen sammeln 10 % mehr Erfahrung.']),
};
// Aufbaukurs: stärkt bestimmte Affen und bringt neue Möglichkeiten (Regeln dazu in js/sim/akademie.js)
const AUFBAU = {
  dschungel: ['d', [['Frische Nüsse', 'nuss', 'billig', 'Dein erster Nusswerfer jeder Partie kostet nur die Hälfte.'], ['Weiter Hüpfer', 'zwille', 'mehr', 'Kiesel springen zu einem Gelee mehr.'], ['Freie Bahn', 'nuss', 'weit', 'Rollende Nüsse kommen 25 % weiter.']],
    [['Nachhall', 'trommel', 'gross', 'Jeder fünfte Trommelschlag trifft alle Gelees im Kreis.'], ['Zäher Tropfen', 'honig', 'lang', 'Honig bremst auch große Brocken, aber nur halb so stark.'], ['Saftspur', 'boeller', 'lang', 'Nach jedem Böller liegt eine Sekunde lang Saft auf dem Weg und bremst Gelees.']],
    ['Rudelruf', '', 'schnell', 'Stehen drei Dschungel-Affen nah beieinander, sind sie 5 % schneller.']],
  technik: ['t', [['Ruhiger Puls', 'blasrohr', 'hart', 'Der erste Schuss jeder Runde aus dem Blasrohr macht fünffachen Schaden.'], ['Weiterflug', 'blasrohr', 'mehr', 'Jeder fünfte Pfeil fliegt nach dem Treffer zum nächsten Gelee weiter.'], ['Feinmechanik', 'blasrohr', 'hart', 'Blasrohrschützen machen großen Brocken 1 Schaden mehr.']],
    [['Zielkreuz', 'moerser', 'gross', 'Mörser streuen 30 % weniger.'], ['Nasse Füße', 'wasser', 'lang', 'Der Wasserstrahl bremst getroffene Gelees leicht.'], ['Rückenwind', 'doppel', 'schnell', 'Doppeldecker fliegen 10 % schneller.']],
    ['Eingespielt', '', 'schnell', 'Technik-Affen werden mit jeder geschafften Runde 1 % schneller, höchstens 10 %.']],
  magie: ['m', [['Sternenstaub', 'stern', 'mehr', 'Jedes zehnte Sternengeschoss teilt sich beim Treffer in drei Sterne.'], ['Mondphase', 'stern', 'schnell', 'In jeder fünften Runde sind Sternenmagier 15 % schneller.'], ['Weiter Funke', 'schamane', 'weit', 'Blitze springen 15 % weiter.']],
    [['Kräftiger Schluck', 'brauer', 'uhr', 'Tränke wirken bei Affen 20 % länger.'], ['Tiefe Wurzeln', 'ranke', 'lang', 'Ranken bremsen eine halbe Sekunde länger, auch der Wurzelgriff.'], ['Maske ab', 'schatten', 'auge', 'Jeder vierte Treffer eines Schattenaffen nimmt einem Gelee die Tarnung.']],
    ['Zauberkreis', '', 'auge', 'Stehen drei verschiedene Magie-Affen nah beieinander, sehen sie getarnte Gelees.']],
  helfer: ['f', [['Frühe Ernte', 'obst', 'muenze', 'Der erste Korb jeder Runde ist doppelt so viel wert.'], ['Kühler Keller', 'obst', 'uhr', 'Körbe bleiben doppelt so lange liegen.'], ['Vitamine', 'obst', 'herz', 'Jeder zehnte geerntete Korb bringt 1 Leben.']],
    [['Lange Stacheln', 'falle', 'hart', 'Dornen machen großen Brocken 1 Schaden mehr.'], ['Gut geölt', 'bastler', 'schnell', 'Mini-Geschütze schießen 8 % schneller.'], ['Nachbarschaft', 'dorf', 'schnell', 'Affen, die in zwei Dorfkreisen stehen, sind zusätzlich 3 % schneller.']],
    ['Letzte Reihe', '', 'schild', 'Zu Beginn jeder Runde liegen am Ausgang 5 Dornen, auch ohne Fallensteller.']],
  helden: ['h', [['Gleich bereit', 'held', 'uhr', 'Neue Fähigkeiten deines Helden sind beim Freischalten sofort geladen.'], ['Gute Aussicht', 'held', 'weit', 'Affen im Kreis deines Helden reichen 5 % weiter.'], ['Dickschädel', 'held', 'hart', 'Dein Held macht großen Brocken 1 Schaden mehr.']],
    [['Saubere Arbeit', 'held', 'stern', 'Nach einer Runde ohne Verlust bekommt dein Held 15 % mehr Erfahrung.'], ['Ansporn', 'held', 'schnell', 'Steigt dein Held auf, sind Affen in seinem Kreis 5 Sekunden lang 15 % schneller.'], ['Adlerblick', 'held', 'auge', 'Dein Held sieht getarnte Gelees ab Level 3.']],
    ['Gutes Gedächtnis', 'held', 'buch', 'Verkaufst du deinen Helden und holst ihn zurück, behält er sein Level.']],
  vorrat: ['v', [['Taschengeld', '', 'muenze', 'Jede Partie beginnt mit 100 Münzen mehr.'], ['Kleingeld', '', 'muenze', 'Jedes fünfzigste geplatzte Gelee bringt 5 Münzen.'], ['Sparfuchs', '', 'muenze', 'Nach jeder Runde bekommst du 1 % deiner Münzen dazu, höchstens 50.']],
    [['Kräutertee', '', 'herz', 'Jede Partie beginnt mit 15 Leben mehr.'], ['Zweite Luft', '', 'herz', 'Fallen deine Leben unter 10, bekommst du einmal je Partie 25 dazu.'], ['Weiches Moos', '', 'schild', 'Große Brocken kosten am Ausgang 10 % weniger Leben.']],
    ['Bedenkzeit', '', 'uhr', 'Jeden gerade gebauten Affen kannst du 10 Sekunden lang ohne Verlust zurückgeben.']],
};
const NR = {};   // nr = Platz des Symbols in assets/wissen/<ast>.webp
export const WISSEN = {}; for (const a in BAUM) for (const [id, o] of [...BAUM[a], ...kurs(AUFBAU[a][0], 1, AUFBAU[a].slice(1, 3), AUFBAU[a][3]), ...kurs(MEISTER[a][0], 2, MEISTER[a][1], MEISTER[a][2])]) WISSEN[id] = { ...o, ast: a, nr: (NR[a] = (NR[a] ?? -1) + 1) };
export const WISSEN_IDS = Object.keys(WISSEN);
// Wirkung auf die Werte eines Affen. W = Menge des Gelernten, ty = Art, s = frische Werte aus stats()
const WERT = {
  nuss(W, s) { if (W.has('d00')) s.R += 12; if (W.has('d01')) s.bx++; if (W.has('d22') && s.len) s.len = Math.round(s.len * 1.25); if (W.has('d40')) s.mitte = 10; },
  trommel(W, s) { if (W.has('d00')) s.R += 10; if (W.has('d02')) { if (s.Z) s.Z += 3; if (s.field) s.field.Z += 3; } if (W.has('d30')) s.hall = 5; },
  boeller(W, s) { if (W.has('d32')) s.saft = { f: .25, t: tk(1) }; if (W.has('d10')) s.F += 6; if (W.has('d12')) s.I = Math.max(1, Math.round(s.I * .92)); if (W.has('d51')) s.zwei = 8; if (W.has('d52')) s.grob = 1; },
  eis(W, s) { if (W.has('d11')) s.stop += tk(.1); if (W.has('d60')) s.tau = 10; if (W.has('d61')) s.Z += 2; },
  blasrohr(W, s) { if (W.has('t40')) s.entl = tk(3); if (W.has('t20')) s.puls = 5; if (W.has('t21')) s.weit = 5; if (W.has('t22')) s.grob = 1; if (W.has('t00')) s.I = Math.max(1, Math.round(s.I * .94)); },
  moerser(W, s) { if (W.has('t41')) s.flink = 8; if (W.has('t30')) s.streu *= .7; if (W.has('t00')) s.I = Math.max(1, Math.round(s.I * .94)); if (W.has('t01')) { s.F = Math.round(s.F * 1.1); if (s.burn) s.burn.F = Math.round(s.burn.F * 1.1); if (s.sea) s.sea.F = Math.round(s.sea.F * 1.1); } },
  doppel(W, s) { if (W.has('t02')) s.n += 2; if (W.has('t32')) s.flug.v *= 1.1; if (W.has('t50') && s.bomb) s.bomb = { ...s.bomb, F: Math.round(s.bomb.F * 1.15) }; if (W.has('t51')) s.spuer = 10; },
  kapitaen(W, s) { if (W.has('t10')) s.R += 15; },
  wasser(W, s) { if (W.has('t52')) s.nass = tk(2); if (W.has('t11')) s.Z += 2; if (W.has('t31')) s.slow = s.slow ? { ...s.slow, f: Math.min(.6, s.slow.f + .05) } : { f: .12, t: tk(.6) }; },
  angler(W, s) { if (W.has('t10')) s.R += 15; if (W.has('t12')) { if (s.haken) s.haken.n++; if (s.speer) s.speer.Z++; if (s.netz) s.netz.Z++; } },
  obst(W, s) { if (W.has('f21')) s.lang *= 2; const f = W.has('f00') ? 1.05 : 1; if (s.korb) s.korb = { ...s.korb, m: Math.round(s.korb.m * f) }; if (s.bank) s.bank = { ...s.bank, ein: Math.round(s.bank.ein * f), zins: W.has('f01') ? .2 : s.bank.zins }; s.geld = Math.round(s.geld * f); if (W.has('f40') && s.bank) s.bank.cap = Math.round(s.bank.cap * 1.2); },
  dorf(W, s) { if (W.has('f02')) s.R += 15; },
  falle(W, s) { if (W.has('f10')) s.n++; if (W.has('f11')) s.max += 6; if (W.has('f30')) s.spitz = 1; if (W.has('f60')) s.harz = { f: .25, t: tk(.8) }; },
  bastler(W, s) { if (W.has('f12')) s.bau.T += tk(4); if (W.has('f31')) for (const G of Object.values(s.bau.G)) G.I = Math.max(1, Math.round(G.I * .92)); },
  stern(W, s) { if (W.has('m20')) s.staub = 10; if (W.has('m00')) s.R += 12; if (W.has('m01') && s.sec) s.sec.n++; if (W.has('mk')) s.see = true; if (W.has('m40')) s.grob = 1; },
  zwille(W, s) { if (W.has('d21')) s.hop = { ...s.hop, n: s.hop.n + 1 }; if (W.has('d00')) s.R += 12; if (W.has('d41')) s.frueh = tk(5); },
  honig(W, s) { if (W.has('d11')) s.h = { ...s.h, t: s.h.t + tk(.5) }; if (W.has('d31')) s.h = { ...s.h, zaeh: 1 }; },
  schamane(W, s) { if (W.has('m22')) s.d = Math.round(s.d * 1.15); if (W.has('m00')) s.R += 12; if (W.has('m01')) s.n++; },
  brauer(W, s) { if (W.has('m30') && s.trank?.t) s.trank = { ...s.trank, t: Math.round(s.trank.t * 1.2) }; if (W.has('m01')) s.Z++; if (W.has('m61')) s.zwei = 10; },
  ranke(W, s) { if (W.has('m62')) s.geld += 15; if (W.has('m31') && s.slow) s.slow = { ...s.slow, t: s.slow.t + tk(.5) }; if (W.has('m10')) s.R += 12; },
  titan(W, s) { if (W.has('m52')) { s.R += 15; if (s.faust) s.faust = { ...s.faust, R: s.faust.R + 15 }; } if (W.has('m12')) s.I = Math.max(1, Math.round(s.I * .92)); },
  schatten(W, s) { if (W.has('m51')) s.nacht = 1; if (W.has('m32')) s.msk = 4; if (W.has('m10')) s.R += 12; if (W.has('m11')) { if (s.sec) s.sec.n++; else if (s.pop) s.pop.Z++; } if (W.has('m12')) s.I = Math.max(1, Math.round(s.I * .92)); },
};
export const wirke = (W, ty, s, held) => { if (!W?.size) return s; if (held) { if (W.has('h11')) s.R += 15; if (W.has('h22')) s.grob = 1; } else WERT[ty]?.(W, s); return s; };
// Preisfaktor beim Bauen und Ausbauen
export const billig = (W, ty, held) => !W?.size ? 1 : held ? W.has('h10') ? .9 : 1 : DSCHUNGEL.has(ty) && W.has('dk') ? .95 : 1;
// Faktor für die Wartezeit der Fähigkeit id. FLINK = einzelne Fähigkeiten aus dem Meisterkurs
const FLINK = { honigr: ['d63', .85], enter: ['t63', .85], fang: ['t63', .85], sturz: ['m43', .9], gewand: ['m43', .9], zahltag: ['f41', .85], saat: ['f61', .85] };
export const warte = (W, t, id) => !W?.size ? 1 : ((t.hero && W.has('h02')) || (TECHNIK.has(t.type) && W.has('tk')) ? .9 : 1) * (FLINK[id] && W.has(FLINK[id][0]) ? FLINK[id][1] : 1);
