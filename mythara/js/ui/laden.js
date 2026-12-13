// Laden wie im Genre: Kaufen (mit Menge) · Verkaufen (halber Preis) · Tschüss. Alle Händler rufen handel(G, liste, { mul }).
import { sfx } from '../engine.js';
import { ITEMS, TYPES } from '../data/data.js';
import { choose, toast } from './ui.js';

// Grundpreise – Verkauf bringt die Hälfte. Was hier fehlt (Wichtiges, Wächtersiegel), kauft kein Händler an.
export const PREIS = { siegelstein: 60, glanzsiegel: 160, nachtsiegel: 180, flutsiegel: 180, blitzsiegel: 200, echosiegel: 200, hegesiegel: 220, splittersiegel: 240, schlummersiegel: 200, glutsiegel: 180, windsiegel: 180, schwersiegel: 220, kettensiegel: 300, sternsiegel: 1200, heilbeere: 80, klarbeere: 90, kraftband: 600, schutzamulett: 600, flinkfeder: 500, glueckskralle: 700, lockbeere: 50, heiltrank: 40, heilkraut: 35, kraeutertee: 110, aethertrank: 90 };
for (const t of Object.keys(TYPES)) PREIS[t + 'stein'] = 450;
export const wert = k => (ITEMS[k] && !ITEMS[k].key && PREIS[k] ? Math.floor(PREIS[k] / 2) : 0);

async function menge(titel, max, p, kauf) { const Q = [1, 5, 10].filter(q => q <= max); if (max > 1 && !Q.includes(max) && !kauf) Q.push(max); if (Q.length < 2) return max >= 1 ? 1 : null;
  const j = await choose(Q.map(q => ({ label: !kauf && q === max && q > 1 ? `Alle (${q})` : q + ' Stück', right: q * p + ' Kr' })), { title: titel, cancel: true, w: 150 }); return j === null ? null : Q[j]; }

async function kaufen(G, list, mul) { const s = G.state, b = s.bag;
  for (;;) { const L = list.filter(([k]) => !(ITEMS[k].key && b[k])), P = L.map(([, p]) => Math.round(p * mul));
    const c = await choose([...L.map(([k], i) => ({ label: ITEMS[k].n, right: P[i] + ' Kr', desc: ITEMS[k].d + `  (Du hast ${b[k] || 0}.)` })), { label: 'Zurück' }], { title: `Kaufen · ${s.money} Kronen`, cancel: true, w: 190 });
    if (c === null || c === L.length) return; const k = L[c][0], p = P[c], max = ITEMS[k].key ? Math.min(1, Math.floor(s.money / p)) : Math.min(99 - (b[k] || 0), Math.floor(s.money / p));
    if (max < 1) { sfx.bump(); toast(s.money < p ? 'Zu wenig Kronen.' : 'Mehr passt nicht in den Beutel.'); continue; }
    const n = await menge(ITEMS[k].n + ' kaufen', max, p, true); if (!n) continue;
    s.money -= n * p; b[k] = (b[k] || 0) + n; sfx.get(); toast(`${n > 1 ? n + '× ' : ''}${ITEMS[k].n} gekauft`); } }

async function verkaufen(G) { const s = G.state, b = s.bag;
  for (;;) { const L = Object.keys(b).filter(k => b[k] > 0 && wert(k));
    if (!L.length) { sfx.bump(); return toast('Du hast nichts zu verkaufen.'); }
    const c = await choose([...L.map(k => ({ label: ITEMS[k].n, right: `×${b[k]}  ${wert(k)} Kr`, desc: ITEMS[k].d })), { label: 'Zurück' }], { title: `Verkaufen · ${s.money} Kronen`, cancel: true, w: 200 });
    if (c === null || c === L.length) return; const k = L[c], n = await menge(ITEMS[k].n + ' verkaufen', b[k], wert(k), false); if (!n) continue;
    b[k] -= n; s.money += n * wert(k); sfx.get(); toast(`${n > 1 ? n + '× ' : ''}${ITEMS[k].n} verkauft: +${n * wert(k)} Kr`); } }

export async function handel(G, list, o = {}) {
  for (;;) { const c = await choose([{ label: 'Kaufen', desc: 'Vorräte gegen Kronen.' }, { label: 'Verkaufen', desc: 'Der Händler zahlt den halben Preis.' }, { label: 'Tschüss' }], { title: `Kronen: ${G.state.money}`, cancel: true, w: 130 });
    if (c === 0) await kaufen(G, list, o.mul || 1); else if (c === 1) await verkaufen(G); else return; } }
