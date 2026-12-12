// Routen-Nummern wie im Genre üblich: Jeder Weg zwischen zwei Orten hat eine feste Nummer (in der Reihenfolge der Reise).
// Läuft einmal beim Import: setzt MAPS[id].route, ergänzt Wegweiser um die Nummer; das Ortsbanner zeigt sie als Marke (ui.js banner).
// Neue Wege einfach hinten an ROUTEN anhängen – bestehende Nummern nie ändern.
import { MAPS } from './maps.js';

export const ROUTEN = ['lindenpfad', 'erlenpass', 'kuestenweg', 'hohlweg', 'nebelmoor', 'schlucht', 'firnweg', 'firnpass', 'ewigeis', 'gipfelsteig',
  'duenenweg', 'karawanenstrasse', 'sonnenstrasse', 'schattenschlucht', 'salzpfanne', 'glockensteig', 'sonnentreppe', 'lichttreppe'];
export const routeName = M => M?.route ? `Route ${M.route} · ${M.name}` : M?.name || '';
ROUTEN.forEach((id, i) => { if (MAPS[id]) MAPS[id].route = i + 1; });
for (const M of Object.values(MAPS)) for (const o of M.things || []) {
  if (o.t !== 'sign' || !o.text) continue; const nl = o.text.indexOf('\n'), kopf = nl < 0 ? o.text : o.text.slice(0, nl), rest = nl < 0 ? '' : o.text.slice(nl);
  for (const id of ROUTEN) { const R = MAPS[id]; if (!R) continue; const N = R.name.toUpperCase(), at = kopf.indexOf(N); if (at < 0) continue;
    const vorn = at === 0 || kopf.slice(0, at).endsWith(': ');
    o.text = (vorn ? kopf.slice(0, at) + `ROUTE ${R.route} · ` + kopf.slice(at) : `${kopf} (ROUTE ${R.route})`) + rest; break; }
}
