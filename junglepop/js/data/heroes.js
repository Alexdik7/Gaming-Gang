// Helden: einer pro Partie, Level 1–20. Erfahrung nach jeder Runde oder gegen Münzen. Aussehen wechselt auf Level 5, 10, 15 und 20.
import { tk } from '../config.js';
import { S, E, H, M } from './gels.js';
export const HEROES = {
  kiko: { name: 'Kiko', cost: 540, role: 'Allrounder', info: 'Schießt Kirschen mit der Zwille und feuert die anderen an.', col: '#e8322f',
    lv: ['Schießt Kirschen auf zwei Gelees.', 'Schießt schneller.', 'Neue Fähigkeit: Schnellfeuer.', 'Trifft drei Gelees.', 'Sieht getarnte Gelees und nimmt 2 Schichten.', 'Größere Reichweite.', 'Kirschen platzen und treffen ganze Gruppen, auch Dosen.', 'Feuert an: Affen in seinem Kreis sind 10 % schneller.', 'Schießt schneller.', 'Neue Fähigkeit: Riesenkirsche. Nimmt 3 Schichten.', 'Doppelter Schaden gegen große Brocken.', 'Schießt schneller.', 'Zwei Kirschen auf einmal.', 'Schnellfeuer dauert länger.', 'Nimmt 4 Schichten, größere Explosion.', 'Feuert stärker an: 18 % schneller.', 'Die Riesenkirsche nimmt doppelt so viel.', 'Viel größere Reichweite.', 'Drei Kirschen auf einmal.', 'Nimmt 6 Schichten, vierfach gegen Brocken. Fähigkeiten laden schneller.'] },
  pepita: { name: 'Pepita', cost: 650, role: 'Feuerköchin', info: 'Wirft brennende Chilis. Was sie trifft, brennt weiter.', col: '#ff7a1e',
    lv: ['Wirft brennende Chilis: 1 Schicht und Brand.', 'Kocht schneller.', 'Neue Fähigkeit: Chili-Regen.', 'Der Brand dauert länger.', 'Trifft 5 Gelees auf einmal.', 'Lässt brennende Stellen auf dem Weg zurück.', 'Chilis nehmen 2 Schichten.', 'Größere Reichweite.', 'Sieht getarnte Gelees.', 'Neue Fähigkeit: Feuerdrache.', 'Der Brand nimmt 2 Schichten je Sekunde.', 'Kocht viel schneller.', 'Trifft 10 Gelees auf einmal.', 'Der Chili-Regen wird viel dichter.', 'Hitze-Affen in ihrem Kreis nehmen 1 Schicht mehr.', 'Größere Brandflächen.', 'Der Feuerdrache macht mehr Schaden.', 'Dreifacher Schaden gegen große Brocken.', 'Zwei Pfannen: doppelt so viele Chilis.', '6 Schichten, das Feuer geht nie aus, Fähigkeiten laden schneller.'] },
  koralle: { name: 'Käpt’n Koralle', cost: 720, role: 'Flottenführerin', wo: 'ufer', info: 'Schleudert ihren Anker und macht Affen auf dem Wasser stärker. Darf auch ins Wasser.', col: '#12a08a',
    lv: ['Wirft den Anker auf 4 Gelees, je 2 Schichten.', 'Wirft schneller.', 'Neue Fähigkeit: Alle Mann.', 'Affen auf dem Wasser sehen weiter.', 'Der Anker nimmt 3 Schichten.', 'Affen auf dem Wasser sehen getarnte Gelees.', 'Affen auf dem Wasser schießen 10 % schneller.', 'Trifft 8 Gelees.', 'Sieht getarnte Gelees.', 'Neue Fähigkeit: Große Woge.', 'Der Anker knackt auch Dosen.', 'Affen auf dem Wasser kosten 10 % weniger.', 'Der Anker nimmt 5 Schichten.', 'Alle Mann dauert länger.', 'Affen auf dem Wasser treffen 2 Gelees mehr.', 'Größere Reichweite.', 'Die Große Woge nimmt mehr Schichten.', 'Dreifacher Schaden gegen große Brocken.', 'Affen auf dem Wasser schießen 25 % schneller.', 'Zwei Anker, je 12 Schichten. Fähigkeiten laden schneller.'] },
  zwirbel: { name: 'Professor Zwirbel', cost: 850, role: 'Erfinder', info: 'Schießt Blitzbirnen, bringt Münzen und schraubt an Technik-Affen in seinem Kreis.', col: '#1fc9a0',
    lv: ['Schießt Blitzbirnen, 2 Schichten.', 'Schießt schneller.', 'Neue Fähigkeit: Blitzidee.', 'Bringt 50 Münzen je Runde.', 'Technik-Affen im Kreis schießen 8 % schneller.', 'Größere Reichweite.', 'Die Birnen platzen und treffen 6 Gelees.', 'Bringt 120 Münzen je Runde.', 'Technik-Affen kosten im Kreis 10 % weniger.', 'Neue Fähigkeit: Wundermaschine.', 'Die Birnen nehmen 3 Schichten.', 'Schießt deutlich schneller.', 'Bringt 250 Münzen je Runde.', 'Die Blitzidee dauert länger.', 'Technik-Affen im Kreis nehmen 1 Schicht mehr.', 'Größerer Kreis.', 'Die Wundermaschine bringt mehr.', 'Dreifacher Schaden gegen große Brocken.', 'Bringt 500 Münzen je Runde.', '8 Schichten, hilft Technik überall, Fähigkeiten laden schneller.'] },
  mambo: { name: 'Mambo', cost: 780, role: 'Fahrender Händler', info: 'Wirft Münzen und verkauft Gegenstände, die sonst niemand hat.', col: '#3f9a3a',
    lv: ['Wirft Münzen, 2 Schichten.', 'Öffnet den Laden mit 3 Gegenständen.', 'Neue Fähigkeit: Sonderangebot.', 'Bringt 80 Münzen je Runde.', 'Neue Ware: Schutzamulett.', 'Wirft schneller.', 'Neue Ware: Zaubertinte für getarnte Gelees.', 'Verkaufte Affen bringen 5 % mehr.', 'Münzen nehmen 4 Schichten.', 'Neue Fähigkeit: Fliegender Basar.', 'Neue Ware: Brockenbrecher.', 'Bringt 200 Münzen je Runde.', 'Der Laden wird 10 % billiger.', 'Das Sonderangebot gilt für zwei Käufe.', 'Neue Ware: Goldener Stiefel.', 'Bringt 400 Münzen je Runde.', 'Gegenstände wirken 25 % stärker.', 'Münzen nehmen 8 Schichten.', 'Neue Ware: Mondkompass.', 'Laden zum halben Preis, Fähigkeiten laden schneller.'] },
  echo: { name: 'Echo', cost: 690, role: 'Musiker', info: 'Gibt den Takt vor. Seine Klangwellen treffen viele Gelees und bringen die Affen im Kreis in Schwung.', col: '#17b8a6',
    lv: ['Schickt Klangwellen, 1 Schicht, 7 Ziele.', 'Schnellerer Takt.', 'Neue Fähigkeit: Taktwechsel.', 'Affen im Kreis schießen 8 % schneller.', 'Wellen treffen 12 Gelees.', 'Größerer Kreis.', 'Wellen bremsen kurz.', 'Affen im Kreis schießen 15 % schneller.', 'Wellen nehmen 3 Schichten, bei großen Brocken doppelt so viel.', 'Neue Fähigkeit: Großer Auftritt.', 'Fähigkeiten im Kreis laden 10 % schneller.', 'Schnellerer Takt.', 'Wellen treffen und enttarnen getarnte Gelees.', 'Der Taktwechsel dauert länger.', 'Affen im Kreis schießen 25 % schneller.', 'Größerer Kreis.', 'Der Große Auftritt nimmt mehr Schichten.', 'Wellen nehmen 6 Schichten.', 'Fähigkeiten im Kreis laden 25 % schneller.', 'Affen im Kreis schießen 35 % schneller, Wellen nehmen 10 Schichten.'] },
};
export const HERO_IDS = Object.keys(HEROES);
export const needXp = l => l < 2 ? 0 : Math.round(107 * (l - 1) ** 1.833 / 10) * 10;   // Erfahrung insgesamt für Level l
export const roundXp = r => 40 + 12 * r;
export const stage = l => l >= 20 ? 4 : l >= 15 ? 3 : l >= 10 ? 2 : l >= 5 ? 1 : 0;     // Aussehen
export const HERO = {
  kiko(l) {
    const n = l >= 19 ? 3 : l >= 13 ? 2 : 1, s = { kind: 'nut', R: 170 + (l >= 6 ? 25 : 0) + (l >= 18 ? 45 : 0), D: l >= 20 ? 6 : l >= 15 ? 4 : l >= 10 ? 3 : l >= 5 ? 2 : 1, first: 0, shots: Array.from({ length: n }, (_, i) => tk(i * .09)), dt: S, see: l >= 5, bx: l >= 20 ? 4 : l >= 11 ? 2 : 1, sec: { F: 48, D: 1, n: l >= 4 ? 2 : 1 }, crit: null, aura: l >= 16 ? .18 : l >= 8 ? .1 : 0 };
    if (l >= 7) { s.dt = S | E; s.sec = null; s.pop = { F: l >= 15 ? 58 : 46, D: Math.max(1, s.D - 1), Z: l >= 15 ? 11 : 6, dt: S | E }; }
    s.I = tk(l >= 12 ? .46 : l >= 9 ? .54 : l >= 2 ? .64 : .74); return s;
  },
  // brand = brennt weiter, herd = brennende Stelle bei jedem dritten Wurf, glut = Hitze-Affen im Kreis nehmen mehr
  pepita(l) {
    const D = l >= 20 ? 6 : l >= 7 ? 2 : 1; return { kind: 'nut', R: 160 + (l >= 8 ? 30 : 0), D, first: 0, shots: l >= 19 ? [0, tk(.09)] : [0], dt: H, see: l >= 9, bx: l >= 18 ? 3 : 1, sec: l >= 5 ? { F: 54, D, n: l >= 13 ? 9 : 4 } : null, crit: null,
      brand: { D: l >= 11 ? 2 : 1, gap: tk(1), t: tk(l >= 20 ? 30 : l >= 4 ? 4.1 : 2.1) }, herd: l >= 6 ? { every: 3, F: l >= 16 ? 52 : 36, D: l >= 11 ? 2 : 1, n: 5, gap: tk(.5), Z: l >= 16 ? 16 : 9 } : null, glut: l >= 15 ? 1 : 0, I: tk(l >= 12 ? .38 : l >= 2 ? .58 : .7) };
  },
  // flotte = was alle Affen auf dem Wasser bekommen, egal wo sie stehen
  koralle(l) {
    const D = l >= 20 ? 12 : l >= 13 ? 5 : l >= 5 ? 3 : 2; return { kind: 'nut', vel: 640, R: 180 + (l >= 16 ? 45 : 0), D, first: 0, shots: l >= 20 ? [0, tk(.16)] : [0], dt: l >= 11 ? S | E : S, see: l >= 9, bx: l >= 18 ? 3 : 1, sec: { F: 58, D, n: l >= 8 ? 7 : 3 }, crit: null,
      flotte: { R: l >= 4 ? 30 : 0, see: l >= 6, eil: l >= 19 ? .25 : l >= 7 ? .1 : 0, Z: l >= 15 ? 2 : 0 }, rabatt: l >= 12 ? .1 : 0, I: tk(l >= 13 ? .44 : l >= 9 ? .5 : l >= 2 ? .62 : .76) };
  },
  // werk = was Technik-Affen im Kreis (Level 20: überall) bekommen
  zwirbel(l) {
    const D = l >= 20 ? 8 : l >= 11 ? 3 : 2; return { kind: 'nut', R: 175 + (l >= 6 ? 25 : 0) + (l >= 16 ? 50 : 0), D, first: 0, shots: [0], dt: H, see: false, bx: l >= 18 ? 3 : 1, sec: null, crit: null, pop: l >= 7 ? { F: 54, D, Z: 5, dt: H } : null,
      geld: l >= 19 ? 500 : l >= 13 ? 250 : l >= 8 ? 120 : l >= 4 ? 50 : 0, werk: { eil: l >= 5 ? .08 : 0, rab: l >= 9, mehr: l >= 15 ? 1 : 0, alle: l >= 20 }, I: tk(l >= 12 ? .34 : l >= 2 ? .5 : .66) };
  },
  // Sein Laden steht in laden.js
  mambo(l) { return { kind: 'nut', R: 165 + (l >= 11 ? 20 : 0), D: l >= 18 ? 8 : l >= 9 ? 4 : 2, first: 0, shots: [0], dt: S, see: false, bx: l >= 18 ? 2 : 1, sec: null, crit: null, geld: l >= 16 ? 400 : l >= 12 ? 200 : l >= 4 ? 80 : 0, I: tk(l >= 12 ? .42 : l >= 6 ? .52 : .7) }; },
  // takt = jeder wievielte Zeitschritt für Wartezeiten im Kreis doppelt zählt, enth = Wellen enttarnen
  echo(l) { return { kind: 'echo', R: 145 + (l >= 6 ? 25 : 0) + (l >= 16 ? 35 : 0), D: l >= 20 ? 10 : l >= 18 ? 6 : l >= 9 ? 3 : 1, Z: l >= 20 ? 20 : l >= 5 ? 12 : 7, shots: [0], dt: M, see: l >= 13, enth: l >= 13, bx: l >= 9 ? 2 : 1, slow: l >= 7 ? { f: .3, t: tk(.6) } : null, aura: l >= 20 ? .35 : l >= 15 ? .25 : l >= 8 ? .15 : l >= 4 ? .08 : 0, takt: l >= 19 ? 4 : l >= 11 ? 10 : 0, I: tk(l >= 12 ? .72 : l >= 2 ? .9 : 1.1) }; },
};
