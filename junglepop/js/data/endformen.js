// Endformen: drei gleiche Affen mit Stufe 5 auf drei verschiedenen Pfaden verschmelzen zu einem. Grad 1–100, Aussehen wechselt auf Grad 21, 41, 61 und 81.
import { tk } from '../config.js';
export const FORMS = {
  himmel: { name: 'Himmelsweber', from: 'stern', cost: 3000, col: '#4d6bff', info: 'Sammelt Sternenstaub und entfesselt ihn. Ein Sternenrochen fliegt mit.',
    // was mit jedem neuen Aussehen dazukommt
    looks: ['Schwebt, sein Sternenrochen fliegt mit.', 'Sternenkranz: Ein Stern mehr je Wurf, der Strahl erntet mehr.', 'Zwei junge Rochen fliegen mit.', 'Flügel aus Sternbildern: Fähigkeiten sind schneller wieder bereit.', 'Fast ganz Sternenlicht: Der Staub reicht länger, der Rochen ist doppelt so groß.'] },
};
export const formOf = type => Object.keys(FORMS).find(k => FORMS[k].from === type) || '';
export const LOOK = [1, 21, 41, 61, 81];
export const look = g => g >= 81 ? 4 : g >= 61 ? 3 : g >= 41 ? 2 : g >= 21 ? 1 : 0;
// Punkte für den Grad: geplatzte Schichten, Münzen (über den Mindestpreis hinaus) und geopferte Affen. Zusammen höchstens 100.
export const PTS = { pops: { max: 35, per: 150000 }, coins: { max: 45, per: 16000 }, opfer: { max: 20 } };
export const points = (pops, extra, opf) => ({ pops: PTS.pops.max * Math.min(1, pops / PTS.pops.per), coins: PTS.coins.max * Math.min(1, Math.max(0, extra) / PTS.coins.per), opfer: Math.min(PTS.opfer.max, opf) });
export const gradOf = p => Math.min(100, 1 + (p.faden || 0) + Math.floor(p.pops + p.coins + p.opfer + 1e-6));   // faden = Langer Faden aus der Akademie
// Ein geopferter Affe zählt nach seinen Ausbauten, seine Schichten und Münzen kommen noch dazu
export const opferWert = tiers => .5 + tiers.reduce((a, b) => a + b, 0) * .5;
// Haltungen: „Von selbst“ erntet bis der Vorrat voll ist und entfesselt dann, „Entfesseln“ wartet nur auf einen kleinen Vorrat
export const HALT = [['auto', 'Von selbst', 100], ['ernten', 'Ernten', 1e9], ['los', 'Entfesseln', 24]];

export const FORM = {
  himmel(g) {
    const s = look(g), d = 1 + (g - 1) / 99 * 1.6, n = v => Math.max(1, Math.round(v * d)), wurf = f => ({ kind: 'nut', dt: 0, see: true, bx: 4, D: n(13) * f, first: 0, crit: null, sec: { F: 72, D: n(6) * f, n: 6 + s } });
    const nova = f => ({ dt: 0, see: true, bx: 3, pre: 0, F: 96 + s * 8, D: n(12) * f, Z: 26 + s * 4, art: 'nova' }), rochen = (f, k) => ({ dt: 0, see: true, bx: 4, pre: 0, F: k ? 54 : s >= 4 ? 128 : 88, D: n(k ? 4 : 12) * f, Z: k ? 10 : 22 + s * 3, art: 'rochen' });
    return { kind: 'sky', see: true, dt: 0, bx: 1, R: 340 + s * 20 + g, I: tk(.1), grad: g, look: s,
      beam: { D: 2 + (s >= 1) + (s >= 3), Z: 10 + s * 2, w: 22 + s * 2, min: .5, gain: s >= 1 ? .24 : .2, cap: 2 + s * .2 },
      wurf: [wurf(1), wurf(2)], stars: 7 + s, wI: tk(.36 - g * .0008), cost: s >= 4 ? 1.5 : 2.4, nova: [nova(1), nova(2)], every: 3,
      roch: [[rochen(1, 0), rochen(2, 0)], [rochen(1, 1), rochen(2, 1)]], young: s >= 2 ? 2 : 0, rI: tk(1.5 - g * .003),
      sturz: { D: n(14), F: 96 + s * 6, Z: 26 }, sterne: 10 + s * 2 };
  },
};
