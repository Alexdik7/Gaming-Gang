// Heilhaus und Laden sehen in jeder Stadt gleich aus (wie im Genre üblich: man erkennt sie von Weitem).
// Läuft einmal beim Import über alle Häuser: Wer drinnen heilt (Wirtsleute) → kind 'heal', wer verkauft → kind 'shop'.
// Einheitlich: Dachfarbe, Türfarbe, Markise und Hängeschild (Herz / Beutel) – gemalt in art/haus.js; Fußmatte drinnen in art/stube.js (M.dienst).
import { MAPS } from './maps.js';

export const DIENST = { heal: { roof: '#c0463c', name: 'Rasthaus' }, shop: { roof: '#d0a030', name: 'Laden' } };
const HEIL = /wirt/, KAUF = /laden|haendler|kraemerin/;
for (const M of Object.values(MAPS)) for (const h of M.houses || []) {
  const I = MAPS[h.to]; if (!I || /halle|arena/.test(h.to)) continue;
  const ids = (I.npcs || []).map(n => n.id), k = ids.some(i => HEIL.test(i)) ? 'heal' : ids.some(i => KAUF.test(i)) ? 'shop' : null; if (!k) continue;
  h.kind = k; h.roof = DIENST[k].roof; h.sign = true; I.dienst = k; if (k === 'heal' && ids.some(i => KAUF.test(i))) I.dienst2 = 'shop';
}
