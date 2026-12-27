// Die vier Helfer: Obstbauer, Fallensteller, Dorfältester und Bastler. Preise, Texte und Werte wie in towers.js, Regeln in js/sim/helfer.js.
import { tk } from '../config.js';
import { S, E, I as ICE, H } from './gels.js';
import { waldZiel } from './wald.js';
import { neuZiel } from './neu.js';
import { neu2Ziel } from './neu2.js';
const U = (n, c, d) => ({ n, c, d }), st = (n, ...L) => L[n];

export const HELFER_T = {
  obst: {
    name: 'Obstbauer', cost: 900, role: 'Bringt Münzen', info: 'Kämpft nicht. In jeder Runde reifen Körbe voller Mangos. Tippe oder wische darüber, um sie einzusammeln.', col: '#f29a1f',
    paths: [
      { name: 'Mehr Ernte', ups: [U('Guter Boden', 400, '6 statt 4 Körbe je Runde.'), U('Dünger', 420, '8 Körbe je Runde.'), U('Mangohain', 1900, '16 Körbe je Runde.'), U('Goldmango', 5600, 'Nur noch 8 Körbe, aber jeder ist fünfmal so viel wert.'), U('Paradiesgarten', 15000, 'Die wertvollste Ernte im Spiel: 8 riesige Goldkörbe je Runde.')] },
      { name: 'Sparkasse', ups: [U('Kerbholz', 250, 'Körbe bleiben doppelt so lange liegen. Ohne Körbe gibt es 5 % mehr Münzen.'), U('Festpreis', 450, 'Seine Ernte ist 25 % mehr wert.'), U('Sparkasse', 2300, 'Sammelt das Geld im Baumhaus und zahlt 15 % Zinsen je Runde. Fasst 2.500 Münzen.'), U('Zahltag', 4200, 'Die Kasse fasst 5.000 Münzen. Neue Fähigkeit: Zahltag.'), U('Schatzkammer', 12500, 'Die Kasse fasst das Dreifache. Zahltag bringt 2.500 Münzen.')] },
      { name: 'Marktstand', ups: [U('Erntehelfer', 350, 'Sammelt alle Körbe im Umkreis selbst ein und leert eine volle Kasse.'), U('Frischware', 400, 'Seine Ernte ist 20 % mehr wert.'), U('Marktstand', 1800, 'Bringt 320 Münzen, automatisch am Ende jeder Runde.'), U('Obstbasar', 4300, 'Bringt doppelt so viel, dazu 5 Leben je Runde.'), U('Wochenmarkt', 12000, 'Bringt 1.500 Münzen. Alle Obstbauern verdienen 25 % mehr.')] },
    ],
  },
  falle: {
    name: 'Fallensteller', cost: 700, role: 'Legt Fallen auf den Weg', info: 'Streut Dornen auf den Weg. Sie warten dort, bis ein Gelee hineinläuft. Trifft auch Getarnte.', col: '#8d93a3',
    paths: [
      { name: 'Stachelminen', ups: [U('Große Dornen', 220, 'Jeder Haufen hat 3 Dornen mehr.'), U('Heiße Dornen', 300, 'Die Dornen durchdringen auch Dosen.'), U('Knallmine', 820, 'Der letzte Dorn explodiert mit 3 Schichten.'), U('Doppelladung', 1650, 'Viel größere Explosion mit 10 Schichten.'), U('Vulkanmine', 4600, 'Die Explosion nimmt 60 Schichten, vierfach gegen Brocken. Er legt langsamer.')] },
      { name: 'Fallenteppich', ups: [U('Flinke Pfoten', 240, 'Legt 20 % schneller.'), U('Weiter Wurf', 260, 'Wirft ein gutes Stück weiter.'), U('Fußangeln', 900, 'Legt drei Haufen auf einmal.'), U('Stachelsaat', 1500, 'Legt doppelt so schnell. Neue Fähigkeit: Stachelsaat.'), U('Dornenteppich', 4200, 'Der Weg im Kreis ist immer bedeckt. Die Stachelsaat legt doppelt so viele.')] },
      { name: 'Dauerfallen', ups: [U('Hartholz', 180, 'Fallen bleiben 2 Runden liegen.'), U('Klug gestapelt', 220, 'Legt immer an das Ende seines Kreises, mit 2 Dornen mehr.'), U('Schnappfalle', 700, 'Dazu eine Falle, die ein Gelee 2 Sekunden festhält.'), U('Pudding-Falle', 1500, 'Hält auch große Brocken fest, 100 Schaden.'), U('Ewige Falle', 4800, 'Eine riesige Falle am Ausgang schluckt je Runde bis zu 6.000 Schichten.')] },
    ],
  },
  dorf: {
    name: 'Dorfältester', cost: 1050, role: 'Stärkt den Umkreis', info: 'Kämpft nicht. Alle Affen in seinem Kreis werden besser, am Anfang 5 % schneller. Zwei Älteste zählen nicht doppelt.', col: '#d8553a',
    paths: [
      { name: 'Kampfkunst', ups: [U('Gutes Vorbild', 260, 'Affen im Kreis sehen 10 % weiter.'), U('Trommelrunde', 480, 'Affen im Kreis sind weitere 10 % schneller.'), U('Übungsplatz', 1000, 'Affen im Kreis treffen 2 Gelees mehr.'), U('Kampfmeister', 2800, 'Schüsse im Kreis nehmen 1 Schicht mehr.'), U('Ahnenkraft', 8200, 'Schüsse im Kreis nehmen 3 Schichten mehr und treffen Brocken doppelt.')] },
      { name: 'Späher und Aufruf', ups: [U('Hoher Posten', 260, 'Größerer Kreis.'), U('Späherauge', 420, 'Alle im Kreis sehen getarnte Gelees.'), U('Kräuterwissen', 1000, 'Alle im Kreis treffen jede Hülle.'), U('Stammesruf', 1900, 'Noch größerer Kreis. Neue Fähigkeit: Stammesruf.'), U('Stimme des Waldes', 6200, 'Alle im Kreis sind dauerhaft 20 % schneller. Der Stammesruf gilt für die ganze Karte.')] },
      { name: 'Rabatt und Handel', ups: [U('Nachbarpreis', 200, 'Ausbauten bis Stufe 4 kosten im Kreis 8 % weniger.'), U('Dorfkasse', 650, 'Bringt 100 Münzen je Runde.'), U('Tauschhandel', 1000, 'Ausbauten bis Stufe 3 kosten im Kreis 18 % weniger.'), U('Dorfrat', 3300, 'Bringt 400 Münzen je Runde. Verkaufen im Kreis bringt 90 % zurück.'), U('Weiser der Märkte', 5600, 'Alle Ausbauten im Kreis kosten 25 % weniger, auch Stufe 5.')] },
    ],
  },
  bastler: {
    name: 'Bastler', cost: 560, role: 'Baut kleine Geschütze', info: 'Wirft Nägel und stellt alle paar Sekunden ein kleines Geschütz auf, das von selbst schießt.', col: '#3f86d8',
    paths: [
      { name: 'Geschütze', ups: [U('Mehr Schrott', 240, 'Baut 30 % schneller.'), U('Ölkännchen', 280, 'Geschütze schießen schneller.'), U('Bauplan', 760, 'Baut vier Arten: Nuss, Knall, Eis und Magnet.'), U('Doppelbau', 1500, 'Baut immer zwei gleichzeitig, je 3 Schichten.'), U('Schrottkönig', 3900, 'Baut laufende Riesengeschütze mit 8 Schichten, dreifach gegen Brocken.')] },
      { name: 'Übertakten', ups: [U('Große Nägel', 180, 'Nägel treffen 5 Gelees.'), U('Federhammer', 240, 'Nagelt schneller.'), U('Nagelkanone', 720, 'Schießt drei Nägel, die Gelees kurz festhalten.'), U('Volldampf', 1450, 'Nägel nehmen 3 Schichten. Neue Fähigkeit: Volldampf.'), U('Dauerdampf', 3800, 'Alle Affen im Kreis sind dauerhaft 25 % schneller. Volldampf treibt drei Affen an.')] },
      { name: 'Gelee-Fänger', ups: [U('Schraubglas', 220, 'Sammelt Gelee-Reste und bringt 40 Münzen je Runde.'), U('Klebeband', 230, 'Nägel bremsen Gelees.'), U('Gelee-Falle', 700, 'Stellt ein Glas auf den Weg. Es schluckt je Runde 300 Schichten und bringt Münzen dafür.'), U('Saugrohr', 1700, 'Saugt viel schneller, das Glas fasst 1.500 Schichten.'), U('Gelee-Fabrik', 4600, 'Schluckt auch Brocken bis Puddingberg, fasst 3.000 Schichten und zahlt doppelt.')] },
    ],
  },
};
export const HELFER_A = {
  zahltag: { name: 'Zahltag', type: 'obst', path: 1, cd: 110, info: 'Zahlt sofort Münzen aus.', lv: { 4: { m: 1000 }, 5: { m: 2500 } } },
  saat: { name: 'Stachelsaat', type: 'falle', path: 1, cd: 36, info: 'Bedeckt den ganzen Weg mit Dornen, egal wo er steht.', lv: { 4: { gap: 34, D: 1 }, 5: { gap: 17, D: 3 } } },
  ruf: { name: 'Stammesruf', type: 'dorf', path: 1, cd: 45, info: 'Alle Affen in seinem Kreis schießen 10 Sekunden lang 50 % schneller. Auf Stufe 5 die ganze Karte, doppelt so schnell.', lv: { 4: { t: 10, f: .5 }, 5: { t: 10, f: 1, alle: 1 } } },
  dampf: { name: 'Volldampf', type: 'bastler', path: 1, cd: 40, info: 'Der stärkste Affe im Umkreis schießt eine Zeit lang doppelt so schnell.', lv: { 4: { n: 1, t: 12 }, 5: { n: 3, t: 18 } } },
};

// Werte je Mini-Geschütz. D = Schichten, f = Faktor für die Pause, R = Reichweite
const GESCHUETZ = {
  nuss: (D, f, bx) => ({ kind: 'nut', dt: S, bx, D, first: 0, sec: { F: 42, D, n: 1 }, crit: null, I: tk(.75 * f) }),
  knall: (D, f, bx) => ({ kind: 'bomb', dt: E, bx, D: D + 1, F: 50, Z: 8, pre: 0, size: 0, I: tk(1.5 * f) }),
  eis: (D, f, bx) => ({ kind: 'ice', dt: ICE, bx, D, F: 46, Z: 6, stop: tk(.4), mark: null, I: tk(1.4 * f) }),
  magnet: (D, f, bx) => ({ kind: 'nut', dt: 0, bx, D, first: 0, sec: { F: 48, D, n: 2 }, crit: null, stoss: 20, I: tk(1.2 * f) }),
  riese: (D, f, bx) => ({ kind: 'nut', dt: 0, bx, D, first: 0, sec: { F: 58, D, n: 3 }, crit: null, I: tk(.6 * f) }),
};
export const ARTEN = ['nuss', 'knall', 'eis', 'magnet'];
// ruhig = greift nicht selbst an (die normale Angriffsschleife überspringt ihn)
export const HELFER_B = {
  // korb = { n Körbe je Runde, m Münzen je Korb }, bank = Sparkasse, geld = Zahlung am Rundenende
  obst(a, b, c) {
    const f = 1 + (b >= 2 ? .25 : 0) + (c >= 2 ? .2 : 0), s = { kind: 'obst', ruhig: 1, dt: 0, bx: 1, R: 150, D: 0, shots: [0], I: tk(1), korb: null, bank: null, geld: 0, leben: 0, lang: b >= 1 ? 2 : 1, sammel: c >= 1, markt: c >= 5 };
    if (b >= 3) s.bank = { zins: .15, ein: Math.round(st(b - 3, 220, 380, 760) * st(a, 1, 1.25, 1.5) * (c >= 2 ? 1.2 : 1)), cap: st(b - 3, 2500, 5000, 15000), auto: c >= 1 };
    else if (c >= 3) { s.geld = Math.round(st(c - 3, 320, 640, 1500) * st(a, 1, 1.2, 1.4) * st(b, 1, 1.05, 1.25)); s.leben = c >= 4 ? 5 : 0; }
    else s.korb = { n: st(a, 4, 6, 8, 16, 8, 8), m: Math.round(st(a, 20, 20, 20, 20, 100, 280) * f), gold: a >= 5 ? 2 : a >= 4 ? 1 : 0 };
    return s;
  },
  // n = Dornen je Haufen, leg = Haufen auf einmal, r = Runden, die sie liegen, knall = Explosion beim letzten Dorn
  falle(a, b, c) {
    const s = { kind: 'falle', ruhig: 1, dt: a >= 2 ? S | H : S, bx: 1, see: true, R: b >= 2 ? 215 : 170, D: 1, n: 5 + (a >= 1 ? 3 : 0) + (c >= 2 ? 2 : 0), shots: [0], leg: b >= 3 ? 3 : 1, max: b >= 5 ? 44 : 28, r: c >= 1 ? 2 : 1, hinten: c >= 2, knall: null, schnapp: null, maul: null, teppich: b >= 5 }; let I = 1.7;
    if (b >= 1) I *= .8; if (b >= 4) I *= .5;
    if (a >= 3) s.knall = { D: st(a - 3, 3, 10, 60), F: st(a - 3, 58, 84, 108), Z: st(a - 3, 14, 26, 36), bx: a >= 5 ? 4 : 1, dt: S | E, size: a };
    if (a >= 4) s.n += 2; if (a >= 5) { s.n += 4; I *= 1.7; }
    if (b >= 5) { s.leg = 4; s.D = 2; s.bx = 2; }
    if (c >= 3) s.schnapp = { I: tk(st(c - 3, 5, 5, 4)), t: tk(2), D: c >= 4 ? 100 : 12, big: c >= 4, max: c >= 5 ? 3 : 2 };
    if (c >= 5) s.maul = { cap: 6000, I: tk(.45), Z: 5, D: 260 };
    s.I = tk(I); return s;
  },
  // dorf = was Affen im Kreis bekommen
  dorf(a, b, c) {
    return { kind: 'dorf', ruhig: 1, dt: 0, bx: 1, D: 0, shots: [0], I: tk(1), R: 185 + (b >= 1 ? 30 : 0) + (b >= 4 ? 45 : 0) + (b >= 5 ? 20 : 0), geld: st(c, 0, 0, 100, 100, 400, 400), dorf: { R: a >= 1 ? .1 : 0, eil: .05 + (a >= 2 ? .1 : 0) + (b >= 5 ? .2 : 0), Z: a >= 3 ? 2 : 0, mehr: a >= 5 ? 3 : a >= 4 ? 1 : 0, brock: a >= 5 ? 2 : 1, see: b >= 2, alles: b >= 3, rab: c >= 5 ? .25 : c >= 1 ? .08 : 0, rab3: c >= 5 ? .25 : c >= 3 ? .18 : c >= 1 ? .08 : 0, rab5: c >= 5 ? .25 : 0, verk: c >= 4 } };
  },
  // bau = Geschütze, glas = Falle auf dem Weg, dampf = Tempo für alle im Kreis
  bastler(a, b, c) {
    const s = { kind: 'nut', dt: S, bx: 1, R: 165, D: 1, first: 0, sec: { F: 46, D: 1, n: b >= 1 ? 4 : 2 }, shots: [0], crit: null, spread: 1, slow: c >= 2 ? { f: .25, t: tk(1.2) } : null, halt: 0, geld: c >= 1 ? 40 : 0, bau: null, glas: null, dampf: b >= 5 ? .25 : 0 }; let I = .7;
    const D = st(a, 1, 1, 1, 1, 3, 8), f = a >= 2 ? .72 : 1, bx = a >= 5 ? 3 : 1, G = {}; for (const k of a >= 5 ? ['riese'] : a >= 3 ? ARTEN : ['nuss']) G[k] = { ...GESCHUETZ[k](D, f, bx), R: a >= 5 ? 190 : 145, shots: [0], see: false };
    s.bau = { I: tk(10 * (a >= 1 ? .7 : 1)), T: tk(20), n: a >= 4 ? 2 : 1, G, L: Object.keys(G) };
    if (b >= 2) I *= .72;
    if (b >= 3) { s.shots = [0, tk(.07), tk(.14)]; s.halt = tk(.3); s.D = s.sec.D = 2; I = .72; }
    if (b >= 4) { s.D = s.sec.D = 3; I = .6; } if (b >= 5) { s.D = s.sec.D = 5; s.bx = 2; s.shots.push(tk(.21)); s.R = 185; I = .5; }
    if (c >= 3) s.glas = { cap: st(c - 3, 300, 1500, 3000), I: tk(st(c - 3, .4, .14, .1)), je: c >= 5 ? 2.5 : 5, big: c >= 5 };
    if (c >= 4) s.geld = 40; s.I = tk(I); return s;
  },
};
// Übungsplatz: jeder Angriff trifft n Gelees mehr, egal welche Art
export function mehrZiel(s, n) {
  if (waldZiel(s, n) || neuZiel(s, n) || neu2Ziel(s, n)) return;
  if (s.kind === 'boot' || s.kind === 'plane' || s.kind === 'schemen' || s.kind === 'koloss' || s.kind === 'urnuss') s.n += s.kind === 'urnuss' ? Math.ceil(n / 2) : n; else if (s.kind === 'falle') s.n += n; else if (s.kind === 'nut') { if (s.sec) s.sec = { ...s.sec, n: s.sec.n + n }; else if (s.pop) s.pop = { ...s.pop, Z: s.pop.Z + n }; else s.sec = { F: 46, D: Math.min(s.D, 6), n }; } else if (s.Z) s.Z += n;
  for (const [k, q] of [['field', 'Z'], ['komet', 'Z'], ['chain', 'n'], ['side', 'Z'], ['haken', 'n'], ['speer', 'Z'], ['netz', 'Z'], ['glut', 'Z']]) if (s[k]?.[q]) s[k] = { ...s[k], [q]: s[k][q] + n };
}
