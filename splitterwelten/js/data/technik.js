// Die Maschinen in Zahlen. Kraft fließt von Quellen über Wellen, Getriebe und andere Maschinen. Reicht sie nicht, läuft alles langsamer, kaputt geht nie etwas.
import { S, ID, BAUMART } from './blocks.js'; import { SCHMELZ } from './dinge.js';
export const R7 = (l => Object.fromEntries(l.map(([a, b, n, t]) => [ID[a], [ID[b], n, t]])));
const SPALT = R7([['kupfer_d', 'kupfer_g', 2, 4], ['eisen_d', 'eisen_g', 2, 5], ['gold_d', 'gold_g', 2, 5], ['kupfer', 'kupfer_g', 3, 5], ['eisen', 'eisen_g', 3, 6], ['gold', 'gold_g', 3, 6], ['stein', 'kies', 1, 2], ['tief', 'kies', 1, 2], ['mauer', 'kies', 1, 2], ['kies', 'sand', 1, 2], ['sandstein', 'sand', 2, 2], ['korn', 'mehl', 1, 2], ['schilf', 'zucker', 3, 2], ['kohle', 'kohle_d', 3, 3], ['azur', 'azur_d', 5, 5], ['sonnenquarz', 'quarz_d', 4, 5]]);
const SAEGE = R7([...BAUMART.map(b => [b + '_st', b + '_br', 6, 2.5]), ...BAUMART.map(b => [b + '_br', 'stock', 3, 1.5]), ['pilz_st', 'faser', 3, 2], ['kohl_st', 'kohl_br', 6, 2.5], ['weide_st', 'weide_br', 6, 2.5], ['weide_br', 'stock', 3, 1.5], ['glimm_st', 'glimm_br', 6, 2.5], ['glimm_br', 'stock', 3, 1.5], ['wurzel_st', 'wurzel_br', 6, 2.5], ['wurzel_br', 'stock', 3, 1.5], ['kohl_br', 'stock', 3, 1.5]]);
const OFEN = Object.fromEntries(Object.entries(SCHMELZ).map(([a, b]) => [a, [b, 1, 2]]));
// kraft = was sie braucht, rez = { hinein: [heraus, Anzahl, Sekunden] }
export const MASCH = {
  spalter: { kraft: 4, rez: SPALT, was: 'Erz, Korn, Stein oder Kies' }, hochofen: { kraft: 5, rez: OFEN, was: 'Grieß, Erz, Sand, Lehm oder Essen' }, saege: { kraft: 2, rez: SAEGE, was: 'Stämme oder Bretter' },
  bohrer: { kraft: 6, t: 1.6 }, holzer: { kraft: 3, t: 6 },
};
export const WASSERKRAFT = 6, DAMPFKRAFT = 16, FASST = 24, BANDTEMPO = 1.5, HEIZT = 2; // FASST: Stücke je Ein- und Ausgang, HEIZT: Brennstoff hält im Kessel so viel Mal länger als im Ofen
export const windKraft = (y, zu) => Math.max(0, Math.min(10, Math.round(2 + (y - 36) / 4)) - zu);
export const WUCHS = .5; // Tage vom Setzling zum Baum
export const artVon = v => S[v & 511]?.k;
