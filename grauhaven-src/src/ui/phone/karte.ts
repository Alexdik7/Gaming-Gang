/**
 * Karte des ersten Blocks als SVG. Maße kommen aus dem Bauplan (world/layout), Standort/Ziel/Route aus host.mapData().
 * Mint = Standort, Gold = Ziel, Route gestrichelt. Die Karte zeigt nur – sie versetzt niemanden.
 */
import type { Vec3 } from '../../domain/types';
import { B } from '../../world/layout';

/** Sichtbarer Ausschnitt in Metern. */
export const AUSSCHNITT = { x0: -8, x1: 17, z0: -28.5, z1: 9 } as const;
const M = 10; // Einheiten je Meter

export interface KartenDaten { du: Vec3; ziel: Vec3 | null; route: Vec3[] }

const px = (x: number): number => (x - AUSSCHNITT.x0) * M;
const pz = (z: number): number => (z - AUSSCHNITT.z0) * M;
const kl = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
/** Weltpunkt → Kartenpunkt, auf den Ausschnitt begrenzt. */
export function kartenPunkt(p: Vec3): { x: number; y: number } {
  return { x: px(kl(p.x, AUSSCHNITT.x0 + 0.6, AUSSCHNITT.x1 - 0.6)), y: pz(kl(p.z, AUSSCHNITT.z0 + 0.6, AUSSCHNITT.z1 - 0.6)) };
}
/** Länge einer Route in Metern (Luftlinie je Abschnitt, nur x/z). */
export function routenLaenge(du: Vec3, route: readonly Vec3[]): number {
  let l = 0; let a = du;
  for (const b of route) { l += Math.hypot(b.x - a.x, b.z - a.z); a = b; }
  return l;
}

const feld = (x0: number, x1: number, z0: number, z1: number, cls: string): string =>
  `<rect class="${cls}" x="${px(x0)}" y="${pz(z0)}" width="${(x1 - x0) * M}" height="${(z1 - z0) * M}" rx="3"/>`;
const wort = (x: number, z: number, t: string, cls = '', dreh = 0): string =>
  `<text class="k-wort ${cls}" x="${px(x)}" y="${pz(z)}" text-anchor="middle" dominant-baseline="middle"${dreh ? ` transform="rotate(${dreh} ${px(x)} ${pz(z)})"` : ''}>${t}</text>`;

export function karteSvg(d: KartenDaten): string {
  const w = (AUSSCHNITT.x1 - AUSSCHNITT.x0) * M; const hh = (AUSSCHNITT.z1 - AUSSCHNITT.z0) * M;
  const du = kartenPunkt(d.du);
  const ziel = d.ziel ? kartenPunkt(d.ziel) : null;
  const pfad = d.route.length ? 'M' + [d.du, ...d.route].map(p => { const k = kartenPunkt(p); return `${k.x.toFixed(1)} ${k.y.toFixed(1)}`; }).join('L') : '';
  const a = B.nachbarn.find(n => n.id === 'hausA'); const c = B.nachbarn.find(n => n.id === 'hausC');
  return `<svg class="k-svg" viewBox="0 0 ${w} ${hh}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Karte des Blocks an der Kiezstraße">
<rect class="k-grund" width="${w}" height="${hh}" rx="14"/>
${feld(AUSSCHNITT.x0, AUSSCHNITT.x1, B.strasse.z0, AUSSCHNITT.z1, 'k-strasse')}
${feld(AUSSCHNITT.x0, AUSSCHNITT.x1, B.gleisbett.z0, AUSSCHNITT.z1, 'k-gleis')}
<path class="k-schiene" d="M0 ${pz(B.gleise[0][0])}H${w}M0 ${pz(B.gleise[0][1])}H${w}"/>
${a ? feld(AUSSCHNITT.x0, a.x1, a.z0, a.z1, 'k-nachbar') : ''}
${c ? feld(c.x0, AUSSCHNITT.x1, c.z0, c.z1, 'k-nachbar') : ''}
${feld(B.gasse.x0, B.gasse.x1, B.gasse.z0, B.gasse.z1, 'k-weg')}
${feld(B.hof.x0, B.hof.x1, B.hof.z0, B.hof.z1, 'k-weg')}
${feld(B.werkstatt.x0, B.werkstatt.x1, B.werkstatt.z0, B.werkstatt.z1, 'k-haus')}
${feld(B.laden.x0, B.laden.x1, B.laden.z0, B.laden.z1, 'k-haus k-laden')}
${feld(B.treppe.x0, B.treppe.x1, B.haus.z0, B.treppe.z1, 'k-haus')}
<path class="k-tuer" d="M${px(3.2)} ${pz(0)}h${1.6 * M}M${px(3.2)} ${pz(-12)}h${1.6 * M}M${px(9.45)} ${pz(0)}h${1.1 * M}M${px(B.werkstatt.tor[0])} ${pz(-20)}h${(B.werkstatt.tor[1] - B.werkstatt.tor[0]) * M}"/>
${wort(4.5, 3.4, 'Kiezstraße', 'k-gross')}
${wort(4, -6, 'Eck 24')}
${wort(10, -6, 'Nr. 24', 'k-klein', -90)}
${wort(-5.4, -6.5, 'Seitengasse', '', -90)}
${wort(9.2, -18.4, 'Innenhof')}
${wort(4, -23.5, 'Werkstatt')}
${pfad ? `<path class="k-route" d="${pfad}"/>` : ''}
${ziel ? `<g class="k-ziel" transform="translate(${ziel.x.toFixed(1)} ${ziel.y.toFixed(1)})"><path d="M0 -9L9 0 0 9-9 0z"/><circle r="2"/></g>` : ''}
<g class="k-du" transform="translate(${du.x.toFixed(1)} ${du.y.toFixed(1)})"><circle class="k-du-ring" r="10"/><circle class="k-du-punkt" r="5"/></g>
</svg>`;
}
